import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { importDemand } from '../examples/import-demand.js'
import { createApp } from '../server.js'
import { open } from '../sqlite.js'
import { mkdtempSync,rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
test('partner account can only import demand for its assigned facility', async t=>{
  const dir=mkdtempSync(join(tmpdir(),'partner-')), file=join(dir,'test.sqlite')
  const server=createApp({file})
  await new Promise(r=>server.listen(0,'127.0.0.1',r))
  const db=open(file)
  t.after(async()=>{await new Promise(r=>server.close(r));db.close();rmSync(dir,{recursive:true,force:true})})
  const origin='http://127.0.0.1:'+server.address().port
  const credentials={username:'partner',password:randomUUID()}
  const r=await fetch(origin+'/api/register',{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify({...credentials,displayName:'Partner'})})
  assert.equal(r.status,200)
  db.prepare("UPDATE accounts SET role='coordinator',scope='harbor',version=version+1 WHERE username='partner'").run()
  const payload={facility:'harbor',group:'A+',units:5,urgency:'Urgent',patient:'discard-me'}
  await importDemand(origin,credentials,payload)
  const state=await (await fetch(origin+'/api/state')).json()
  assert.equal(state.needs[0].units,5)
  assert.equal(JSON.stringify(state).includes('discard-me'),false)
  await assert.rejects(importDemand(origin,credentials,{...payload,facility:'south'}))
})
