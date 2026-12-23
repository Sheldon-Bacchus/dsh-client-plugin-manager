import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const ENTRY = path.join(ROOT, 'src', 'client', 'GroupedInventoryTab.tsx')

const REACT_STUB = [
  'const bridge = { get react() { return globalThis.__GROUP_INVENTORY_TEST_BRIDGE__.react } }',
  'export const Fragment = Symbol("Fragment")',
  'export function useState(...a) { return bridge.react.useState(...a) }',
  'export function useEffect(...a) { return bridge.react.useEffect(...a) }',
  'export function useMemo(...a) { return bridge.react.useMemo(...a) }',
  'export function useId() { return bridge.react.useId() }',
  'export function createElement(type, props, ...children) { return bridge.react.createElement(type, props, children) }',
  'export function jsx(type, props, key) { return bridge.react.jsx(type, props, key) }',
  'export const jsxs = jsx',
].join('\n')

const PRIMITIVES_STUB = [
  'export const IconSearchOutline16 = "IconSearchOutline16"',
  'export const IconChevronDownOutline14 = "IconChevronDownOutline14"',
].join('\n')

const stubPlugin = {
  name: 'group-test-stubs',
  setup(b) {
    b.onResolve({ filter: /^react$/ }, () => ({ path: 'react', namespace: 'stub' }))
    b.onResolve({ filter: /^react\/jsx-runtime$/ }, () => ({ path: 'react-jsx', namespace: 'stub' }))
    b.onResolve({ filter: /^@deepseek-ai\/dsh-client-ui-primitives$/ }, () => ({ path: 'primitives', namespace: 'stub' }))
    b.onResolve({ filter: /\.css$/ }, args => ({ path: path.resolve(args.resolveDir, args.path), namespace: 'css' }))
    b.onLoad({ filter: /.*/, namespace: 'stub' }, args => ({
      contents: args.path === 'primitives' ? PRIMITIVES_STUB : REACT_STUB,
      loader: 'js',
    }))
    b.onLoad({ filter: /.*/, namespace: 'css' }, args => {
      const text = readFileSync(args.path, 'utf8')
      const names = [...new Set([...text.matchAll(/\.([A-Za-z_][\w-]*)/g)].map(m => m[1]))]
      const map = Object.fromEntries(names.map(name => [name, name]))
      return { contents: 'export default ' + JSON.stringify(map), loader: 'js' }
    })
  },
}

let componentPromise
async function loadComponent() {
  if (!componentPromise) {
    componentPromise = (async () => {
      const result = await build({
        entryPoints: [ENTRY],
        bundle: true,
        write: false,
        format: 'cjs',
        platform: 'neutral',
        jsx: 'automatic',
        jsxImportSource: 'react',
        plugins: [stubPlugin],
        logLevel: 'silent',
      })
      const code = result.outputFiles[0].text
      const module = { exports: {} }
      new Function('module', 'exports', code)(module, module.exports)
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
      jsx(type, props, key) {
        return { type, props: { ...(props ?? {}), ...(key === undefined ? {} : { key }) } }
      },
      createElement(type, props, children) {
        return { type, props: { ...(props ?? {}), children: children.length <= 1 ? children[0] : children } }
      },
    },
    collected() { return pending },
  }
}

function collect(node, out = []) {
  if (node === null || node === undefined || typeof node === 'boolean') return out
  if (typeof node === 'string' || typeof node === 'number') { out.push(String(node)); return out }
  if (Array.isArray(node)) { for (const child of node) collect(child, out); return out }
  if (typeof node === 'object' && node.props !== undefined) {
    out.push(node)
    collect(node.props.children, out)
  }
  return out
}

const nodes = tree => collect(tree).filter(item => typeof item === 'object')
const texts = tree => collect(tree).filter(item => typeof item === 'string')
function hasText(node, text) {
  return collect(node).some(item => item === text)
}
function find(tree, predicate) {
  return nodes(tree).find(predicate)
}
function byClass(tree, name) {
  return nodes(tree).filter(n => n.props.className === name)
}
function byEntry(tree, entryId) {
  return nodes(tree).find(n => n.props['data-plugin-entry'] === entryId)
}
function byData(tree, key) {
  return nodes(tree).filter(n => n.props[key] !== undefined)
}

function entry(moduleName, overrides = {}) {
  return {
    entryId: moduleName,
    moduleName,
    enabled: true,
    fiberPhase: 'active',
    ...overrides,
  }
}

const VERIFIED_VERSIONS = {
  '@slyr/dsh-grill-me': '0.2.1',
  'dsh-doublecheck': '0.9.48',
  'dsh-grill-gluon': '0.1.1',
  'dsh-swarm-hub': '0.1.0',
  'dsh-submodel': '1.3.1',
  'dsh-plugin-subscriptions': '0.11.1',
  'billion-context': '0.1.219',
  '@magic6/dsh-compaction-policy-engine': '0.5.24',
  'dsh-plugin-save-token': '2.4.1',
  'dsh-longsession': '0.0.1',
  '@chsw/dsh-lazy-tools': '2.4.0',
}

function makeProps({ entries, versions, snapshot, openPackage, listCalls }) {
  const props = {
    t: key => key,
    openPackage: openPackage ?? (() => {}),
    list: async () => {
      if (listCalls) listCalls.count += 1
      return snapshot ?? entries
    },
  }
  if (versions !== null) {
    props.versions = async () => versions ?? VERIFIED_VERSIONS
  }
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
  return { render, settle, get tree() { return tree } }
}

test('reused component shows three sections, origin labels and navigates to original package', async()=>{
  const { GroupedInventoryTab }=await loadComponent()
  const opened=[]
  const row=(name,group,origin)=>({entryId:name,moduleName:name,title:name,group,origin,enabled:true})
  const view=await mount(GroupedInventoryTab,makeProps({entries:[row('dsh-grill-gluon','grill','glue'),row('dsh-submodel','sws','patched'),row('billion-context','compression','upstream')],openPackage:n=>opened.push(n)}))
  assert.ok(hasText(view.tree,'loading'))
  const tree=await view.settle()
  assert.deepEqual(byData(tree,'data-group').map(n=>n.props['data-group']),['grill','sws','compression'])
  assert.ok(hasText(byEntry(tree,'dsh-grill-gluon'),'originGlue'))
  assert.ok(hasText(byEntry(tree,'dsh-submodel'),'originPatched'))
  byClass(byEntry(tree,'dsh-submodel'),'cardContent')[0].props.onClick()
  assert.deepEqual(opened,['dsh-submodel'])
  const toggle=byClass(find(tree,n=>n.props['data-group']==='grill'),'groupToggle')[0]
  toggle.props.onClick()
  assert.equal(byEntry(view.render(),'dsh-grill-gluon'),undefined)
})
test('permission error presents retry instead of replacing the native list',async()=>{
 const { GroupedInventoryTab }=await loadComponent()
 const view=await mount(GroupedInventoryTab,{t:k=>k,openPackage(){throw Error('must not navigate')},list:async()=>{throw Error('denied')}})
 assert.ok(hasText(await view.settle(),'retry'))
})
