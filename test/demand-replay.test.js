import { test } from 'node:test'
import assert from 'node:assert/strict'
import { apply, seed } from '../public/model.js'
import { Invalid } from '../public/rules.js'

const desk = { id: 'desk', role: 'coordinator', scope: 'harbor', staff: true }
const request = { facility: desk.scope, group: 'A+', urgency: 'Urgent' }
const matches = (n) => n.facility === request.facility && n.group === request.group

test('duplicate updates and partial fulfillment replace a single demand record', () => {
  let s = seed(true)
  const unrelated = structuredClone(s.needs.filter((n) => !matches(n)))
  for (const units of [7, 7, 3, 3, 0, 0]) {
    apply(s, 'demand', { ...request, units }, desk)
    // Recreate the model between updates to simulate resuming a saved trial.
    s = JSON.parse(JSON.stringify(s))
    assert.deepEqual(s.needs.filter(matches).map((n) => n.units), [units])
    assert.deepEqual(s.needs.filter((n) => !matches(n)), unrelated)
  }
  assert.throws(() => apply(s, 'broadcast', request, desk), Invalid)
  assert.deepEqual(s.alerts, [])
})

test('invalid corrections preserve the last valid demand and urgency', () => {
  const s = seed(true)
  apply(s, 'demand', { ...request, units: 4 }, desk)
  const before = structuredClone(s)
  for (const change of [{ units: -1 }, { units: '1.5' }, { units: 1000 }, { urgency: 'Unknown' }]) {
    const payload = { ...request, units: 2, ...change }
    assert.throws(() => apply(s, 'demand', payload, desk), Invalid)
    assert.deepEqual(s, before)
  }
  apply(s, 'demand', { ...request, units: 4, urgency: 'Routine' }, desk)
  assert.throws(() => apply(s, 'broadcast', request, desk), Invalid)
  assert.equal(s.alerts.length, 0)
})
