/** Local, view-only arrangement for the grouped inventory: manual mode, per-group order and origin filtering. */
import { CATEGORY_ORDER, type Category, type CategoryEntry, type Origin } from './plugin-groups.ts'

/** Own localStorage key; no other plugin's settings are read or written. */
export const LAYOUT_STORAGE_KEY = 'dsh-plugin-category-view:layout.v1'

export interface InventoryLayout { manual: boolean; groups: Partial<Record<Category, string[]>> }

export interface StorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

export interface LayoutGroup { key: Category; entries: CategoryEntry[] }

export interface MoveTarget { group: Category; beforeId?: string | null }

const EMPTY: InventoryLayout = { manual: false, groups: {} }

function emptyLayout(): InventoryLayout { return { manual: false, groups: {} } }

/** Reach the browser storage without assuming it exists or is accessible. */
export function browserStorage(): StorageLike | null {
  try {
    const candidate = (globalThis as { localStorage?: StorageLike }).localStorage
    return candidate ?? null
  } catch {
    return null
  }
}

function sanitizeGroups(raw: unknown): Partial<Record<Category, string[]>> {
  const groups: Partial<Record<Category, string[]>> = {}
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) return groups
  const seen = new Set<string>()
  const record = raw as Record<string, unknown>
  for (const key of CATEGORY_ORDER) {
    const value = record[key]
    if (!Array.isArray(value)) continue
    const list: string[] = []
    for (const item of value) {
      if (typeof item !== 'string' || item.length === 0 || seen.has(item)) continue
      seen.add(item)
      list.push(item)
    }
    if (list.length > 0) groups[key] = list
  }
  return groups
}

/** Invalid, missing or unreadable stored data always yields the default view. */
export function readLayout(storage: StorageLike | null | undefined): InventoryLayout {
  if (!storage) return emptyLayout()
  let raw: string | null
  try { raw = storage.getItem(LAYOUT_STORAGE_KEY) } catch { return emptyLayout() }
  if (typeof raw !== 'string' || raw.length === 0) return emptyLayout()
  let parsed: unknown
  try { parsed = JSON.parse(raw) } catch { return emptyLayout() }
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) return emptyLayout()
  const record = parsed as Record<string, unknown>
  return { manual: record.manual === true, groups: sanitizeGroups(record.groups) }
}

export function writeLayout(storage: StorageLike | null | undefined, layout: InventoryLayout): void {
  if (!storage) return
  try {
    storage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify({ version: 1, manual: layout.manual === true, groups: sanitizeGroups(layout.groups) }))
  } catch {
    /* quota or privacy denial: the in-memory layout still applies for this session */
  }
}

export function clearLayout(storage: StorageLike | null | undefined): void {
  if (!storage) return
  try { storage.removeItem(LAYOUT_STORAGE_KEY) } catch { /* ignore */ }
}

function overrideMap(groups: Partial<Record<Category, string[]>>): Map<string, Category> {
  const map = new Map<string, Category>()
  for (const key of CATEGORY_ORDER) {
    for (const id of groups[key] ?? []) {
      if (typeof id === 'string' && !map.has(id)) map.set(id, key)
    }
  }
  return map
}

function rankOf(order: readonly string[]): Map<string, number> {
  const rank = new Map<string, number>()
  order.forEach((id, index) => { if (typeof id === 'string' && !rank.has(id)) rank.set(id, index) })
  return rank
}

/**
 * Keep the saved layout visible even after editing ends. Show empty groups only
 * while editing so they can serve as drop targets.
 */
export function arrangeEntries(
  entries: readonly CategoryEntry[],
  layout: InventoryLayout,
  options: { manual?: boolean } = {},
): LayoutGroup[] {
  const manual = options.manual ?? layout.manual
  const overrides = overrideMap(layout.groups)
  const buckets = new Map<Category, { entry: CategoryEntry; index: number }[]>()
  entries.forEach((entry, index) => {
    const key = overrides.get(entry.entryId) ?? entry.group
    const bucket = buckets.get(key)
    if (bucket) bucket.push({ entry, index })
    else buckets.set(key, [{ entry, index }])
  })
  return CATEGORY_ORDER.flatMap((key): LayoutGroup[] => {
    const bucket = buckets.get(key) ?? []
    if (!manual && bucket.length === 0) return []
    const rank = rankOf(layout.groups[key] ?? [])
    const sorted = [...bucket].sort((a, b) => {
      const ra = rank.get(a.entry.entryId)
      const rb = rank.get(b.entry.entryId)
      if (ra !== undefined && rb !== undefined) return ra - rb
      if (ra !== undefined) return -1
      if (rb !== undefined) return 1
      return a.index - b.index
    })
    return [{ key, entries: sorted.map(item => item.entry) }]
  })
}

/**
 * Move an entry within or across groups, writing explicit full orders for the groups
 * involved. Indices are always computed against the complete entry list, so active
 * search or origin filters never distort positions.
 */
export function moveEntry(
  entries: readonly CategoryEntry[],
  layout: InventoryLayout,
  entryId: string,
  target: MoveTarget,
): InventoryLayout {
  const moving = entries.find(entry => entry.entryId === entryId)
  if (!moving) return layout
  if (!CATEGORY_ORDER.includes(target.group)) return layout
  const overrides = overrideMap(layout.groups)
  const from = overrides.get(entryId) ?? moving.group
  const arranged = arrangeEntries(entries, layout, { manual: true })
  const orders = new Map<Category, string[]>(arranged.map(group => [group.key, group.entries.map(entry => entry.entryId)]))
  const source = orders.get(from)
  const destination = orders.get(target.group)
  if (!source || !destination) return layout
  const drop = (list: string[]): void => { const index = list.indexOf(entryId); if (index >= 0) list.splice(index, 1) }
  drop(source)
  if (destination !== source) drop(destination)
  const beforeId = typeof target.beforeId === 'string' ? target.beforeId : null
  const at = beforeId === null ? -1 : destination.indexOf(beforeId)
  if (at < 0) destination.push(entryId)
  else destination.splice(at, 0, entryId)
  const groups: Partial<Record<Category, string[]>> = { ...layout.groups }
  for (const key of CATEGORY_ORDER) {
    if (key === from || key === target.group) continue
    const stored = groups[key]
    if (stored?.includes(entryId)) groups[key] = stored.filter(id => id !== entryId)
  }
  groups[from] = source
  groups[target.group] = destination
  return { ...layout, groups }
}

export function matchesQuery(entry: CategoryEntry, normalizedQuery: string): boolean {
  if (normalizedQuery.length === 0) return true
  return [entry.title, entry.moduleName].some(value => value.toLocaleLowerCase().includes(normalizedQuery))
}

/** Origin filter is a view-only selection; an empty selection shows everything. */
export function filterEntries(
  entries: readonly CategoryEntry[],
  query: string,
  origins: ReadonlySet<Origin>,
): CategoryEntry[] {
  const normalizedQuery = query.trim().toLocaleLowerCase()
  return entries.filter(entry => (origins.size === 0 || origins.has(entry.origin)) && matchesQuery(entry, normalizedQuery))
}

export { EMPTY as defaultLayout }
