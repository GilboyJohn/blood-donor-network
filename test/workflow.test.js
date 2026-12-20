import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { handle } from '../api.js'
import { open } from '../sqlite.js'
import { seed, apply, project, facilityDay, shiftDay } from '../public/model.js'

const guest = { id: null, role: 'guest', staff: false, scope: '' }
const donor = { id: 'owner-one', role: 'donor', staff: false, scope: '' }
const second = { ...donor, id: 'owner-two' }
const coordinator = {
  id: 'staff-one',
  role: 'coordinator',
  staff: true,
  scope: 'harbor',
}
const other = { ...coordinator, id: 'staff-two', scope: 'ridge' }
const admin = { id: 'manager', role: 'admin', staff: true, scope: '*' }
const profile = { alias: 'Sample', group: 'O+', alerts: 'yes' }
const request = { facility: 'harbor', group: 'O+' }
const reload = (s) => JSON.parse(JSON.stringify(s))

test('guests can read public facility data only, even with legacy unowned records', () => {
  const s = seed(true)
  s.donors.push({ ...profile, owner: null, id: 'D-1010', rank: true })
  s.visits.push({ donor: 'D-1010', id: 'private-visit', facility: 'harbor' })
  for (const row of [s.facilities[0], s.needs[0], s.drives[0]])
    row.privateField = 'secret'
  const view = project(s, guest)
  assert.equal(view.facilities.length, 3)
  assert.equal(view.needs.length, 3)
  assert.equal(view.drives.length, 2)
  assert.equal(view.me, undefined)
  for (const field of ['mine', 'alerts', 'ranks', 'queue', 'scopes'])
    assert.deepEqual(view[field], [])
  assert.doesNotMatch(
    JSON.stringify(view),
    /D-1010|Sample|secret|private-visit/,
  )
  for (const user of [
    guest,
    { ...guest, id: 'visitor' },
    { ...admin, id: null },
  ])
    for (const type of [
      'profile',
      'join',
      'cancel',
      'checkin',
      'collect',
      'impact',
      'drive',
      'toggle',
      'demand',
      'broadcast',
    ])
      assert.throws(() => apply(s, type, profile, user), /Sign in/)
})

test('one private ID follows the account across devices, role and preference changes', () => {
  const s = seed(true)
  assert.throws(() => apply(s, 'join', { id: 'd1' }, donor))
  apply(s, 'profile', { ...profile, id: 'D-1234', owner: second.id }, donor)
  const first = project(s, donor).me
  assert.ok(first.id.startsWith('D-') && first.id !== 'D-1234')
  assert.equal(first.owner, undefined)
  apply(s, 'join', { id: 'd1', donor: 'D-1234', facility: 'ridge' }, donor)
  const saved = reload(s)
  const promoted = { ...coordinator, id: donor.id, username: 'renamed' }
  apply(
    saved,
    'profile',
    { ...profile, alias: 'Changed', group: 'B+' },
    promoted,
  )
  const next = project(reload(saved), { ...donor })
  assert.equal(saved.donors.length, 1)
  assert.deepEqual(next.me, { ...first, alias: 'Changed', group: 'B+' })
  assert.equal(next.mine[0].facility, 'harbor')
  assert.equal(project(saved, second).me, undefined)
  assert.deepEqual(project(saved, second).mine, [])
  assert.equal(project(saved, promoted).scopes.length, 1)
  assert.deepEqual(next.scopes, [])
  for (const user of [guest, second, coordinator, other, admin]) {
    const output = JSON.stringify(project(saved, user))
    for (const identifier of [first.id, donor.id, 'Changed', 'renamed'])
      assert.ok(!output.includes(identifier))
  }
})

test('registration requires check-in before collection, then anonymous impact', () => {
  const s = seed(true)
  apply(s, 'profile', profile, donor)
  apply(s, 'join', { id: 'd1' }, donor)
  assert.throws(() => apply(s, 'join', { id: 'd1' }, donor))
  const { id, reference } = project(s, coordinator).queue[0]
  const d = { id, review: shiftDay(facilityDay(), 30), patient: 'ignored' }
  assert.equal(project(s, donor).mine[0].reference, reference)
  assert.equal(project(s, donor).mine[0].id, undefined)
  assert.throws(() => apply(s, 'collect', d, admin))
  for (const t of ['checkin', 'collect', 'impact']) {
    for (const user of [
      other,
      donor,
      { ...coordinator, scope: '*' },
      { ...donor, staff: true, scope: 'harbor' },
    ])
      assert.throws(
        () => apply(s, t, { ...d, facility: 'ridge' }, user),
        /Record unavailable/,
      )
    if (t === 'collect') {
      assert.throws(() => apply(s, 'cancel', { id: 'd1' }, donor))
      for (const review of [facilityDay(), '2028-02-30', 'bad'])
        assert.throws(() => apply(s, t, { id, review }, coordinator))
    }
    apply(s, t, d, coordinator)
    assert.throws(() => apply(s, t, d, coordinator))
  }
  const mine = project(reload(s), { ...donor }).mine
  assert.equal(mine[0].status, 'Used')
  assert.equal(mine[0].review, d.review)
  assert.doesNotMatch(JSON.stringify(s), /ignored/)
  assert.deepEqual(project(s, second).mine, [])
  assert.equal(project(s, coordinator).queue[0].review, undefined)
  assert.deepEqual(project(s, other).queue, [])
  assert.deepEqual(project(s, second).ranks, [])
  apply(s, 'profile', { ...profile, rank: 'yes' }, donor)
  assert.deepEqual(project(s, second).ranks, [{ alias: 'Sample', count: 1 }])
  assert.deepEqual(project(s, guest).ranks, [])
  apply(s, 'profile', profile, donor)
  assert.deepEqual(project(s, second).ranks, [])
})

test('cancel and rejoin are limited to the owning account and an open drive', () => {
  const s = seed(true)
  const drive = { id: 'd1' }
  for (const user of [donor, second]) apply(s, 'profile', profile, user)
  apply(s, 'join', drive, donor)
  const original = project(s, coordinator).queue[0]
  assert.throws(() => apply(s, 'cancel', { ...drive, owner: donor.id }, second))
  assert.throws(() => apply(s, 'toggle', drive, other))
  apply(s, 'toggle', drive, coordinator)
  apply(s, 'cancel', drive, donor)
  assert.deepEqual(project(s, coordinator).queue, [])
  assert.throws(() => apply(s, 'checkin', original, coordinator))
  assert.throws(() => apply(s, 'join', drive, donor))
  apply(s, 'toggle', drive, admin)
  apply(s, 'join', drive, donor)
  apply(s, 'join', { id: 'd2' }, donor)
  assert.equal(project(s, coordinator).queue.length, 1)
  assert.equal(project(s, other).queue.length, 1)
  assert.equal(project(s, admin).queue.length, 2)
  assert.notEqual(project(s, coordinator).queue[0].id, original.id)
  assert.notEqual(
    project(s, coordinator).queue[0].reference,
    project(s, other).queue[0].reference,
  )
})

test('facility controls and demand imports accept only the assigned scope and public fields', () => {
  const s = seed(true)
  const drive = { facility: 'harbor', name: 'Pier clinic', date: facilityDay() }
  const demand = {
    ...request,
    group: 'A+',
    units: 5,
    urgency: 'Urgent',
    patient: 'ignored',
  }
  for (const user of [
    other,
    donor,
    { ...coordinator, scope: '*' },
    { ...admin, staff: false },
  ]) {
    assert.throws(() => apply(s, 'drive', drive, user))
    assert.throws(() => apply(s, 'demand', demand, user))
    assert.throws(() => apply(s, 'broadcast', request, user))
  }
  for (const units of [-1, 1.5, 1000, [3], ''])
    assert.throws(() => apply(s, 'demand', { ...demand, units }, coordinator))
  for (const name of ['D-1234', 'sample@example.invalid', '123 123 1234']) {
    assert.throws(() => apply(s, 'drive', { ...drive, name }, coordinator))
    assert.throws(() => apply(s, 'profile', { ...profile, alias: name }, donor))
  }
  const past = shiftDay(facilityDay(), -1)
  assert.throws(() => apply(s, 'drive', { ...drive, date: past }, coordinator))
  apply(s, 'drive', { ...drive, patient: 'ignored' }, coordinator)
  apply(s, 'demand', demand, coordinator)
  assert.deepEqual(
    project(s, coordinator).scopes.map((f) => f.id),
    ['harbor'],
  )
  assert.equal(project(s, guest).needs[0].units, 5)
  assert.equal(project(s, guest).drives[0].name, drive.name)
  assert.doesNotMatch(JSON.stringify(s), /ignored/)
  assert.deepEqual(s.alerts, [])
  apply(s, 'demand', { ...demand, units: 0 }, coordinator)
  assert.ok(!project(s, guest).needs.some((n) => n.units === 0))
  assert.equal(project(s, coordinator).needs[0].units, 0)
})

test('alerts reach only matching accounts opted in when sent and disappear on closure', () => {
  const s = seed(true)
  apply(s, 'profile', profile, donor)
  apply(s, 'profile', { ...profile, group: 'AB+' }, second)
  apply(s, 'broadcast', request, coordinator)
  assert.equal(project(reload(s), donor).alerts.length, 1)
  assert.deepEqual(project(s, second).alerts, [])
  apply(s, 'profile', profile, second)
  assert.deepEqual(project(s, second).alerts, [])
  apply(s, 'profile', { ...profile, alerts: 'no' }, donor)
  assert.deepEqual(project(s, donor).alerts, [])
  apply(s, 'profile', profile, donor)
  assert.deepEqual(project(s, donor).alerts, [])
  apply(s, 'broadcast', request, coordinator)
  assert.equal(project(s, second).alerts.length, 1)
  assert.equal(project(s, donor).alerts.length, 1)
  assert.deepEqual(project(s, guest).alerts, [])
  apply(s, 'demand', { ...request, units: '0', urgency: 'Urgent' }, coordinator)
  assert.throws(() => apply(s, 'broadcast', request, coordinator))
  assert.deepEqual(project(s, donor).alerts, [])
  apply(
    s,
    'demand',
    { ...request, units: '1', urgency: 'Priority' },
    coordinator,
  )
  assert.throws(() => apply(s, 'broadcast', request, coordinator))
})

test('standalone demo retains its sample admin, donor and opt-in alerts', () => {
  const s = seed()
  const demo = { ...admin, id: 'demo' }
  apply(s, 'broadcast', request, demo)
  assert.equal(project(s, demo).alerts.length, 1)
  assert.equal(project(s, demo).me.id, 'D-1038')
  assert.equal(project(s, demo).scopes.length, 3)
  assert.equal(project(s, demo).mine[0].status, 'Used')
  assert.deepEqual(project(s, demo).ranks, [{ alias: 'Sky', count: 1 }])
})

test('legacy free-text identifiers stay out of drive listings and rankings', () => {
  const s = seed()
  s.drives[0].name = 'Drive for D-1234'
  s.donors[1].alias = 'sample@example.invalid'
  for (const u of [guest, second, coordinator, admin]) {
    const view = project(s, u)
    assert.equal(view.drives[0].name, 'Blood drive')
    assert.deepEqual(view.ranks, [])
  }
})

test('SQLite restores a donor timeline on a separate login without exposing it in the public API', async (t) => {
  const db = open(':memory:')
  t.after(() => db.close())
  const origin = 'https://daloy.example'
  const env = { db, origin, ip: '127.0.0.1', pepper: randomUUID() }
  const request = async (route, values, cookie = '') => {
    const result = await handle(
      new Request(origin + '/api/' + route, {
        method: values ? 'POST' : 'GET',
        headers: { origin, cookie, 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      }),
      env,
    )
    assert.equal(result.status, 200, route)
    return {
      data: await result.json(),
      cookie: result.headers.get('set-cookie')?.split(';')[0] || cookie,
    }
  }
  const act = async (session, type, values) =>
    request(
      'action',
      { type, values, revision: session.data.revision },
      session.cookie,
    )
  const donorLogin = {
    username: 'sample-donor',
    password: randomUUID(),
    displayName: 'Fixture',
  }
  const staffLogin = {
    username: 'sample-staff',
    password: randomUUID(),
    displayName: 'Desk',
  }
  const a = await request('register', donorLogin)
  const enrolled = await act(a, 'profile', profile)
  const joined = await act(enrolled, 'join', { id: 'd1' })
  const b = await request('login', donorLogin)
  assert.notEqual(a.cookie, b.cookie)
  assert.deepEqual(b.data.me, joined.data.me)
  assert.deepEqual(b.data.mine, joined.data.mine)

  const staff = await request('register', staffLogin)
  db.prepare(
    "UPDATE accounts SET role='coordinator',scope='harbor',version=version+1 WHERE id=?",
  )
    .bind(staff.data.account.id)
    .run()
  let desk = await request('login', staffLogin)
  const visit = desk.data.queue[0]
  assert.equal(visit.reference, b.data.mine[0].reference)
  for (const type of ['checkin', 'collect', 'impact'])
    desk = await act(desk, type, {
      id: visit.id,
      review: shiftDay(facilityDay(), 20),
    })

  const publicState = (await request('state')).data
  for (const view of [publicState, desk.data]) {
    assert.deepEqual(view.mine, [])
    assert.ok(!JSON.stringify(view).includes(b.data.me.id))
    assert.ok(!JSON.stringify(view).includes(b.data.account.id))
  }
  assert.deepEqual(publicState.queue, [])
  assert.equal(
    (await request('state', undefined, a.cookie)).data.mine[0].status,
    'Used',
  )
  await request('logout', {}, a.cookie)
  assert.deepEqual((await request('state', undefined, a.cookie)).data.mine, [])
  assert.equal(
    (await request('state', undefined, b.cookie)).data.mine[0].status,
    'Used',
  )
})
