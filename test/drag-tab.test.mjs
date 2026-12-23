import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
import { CATEGORY_ORDER } from '../src/client/plugin-groups.ts'
import { LAYOUT_STORAGE_KEY, readLayout } from '../src/client/layout.ts'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const ENTRY = path.join(ROOT, 'src', 'client', 'GroupedInventoryTab.tsx')

const REACT_STUB = [
  'const bridge = { get react() { return globalThis.__GROUP_INVENTORY_TEST_BRIDGE__.react } }',
  'export const Fragment = Symbol("Fragment")',
  'export function useState(...a) { return bridge.react.useState(...a) }',
  'export function useMemo(...a) { return bridge.react.useMemo(...a) }',
  'export function useEffect(...a) { return bridge.react.useEffect(...a) }',
  'export function useId() { return bridge.react.useId() }',
  'export function createElement(type, props, ...children) { return bridge.react.createElement(type, props, children) }',
  'export function jsx(type, props, key) { return bridge.react.jsx(type, props, key) }',
  'export const jsxs = jsx',
].join('\n')

const stubPlugin = {
  name: 'drag-test-stubs',
  setup(b) {
    b.onResolve({ filter: /^react$/ }, () => ({ path: 'react', namespace: 'stub' }))
    b.onResolve({ filter: /^react\/jsx-runtime$/ }, () => ({ path: 'react-jsx', namespace: 'stub' }))
    b.onResolve({ filter: /\.css$/ }, args => ({ path: path.resolve(args.resolveDir, args.path), namespace: 'css' }))
    b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: REACT_STUB, loader: 'js' }))
    b.onLoad({ filter: /.*/, namespace: 'css' }, args => {
      const text = readFileSync(args.path, 'utf8')
      const names = [...new Set([...text.matchAll(/\.([A-Za-z_][\w-]*)/g)].map(m => m[1]))]
      return { contents: 'export default ' + JSON.stringify(Object.fromEntries(names.map(n => [n, n]))), loader: 'js' }
    })
  },
}

let componentPromise
async function loadComponent() {
  if (!componentPromise) {
    componentPromise = (async () => {
      const result = await build({
        entryPoints: [ENTRY], bundle: true, write: false, format: 'cjs', platform: 'neutral',
        jsx: 'automatic', jsxImportSource: 'react', plugins: [stubPlugin], logLevel: 'silent',
      })
      const module = { exports: {} }
      new Function('module', 'exports', result.outputFiles[0].text)(module, module.exports)
      return module.exports
    })()
  }
  return componentPromise
}

function sameDeps(a, b) {
  if (a === undefined || b === undefined) return false
  if (a.length !== b.length) return false
  return a.every((value, i) => Object.is(value, b[i]))
}

function createHarness() {
  const hooks = []
  let index = 0
  let pending = []
  return {
    hooks,
    reset() { index = 0; pending = [] },
    react: {
      useState(initial) {
        const i = index++
        if (!(i in hooks)) hooks[i] = { value: typeof initial === 'function' ? initial() : initial }
        const set = (next) => { hooks[i].value = typeof next === 'function' ? next(hooks[i].value) : next }
        return [hooks[i].value, set]
      },
      useMemo(calc, deps) {
        const i = index++
        const prev = hooks[i]
        if (prev !== undefined && sameDeps(prev.deps, deps)) return prev.value
        const value = calc()
        hooks[i] = { value, deps }
        return value
      },
      useEffect(fn, deps) {
        const i = index++
        const prev = hooks[i]
        if (prev !== undefined && sameDeps(prev.deps, deps)) return
        const slot = { deps, cleanup: prev === undefined ? undefined : prev.cleanup }
        hooks[i] = slot
        pending.push({ slot, fn })
      },
      useId() { return 'test-id' },
      jsx(type, props, key) { return { type, props: { ...(props ?? {}), ...(key === undefined ? {} : { key }) } } },
      createElement(type, props, children) { return { type, props: { ...(props ?? {}), children: children.length <= 1 ? children[0] : children } } },
    },
    collected() { return pending },
  }
}

function collect(node, out = []) {
  if (node === null || node === undefined || typeof node === 'boolean') return out
  if (typeof node === 'string' || typeof node === 'number') { out.push(String(node)); return out }
  if (Array.isArray(node)) { for (const child of node) collect(child, out); return out }
  if (typeof node === 'object' && node.props !== undefined) { out.push(node); collect(node.props.children, out) }
  return out
}
const nodes = tree => collect(tree).filter(item => typeof item === 'object')
const hasText = (node, text) => collect(node).some(item => item === text)
const byData = (tree, key) => nodes(tree).filter(n => n.props[key] !== undefined)
const byEntry = (tree, entryId) => nodes(tree).find(n => n.props['data-plugin-entry'] === entryId)
const byClass = (tree, name) => nodes(tree).filter(n => n.props.className === name)

function groupOf(tree, entryId) {
  for (const section of byData(tree, 'data-group')) {
    if (collect(section).some(n => typeof n === 'object' && n.props && n.props['data-plugin-entry'] === entryId)) return section.props['data-group']
  }
  return undefined
}
function groupMembership(tree) {
  const result = {}
  for (const section of byData(tree, 'data-group')) {
    result[section.props['data-group']] = collect(section)
      .filter(n => typeof n === 'object' && n.props && n.props['data-plugin-entry'] !== undefined)
      .map(n => n.props['data-plugin-entry'])
  }
  return result
}

function entry(moduleName, group, origin = 'glue', overrides = {}) {
  return { entryId: moduleName, moduleName, title: moduleName, group, origin, enabled: true, installKind: 'unknown', problem: false, ...overrides }
}

function memoryStorage() {
  const map = new Map()
  return {
    map,
    getItem: key => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => { map.set(key, String(value)) },
    removeItem: key => { map.delete(key) },
  }
}
function installStorage(storage) {
  Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true, writable: true })
}

function makeProps({ entries, snapshot, subscribe, listCalls }) {
  const props = {
    t: key => key,
    openPackage: () => {},
    list: async () => {
      if (listCalls) listCalls.count += 1
      return snapshot ?? entries
    },
  }
  if (subscribe) props.subscribe = subscribe
  return props
}

async function mount(Component, props) {
  const harness = createHarness()
  globalThis.__GROUP_INVENTORY_TEST_BRIDGE__ = harness
  let tree
  function render() {
    harness.reset()
    tree = Component(props)
    for (const { slot, fn } of harness.collected()) {
      if (slot.cleanup !== undefined) slot.cleanup()
      const cleanup = fn()
      slot.cleanup = typeof cleanup === 'function' ? cleanup : undefined
    }
    return tree
  }
  async function settle() {
    await new Promise(resolve => setTimeout(resolve, 0))
    await new Promise(resolve => setTimeout(resolve, 0))
    return render()
  }
  render()
  return {
    render, settle,
    get tree() { return tree },
    unmount() { for (const slot of harness.hooks) { if (slot && slot.cleanup) { slot.cleanup(); slot.cleanup = undefined } } },
  }
}

function fakeDataTransfer() {
  const data = new Map()
  return { effectAllowed: 'all', getData: type => data.get(type) ?? '', setData: (type, value) => { data.set(type, String(value)) } }
}
const RECT = { top: 0, height: 40, left: 0, width: 100 }
function dragStart(card, data) { card.props.onDragStart({ dataTransfer: data, preventDefault() {}, stopPropagation() {} }) }
function dragOverCard(card, data, clientY) {
  card.props.onDragOver({ dataTransfer: data, clientY, currentTarget: { getBoundingClientRect: () => RECT }, preventDefault() {}, stopPropagation() {} })
}
function dropCard(card, data, clientY) {
  card.props.onDrop({ dataTransfer: data, clientY, currentTarget: { getBoundingClientRect: () => RECT }, preventDefault() {}, stopPropagation() {} })
}
function dragOverGroup(section, data) { section.props.onDragOver({ dataTransfer: data, preventDefault() {}, stopPropagation() {} }) }
function dropGroup(section, data) { section.props.onDrop({ dataTransfer: data, preventDefault() {}, stopPropagation() {} }) }
const section = (tree, key) => byData(tree, 'data-group').find(n => n.props['data-group'] === key)

async function enableManual(view) {
  let tree = await view.settle()
  byData(tree, 'data-manual-toggle')[0].props.onClick()
  return view.render()
}

test('default view stays unchanged and cards are not draggable outside manual mode', async () => {
  const storage = memoryStorage()
  installStorage(storage)
  const { GroupedInventoryTab } = await loadComponent()
  const entries = [entry('dsh-grill-gluon', 'grill', 'glue'), entry('dsh-submodel', 'sws', 'patched')]
  const view = await mount(GroupedInventoryTab, makeProps({ entries }))
  const tree = await view.settle()
  assert.deepEqual(byData(tree, 'data-group').map(n => n.props['data-group']), ['grill', 'sws'])
  assert.equal(hasText(tree, 'manualStart'), true)
  assert.equal(hasText(tree, 'manualHint'), false)
  const toggle = byData(tree, 'data-manual-toggle')[0]
  assert.equal(toggle.props['aria-pressed'], false)
  assert.equal(byEntry(tree, 'dsh-grill-gluon').props.draggable, undefined)
  assert.equal(byEntry(tree, 'dsh-grill-gluon').props.onDragStart, undefined)
  assert.equal(section(tree, 'grill').props.onDrop, undefined)
  assert.equal(storage.map.size, 0)
})

test('manual mode renders every group, enables dragging and persists under its own key', async () => {
  const storage = memoryStorage()
  installStorage(storage)
  const { GroupedInventoryTab } = await loadComponent()
  const entries = [entry('dsh-grill-gluon', 'grill', 'glue'), entry('dsh-submodel', 'sws', 'patched')]
  const view = await mount(GroupedInventoryTab, makeProps({ entries }))
  const tree = await enableManual(view)
  assert.deepEqual(byData(tree, 'data-group').map(n => n.props['data-group']), CATEGORY_ORDER)
  assert.equal(byData(tree, 'data-manual-toggle')[0].props['aria-pressed'], true)
  assert.equal(hasText(tree, 'manualFinish'), true)
  assert.equal(hasText(tree, 'manualHint'), true)
  assert.equal(hasText(tree, 'dragHere'), true)
  assert.equal(byEntry(tree, 'dsh-grill-gluon').props.draggable, true)
  assert.equal(typeof section(tree, 'interface').props.onDrop, 'function')
  assert.equal(section(tree, 'compression').props['data-collapsed'], undefined)
  const stored = JSON.parse(storage.getItem(LAYOUT_STORAGE_KEY))
  assert.equal(stored.manual, true)
  assert.equal(stored.version, 1)
  assert.deepEqual(readLayout(storage), { manual: true, groups: {} })
  byData(tree, 'data-manual-toggle')[0].props.onClick()
  const normal = view.render()
  assert.deepEqual(byData(normal, 'data-group').map(n => n.props['data-group']), ['grill', 'sws'])
  assert.equal(byEntry(normal, 'dsh-grill-gluon').props.draggable, undefined)
  assert.equal(readLayout(storage).manual, false)
})

test('a card dragged across groups into an empty group persists and survives remount', async () => {
  const storage = memoryStorage()
  installStorage(storage)
  const { GroupedInventoryTab } = await loadComponent()
  const entries = [entry('dsh-grill-gluon', 'grill', 'glue'), entry('dsh-submodel', 'sws', 'patched')]
  const view = await mount(GroupedInventoryTab, makeProps({ entries }))
  let tree = await enableManual(view)
  const data = fakeDataTransfer()
  dragStart(byEntry(tree, 'dsh-grill-gluon'), data)
  tree = view.render()
  const target = section(tree, 'interface')
  dragOverGroup(target, data)
  tree = view.render()
  assert.equal(section(tree, 'interface').props['data-drop-target'], 'true')
  dropGroup(section(tree, 'interface'), data)
  tree = view.render()
  assert.equal(groupOf(tree, 'dsh-grill-gluon'), 'interface')
  assert.deepEqual(groupMembership(tree).interface, ['dsh-grill-gluon'])
  assert.deepEqual(readLayout(storage).groups, { interface: ['dsh-grill-gluon'] })
  assert.equal(section(tree, 'interface').props['data-drop-target'], undefined)
  const again = await mount(GroupedInventoryTab, makeProps({ entries }))
  const reloaded = await again.settle()
  assert.equal(byData(reloaded, 'data-manual-toggle')[0].props['aria-pressed'], true)
  assert.equal(groupOf(reloaded, 'dsh-grill-gluon'), 'interface')
  assert.equal(groupMembership(reloaded).grill.length, 0)
})

test('dropping on a card inserts before or after by pointer midpoint', async () => {
  const storage = memoryStorage()
  installStorage(storage)
  const { GroupedInventoryTab } = await loadComponent()
  const entries = [entry('a', 'grill'), entry('b', 'grill'), entry('c', 'grill')]
  const view = await mount(GroupedInventoryTab, makeProps({ entries }))
  let tree = await enableManual(view)
  const data = fakeDataTransfer()
  dragStart(byEntry(tree, 'c'), data)
  tree = view.render()
  dragOverCard(byEntry(tree, 'a'), data, 5)
  tree = view.render()
  assert.equal(byEntry(tree, 'a').props['data-drop-before'], 'true')
  assert.equal(byEntry(tree, 'a').props['data-drop-after'], undefined)
  dropCard(byEntry(tree, 'a'), data, 5)
  tree = view.render()
  assert.deepEqual(groupMembership(tree).grill, ['c', 'a', 'b'])
  const second = fakeDataTransfer()
  dragStart(byEntry(tree, 'a'), second)
  tree = view.render()
  dragOverCard(byEntry(tree, 'b'), second, 35)
  tree = view.render()
  assert.equal(byEntry(tree, 'b').props['data-drop-after'], 'true')
  dropCard(byEntry(tree, 'b'), second, 35)
  tree = view.render()
  assert.deepEqual(groupMembership(tree).grill, ['c', 'b', 'a'])
  assert.deepEqual(readLayout(storage).groups.grill, ['c', 'b', 'a'])
})

test('restore defaults exits manual mode and clears the stored override', async () => {
  const storage = memoryStorage()
  installStorage(storage)
  const { GroupedInventoryTab } = await loadComponent()
  const entries = [entry('a', 'grill'), entry('b', 'grill')]
  const view = await mount(GroupedInventoryTab, makeProps({ entries }))
  let tree = await enableManual(view)
  const data = fakeDataTransfer()
  dragStart(byEntry(tree, 'a'), data)
  tree = view.render()
  dropGroup(section(tree, 'other'), data)
  tree = view.render()
  assert.equal(groupOf(tree, 'a'), 'other')
  assert.equal(typeof byData(tree, 'data-reset-layout')[0].props.onClick, 'function')
  byData(tree, 'data-reset-layout')[0].props.onClick()
  tree = view.render()
  assert.equal(groupOf(tree, 'a'), 'grill')
  assert.equal(byEntry(tree, 'a').props.draggable, undefined)
  assert.equal(byData(tree, 'data-reset-layout').length, 0)
  assert.equal(storage.getItem(LAYOUT_STORAGE_KEY), null)
  assert.deepEqual(readLayout(storage), { manual: false, groups: {} })
})

test('origin filter only narrows the view and never changes switches or refetches', async () => {
  const storage = memoryStorage()
  installStorage(storage)
  const { GroupedInventoryTab } = await loadComponent()
  const entries = [
    entry('up', 'grill', 'upstream'),
    entry('glue', 'grill', 'glue'),
    entry('patch', 'sws', 'patched', { enabled: false }),
  ]
  const before = JSON.stringify(entries)
  const listCalls = { count: 0 }
  const view = await mount(GroupedInventoryTab, makeProps({ entries, listCalls }))
  let tree = await view.settle()
  const filters = byData(tree, 'data-origin-filter')
  assert.deepEqual(filters.map(n => n.props['data-origin-filter']), ['glue', 'patched'])
  assert.equal(listCalls.count, 1)
  filters[0].props.onClick()
  tree = view.render()
  assert.deepEqual(byData(tree, 'data-plugin-entry').map(n => n.props['data-plugin-entry']), ['glue'])
  assert.equal(byData(tree, 'data-origin-filter')[0].props['aria-pressed'], true)
  assert.equal(byData(tree, 'data-origin-filter')[1].props['aria-pressed'], false)
  byData(tree, 'data-origin-filter')[1].props.onClick()
  tree = view.render()
  assert.deepEqual(byData(tree, 'data-plugin-entry').map(n => n.props['data-plugin-entry']), ['glue', 'patch'])
  byData(tree, 'data-origin-filter')[0].props.onClick()
  tree = view.render()
  assert.deepEqual(byData(tree, 'data-plugin-entry').map(n => n.props['data-plugin-entry']), ['patch'])
  byData(tree, 'data-origin-filter')[1].props.onClick()
  tree = view.render()
  assert.deepEqual(byData(tree, 'data-plugin-entry').map(n => n.props['data-plugin-entry']), ['up', 'glue', 'patch'])
  assert.equal(JSON.stringify(entries), before)
  assert.equal(listCalls.count, 1)
})

test('drag indices use the full group even while an origin filter hides members', async () => {
  const storage = memoryStorage()
  installStorage(storage)
  const { GroupedInventoryTab } = await loadComponent()
  const entries = [
    entry('a', 'grill', 'glue'),
    entry('b', 'grill', 'patched'),
    entry('c', 'grill', 'glue'),
  ]
  const view = await mount(GroupedInventoryTab, makeProps({ entries }))
  let tree = await enableManual(view)
  byData(tree, 'data-origin-filter')[0].props.onClick()
  tree = view.render()
  assert.deepEqual(groupMembership(tree).grill, ['a', 'c'])
  const data = fakeDataTransfer()
  dragStart(byEntry(tree, 'c'), data)
  tree = view.render()
  dropCard(byEntry(tree, 'a'), data, 35)
  tree = view.render()
  assert.deepEqual(readLayout(storage).groups.grill, ['a', 'c', 'b'])
  assert.deepEqual(groupMembership(tree).grill, ['a', 'c'])
  byData(tree, 'data-origin-filter')[0].props.onClick()
  tree = view.render()
  assert.deepEqual(groupMembership(tree).grill, ['a', 'c', 'b'])
})

test('subscribed change events refresh silently and stale responses never win', async () => {
  const storage = memoryStorage()
  installStorage(storage)
  const { GroupedInventoryTab } = await loadComponent()
  const pending = []
  let listener
  let unsubscribed = 0
  const props = {
    t: key => key,
    openPackage: () => {},
    list: () => new Promise((resolve, reject) => { pending.push({ resolve, reject }) }),
    subscribe: fn => { listener = fn; return () => { unsubscribed += 1 } },
  }
  const view = await mount(GroupedInventoryTab, props)
  assert.equal(pending.length, 1)
  pending[0].resolve([entry('a', 'grill', 'glue')])
  let tree = await view.settle()
  assert.equal(hasText(tree, 'loading'), false)
  assert.ok(byEntry(tree, 'a'))
  assert.equal(typeof listener, 'function')
  listener()
  listener()
  tree = view.render()
  assert.equal(hasText(tree, 'loading'), false)
  assert.ok(byEntry(tree, 'a'))
  assert.equal(pending.length, 3)
  assert.equal(hasText(await view.settle(), 'loading'), false)
  pending[2].resolve([entry('new', 'grill', 'glue')])
  await new Promise(resolve => setTimeout(resolve, 0))
  tree = view.render()
  assert.ok(byEntry(tree, 'new'))
  pending[1].resolve([entry('stale', 'grill', 'glue')])
  await new Promise(resolve => setTimeout(resolve, 0))
  tree = view.render()
  assert.ok(byEntry(tree, 'new'))
  assert.equal(byEntry(tree, 'stale'), undefined)
  listener()
  pending[3].reject(new Error('boom'))
  tree = await view.settle()
  assert.equal(hasText(tree, 'loading'), false)
  assert.equal(hasText(tree, 'error'), false)
  assert.ok(byEntry(tree, 'new'))
  view.unmount()
  assert.equal(unsubscribed, 1)
})

test('official basic cards open the official detail and hide the enable switch', async () => {
  const storage = memoryStorage()
  installStorage(storage)
  const { GroupedInventoryTab } = await loadComponent()
  const entries = [
    entry('official-item:general', 'official', 'unknown', { officialItemId: 'general', title: 'General settings', enabled: false, installKind: 'builtin' }),
    entry('bundle-id', 'grill', 'glue', { moduleName: 'module-name' }),
  ]
  const opened = []
  const official = []
  const view = await mount(GroupedInventoryTab, {
    t: key => key,
    list: async () => entries,
    openPackage: id => opened.push(id),
    openOfficial: id => official.push(id),
  })
  const tree = await view.settle()
  const basic = byEntry(tree, 'official-item:general')
  assert.equal(hasText(basic, 'enabledTag'), false)
  assert.equal(hasText(basic, 'disabledTag'), false)
  assert.equal(basic.props['data-official-item'], 'general')
  byClass(basic, 'cardContent')[0].props.onClick()
  assert.deepEqual(official, ['general'])
  assert.deepEqual(opened, [])
  byClass(byEntry(tree, 'bundle-id'), 'cardContent')[0].props.onClick()
  assert.deepEqual(opened, ['bundle-id'])
  const openedWithoutHook = []
  const view2 = await mount(GroupedInventoryTab, {
    t: key => key,
    list: async () => entries,
    openPackage: id => openedWithoutHook.push(id),
  })
  const tree2 = await view2.settle()
  byClass(byEntry(tree2, 'official-item:general'), 'cardContent')[0].props.onClick()
  assert.deepEqual(openedWithoutHook, [])
})
