import { test } from 'node:test'
import assert from 'node:assert/strict'
import { seed, apply, project } from '../public/model.js'
const admin = { id: 'demo', staff: true, scope: '*' },
  guest = { id: 'visitor', staff: false },
  other = { id: 'other', staff: true, scope: 'unrelated' }
test('registration requires check-in before collection, then anonymous impact', () => {
  const s = seed(true)
  apply(s, 'profile', { alias: 'Sample', group: 'O+', alerts: 'yes' }, guest)
  apply(s, 'join', { id: 'd1' }, guest)
  assert.throws(() => apply(s, 'join', { id: 'd1' }, guest))
  const d = { id: s.visits[0].id, review: '2099-01-01' }
  assert.throws(() => apply(s, 'collect', d, admin))
  assert.throws(() => apply(s, 'checkin', d, other))
  for (const t of ['checkin', 'collect', 'impact']) apply(s, t, d, admin)
  assert.equal(project(s, guest).mine[0].status, 'Used')
  assert.deepEqual(project(s, other).queue, [])
  assert.equal(project(s, other).me, undefined)
  assert.equal(project(s, guest).ranks.length, 0)
})
test('emergencies respect opt-in and scope', () => {
  const s = seed(),
    d = { facility: 'harbor', group: 'O+' }
  assert.throws(() => apply(s, 'broadcast', d, other))
  apply(s, 'broadcast', d, admin)
  assert.equal(project(s, admin).alerts.length, 1)
  assert.equal(project(s, guest).alerts.length, 0)
  apply(s, 'demand', { ...d, units: '0', urgency: 'Urgent' }, admin)
  assert.throws(() => apply(s, 'broadcast', d, admin))
})
