import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { importDemand } from '../examples/import-demand.js'
import { createApp } from '../server.js'
test('a partner changes only its own demand and never uploads a patient record', async (t) => {
  const key = randomUUID(),
    server = createApp({ shared: true, keys: { harbor: key } })
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  t.after(() => server.close())
  const origin = 'http://127.0.0.1:' + server.address().port
  const payload = {
    facility: 'harbor',
    group: 'A+',
    units: 5,
    urgency: 'Urgent',
    patient: 'discard-me',
  }
  await importDemand(origin, key, payload)
  const state = await (await fetch(origin + '/api/state')).json()
  assert.equal(state.needs[0].units, 5)
  assert.equal(JSON.stringify(state).includes('discard-me'), false)
  await assert.rejects(
    importDemand(origin, key, { ...payload, facility: 'south' }),
  )
})
