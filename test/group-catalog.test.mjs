import test from 'node:test'
import assert from 'node:assert/strict'
import { CATEGORY_ORDER, categorizedEntries } from '../src/client/plugin-groups.ts'
import { zh, en } from '../src/client/locales.ts'
const item = (name, source, version, more={}) => ({name, source, version, enabled:true, installed:true, ...more})
test('order, only known installed packages and complete translation',()=>{
  assert.deepEqual(CATEGORY_ORDER,['grill','sws','compression'])
  const b=[item('dsh-longsession','',undefined),item('dsh-submodel','',undefined),item('dsh-grill-gluon','',undefined),item('not-listed','',undefined),item('dsh-doublecheck','',undefined,{installed:false})]
  assert.deepEqual(categorizedEntries(b).map(x=>x.moduleName),['dsh-grill-gluon','dsh-submodel','dsh-longsession'])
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