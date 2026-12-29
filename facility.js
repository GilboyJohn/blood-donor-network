// Offline partner contract. Never accept names, request notes or donor IDs.
import { check, item, pick, requireScope } from './public/rules.js'
import { groups } from './public/model.js'

const fields = [
  'version', 'facility', 'group', 'sequence', 'status', 'requested',
  'fulfilled', 'urgency', 'issuedAt', 'expiresAt',
]
function instant(value) {
  const time = typeof value === 'string' ? Date.parse(value) : NaN
  check(
    Number.isFinite(time) && new Date(time).toISOString() === value,
    'Use a UTC timestamp with milliseconds.',
  )
  return time
}

export function validateSnapshot(input) {
  check(input && typeof input === 'object' && !Array.isArray(input))
  check(
    input.version === 1 && Object.keys(input).length === fields.length &&
      fields.every((key) => Object.hasOwn(input, key)),
    'Expected only the version 1 demand fields.',
  )
  const group = pick(input.group, groups)
  const status = pick(input.status, ['active', 'cancelled'])
  const urgency = pick(input.urgency, ['Routine', 'Priority', 'Urgent'])
  const { sequence, requested, fulfilled } = input
  check(Number.isSafeInteger(sequence) && sequence > 0, 'Invalid sequence.')
  check(
    Number.isInteger(requested) && requested >= 1 && requested <= 999 &&
      Number.isInteger(fulfilled) && fulfilled >= 0 && fulfilled <= requested,
    'Invalid unit counts.',
  )
  const issued = instant(input.issuedAt)
  const expires = instant(input.expiresAt)
  return { group, status, urgency, sequence, requested, fulfilled, issued, expires }
}

// Each snapshot supersedes one facility/group pair. Remember its cursor
// even after cancellation, expiry, complete fulfillment or manual edits.
export function syncDemand(state, input, user, now = Date.now()) {
  const { group, status, urgency, sequence, requested, fulfilled, issued, expires } =
    validateSnapshot(input)
  const facility = item(state.facilities, input.facility)
  requireScope(user, facility.id)
  check(user.scope === facility.id, 'Use a facility-specific credential.')
  check(issued <= now && issued < expires, 'Invalid demand window.')
  const match = (row) => row.facility === facility.id && row.group === group
  const prior = state.snapshots?.find(match)
  if (sequence === prior?.sequence) {
    check(fields.every((key) => input[key] === prior[key]), 'Conflicting replay.')
    return false
  }
  check(!prior || (sequence > prior.sequence && issued >= instant(prior.issuedAt)),
    'Stale demand sequence.')
  // Late cancellations and completed requests must still close the old row.
  const open = status === 'active' && fulfilled < requested
  check(!open || expires > now, 'This request already expired.')
  state.snapshots = (state.snapshots || []).filter((row) => !match(row))
  state.snapshots.push(Object.fromEntries(fields.map((key) => [key, input[key]])))
  state.needs = state.needs.filter((row) => !match(row))
  // Older broadcasts did not carry a facility identifier.
  state.alerts = state.alerts.filter((row) =>
    row.group !== group || (row.facility && row.facility !== facility.id),
  )
  if (open) {
    state.needs.unshift({
      facility: facility.id, group, units: requested - fulfilled, urgency,
      updated: input.issuedAt.slice(0, 10), expiresAt: input.expiresAt,
    })
  }
  return true
}
