import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { IconChevronDownOutline14, IconSearchOutline16 } from '@deepseek-ai/dsh-client-ui-primitives'
import type { PluginInventoryLocaleKey } from './locales.ts'
import { CATEGORY_ORDER, type Category as PluginGroupKey, type CategoryEntry as PluginInventoryEntry, type Origin } from './plugin-groups.ts'
import css from './GroupedInventoryTab.module.css'

export interface GroupedInventoryTabInjected { list: () => Promise<PluginInventoryEntry[]> }
export interface GroupedInventoryTabProps extends GroupedInventoryTabInjected { t: (key: PluginInventoryLocaleKey) => string; openPackage: (name: string) => void }
type ViewState = { status: 'loading' | 'error' } | { status: 'ready'; snapshot: PluginInventoryEntry[] }
const groupKeys = {grill:'groupGrill',sws:'groupSws',compression:'groupCompression'} as const
const originKeys: Record<Origin, PluginInventoryLocaleKey> = {upstream:'originUpstream',patched:'originPatched',glue:'originGlue',local:'originLocal',unknown:'originUnknown'}
function matches(entry: PluginInventoryEntry, q: string): boolean { return [entry.title,entry.moduleName].some(v=>v.toLocaleLowerCase().includes(q)) }
function groupEntries(entries: readonly PluginInventoryEntry[]) { return CATEGORY_ORDER.flatMap(key => { const members=entries.filter(e=>e.group===key); return members.length ? [{key,entries:members}] : [] }) }

/** Render the grouped, searchable current Loader inventory. */
export function GroupedInventoryTab({ list, t, openPackage }: GroupedInventoryTabProps): ReactNode {
  const [request, setRequest] = useState(0)
  const [query, setQuery] = useState('')
  const [collapsedGroups, setCollapsedGroups] = useState<ReadonlySet<PluginGroupKey>>(() => new Set())
  const [state, setState] = useState<ViewState>({ status: 'loading' })

  useEffect(() => {
    let current = true
    void Promise.resolve().then(() => list()).then(
      (snapshot) => { if (current) setState({ status: 'ready', snapshot }) },
      () => { if (current) setState({ status: 'error' }) },
    )
    return () => { current = false }
  }, [list, request])

  const normalizedQuery = query.trim().toLocaleLowerCase()
  const filteredEntries = useMemo(
    () => state.status === 'ready'
      ? state.snapshot.filter(entry => matches(entry, normalizedQuery))
      : [],
    [normalizedQuery, state],
  )
  const groups = useMemo(() => groupEntries(filteredEntries), [filteredEntries])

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
            <IconSearchOutline16 aria-hidden="true" />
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
            <span data-plugin-count={filteredEntries.length}>{filteredEntries.length}</span>
            {groups.length > 1 ? (
              <span className={css.groupControls}>
                <button type="button" onClick={expandAll}>{t('expandAll')}</button>
                <button type="button" onClick={collapseAll}>{t('collapseAll')}</button>
              </span>
            ) : null}
          </div>
          {state.snapshot.length === 0 ? <p className={css.status}>{t('empty')}</p> : null}
          {state.snapshot.length > 0 && filteredEntries.length === 0
            ? <p className={css.status}>{t('emptySearch')}</p>
            : null}
          {groups.length > 0 ? (
            <div className={css.groups}>
              {groups.map((group) => {
                const collapsed = collapsedGroups.has(group.key)
                const groupLabel = t(groupKeys[group.key])
                return (
                  <section
                    className={css.group}
                    key={group.key}
                    data-group={group.key}
                    data-collapsed={collapsed ? 'true' : undefined}
                  >
                    <button
                      className={css.groupToggle}
                      type="button"
                      aria-expanded={!collapsed}
                      aria-label={groupLabel}
                      onClick={() => { toggleGroup(group.key) }}
                    >
                      <IconChevronDownOutline14 className={css.groupChevron} size={12} aria-hidden="true" />
                      <span className={css.groupName}>{groupLabel}</span>
                      <span className={css.groupCount} data-group-count={group.key}>{group.entries.length}</span>
                    </button>
                    {collapsed ? null : (
                      <ul className={css.cards}>
                        {group.entries.map((entry) => {
                          const configuration = t(entry.enabled ? 'enabledTag' : 'disabledTag')
                          return (
                            <li className={css.card} key={entry.entryId} data-plugin-entry={entry.entryId} data-origin={entry.origin}>
                              <button className={css.cardContent} type="button" title={entry.moduleName} onClick={() => openPackage(entry.moduleName)}>
                                <strong className={css.cardTitle}>{entry.title}</strong>
                                <span className={css.cardTrailing}>
                                  {entry.version ? <small>{entry.version}</small> : null}
                                  <span className={`${css.configTag} ${css.originTag}`} data-origin={entry.origin}>{t(originKeys[entry.origin])}</span>
                                  <span className={css.configTag} data-enabled={entry.enabled}>{configuration}</span>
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