import test from 'node:test'
import assert from 'node:assert/strict'
import { CATEGORY_ORDER } from '../src/client/plugin-groups.ts'
import {
  LAYOUT_STORAGE_KEY, arrangeEntries, clearLayout, filterEntries, moveEntry, readLayout, writeLayout,
} from '../src/client/layout.ts'

const entry = (entryId, group, origin = 'unknown', extra = {}) => ({
  entryId, moduleName: entryId, title: entryId, group, origin, enabled: true, ...extra,
})

function memoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial))
  return {
    map,
    getItem(key) { return map.has(key) ? map.get(key) : null },
    setItem(key, value) { map.set(key, String(value)) },
    removeItem(key) { map.delete(key) },
  }
}

test('layout storage lives under its own key and tolerates garbage', () => {
  assert.equal(LAYOUT_STORAGE_KEY, 'dsh-plugin-category-view:layout.v1')
  const storage = memoryStorage()
  assert.deepEqual(readLayout(storage), { manual: false, groups: {} })
  storage.setItem(LAYOUT_STORAGE_KEY, '{not json')
  assert.deepEqual(readLayout(storage), { manual: false, groups: {} })
  storage.setItem(LAYOUT_STORAGE_KEY, '[]')
  assert.deepEqual(readLayout(storage), { manual: false, groups: {} })
  storage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify({ manual: 'yes', groups: { grill: 'nope' } }))
  assert.deepEqual(readLayout(storage), { manual: false, groups: {} })
  storage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify({ manual: true, groups: { grill: ['a', 'a', 7, 'b'], nope: ['c'], sws: 'x' } }))
  assert.deepEqual(readLayout(storage), { manual: true, groups: { grill: ['a', 'b'] } })
  writeLayout(storage, { manual: true, groups: { sws: ['b', 'x'] } })
  assert.equal(readLayout(storage).groups.sws.join(','), 'b,x')
  assert.equal(readLayout(storage).manual, true)
  clearLayout(storage)
  assert.equal(storage.getItem(LAYOUT_STORAGE_KEY), null)
  assert.deepEqual(readLayout(null), { manual: false, groups: {} })
  const throwing = { getItem() { throw new Error('denied') }, setItem() { throw new Error('denied') }, removeItem() { throw new Error('denied') } }
  assert.deepEqual(readLayout(throwing), { manual: false, groups: {} })
  assert.doesNotThrow(() => writeLayout(throwing, { manual: true, groups: {} }))
  assert.doesNotThrow(() => clearLayout(throwing))
})

test('completed manual layout retains grouping and order outside edit mode', () => {
  const entries = [entry('g1', 'grill'), entry('g2', 'grill'), entry('s1', 'sws')]
  const stored = { manual: false, groups: { sws: ['g1'], grill: ['g2'] } }
  assert.deepEqual(arrangeEntries(entries, stored).map(g => [g.key, g.entries.map(e => e.entryId)]), [
    ['grill', ['g2']], ['sws', ['g1', 's1']],
  ])
  const manual = { manual: true, groups: { sws: ['g1'], grill: ['g2'] } }
  const arranged = arrangeEntries(entries, manual)
  assert.deepEqual(arranged.map(g => g.key), CATEGORY_ORDER)
  assert.deepEqual(arranged.find(g => g.key === 'grill').entries.map(e => e.entryId), ['g2'])
  assert.deepEqual(arranged.find(g => g.key === 'sws').entries.map(e => e.entryId), ['g1', 's1'])
  assert.deepEqual(arranged.find(g => g.key === 'compression').entries, [])
  const dup = { manual: true, groups: { grill: ['g1', 'g2'], sws: ['g1', 's1'], compression: ['ghost'] } }
  const deduped = arrangeEntries(entries, dup)
  assert.deepEqual(deduped.find(g => g.key === 'grill').entries.map(e => e.entryId), ['g1', 'g2'])
  assert.deepEqual(deduped.find(g => g.key === 'sws').entries.map(e => e.entryId), ['s1'])
  assert.deepEqual(deduped.find(g => g.key === 'compression').entries, [])
  assert.equal(arrangeEntries(entries, { manual: true, groups: {} })[0].entries[0], entries[0])
})

test('moveEntry reorders inside a group and moves across groups, including empty ones', () => {
  const entries = [entry('a', 'grill'), entry('b', 'grill'), entry('c', 'grill'), entry('x', 'sws')]
  const start = { manual: true, groups: {} }
  const reordered = moveEntry(entries, start, 'c', { group: 'grill', beforeId: 'a' })
  assert.deepEqual(reordered.groups.grill, ['c', 'a', 'b'])
  assert.deepEqual(start.groups, {})
  assert.deepEqual(entries.map(e => e.entryId), ['a', 'b', 'c', 'x'])
  const moved = moveEntry(entries, reordered, 'a', { group: 'memory', beforeId: null })
  assert.deepEqual(moved.groups.memory, ['a'])
  assert.deepEqual(moved.groups.grill, ['c', 'b'])
  const appended = moveEntry(entries, start, 'a', { group: 'sws', beforeId: null })
  assert.deepEqual(appended.groups.sws, ['x', 'a'])
  assert.deepEqual(appended.groups.grill, ['b', 'c'])
  const front = moveEntry(entries, start, 'a', { group: 'sws', beforeId: 'x' })
  assert.deepEqual(front.groups.sws, ['a', 'x'])
  const end = moveEntry(entries, start, 'a', { group: 'grill', beforeId: null })
  assert.deepEqual(end.groups.grill, ['b', 'c', 'a'])
  const unknownBefore = moveEntry(entries, start, 'a', { group: 'sws', beforeId: 'ghost' })
  assert.deepEqual(unknownBefore.groups.sws, ['x', 'a'])
  assert.equal(moveEntry(entries, start, 'ghost', { group: 'grill' }), start)
  assert.equal(moveEntry(entries, start, 'a', { group: 'nope' }), start)
})

test('manual mode keeps a cross-group move even when a stored order for the source group existed', () => {
  const entries = [entry('a', 'grill'), entry('b', 'grill'), entry('c', 'sws')]
  const stored = { manual: true, groups: { grill: ['b', 'a'], sws: ['c'] } }
  const next = moveEntry(entries, stored, 'b', { group: 'other', beforeId: null })
  assert.deepEqual(next.groups.other, ['b'])
  assert.deepEqual(next.groups.grill, ['a'])
  assert.deepEqual(next.groups.sws, ['c'])
  const arranged = arrangeEntries(entries, next)
  assert.deepEqual(arranged.find(g => g.key === 'other').entries.map(e => e.entryId), ['b'])
})

test('origin filtering narrows the view to glue or patched entries without touching the source snapshot', () => {
  const entries = [
    entry('u', 'grill', 'upstream'),
    entry('g', 'grill', 'glue'),
    entry('p', 'sws', 'patched', { enabled: false }),
    entry('u2', 'sws', 'unknown'),
  ]
  const before = JSON.stringify(entries)
  assert.deepEqual(filterEntries(entries, '', new Set()).map(e => e.entryId), ['u', 'g', 'p', 'u2'])
  assert.deepEqual(filterEntries(entries, '', new Set(['glue'])).map(e => e.entryId), ['g'])
  assert.deepEqual(filterEntries(entries, '', new Set(['patched'])).map(e => e.entryId), ['p'])
  assert.deepEqual(filterEntries(entries, '', new Set(['glue', 'patched'])).map(e => e.entryId), ['g', 'p'])
  assert.deepEqual(filterEntries(entries, 'P', new Set(['glue', 'patched'])).map(e => e.entryId), ['p'])
  assert.deepEqual(filterEntries(entries, '  ', new Set(['glue'])).map(e => e.entryId), ['g'])
  assert.deepEqual(filterEntries(entries, 'nothing', new Set()).map(e => e.entryId), [])
  assert.equal(JSON.stringify(entries), before)
  assert.equal(filterEntries(entries, '', new Set(['patched']))[0], entries[2])
})
