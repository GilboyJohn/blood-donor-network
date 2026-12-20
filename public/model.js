import { str, num, check, pick, day, item, id } from './rules.js'

export const groups = ['O+', 'O−', 'A+', 'A−', 'B+', 'B−', 'AB+', 'AB−']
// Drive schedules and review reminders use Davao calendar days on every device.
const calendar = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Manila',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})
export const facilityDay = () => calendar.format(Date.now())
export function shiftDay(value, days) {
  if (globalThis.Temporal?.PlainDate)
    return Temporal.PlainDate.from(value).add({ days }).toString()
  // UTC here is only a day index for ISO dates, never a local timestamp.
  const date = new Date(value)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}
const iso = (days) => shiftDay(facilityDay(), days)
export const seed = (shared = false) => ({
  facilities: [
    ['harbor', 'Harbor Community Hospital', 'Hospital', 312, 191],
    ['ridge', 'Ridge Blood Center', 'Blood bank', 198, 95],
    ['south', 'South District Hospital', 'Hospital', 135, 289],
  ].map(([id, name, kind, x, y]) => ({ id, name, kind, x, y })),
  needs: [
    ['harbor', 'O+', 8, 'Urgent'],
    ['ridge', 'A−', 4, 'Priority'],
    ['south', 'B+', 3, 'Routine'],
  ].map(([facility, group, units, urgency]) => ({
    facility,
    group,
    units,
    urgency,
    updated: iso(0),
  })),
  drives: [
    {
      id: 'd1',
      name: 'Waterfront blood drive',
      facility: 'harbor',
      date: iso(0),
      open: true,
    },
    {
      id: 'd2',
      name: 'North park mobile clinic',
      facility: 'ridge',
      date: iso(5),
      open: true,
    },
  ],
  donors: shared
    ? []
    : [
        {
          id: 'D-1038',
          owner: 'demo',
          alias: 'Sample donor',
          group: 'O+',
          alerts: true,
          rank: false,
        },
        {
          id: 'D-1089',
          owner: 'sample',
          alias: 'Sky',
          group: 'B+',
          alerts: false,
          rank: true,
        },
      ],
  visits: shared
    ? []
    : [
        {
          id: 'v1',
          donor: 'D-1038',
          drive: 'past',
          facility: 'harbor',
          date: iso(-114),
          status: 'Used',
          review: iso(-22),
        },
        {
          id: 'v2',
          donor: 'D-1089',
          drive: 'past2',
          facility: 'south',
          date: iso(-68),
          status: 'Collected',
          review: iso(25),
        },
      ],
  alerts: [],
})
const collected = (v) => ['Collected', 'Used'].includes(v.status)

function access(s, u) {
  // Shared accounts are resolved by the server. Never derive ownership or
  // scope from form fields. The standalone demo supplies a sample admin.
  const signedIn =
    Boolean(u.id) && ['donor', 'coordinator', 'admin'].includes(u.role)
  const scopes = s.facilities.filter(
    (f) =>
      signedIn &&
      u.staff === true &&
      ((u.role === 'admin' && u.scope === '*') ||
        (u.role === 'coordinator' && u.scope === f.id)),
  )
  const can = (facility) => scopes.some((f) => f.id === facility)
  const me = signedIn ? s.donors.find((d) => d.owner === u.id) : undefined
  return { signedIn, me, scopes, can }
}

// Apply the same guard to older free-text labels when reading stored data.
const hasIdentifier = (text) =>
  /@|\bD-[\da-f-]{4,}\b|\b[\da-f]{8}-[\da-f-]{27}\b|(?:\d[ .()-]*){7}/i.test(
    text,
  )
const facilityInfo = ({ id, name, kind, x, y }) => ({ id, name, kind, x, y })
const driveInfo = ({ id, name, facility, date, open }) => ({
  id,
  name: hasIdentifier(name) ? 'Blood drive' : name,
  facility,
  date,
  open,
})
const demandInfo = ({ facility, group, units, urgency, updated }) => ({
  facility,
  group,
  units,
  urgency,
  updated,
})

// A check-in reference identifies just one visit, never the account or donor.
function visitInfo({ id, drive, facility, date, status }) {
  return {
    drive,
    facility,
    date,
    status,
    reference: id.slice(0, 8).toUpperCase(),
  }
}

function rankings(s) {
  const counts = new Map()
  for (const v of s.visits)
    if (collected(v)) counts.set(v.donor, (counts.get(v.donor) || 0) + 1)
  return s.donors
    .filter((d) => d.rank === true && !hasIdentifier(d.alias))
    .map((d) => ({ alias: d.alias, count: counts.get(d.id) || 0 }))
    .sort((a, b) => b.count - a.count)
}

function notices(s, me) {
  if (!me?.alerts) return []
  return s.alerts
    .filter((a) => a.group === me.group && a.sequence > (me.alertsAfter || 0))
    .map((a) => ({
      id: a.id,
      message:
        item(s.facilities, a.facility).name +
        ' requested ' +
        a.units +
        (a.units === 1 ? ' unit' : ' units') +
        ' of ' +
        a.group +
        ' on ' +
        a.date +
        '. Contact the facility before visiting.',
    }))
}

export function project(s, u) {
  const { signedIn, me, scopes, can } = access(s, u)
  return {
    revision: s.revision,
    staff: scopes.length > 0,
    facilities: s.facilities.map(facilityInfo),
    scopes: scopes.map(facilityInfo),
    needs: s.needs
      .filter((n) => n.units > 0 || can(n.facility))
      .map(demandInfo),
    drives: s.drives.map(driveInfo),
    me: me && {
      id: me.id,
      alias: me.alias,
      group: me.group,
      alerts: me.alerts,
      rank: me.rank,
    },
    ranks: signedIn ? rankings(s) : [],
    mine: me
      ? s.visits
          .filter((v) => v.donor === me.id)
          .map((v) => ({ ...visitInfo(v), review: v.review }))
      : [],
    queue: scopes.length
      ? s.visits
          .filter((v) => can(v.facility))
          .map((v) => ({ ...visitInfo(v), id: v.id }))
      : [],
    alerts: notices(s, me),
  }
}

function donorId(s) {
  let code
  do {
    code = 'D-' + id().replaceAll('-', '').slice(0, 16).toUpperCase()
  } while (s.donors.some((d) => d.id === code))
  return code
}

function publicText(value, max) {
  const text = str(value, max)
  check(
    !hasIdentifier(text),
    'Use a fictional name without contact details or IDs.',
  )
  return text
}

export function apply(s, t, d, u) {
  const { signedIn, me, can } = access(s, u)
  check(signedIn, 'Sign in to continue.')
  if (t === 'profile') {
    const next = {
      alias: publicText(d.alias, 36),
      group: pick(d.group, groups),
      rank: d.rank === 'yes',
      alerts: d.alerts === 'yes',
    }
    // A new opt-in (including a type change) only receives future notices.
    if (!me?.alerts || !next.alerts || me.group !== next.group)
      next.alertsAfter = s.alertSequence || 0
    if (me) Object.assign(me, next)
    else
      s.donors.push({
        ...next,
        id: donorId(s),
        owner: u.id,
      })
    return
  }
  if (t === 'cancel') {
    const index = s.visits.findIndex(
      (v) =>
        me &&
        v.drive === d.id &&
        v.donor === me.id &&
        v.status === 'Registered',
    )
    check(
      index >= 0,
      'Only your own registration can be canceled before check-in.',
    )
    s.visits.splice(index, 1)
    return
  }
  if (t === 'join') {
    check(me, 'Create a donor ID before registering.')
    const drive = item(s.drives, d.id)
    check(drive.open && drive.date >= facilityDay(), 'Registration is closed.')
    check(
      !s.visits.some((v) => v.drive === drive.id && v.donor === me.id),
      'Already registered.',
    )
    let visitId
    do {
      visitId = id()
    } while (s.visits.some((v) => v.id.slice(0, 8) === visitId.slice(0, 8)))
    s.visits.unshift({
      id: visitId,
      donor: me.id,
      drive: drive.id,
      facility: drive.facility,
      date: drive.date,
      status: 'Registered',
    })
    return
  }
  const scoped = (list) =>
    item(
      list.filter((x) => can(x.facility)),
      d.id,
    )
  if (['checkin', 'collect', 'impact'].includes(t)) {
    const v = scoped(s.visits)
    if (t === 'checkin') {
      check(v.status === 'Registered')
      v.status = 'Checked in'
    }
    if (t === 'collect') {
      check(v.status === 'Checked in', 'Check in at the drive first.')
      check(day(d.review) > v.date, 'Review date must follow collection.')
      v.review = d.review
      v.status = 'Collected'
    }
    if (t === 'impact') {
      check(v.status === 'Collected')
      v.status = 'Used'
    }
    return
  }
  if (t === 'toggle') {
    const event = scoped(s.drives)
    check(event.date >= facilityDay(), 'This drive has ended.')
    event.open = !event.open
    return
  }
  check(can(d.facility), 'Choose an assigned facility.')
  const facility = item(s.facilities, d.facility)
  if (t === 'drive') {
    const date = day(d.date)
    check(date >= facilityDay(), 'Choose today or a future drive date.')
    s.drives.unshift({
      id: id(),
      name: publicText(d.name, 80),
      facility: facility.id,
      date,
      open: true,
    })
    return
  }
  check(t === 'demand' || t === 'broadcast')
  const group = pick(d.group, groups)
  const matches = (x) => x.facility === facility.id && x.group === group
  const need = s.needs.find(matches)
  if (t === 'demand') {
    check(
      ['number', 'string'].includes(typeof d.units),
      'Enter a whole number of units.',
    )
    const fields = {
      facility: facility.id,
      group,
      units: num(d.units, 0, 999),
      urgency: pick(d.urgency, ['Routine', 'Priority', 'Urgent']),
      updated: iso(0),
    }
    if (need?.units !== fields.units || need?.urgency !== fields.urgency)
      s.alerts = s.alerts.filter((a) => !matches(a))
    if (need) Object.assign(need, fields)
    else s.needs.unshift(fields)
  } else {
    check(
      need?.units > 0 && need.urgency === 'Urgent',
      'Only open urgent requests can be broadcast.',
    )
    s.alertSequence = (s.alertSequence || 0) + 1
    s.alerts = s.alerts.filter((a) => !matches(a))
    s.alerts.unshift({
      id: id(),
      sequence: s.alertSequence,
      facility: facility.id,
      group,
      units: need.units,
      date: facilityDay(),
    })
  }
}
