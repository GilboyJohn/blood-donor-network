import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { createApp } from '../server.js'
import { importDemand } from '../examples/import-demand.js'
import { apply, seed, project } from '../public/model.js'
import { syncDemand } from '../facility.js'
import fixture from '../examples/demand-v1.json' with { type: 'json' }

const user = { staff: true, scope: 'harbor' }
const donor = { id: 'demo', staff: false }
const now = Date.parse(fixture.issuedAt)
const change = (seq, fields = {}) => ({ ...fixture, sequence: seq, ...fields })
const harbor = (s, at = now) =>
  project(s, donor, at).needs.find((row) => row.facility === 'harbor')

test('partial supply, retries and late corrections do not alter donor history', () => {
  const state = seed()
  const timeline = structuredClone(project(state, donor).mine)
  assert.equal(syncDemand(state, fixture, user, now), true)
  assert.equal(harbor(state).units, 5)
  assert.equal(syncDemand(state, fixture, user, now), false)
  assert.throws(() => syncDemand(state, change(1, { fulfilled: 5 }), user, now))
  syncDemand(state, change(2, { fulfilled: 2 }), user, now)
  assert.equal(harbor(state).units, 6)
  syncDemand(state, change(3, { fulfilled: 8 }), user, now)
  assert.equal(harbor(state), undefined)
  assert.deepEqual(project(state, donor).mine, timeline)
  assert.equal(project(state, donor).snapshots, undefined)
})

test('offline recovery accepts a newer complete snapshot, never an old replay', () => {
  const state = seed()
  const expiry = Date.parse(fixture.expiresAt)
  syncDemand(state, fixture, user, now)
  assert.equal(harbor(state, expiry), undefined)
  assert.throws(() => syncDemand(state, change(2), user, expiry))
  syncDemand(state, change(4, { status: 'cancelled' }), user, expiry)
  assert.throws(() => syncDemand(state, change(3), user, now))
  assert.equal(harbor(state), undefined)
  syncDemand(state, change(7, {
    issuedAt: fixture.expiresAt, expiresAt: new Date(expiry + 50000).toISOString(),
  }), user, expiry)
  assert.equal(harbor(state, expiry).units, 5)
})

test('rejects unscoped, extra, malformed and stale fields without persisting them', () => {
  const state = seed()
  const before = structuredClone(state)
  for (const scope of ['*', 'ridge', ''])
    assert.throws(() => syncDemand(state, fixture, { staff: true, scope }, now))
  for (const patch of [
    { recipient: 'fictional' }, { version: 2 }, { requested: 0 },
    { fulfilled: 9 }, { sequence: '4' }, { issuedAt: '2025-01-02' },
    { issuedAt: '2025-02-30T02:00:00.000Z' }, { group: 'O' },
    { expiresAt: fixture.issuedAt }, { status: 'delayed' },
  ]) assert.throws(() => syncDemand(state, change(1, patch), user, now))
  assert.deepEqual(state, before)
})

test('expired and cancelled requests cannot leave a matching alert', () => {
  const s = seed()
  const active = change(1, {
    issuedAt: new Date(Date.now() - 1000).toISOString(),
    expiresAt: new Date(Date.now() + 60000).toISOString(),
  })
  syncDemand(s, active, user)
  apply(s, 'broadcast', active, user)
  assert.equal(project(s, donor).alerts.length, 1)
  assert.equal(project(s, donor, Date.parse(active.expiresAt)).alerts.length, 0)
  syncDemand(s, { ...active, sequence: 2, status: 'cancelled' }, user)
  assert.equal(project(s, donor).alerts.length, 0)
  assert.throws(() => apply(s, 'broadcast', active, user))
})

test('local HTTP sandbox retries once without duplicating a write', async (t) => {
  const key = randomUUID()
  const server = createApp({ shared: true, keys: { harbor: key } })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  t.after(() => server.close())
  const origin = 'http://127.0.0.1:' + server.address().port
  const active = change(1, {
    issuedAt: new Date(Date.now() - 1000).toISOString(),
    expiresAt: new Date(Date.now() + 60000).toISOString(),
  })
  await importDemand(origin, key, active)
  await importDemand(origin, key, active)
  const view = await (await fetch(origin + '/api/state')).json()
  assert.equal(view.revision, 1)
  assert.equal(view.needs.find((n) => n.facility === 'harbor').units, 5)
  assert.deepEqual(view.mine, [])
  assert.equal(view.snapshots, undefined)
})
