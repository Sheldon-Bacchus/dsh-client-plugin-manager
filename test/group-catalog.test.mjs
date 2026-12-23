import test from 'node:test'
import assert from 'node:assert/strict'
import { CATEGORY_ORDER, categorizedEntries } from '../src/client/plugin-groups.ts'
import { zh, en } from '../src/client/locales.ts'
const item = (name, source, version, more={}) => ({name, source, version, enabled:true, installed:true, ...more})
test('order, all installed packages and complete translation',()=>{
  assert.deepEqual(CATEGORY_ORDER.slice(0,3),['grill','sws','compression'])
  const b=[item('dsh-longsession','',undefined),item('dsh-submodel','',undefined),item('dsh-grill-gluon','',undefined),item('not-listed','',undefined),item('dsh-doublecheck','',undefined,{installed:false})]
  assert.deepEqual(categorizedEntries(b).map(x=>x.moduleName),['dsh-grill-gluon','dsh-submodel','dsh-longsession','not-listed'])
  assert.deepEqual(Object.keys(zh).sort(),Object.keys(en).sort())
})
test('origin distinguishes upstream, patched, glue and unknown; filenames without local spec are not trusted',()=>{
  const rows=categorizedEntries([item('@slyr/dsh-grill-me','@slyr/dsh-grill-me@0.2.1','0.2.1'),item('dsh-grill-gluon','file:C:\\stage\\dsh-grill-gluon-0.1.1.tgz','0.1.1'),item('dsh-submodel','file:C:/stage/dsh-submodel-1.3.1.tgz','1.3.1',{enabled:false}),item('billion-context','https://example.invalid/billion-context-0.1.219-coexist.1.tgz','0.1.219'),item('dsh-plugin-save-token','file:C:/stage/dsh-plugin-save-token-2.4.1.tgz','2.4.1',{error:{code:'broken'}})])
  assert.deepEqual(rows.map(r=>r.origin),['upstream','glue','patched','unknown','unknown'])
  assert.equal(rows[2].enabled,false)
  assert.equal(rows[4].problem,true)
  assert.ok(rows.every(r=>!('source' in r)))
})
test('unverified versions are not labelled as previously patched',()=>{
  assert.equal(categorizedEntries([item('dsh-submodel','file:C:/stage/dsh-submodel-1.3.2.tgz','1.3.2')])[0].origin,'unknown')
})
test('unknown installed plugins stay visible and raw source specifications are not exposed',()=>{
  const [entry] = categorizedEntries([item('unknown-add-on','file:C:/private/secret.tgz','3.1.4',{meta:{title:{zh:'独立插件'}}})])
  assert.equal(entry.title,'独立插件')
  assert.equal(entry.group,'other')
  assert.equal(entry.origin,'unknown')
  assert.ok(!JSON.stringify(entry).includes('secret'))
})
test('native Installed eligibility includes official cards, except host-internal and disabled More-only cards',()=>{
 const bundles=[item('@deepseek-ai/dsh-base','',undefined,{official:true}),item('@deepseek-ai/dsh-timeline','',undefined,{official:true,enabled:false}),item('@deepseek-ai/dsh-read-aloud-bundle','',undefined,{installed:false,official:true}), item('not-installed','',undefined,{installed:false,enabled:false})]
 assert.deepEqual(categorizedEntries(bundles).map(x=>x.moduleName),['@deepseek-ai/dsh-read-aloud-bundle'])
})
test('Codex and AGY are model subscriptions; Purge is named without changing its state',()=>{
  const rows=categorizedEntries([item('dsh-codex-subscription','',undefined),item('dsh-agy-link','',undefined),item('dsh-purge-community','',undefined,{enabled:false})])
  const byName=new Map(rows.map(r=>[r.moduleName,r]))
  assert.equal(byName.get('dsh-codex-subscription').title,'Codex 订阅')
  assert.equal(byName.get('dsh-agy-link').title,'Antigravity 订阅桥接')
  assert.equal(byName.get('dsh-agy-link').group,'subscriptions')
  assert.equal(byName.get('dsh-codex-subscription').group,'subscriptions')
  assert.equal(byName.get('dsh-purge-community').title,'破甲（Purge）')
  assert.equal(byName.get('dsh-purge-community').enabled,false)
})