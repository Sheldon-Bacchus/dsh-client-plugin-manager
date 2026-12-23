import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
const read = path => readFileSync(new URL(path, import.meta.url), 'utf8')
const pkg = JSON.parse(read('../package.json'))
assert.equal(pkg.name, 'dsh-plugin-category-view')
assert.equal(pkg.engines.dsh, '0.3.0-rc.4')
assert.ok(pkg.dsh.client.inject.includes('@deepseek-ai/dsh-client-ui-plugin-manager'))
assert.match(read('../cordis.patch.yml'), /name: dsh-plugin-category-view/)
let browserModule
runInNewContext(read('../lib/client.js'), { window: { __ModuleLoader__: { load: value => { browserModule = value } } } })
assert.equal(browserModule?.id, pkg.name)
assert.equal(typeof browserModule?.factory, 'function')
assert.doesNotMatch(read('../lib/client.js'), /(?:[a-z]:[\\/](?:Users|Temp)[\\/])/i)
assert.equal(Object.keys(pkg.dependencies ?? {}).length, 0)
console.log('Package and browser module contract passed')