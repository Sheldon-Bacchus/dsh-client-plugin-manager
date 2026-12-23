import { build } from 'esbuild'
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
const root = fileURLToPath(new URL('../', import.meta.url))
const { name } = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
const { outputFiles } = await build({ absWorkingDir: root, entryPoints: ['src/client/index.ts'], outfile: 'lib/client.js', bundle: true, write: false, platform: 'browser', format: 'cjs', target: 'es2022', packages: 'external', jsx: 'automatic', tsconfigRaw: { compilerOptions: { useDefineForClassFields: true } }, legalComments: 'inline' })
const js = outputFiles.find(file => file.path.endsWith('.js'))
if (!js) throw new Error('Missing browser bundle')
const stylesheets = outputFiles.filter(file => file.path.endsWith('.css')).map(file => `${JSON.stringify(name + '/inventory.css')}:{text:()=>${JSON.stringify(file.text)}}`).join(',')
const wrapper = `window.__ModuleLoader__.load({id:${JSON.stringify(name)},factory:(require)=>{const module={exports:{}};${js.text}
return module.exports},meta:()=>({stylesheets:{${stylesheets}}})});
`
await writeFile(new URL('../lib/client.js', import.meta.url), wrapper)