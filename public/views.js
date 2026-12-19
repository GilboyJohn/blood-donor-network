import {
  ui,
  save,
  e,
  icon,
  btn,
  link,
  input,
  select,
  form,
  empty,
  tag,
  date,
  today,
  modal,
  notify,
  act,
  go,
  draw,
  signIn,
} from './app.js'

import { groups } from './model.js'
import { coast } from './art.js'
export const labels = () => [
  'Demand map',
  'Drives',
  'Donor ID',
  'Impact',
  'Partners',
]
const facility = (id) => ui.data.facilities.find((x) => x.id === id)
const fields = () =>
  select(
    'Facility',
    'facility',
    ui.data.scopes.map((x) => [x.id, x.name]),
  )
const stat = (n) => `<span class="type">${e(n)}</span>`
const checkOpt = (text, name, v) =>
  select(
    text,
    name,
    [
      ['no', 'No'],
      ['yes', 'Yes'],
    ],
    v ? 'yes' : 'no',
  )
export function render() {
  const { needs, me, drives, mine, queue, alerts, ranks, scopes } = ui.data
  const active = needs.filter(
    (x) => x.units > 0 && (!ui.filter.group || x.group === ui.filter.group),
  )
  const collected = mine
    .filter((v) => v.review)
    .sort((a, b) => b.date.localeCompare(a.date))
  const next = collected[0]?.review
  const menu = `<div class="between"><h1>Blood demand</h1>${select('Blood type', 'groupFilter', [['', 'All types'], ...groups], ui.filter.group)}</div>`
  const updates = alerts.length
    ? `<div class="alert">${icon('bell')} ${e(alerts[0].message)}</div>`
    : ''
  if (!ui.page)
    return `<div class="stack">${menu}${updates}<div class="split coast"><div class="stack"><div class="chart">${coast(active.map((v) => ({ ...facility(v.facility), ...v })))}</div><div class="between"><small>Illustrative map of Davao · Sample facilities</small>${tag(ui.shared ? 'Updates every 5s' : 'Device demo')}</div></div>
 <section class="stack"><div class="between"><h2>Open requests</h2><strong>${active.reduce((n, a) => n + a.units, 0)} units</strong></div>
 <div>${active.map((n) => `<button class="need" data-do="detail" data-id="${n.facility}|${n.group}">${stat(n.group)}<span><strong>${e(facility(n.facility).name)}</strong><small>${n.units} units · ${n.urgency}</small></span>${icon('chevron-right')}</button>`).join('') || empty('No requests for that type. Try All types.')}</div>
 <div class="donor"><div class="between">${icon('droplet', 30)}${me ? e(me.id) : 'Daloy'}</div><h2>${me ? e(me.alias) + ' · ' + me.group : 'Get a donor ID'}</h2>${link(me ? 'View my ID' : 'Create my ID', 2, 'secondary', 'contact')}</div></section></div></div>`
  if (ui.page === 1)
    return `<div class="stack"><h1>Blood drives</h1><p>Register here, then present your donor ID at the check-in desk. A clinician makes the donation decision.</p>${drives.map((x) => `<article class="panel between"><div class="stack tight"><h2>${e(x.name)}</h2><p>${date(x.date)} · ${e(facility(x.facility).name)}</p></div>${mine.some((v) => v.drive === x.id) ? tag(mine.find((v) => v.drive === x.id).status) : x.open ? (me ? btn('Register', 'join', x.id) : link('Create donor ID', 2)) : tag('Closed')}</article>`).join('')}</div>`
  if (ui.page === 2)
    return `<div class="grid"><section class="stack"><h1>Digital donor ID</h1>${me ? `<div class="donor"><div class="between">${icon('droplet', 48)}<strong>${me.group}</strong></div><h2>${e(me.alias)}</h2><strong>${e(me.id)}</strong><small>Self-reported type · For check-in only</small></div>` : ''}<p>Keep this ID private. Use an alias for the voluntary ranking.</p>${updates}</section>
 <section class="panel">${form('profile', input('Display alias', 'alias', 'text', me?.alias, 'required maxlength="36"') + select('Self-reported blood group', 'group', groups, me?.group) + checkOpt('Receive matching in-app alerts', 'alerts', me?.alerts) + checkOpt('Show my alias in rankings', 'rank', me?.rank), me ? 'Update preferences' : 'Create donor ID')}</section></div>`
  if (ui.page === 3)
    return `<div class="stack"><h1>My impact</h1>${updates}<div class="grid"><section class="stack"><div class="donor"><h2>${collected.length} recorded donation${collected.length === 1 ? '' : 's'}</h2><p>${next ? Math.max(0, Math.ceil((Date.parse(next) - Date.parse(today())) / 86400000)) + ' days until review · ' + date(next) : 'No review date yet'}</p><small>This reminder does not determine eligibility. The collection team must screen you.</small></div>
 <h2>Donation timeline</h2>${mine.map((v) => `<div class="item"><div><strong>${v.status === 'Used' ? 'Your donation helped a recipient.' : e(v.status)}</strong><p>${date(v.date)} · ${e(facility(v.facility).name)}</p></div>${icon('heart-pulse')}</div>`).join('') || empty('Join a drive to start your timeline.')}</section>
 <section class="panel stack"><h2>Milestones</h2>${[1, 3, 5, 10].map((n) => `<div class="between">${icon(n <= collected.length ? 'award' : 'timer')} ${n} donation${n === 1 ? '' : 's'} ${tag(n <= collected.length ? 'Earned' : n - collected.length + ' to go')}</div>`).join('')}<h2>Voluntary rankings</h2>${ranks.map((r, i) => `<p>${i + 1}. ${e(r.alias)} · ${r.count}</p>`).join('') || empty('No donors have opted in.')}</section></div></div>`
  if (!scopes.length)
    return `<h1>Partner desk</h1><p>Only assigned facility staff can manage drives.</p>${btn('Staff sign in', 'login')}`
  return `<div class="stack"><div class="between"><h1>Partner desk</h1><div class="row">${btn('New drive', 'new', '', 'secondary', 'plus')}${btn('Update demand', 'update', '', 'primary', 'activity')}</div></div><p>Practice with fictional facilities. Broadcasts appear inside matching opt-in donor accounts only.</p>
 <div class="grid"><section class="panel stack"><h2>Drive registry</h2>${drives
   .filter((x) => scopes.some((y) => y.id === x.facility))
   .map(
     (x) =>
       `<div class="between"><strong>${e(x.name)}</strong>${btn(x.open ? 'Close registration' : 'Reopen', 'toggle', x.id, 'secondary')}</div>`,
   )
   .join('')}
 <h2>Check-in queue</h2>${queue.map((v) => `<div class="item"><div><strong>${e(v.donor)} · ${e(v.status)}</strong><p>${e(drives.find((x) => x.id === v.drive)?.name || 'Previous drive')} · ${date(v.date)}</p></div>${v.status === 'Used' ? tag('Impact sent') : v.status === 'Collected' ? btn('Confirm use', 'impact', v.id) : v.status === 'Registered' ? btn('Check in', 'checkin', v.id) : btn('Record donation', 'collect', v.id)}</div>`).join('') || empty('Register from Drives to see a check-in.')}</section>
 <section class="panel"><h2>Facility requests</h2>${needs
   .filter((n) => scopes.some((x) => x.id === n.facility))
   .map(
     (n) =>
       `<div class="item"><div>${e(facility(n.facility).name)}<p>${n.units} units · ${n.group} · ${n.urgency}</p></div>${n.units && n.urgency === 'Urgent' ? btn('Broadcast', 'broadcast', n.facility + '|' + n.group, 'secondary', 'bell') : ''}</div>`,
   )
   .join('')}</section></div></div>`
}
export function change(el) {
  if (el.name === 'groupFilter') {
    ui.filter.group = el.value
    draw(true)
  }
}
export async function click(t, id) {
  const [f, g] = id.split('|')
  if (t === 'detail') {
    const n = ui.data.needs.find((x) => x.group === g && x.facility === f)
    return modal(
      facility(f).name,
      `<p>${n.units} units of ${g} requested · ${n.urgency}</p><p>Updated ${date(n.updated)}. This is a fictional request.</p>${link('Browse drives', 1)}`,
    )
  }
  if (t === 'new')
    return modal(
      'Schedule drive',
      form(
        'drive',
        fields() +
          input('Drive name', 'name') +
          input('Date', 'date', 'date', today()),
        'Save drive',
      ),
    )
  if (t === 'update')
    return modal(
      'Update demand',
      form(
        'demand',
        fields() +
          select('Blood type', 'group', groups) +
          input(
            'Units needed (0 closes request)',
            'units',
            'number',
            '1',
            'required min="0" max="999"',
          ) +
          select('Priority', 'urgency', ['Routine', 'Priority', 'Urgent']),
        'Save request',
      ),
    )
  if (t === 'collect')
    return modal(
      'Record donation',
      form(
        t,
        input('Next review date set by staff', 'review', 'date'),
        'Confirm collection',
        id,
      ),
    )
  if (t === 'impact')
    return modal(
      'Confirm anonymous impact',
      form(
        t,
        '<p>Confirm that the facility reported use. The donor sees no recipient details.</p>',
        'Confirm use',
        id,
      ),
    )
  if (t === 'broadcast')
    return modal(
      'Emergency broadcast',
      form(
        t,
        `<p>Notify opted-in ${e(g)} donors in the app about ${e(facility(f).name)}?</p>`,
        'Send in-app alert',
        id,
      ),
    )
  if (['join', 'checkin', 'toggle'].includes(t))
    await act(t, { id }, t === 'join' ? 'Registration saved' : 'Drive updated')
}
export async function submit(t, d, id) {
  if (t === 'broadcast') [d.facility, d.group] = id.split('|')
  await act(
    t,
    { ...d, id },
    t === 'broadcast' ? 'In-app alert posted' : 'Saved',
  )
}
