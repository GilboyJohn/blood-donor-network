import {
  ui,
  e,
  icon,
  btn,
  link,
  input,
  select,
  form as buildForm,
  empty,
  tag,
  date,
  modal,
  act,
  draw,
} from './app.js'
import { facilityDay, groups, shiftDay } from './model.js'
import { coast } from './art.js'

export const labels = () => [
  'Demand map',
  'Drives',
  'Donor ID',
  'Impact',
  'Partners',
]

const facility = (id) => ui.data.facilities.find((f) => f.id === id)
const drive = (id) => ui.data.drives.find((d) => d.id === id)
const guest = () => ui.shared && !ui.data.account
// Keep private fields out of the URL even if submission is interrupted.
const form = (...args) =>
  buildForm(...args).replace('<form ', '<form method="post" ')
const units = (n) => n + (n === 1 ? ' unit' : ' units')
const signInOptions = () =>
  `<div class="row">${btn('Sign in', 'login')}${btn('Create account', 'register', '', 'secondary')}</div>`
const prompt = (title, copy) =>
  `<section class="stack"><h1>${e(title)}</h1><p>${e(copy)}</p>${signInOptions()}</section>`

function alerts() {
  return ui.data.alerts
    .map((a) => `<p class="alert">${icon('bell')} ${e(a.message)}</p>`)
    .join('')
}

function demandMap() {
  const { needs, me } = ui.data
  const active = needs.filter(
    (x) => x.units > 0 && (!ui.filter.group || x.group === ui.filter.group),
  )
  const filter = select(
    'Blood type',
    'groupFilter',
    [['', 'All types'], ...groups],
    ui.filter.group,
  )
  const pins = active.map((n) => ({ ...facility(n.facility), units: n.units }))
  const requests = active
    .map(
      (n) =>
        `<button type="button" class="need" data-do="detail" data-id="${e(n.facility)}|${e(n.group)}">
      <span class="type">${e(n.group)}</span>
      <span><strong>${e(facility(n.facility).name)}</strong><small>${units(n.units)} · ${e(n.urgency)}</small></span>
      ${icon('chevron-right')}
    </button>`,
    )
    .join('')
  return `<div class="stack">
    <div class="between"><h1>Blood demand</h1><search>${filter}</search></div>
    ${alerts()}
    <div class="split coast">
      <div class="stack">
        <div class="chart">${coast(pins)}</div>
        <div class="between"><small>Illustrative map of Davao · Sample facilities</small>${tag(ui.shared ? 'Shared evaluation' : 'Device demo')}</div>
      </div>
      <section class="stack">
        <div class="between"><h2>Open requests</h2><strong role="status">${units(active.reduce((n, a) => n + a.units, 0))}</strong></div>
        <div>${requests || empty(ui.filter.group ? 'No requests for this type. Try All types.' : 'No facilities have open requests.')}</div>
        <div class="donor">
          <div class="between">${icon('droplet', 30)}Daloy</div>
          <h2>${me ? 'My digital donor ID' : 'Get a donor ID'}</h2>
          ${guest() ? `<div class="row">${btn('Create account', 'register', '', 'secondary')}${btn('Sign in', 'login', '', 'plain')}</div>` : link(me ? 'View my ID' : 'Create my ID', 2, 'secondary', 'contact')}
        </div>
      </section>
    </div>
  </div>`
}

function registration(d, visit, today) {
  if (visit?.status === 'Registered')
    return `<div class="row">${tag('Registered')}<strong>Check-in reference ${e(visit.reference)}</strong>${btn('Cancel registration', 'cancel', d.id, 'plain')}</div>`
  if (visit) return tag(visit.status)
  if (d.date < today) return tag('Ended')
  if (!d.open) return tag('Closed')
  if (guest()) return btn('Sign in to register', 'login', '', 'secondary')
  return ui.data.me ? btn('Register', 'join', d.id) : link('Create donor ID', 2)
}

function drives() {
  const today = facilityDay()
  const visits = new Map(ui.data.mine.map((v) => [v.drive, v]))
  const list = ui.data.drives
    .map(
      (d) =>
        `<article class="panel between">
      <div class="stack tight"><h2>${e(d.name)}</h2><p>${date(d.date)} · ${e(facility(d.facility).name)}</p></div>
      ${registration(d, visits.get(d.id), today)}
    </article>`,
    )
    .join('')
  return `<div class="stack"><h1>Blood drives</h1>
    ${
      guest()
        ? `<p>Create an account to get a donor ID and register for drives on any device.</p>${signInOptions()}`
        : '<p>Show the visit reference at check-in. Keep your permanent donor ID private. The collection team makes the donation decision.</p>'
    }
    ${list || empty('No drives are scheduled. Check back for new dates.')}
  </div>`
}

function option(name, label, checked) {
  return `<label class="consent" for="donor-${name}">
    <input type="checkbox" name="${name}" id="donor-${name}" value="yes"${checked ? ' checked' : ''}>
    ${e(label)}
  </label>`
}

function donorId() {
  if (guest())
    return prompt(
      'Digital donor ID',
      'Sign in to see your ID and check-in references. New donors can create an account and choose a fictional alias.',
    )
  const { me, mine } = ui.data
  const references = mine
    .filter((v) => v.status === 'Registered')
    .map(
      (v) =>
        `<div class="item">
      <div><strong>${e(drive(v.drive)?.name)}</strong><p>${date(v.date)} · ${e(facility(v.facility).name)}</p></div>
      <strong>${e(v.reference)}</strong>
    </div>`,
    )
    .join('')
  const card = me
    ? `<div class="donor">
    <div class="between">${icon('droplet', 44)}<strong>${e(me.group)}</strong></div>
    <h2>${e(me.alias)}</h2><strong>${e(me.id)}</strong>
    <small>Private ID · Self-reported blood type</small>
  </div>`
    : ''
  const fields =
    input(
      'Fictional alias (required)',
      'alias',
      'text',
      me?.alias,
      'required maxlength="36" autocomplete="off" aria-describedby="alias-help"',
    ) +
    '<small id="alias-help">Leave out real names, contact details and IDs.</small>' +
    select(
      'Self-reported blood group (required)',
      'group',
      [['', 'Select a blood group'], ...groups],
      me?.group,
      'required',
    ) +
    `<fieldset class="preferences"><legend>Optional</legend>
      ${option('alerts', 'Receive matching urgent requests in the app', me?.alerts)}
      ${option('rank', 'Show my alias and donation count to signed-in members', me?.rank)}
    </fieldset>`
  return `<div class="grid">
    <section class="stack">
      <h1>Digital donor ID</h1>${card}
      ${
        me
          ? `<div><h2>Check-in references</h2>
        ${references ? '<p>Show only the reference for your drive.</p>' + references : '<p>Register for a drive to get a check-in reference.</p>'}
        ${link('Browse drives', 1, 'plain')}</div>`
          : `<p>${ui.shared ? 'Your ID stays with this account on every device.' : 'This demo stores your ID in this browser.'} Use fictional details only.</p>`
      }
      ${alerts()}
    </section>
    <section class="panel">${form('profile', fields, me ? 'Update preferences' : 'Create donor ID')}</section>
  </div>`
}

function reviewText(next) {
  if (!next) return 'No review date yet'
  const today = facilityDay()
  if (next < today) return 'Review date passed · ' + date(next)
  if (next === today) return 'Review today · ' + date(next)
  // Both endpoints are ISO calendar dates. UTC day indexes also work on
  // devices without Temporal, independent of local daylight saving changes.
  const days = globalThis.Temporal?.PlainDate
    ? Temporal.PlainDate.from(today).until(next, { largestUnit: 'day' }).days
    : (Date.parse(next) - Date.parse(today)) / 86400000
  const duration = new Intl.NumberFormat('en', {
    style: 'unit',
    unit: 'day',
    unitDisplay: 'long',
  }).format(days)
  return duration + ' until review · ' + date(next)
}

function impact() {
  if (guest())
    return prompt(
      'My impact',
      'Sign in to see your donation timeline, private impact updates and review reminders.',
    )
  const { mine, ranks } = ui.data
  const timeline = [...mine].sort((a, b) => b.date.localeCompare(a.date))
  const donations = timeline.filter((v) =>
    ['Collected', 'Used'].includes(v.status),
  )
  const count = donations.length
  const events = timeline
    .map(
      (v) =>
        `<div class="item"><div>
      <strong>${v.status === 'Used' ? 'The facility confirmed use of your donation.' : e(v.status)}</strong>
      <p>${date(v.date)} · ${e(facility(v.facility).name)}</p>
      ${v.review ? `<small>Staff review date · ${date(v.review)}</small>` : ''}
    </div>${icon('heart-pulse')}</div>`,
    )
    .join('')
  const milestones = [1, 3, 5, 10]
    .map(
      (n) =>
        `<div class="between"><span>${icon(n <= count ? 'award' : 'timer')} ${n} donation${n === 1 ? '' : 's'}</span>${tag(n <= count ? 'Earned' : n - count + ' to go')}</div>`,
    )
    .join('')
  const ranking = ranks
    .map((r, i) => `<p>${i + 1}. ${e(r.alias)} · ${r.count}</p>`)
    .join('')
  return `<div class="stack"><h1>My impact</h1>${alerts()}
    <div class="grid">
      <section class="stack">
        <div class="donor">
          <h2>${count} recorded donation${count === 1 ? '' : 's'}</h2>
          <p>${reviewText(donations[0]?.review)}</p>
          <small>The collection team determines eligibility at screening. This date is a reminder only.</small>
        </div>
        <h2>Donation timeline</h2>
        <div>${events || (ui.data.me ? link('Find a drive', 1) : link('Create donor ID', 2))}</div>
      </section>
      <section class="panel stack">
        <h2>Milestones</h2>${milestones}
        <h2>Voluntary rankings</h2>${ranking || empty('No donors have opted in.')}
        <div>${link('Manage preferences', 2, 'plain')}</div>
      </section>
    </div>
  </div>`
}

function deskDrive(d, today) {
  return `<div class="item">
    <div><strong>${e(d.name)}</strong><p>${date(d.date)} · ${e(facility(d.facility).name)}</p></div>
    ${d.date < today ? tag('Ended') : btn(d.open ? 'Close registration' : 'Reopen', 'toggle', d.id, 'secondary')}
  </div>`
}

function deskVisit(v) {
  const action = {
    Registered: () => btn('Check in', 'checkin', v.id),
    'Checked in': () => btn('Record donation', 'collect', v.id),
    Collected: () => btn('Confirm use', 'impact', v.id),
    Used: () => tag('Impact sent'),
  }[v.status]
  return `<div class="item">
    <div>
      <strong>${e(v.reference)} · ${e(v.status)}</strong>
      <p>${e(drive(v.drive)?.name || 'Previous drive')} · ${date(v.date)}</p>
      <small>${e(facility(v.facility).name)}</small>
    </div>
    ${action()}
  </div>`
}

function deskRequest(n) {
  const key = n.facility + '|' + n.group
  return `<div class="item">
    <div><strong>${e(facility(n.facility).name)}</strong>
      <p>${e(n.group)} · ${n.units ? units(n.units) + ' · ' + e(n.urgency) : 'Closed'}</p>
    </div>
    <div class="row">${btn('Edit', 'update', key, 'plain')}
      ${n.units && n.urgency === 'Urgent' ? btn('Broadcast', 'broadcast', key, 'secondary', 'bell') : ''}
    </div>
  </div>`
}

function partners() {
  if (guest())
    return prompt(
      'Partner desk',
      'Sign in with a coordinator account. To request access for a facility, create an account and open your account menu.',
    )
  const { scopes, queue, needs, drives } = ui.data
  if (!scopes.length)
    return `<section class="stack">
      <h1>Partner desk</h1>
      <p>Facility coordinators manage blood drives, check-ins and requests. Open your account to request access for your facility or check its status.</p>
      <div>${btn('Manage access', 'account')}</div>
    </section>`
  const assigned = (x) => scopes.some((y) => y.id === x.facility)
  const today = facilityDay()
  const registry = drives
    .filter(assigned)
    .map((d) => deskDrive(d, today))
    .join('')
  const requests = needs.filter(assigned).map(deskRequest).join('')
  const visits = queue.map(deskVisit).join('')
  return `<div class="stack">
    <div class="between">
      <div class="stack tight">
        <h1>Partner desk</h1>
        <p>${scopes.length === 1 ? e(scopes[0].name) : 'All facilities'}</p>
      </div>
      <div class="row">${btn('New drive', 'new', '', 'secondary', 'plus')}${btn('Update demand', 'update', '', 'primary', 'activity')}</div>
    </div>
    <div class="grid">
      <section class="panel stack">
        <div><h2>Drive registry</h2>${registry || empty('Choose New drive to schedule a collection.')}</div>
        <div><h2>Check-in queue</h2>
          ${visits ? '<p>Match the visit reference before checking someone in.</p>' + visits : empty('Registrations for your drives will appear here.')}
        </div>
      </section>
      <section class="panel">
        <h2>Facility requests</h2>
        <p>Broadcasts reach matching donors who have opted in. They appear only in this app.</p>
        ${requests || empty('Choose Update demand to add a request.')}
      </section>
    </div>
  </div>`
}

export function render() {
  return [demandMap, drives, donorId, impact, partners][ui.page]()
}

export function change(el) {
  if (el.name === 'groupFilter') {
    ui.filter.group = el.value
    draw(true)
  }
}

const facilities = () =>
  select(
    'Facility',
    'facility',
    ui.data.scopes.map((f) => [f.id, f.name]),
    '',
    'required',
  )

export async function click(t, id = '') {
  const [f, g] = id.split('|')
  const request = ui.data.needs.find((n) => n.group === g && n.facility === f)
  if (t === 'detail') {
    return modal(
      facility(f).name,
      `<p>${units(request.units)} of ${e(g)} requested · ${e(request.urgency)}</p>
       <p>Updated ${date(request.updated)}. This is a fictional request.</p>${link('Browse drives', 1)}`,
    )
  }
  if (t === 'cancel')
    return modal(
      'Cancel registration?',
      form(
        t,
        `<p>Give up your place at ${e(drive(id).name)}? You can register again while the drive is open.</p>`,
        'Cancel registration',
        id,
      ),
    )
  if (t === 'new')
    return modal(
      'Schedule drive',
      form(
        'drive',
        facilities() +
          input(
            'Public drive name',
            'name',
            'text',
            '',
            'required maxlength="80" aria-describedby="drive-help"',
          ) +
          '<small id="drive-help">Use a fictional name without personal information.</small>' +
          input(
            'Drive date in Davao',
            'date',
            'date',
            facilityDay(),
            `required min="${facilityDay()}"`,
          ),
        'Save drive',
      ),
    )
  if (t === 'update') {
    const target = request
      ? `<p>${e(facility(f).name)} · ${e(g)}</p>`
      : facilities() +
        select(
          'Blood type',
          'group',
          [['', 'Select a blood group'], ...groups],
          '',
          'required',
        )
    return modal(
      'Update demand',
      form(
        'demand',
        target +
          input(
            'Units needed (0 closes request)',
            'units',
            'number',
            request?.units ?? '',
            'required min="0" max="999" step="1" inputmode="numeric"',
          ) +
          select(
            'Priority',
            'urgency',
            ['Routine', 'Priority', 'Urgent'],
            request?.urgency,
          ),
        'Save request',
        id,
      ),
    )
  }
  if (t === 'collect' || t === 'impact') {
    const v = ui.data.queue.find((x) => x.id === id)
    const summary = `<p>Visit ${e(v.reference)} · ${e(facility(v.facility).name)} · ${date(v.date)}</p>`
    if (t === 'collect')
      return modal(
        'Record donation',
        form(
          t,
          summary +
            input(
              'Next review date set by staff',
              'review',
              'date',
              '',
              `required min="${shiftDay(v.date, 1)}"`,
            ),
          'Confirm collection',
          id,
        ),
      )
    return modal(
      'Confirm anonymous impact',
      form(
        t,
        summary +
          '<p>Confirm that the facility reported use. Only the donor receives this private update. No recipient details are included.</p>',
        'Confirm use',
        id,
      ),
    )
  }
  if (t === 'broadcast')
    return modal(
      'Emergency broadcast',
      form(
        t,
        `<p>Notify opted-in ${e(g)} donors that ${e(facility(f).name)} requested ${units(request.units)}? This sends an in-app alert only.</p>`,
        'Send in-app alert',
        id,
      ),
    )
  if (['join', 'checkin', 'toggle'].includes(t))
    await act(
      t,
      { id },
      {
        join: 'Registration saved',
        checkin: 'Checked in',
        toggle: 'Drive updated',
      }[t],
    )
}

export async function submit(t, d, id) {
  if (t === 'broadcast' || (t === 'demand' && id))
    [d.facility, d.group] = id.split('|')
  const notice = {
    profile: ui.data.me ? 'Preferences saved' : 'Donor ID created',
    cancel: 'Registration canceled',
    collect: 'Donation recorded',
    impact: 'Private impact update sent',
    broadcast: 'In-app alert posted',
  }
  await act(t, { ...d, id }, notice[t] || 'Saved')
}
