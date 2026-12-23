import { useEffect, useMemo, useState, type DragEvent as ReactDragEvent, type ReactNode } from 'react'
import type { PluginInventoryLocaleKey } from './locales.ts'
import { CATEGORY_ORDER, type Category as PluginGroupKey, type CategoryEntry as PluginInventoryEntry, type Origin } from './plugin-groups.ts'
import { arrangeEntries, browserStorage, clearLayout, filterEntries, moveEntry, readLayout, writeLayout, type InventoryLayout } from './layout.ts'
import css from './GroupedInventoryTab.module.css'

export interface GroupedInventoryTabInjected {
  list: () => Promise<PluginInventoryEntry[]>
  /** Optional host hook that fires when the underlying plugin facts change. */
  subscribe?: (listener: () => void) => () => void
  /** Optional host hook for official basic-setting cards (plugins.item rows). */
  openOfficial?: (id: string) => void
}
export interface GroupedInventoryTabProps extends GroupedInventoryTabInjected { t: (key: PluginInventoryLocaleKey) => string; openPackage: (entryId: string) => void }
type ViewState = { status: 'loading' | 'error' } | { status: 'ready'; snapshot: PluginInventoryEntry[] }
type DropOver = { group: PluginGroupKey; entryId?: string; place?: 'before' | 'after' }
const groupKeys = {grill:'groupGrill',sws:'groupSws',compression:'groupCompression',subscriptions:'groupSubscriptions',memory:'groupMemory',workflows:'groupWorkflows',tools:'groupConnectors',interface:'groupInterface',official:'groupOfficial',other:'groupUncategorized'} as const
const originKeys: Record<Origin, PluginInventoryLocaleKey> = {upstream:'originUpstream',patched:'originPatched',glue:'originGlue',local:'originLocal',unknown:'originUnknown'}
const installKeys = {file:'installFile',link:'installLink',git:'installGit',registry:'installRegistry',builtin:'installBuiltin'} as const
const originFilters: readonly Origin[] = ['glue', 'patched']
type OfficialCapable = PluginInventoryEntry & { officialItemId?: string }
function officialItemIdOf(entry: PluginInventoryEntry): string | undefined {
  const id = (entry as OfficialCapable).officialItemId
  return typeof id === 'string' && id.length > 0 ? id : undefined
}

/** Render the grouped, searchable current Loader inventory. */
export function GroupedInventoryTab({ list, subscribe, openOfficial, t, openPackage }: GroupedInventoryTabProps): ReactNode {
  const [request, setRequest] = useState(0)
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<'curated' | 'name' | 'origin'>('curated')
  const [collapsedGroups, setCollapsedGroups] = useState<ReadonlySet<PluginGroupKey>>(() => new Set())
  const [origins, setOrigins] = useState<ReadonlySet<Origin>>(() => new Set())
  const [layout, setLayout] = useState<InventoryLayout>(() => readLayout(browserStorage()))
  const [dragging, setDragging] = useState<string | null>(null)
  const [over, setOver] = useState<DropOver | null>(null)
  const [state, setState] = useState<ViewState>({ status: 'loading' })
  /** Monotonic token: only the newest list request may publish a snapshot. */
  const [latest] = useState(() => ({ token: 0 }))

  useEffect(() => {
    const token = ++latest.token
    void Promise.resolve().then(() => list()).then(
      (snapshot) => { if (latest.token === token) setState({ status: 'ready', snapshot }) },
      () => { if (latest.token === token) setState({ status: 'error' }) },
    )
    return () => { if (latest.token === token) latest.token += 1 }
  }, [latest, list, request])

  useEffect(() => {
    if (!subscribe) return
    const refresh = (): void => {
      const token = ++latest.token
      let request: Promise<PluginInventoryEntry[]>
      try { request = Promise.resolve(list()) } catch { return /* keep the last visible snapshot */ }
      void request.then(
        (snapshot) => { if (latest.token === token) setState({ status: 'ready', snapshot }) },
        () => { /* keep the last visible snapshot; the next event or Refresh retries */ },
      )
    }
    const off = subscribe(refresh)
    return () => { latest.token += 1; if (typeof off === 'function') off() }
  }, [latest, list, subscribe])

  const manual = layout.manual
  const snapshot = state.status === 'ready' ? state.snapshot : null
  const fullGroups = useMemo(() => arrangeEntries(snapshot ?? [], layout, { manual }), [layout, manual, snapshot])
  const fullOrders = useMemo(() => new Map(fullGroups.map(group => [group.key, group.entries])), [fullGroups])
  const normalizedQuery = query.trim().toLocaleLowerCase()
  const filteredEntries = useMemo(
    () => snapshot === null ? [] : filterEntries(snapshot, normalizedQuery, origins),
    [normalizedQuery, origins, snapshot],
  )
  const groups = useMemo(
    () => arrangeEntries(filteredEntries, layout, { manual }).map(group => ({
      ...group,
      entries: sort === 'curated' ? group.entries : [...group.entries].sort((a, b) => (sort === 'origin' ? a.origin.localeCompare(b.origin) : 0) || a.title.localeCompare(b.title)),
    })),
    [filteredEntries, layout, manual, sort],
  )

  const exportJSON = (): void => {
    if (state.status !== 'ready') return
    const url = URL.createObjectURL(new Blob([JSON.stringify({plugins:state.snapshot},null,2)], {type:'application/json'}))
    const link = document.createElement('a')
    link.href = url
    link.download = 'dsh-plugin-categories.json'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const retry = (): void => {
    setState({ status: 'loading' })
    setRequest(value => value + 1)
  }

  const toggleGroup = (key: PluginGroupKey): void => {
    setCollapsedGroups((previous) => {
      const next = new Set(previous)
      if (next.has(key)) {
        next.delete(key)
      } else {
        next.add(key)
      }
      return next
    })
  }

  const expandAll = (): void => { setCollapsedGroups(new Set()) }
  const collapseAll = (): void => {
    setCollapsedGroups(new Set(groups.map(group => group.key)))
  }

  const toggleOrigin = (origin: Origin): void => {
    setOrigins((previous) => {
      const next = new Set(previous)
      if (next.has(origin)) next.delete(origin)
      else next.add(origin)
      return next
    })
  }

  const toggleManual = (): void => {
    setDragging(null)
    setOver(null)
    setLayout((previous) => {
      const next = { ...previous, manual: !previous.manual }
      writeLayout(browserStorage(), next)
      return next
    })
  }

  const resetLayout = (): void => {
    setDragging(null)
    setOver(null)
    clearLayout(browserStorage())
    setLayout({ manual: false, groups: {} })
  }

  const dragIdFrom = (event: ReactDragEvent<HTMLElement>): string => {
    if (dragging) return dragging
    try { return event.dataTransfer?.getData('text/plain') ?? '' } catch { return '' }
  }

  const startDrag = (event: ReactDragEvent<HTMLElement>, entryId: string): void => {
    try {
      event.dataTransfer.effectAllowed = 'move'
      event.dataTransfer.setData('text/plain', entryId)
    } catch { /* a drag without a writable data transfer still reorders in memory */ }
    setDragging(entryId)
  }

  const endDrag = (): void => { setDragging(null); setOver(null) }

  const placeOf = (event: ReactDragEvent<HTMLElement>): 'before' | 'after' => {
    const rect = event.currentTarget.getBoundingClientRect()
    return event.clientY < rect.top + rect.height / 2 ? 'before' : 'after'
  }

  const overGroup = (event: ReactDragEvent<HTMLElement>, group: PluginGroupKey): void => {
    event.preventDefault()
    setOver(previous => previous && previous.group === group && previous.entryId === undefined ? previous : { group })
  }

  const overCard = (event: ReactDragEvent<HTMLElement>, group: PluginGroupKey, entryId: string): void => {
    event.preventDefault()
    event.stopPropagation()
    const place = placeOf(event)
    setOver(previous => previous && previous.group === group && previous.entryId === entryId && previous.place === place ? previous : { group, entryId, place })
  }

  const commitMove = (entryId: string, group: PluginGroupKey, beforeId: string | null): void => {
    if (snapshot === null) return
    setLayout((previous) => {
      const next = moveEntry(snapshot, previous, entryId, { group, beforeId })
      if (next !== previous) writeLayout(browserStorage(), next)
      return next
    })
    setDragging(null)
    setOver(null)
  }

  const dropOnGroup = (event: ReactDragEvent<HTMLElement>, group: PluginGroupKey): void => {
    event.preventDefault()
    const entryId = dragIdFrom(event)
    if (entryId) commitMove(entryId, group, null)
  }

  const dropOnCard = (event: ReactDragEvent<HTMLElement>, group: PluginGroupKey, target: PluginInventoryEntry): void => {
    event.preventDefault()
    event.stopPropagation()
    const entryId = dragIdFrom(event)
    if (!entryId) return
    if (entryId === target.entryId) { endDrag(); return }
    const members = fullOrders.get(group) ?? []
    const index = members.findIndex(item => item.entryId === target.entryId)
    const beforeId = placeOf(event) === 'before' ? target.entryId : (index >= 0 ? members[index + 1]?.entryId ?? null : null)
    commitMove(entryId, group, beforeId)
  }

  return (
    <div className={css.section} aria-busy={state.status === 'loading'}>
      {state.status === 'loading' ? <p className={css.status}>{t('loading')}</p> : null}
      {state.status === 'error' ? (
        <div className={css.failure}>
          <p role="alert">{t('error')}</p>
          <button type="button" onClick={retry}>{t('retry')}</button>
        </div>
      ) : null}
      {state.status === 'ready' ? (
        <div className={css.catalog}>
          <label className={css.search}>
            <span className={css.visuallyHidden}>{t('search')}</span>
            <input
              type="search"
              value={query}
              placeholder={t('search')}
              aria-label={t('search')}
              onChange={(event) => { setQuery(event.currentTarget.value) }}
            />
          </label>
          <div className={css.catalogHeading}>
            <h3>{t('catalog')}</h3>
            <span data-plugin-count={filteredEntries.length}>{filteredEntries.length} / {state.snapshot.length}</span>
            <span className={css.groupControls}>
              <label>{t('sortLabel')} <select value={sort} onChange={e => setSort(e.currentTarget.value as typeof sort)}>
                <option value="curated">{t('sortCurated')}</option><option value="name">{t('sortName')}</option><option value="origin">{t('sortOrigin')}</option>
              </select></label>
              <button type="button" onClick={retry}>{t('refreshList')}</button>
              <button type="button" onClick={exportJSON}>{t('exportList')}</button>
            </span>
            <span className={css.groupControls}>
              <span className={css.originFilters} role="group" aria-label={t('originFilter')}>
                {originFilters.map(origin => (
                  <button
                    key={origin}
                    type="button"
                    className={css.filterChip}
                    data-origin-filter={origin}
                    aria-pressed={origins.has(origin)}
                    onClick={() => { toggleOrigin(origin) }}
                  >{t(originKeys[origin])}</button>
                ))}
              </span>
              <button type="button" data-manual-toggle="true" aria-pressed={manual} onClick={toggleManual}>{t(manual ? 'manualFinish' : 'manualStart')}</button>
              {manual ? <button type="button" data-reset-layout="true" onClick={resetLayout}>{t('resetLayout')}</button> : null}
            </span>
            {groups.length > 1 ? (
              <span className={css.groupControls}>
                <button type="button" onClick={expandAll}>{t('expandAll')}</button>
                <button type="button" onClick={collapseAll}>{t('collapseAll')}</button>
              </span>
            ) : null}
          </div>
          {manual ? <p className={css.manualHint}>{t('manualHint')}</p> : null}
          {state.snapshot.length === 0 ? <p className={css.status}>{t('empty')}</p> : null}
          {state.snapshot.length > 0 && filteredEntries.length === 0
            ? <p className={css.status}>{t('emptySearch')}</p>
            : null}
          {groups.length > 0 ? (
            <div className={css.groups}>
              {groups.map((group) => {
                const collapsed = collapsedGroups.has(group.key)
                const groupLabel = t(groupKeys[group.key])
                const groupOver = manual && over?.group === group.key && over.entryId === undefined
                return (
                  <section
                    className={css.group}
                    key={group.key}
                    data-group={group.key}
                    data-collapsed={collapsed ? 'true' : undefined}
                    data-drop-target={groupOver ? 'true' : undefined}
                    onDragOver={manual ? (event) => { overGroup(event, group.key) } : undefined}
                    onDrop={manual ? (event) => { dropOnGroup(event, group.key) } : undefined}
                  >
                    <button
                      className={css.groupToggle}
                      type="button"
                      aria-expanded={!collapsed}
                      aria-label={groupLabel}
                      onClick={() => { toggleGroup(group.key) }}
                    >
                      <span className={css.groupChevron} aria-hidden="true">⌄</span>
                      <span className={css.groupName}>{groupLabel}</span>
                      <span className={css.groupCount} data-group-count={group.key}>{group.entries.length}</span>
                    </button>
                    {collapsed ? null : (
                      <ul className={css.cards}>
                        {group.entries.length === 0 && manual ? (
                          <li className={css.emptyDrop} data-empty-group={group.key}>{t('dragHere')}</li>
                        ) : null}
                        {group.entries.map((entry) => {
                          const configuration = t(entry.enabled ? 'enabledTag' : 'disabledTag')
                          const officialItemId = officialItemIdOf(entry)
                          const open = (): void => {
                            if (officialItemId !== undefined) { if (openOfficial) openOfficial(officialItemId); return }
                            openPackage(entry.entryId)
                          }
                          const cardOver = manual && over?.group === group.key && over.entryId === entry.entryId
                          return (
                            <li
                              className={css.card}
                              key={entry.entryId}
                              data-plugin-entry={entry.entryId}
                              data-origin={entry.origin}
                              data-official-item={officialItemId}
                              draggable={manual ? true : undefined}
                              data-dragging={manual && dragging === entry.entryId ? 'true' : undefined}
                              data-drop-before={cardOver && over.place === 'before' ? 'true' : undefined}
                              data-drop-after={cardOver && over.place === 'after' ? 'true' : undefined}
                              onDragStart={manual ? (event) => { startDrag(event, entry.entryId) } : undefined}
                              onDragEnd={manual ? endDrag : undefined}
                              onDragOver={manual ? (event) => { overCard(event, group.key, entry.entryId) } : undefined}
                              onDrop={manual ? (event) => { dropOnCard(event, group.key, entry) } : undefined}
                            >
                              <button className={css.cardContent} type="button" title={entry.moduleName} onClick={open}>
                                <strong className={css.cardTitle}>{entry.title}</strong>
                                <span className={css.cardTrailing}>
                                  {entry.version ? <small>{entry.version}</small> : null}
                                  <span className={`${css.configTag} ${css.originTag}`} data-origin={entry.origin}>{t(originKeys[entry.origin])}</span>
                                  {officialItemId === undefined ? <span className={css.configTag} data-enabled={entry.enabled}>{configuration}</span> : null}
                                  {entry.installKind !== 'unknown' ? <small>{t(installKeys[entry.installKind])}</small> : null}
                                  {entry.problem ? <span className={css.configTag}>{t('failed')}</span> : null}
                                </span>
                              </button>
                            </li>
                          )
                        })}
                      </ul>
                    )}
                  </section>
                )
              })}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
