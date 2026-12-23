import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
const read = path => readFileSync(new URL(path, import.meta.url), 'utf8')
let module
runInNewContext(read('../lib/client.js'), { window: { __ModuleLoader__: { load: x => { module = x } } } })
const runtime = { Fragment: Symbol('fragment'), jsx(){}, jsxs(){} }
const required = new Set()
const plugin = module.factory(key => {
  required.add(key)
  if (key === 'react/jsx-runtime') return runtime
  if (key === 'react') return {}
  throw Error(`Unexpected client dependency ${key}`)
})
const registered = []
const topics = new Map()
const listen = (name, fn) => { topics.set(name,fn); return () => topics.delete(name) }
const opened = []
const ctx = { get(name){ return name === 'pluginNavigation' ? {openItem:id=>opened.push(id)} : undefined }, effect(fn){ fn() }, locale: { register(){}, bind(){ return k => k }, subscribe(fn){ return listen('locale',fn) } }, on: listen, remote: { $on: listen, pluginManager:{listBundles: async()=>({ok:true,value:[]}), listPlugins: async()=>({ok:true,value:[]})} }, slots: { subscribe:listen, entries(name){ assert.equal(name,'plugins.item'); return [{options:{id:'fixture-native',label:()=> 'Native fixture'}}] }, inject(name, fn){ assert.equal(name,'plugins.tab'); return fn() }, register(options, component){ registered.push({ options, component }); return ()=>{} } } }
plugin.apply(ctx)
assert.equal(registered.length, 1)
assert.equal(registered[0].options.name,'plugins.tab')
assert.equal(typeof registered[0].component,'function')
const face = registered[0].options.inject()
const items = await face.list()
assert.equal(items.length,1)
assert.equal(items[0].title,'Native fixture')
assert.equal(items[0].officialItemId,'fixture-native')
face.openOfficial(items[0].officialItemId)
assert.deepEqual(opened,['fixture-native'])
let refresh = 0
const dispose = face.subscribe(() => refresh++)
for(const event of ['plugin-manager/changed','connection/reset','plugins.item','locale']) topics.get(event)()
assert.equal(refresh,4)
dispose()
assert.equal(topics.size,0)
const styles=module.meta()?.stylesheets
assert.ok(Object.values(styles).some(x=>x.text().length > 10))
console.log('Built client registers exactly one official tab and includes stylesheet metadata')