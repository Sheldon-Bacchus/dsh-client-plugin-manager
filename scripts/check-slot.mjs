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
  if (key === 'react' || key.startsWith('@deepseek-ai/dsh-client-ui-primitives')) return {}
  throw Error(`Unexpected client dependency ${key}`)
})
const registered = []
const ctx = { effect(fn){ fn() }, locale: { register(){}, bind(){ return k => k } }, remote: { pluginManager:{listBundles: async()=>({ok:true,value:[]})} }, slots: { inject(name, fn){ assert.equal(name,'plugins.tab'); return fn() }, register(options, component){ registered.push({ options, component }); return ()=>{} } } }
plugin.apply(ctx)
assert.equal(registered.length, 1)
assert.equal(registered[0].options.name,'plugins.tab')
assert.equal(typeof registered[0].component,'function')
const styles=module.meta()?.stylesheets
assert.ok(Object.values(styles).some(x=>x.text().length > 10))
console.log('Built client registers exactly one official tab and includes stylesheet metadata')