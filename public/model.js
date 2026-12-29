import {
  str,
  num,
  check,
  pick,
  day,
  item,
  allowed,
  requireScope,
  id,
} from './rules.js'

export const groups = ['O+', 'O−', 'A+', 'A−', 'B+', 'B−', 'AB+', 'AB−']
const iso = (n) =>
  new Date(Date.now() + 86400000 * n).toISOString().slice(0, 10)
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
const live = (row, now) => !row.expiresAt || Date.parse(row.expiresAt) > now
export function project(s, u, now = Date.now()) {
  const me = s.donors.find((x) => x.owner === u.id),
    can = (x) => allowed(u, x.facility)
  const ranks = s.donors
    .filter((d) => d.rank)
    .map((d) => ({
      alias: d.alias,
      count: s.visits.filter((v) => v.donor === d.id && collected(v)).length,
    }))
    .sort((a, b) => b.count - a.count)
  return {
    revision: s.revision,
    staff: u.staff,
    facilities: s.facilities,
    scopes: s.facilities.filter((f) => allowed(u, f.id)),
    needs: s.needs.filter((n) => live(n, now)),
    drives: s.drives,
    me,
    ranks,
    mine: s.visits.filter((v) => v.donor === me?.id),
    queue: s.visits.filter(can),
    alerts: me?.alerts
      ? s.alerts.filter((a) => a.group === me.group && live(a, now)).slice(0, 8)
      : [],
  }
}
export function apply(s, t, d, u) {
  const me = s.donors.find((x) => x.owner === u.id)
  if (t === 'profile') {
    const next = {
      alias: str(d.alias, 36),
      group: pick(d.group, groups),
      rank: d.rank === 'yes',
      alerts: d.alerts === 'yes',
    }
    if (me) Object.assign(me, next)
    else
      s.donors.push({
        ...next,
        id: 'D-' + id().slice(0, 12).toUpperCase(),
        owner: u.id,
      })
    return
  }
  if (t === 'join') {
    check(me, 'Create a donor ID before registering.')
    const drive = item(s.drives, d.id)
    check(drive.open, 'Registration is closed.')
    check(
      !s.visits.some((v) => v.drive === drive.id && v.donor === me.id),
      'Already registered.',
    )
    s.visits.unshift({
      id: id(),
      donor: me.id,
      drive: drive.id,
      facility: drive.facility,
      date: drive.date,
      status: 'Registered',
    })
    return
  }
  if (['checkin', 'collect', 'impact'].includes(t)) {
    const v = item(s.visits, d.id)
    requireScope(u, v.facility)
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
    const event = item(s.drives, d.id)
    requireScope(u, event.facility)
    event.open = !event.open
    return
  }
  const facility = item(s.facilities, d.facility)
  requireScope(u, facility.id)
  if (t === 'drive') {
    s.drives.unshift({
      id: id(),
      name: str(d.name),
      facility: facility.id,
      date: day(d.date),
      open: true,
    })
    return
  }
  check(t === 'demand' || t === 'broadcast')
  const group = pick(d.group, groups)
  const need = s.needs.find(
    (x) => x.facility === facility.id && x.group === group,
  )
  if (t === 'demand') {
    const fields = {
      facility: facility.id,
      group,
      units: num(d.units, 0, 999),
      urgency: pick(d.urgency, ['Routine', 'Priority', 'Urgent']),
      updated: iso(0),
    }
    s.alerts = s.alerts.filter((a) => a.facility !== facility.id || a.group !== group)
    if (need) s.needs[s.needs.indexOf(need)] = fields
    else s.needs.unshift(fields)
  } else {
    check(
      need?.units > 0 && need.urgency === 'Urgent' && live(need, Date.now()),
      'Only open urgent requests can be broadcast.',
    )
    s.alerts.unshift({
      id: id(),
      facility: facility.id,
      expiresAt: need.expiresAt,
      group,
      message:
        facility.name +
        ' requested ' +
        need.units +
        ' units of ' +
        group +
        ' on ' +
        iso(0) +
        '. Contact the facility before visiting.',
    })
  }
}
