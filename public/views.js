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
import { coast, current } from './art.js'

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
const prompt = (title, copy) => `<section class="access-stage">
  <div class="stack"><h1>${e(title)}</h1><p>${e(copy)}</p>${guest() ? signInOptions() : `<div>${btn('Manage access', 'account')}</div>`}</div>
  <div class="donor pass-sample" aria-hidden="true">${current()}${icon(['', '', 'contact', 'heart-pulse', 'hospital'][ui.page], 68)}<span>Daloy</span></div>
</section>`

function alerts() {
  return ui.data.alerts
    .map((a) => `<p class="alert">${icon('bell')} ${e(a.message)}</p>`)
    .join('')
}

const priorities = ['Urgent', 'Priority', 'Routine']
const byPriority = (a, b) =>
  priorities.indexOf(a.urgency) - priorities.indexOf(b.urgency)
const total = (rows) => rows.reduce((sum, n) => sum + n.units, 0)
const matches = () =>
  ui.data.needs
    .filter(
      (n) =>
        n.units > 0 &&
        (!ui.filter.group || n.group === ui.filter.group) &&
        (!ui.filter.priority || n.urgency === ui.filter.priority),
    )
    .sort(byPriority)
const detailId = (n) => e(n.facility) + '|' + e(n.group)
const groupBadge = (n) => `<span class="blood-type">${e(n.group)}</span>`
const requestSummary = (n) =>
  `<div class="request-summary" data-level="${e(n.urgency)}">${groupBadge(n)}<div><strong>${units(n.units)} requested</strong><p>${e(n.urgency)} request</p><small>Updated ${date(n.updated)}</small></div></div>`
const mapPin = (f, active) => {
  const rows = active.filter((n) => n.facility === f.id)
  if (!rows.length) return ''
  const first = rows[0],
    amount = total(rows)
  const label = rows.length === 1 ? first.group : rows.length + ' types'
  return `<button type="button" name="site-${e(f.id)}" class="site-pin" data-site="${e(f.id)}" data-level="${e(first.urgency)}" data-do="site-details" data-id="${e(f.id)}" aria-label="${e(f.name)}, ${e(label)}, ${units(amount)} requested">
 <span class="pin-head">${icon(f.kind === 'Hospital' ? 'hospital' : 'droplet', 21)}</span>
 <span class="pin-text"><strong>${e(label)}</strong>${units(amount)}</span></button>`
}
function demandMap() {
  const { me, facilities } = ui.data
  const active = matches()
  const filtered = ui.filter.group || ui.filter.priority
  const requests = active
    .map(
      (
        n,
      ) => `<button type="button" class="need" data-site="${e(n.facility)}" data-level="${e(n.urgency)}" data-do="detail" data-id="${detailId(n)}">
   ${groupBadge(n)}
   <span class="need-text"><strong>${e(facility(n.facility).name)}</strong><span>${units(n.units)} needed</span><span class="priority">${e(n.urgency)}</span></span>${icon('chevron-right', 18)}
   </button>`,
    )
    .join('')
  return `<div class="stack demand-view">
    <div class="between demand-title">
     <div><h1>Blood demand</h1><p class="location">${icon('map-pin', 17)}Davao City <span>Illustrative map and requests</span></p></div>
     <search class="request-filters" aria-label="Filter requests">
       ${select('Blood type', 'groupFilter', [['', 'All types'], ...groups], ui.filter.group)}
       ${select('Urgency', 'priorityFilter', [['', 'All levels'], ...priorities], ui.filter.priority)}
     </search>
    </div>
    ${alerts()}
    <div class="map-board">
      <div class="chart">
        ${coast()}${facilities.map((f) => mapPin(f, active)).join('')}
        <span class="north" aria-hidden="true">N<svg viewBox="0 0 24 24" width="23" height="23"><path d="M12 1l9 21-9 -5-9 5z" fill="#3a5055"/><path d="M12 1l9 21-9 -5z" fill="#97b4b7"/></svg></span>
      </div>
      <section class="demand-list">
       <div class="between"><h2>Open requests</h2><strong role="status">${units(total(active))}</strong></div>
       <div class="request-rows">${requests || empty(filtered ? 'No requests match these filters.' : 'No facilities have open requests.')}</div>
       ${filtered ? btn('Clear filters', 'all-requests', '', 'plain', 'rotate-ccw') : ''}
       <div class="map-next">${link('Browse blood drives', 1, 'primary', 'calendar-days')}</div>
      </section>
    </div>
    <section class="donor enroll">
      ${current()}<div><h2>${me ? 'My digital donor ID' : 'Get a donor ID'}</h2>
      <p>${me ? 'Check your visit references and alert preferences.' : 'Register for drives and keep your donation history in one place.'}</p></div>
      ${guest() ? `<div class="row">${btn('Create account', 'register', '', 'secondary')}${btn('Sign in', 'login', '', 'plain')}</div>` : link(me ? 'View my ID' : 'Create my ID', 2, 'secondary', 'contact')}
    </section>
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

function dateBlock(value) {
  const d = new Date(value + 'T12:00:00')
  const month = d.toLocaleDateString('en', { month: 'short' })
  return `<time class="drive-day" datetime="${e(value)}"><span>${month}</span><strong>${d.getDate()}</strong></time>`
}
function drives() {
  const today = facilityDay()
  const visits = new Map(ui.data.mine.map((v) => [v.drive, v]))
  const scheduled = [...ui.data.drives].sort((a, b) =>
    a.date.localeCompare(b.date),
  )
  const list = (dates) =>
    dates
      .map(
        (d) => `<article class="drive-date">
   ${dateBlock(d.date)}
   <div class="drive-info"><h2>${e(d.name)}</h2>
   <p>${e(facility(d.facility).name)}</p><small>${d.date === today ? 'Today, ' : ''}${date(d.date)}</small></div>
   <div class="drive-action">${registration(d, visits.get(d.id), today)}</div>
   </article>`,
      )
      .join('')
  const later = scheduled.filter((d) => d.date >= today),
    past = scheduled.filter((d) => d.date < today).reverse()
  return `<div class="stack">
 <div class="between"><div class="stack tight"><h1>Blood drives</h1><p class="location">${icon('calendar-days', 17)}Davao City <span>Philippine time</span></p></div>${guest() ? signInOptions() : link('My donor ID', 2, 'secondary', 'contact')}</div>
 <p>${guest() ? 'Create an account and a donor ID to register for a drive.' : 'Show your visit reference at check-in. Keep your permanent ID private. The collection team makes the donation decision.'}</p>
 <section class="calendar-book" aria-label="Scheduled blood drives">${list(later) || empty('No drives are scheduled. Check back for new dates.')}</section>
 ${past.length ? `<details class="past"><summary>Past drives (${past.length})</summary>${list(past)}</details>` : ''}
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
    ? `<div class="donor private-pass">${current()}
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
    <section class="panel stack profile"><h2>${me ? 'Donor preferences' : 'Create your ID'}</h2>${form('profile', fields, me ? 'Update preferences' : 'Create donor ID')}</section>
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
        `<div class="item timeline"><div>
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
        <div class="donor impact-pass">${current()}
          <h2>${count} recorded donation${count === 1 ? '' : 's'}</h2>
          <p>${reviewText(donations[0]?.review)}</p>
          <small>The collection team determines eligibility at screening. This date is a reminder only.</small>
        </div>
        <h2>Donation timeline</h2>
        <div>${events || (ui.data.me ? link('Find a drive', 1) : link('Create donor ID', 2))}</div>
      </section>
      <section class="panel stack awards">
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
  return `<div class="item desk-visit">
    <div>
      <strong>${e(v.reference)}</strong> ${tag(v.status)}
      <p>${e(drive(v.drive)?.name || 'Previous drive')} · ${date(v.date)}</p>
      <small>${e(facility(v.facility).name)}</small>
    </div>
    ${action()}
  </div>`
}

function deskRequest(n) {
  const key = n.facility + '|' + n.group
  return `<div class="item desk-request" data-level="${n.units ? e(n.urgency) : 'Closed'}">
    ${groupBadge(n)}<div><strong>${e(facility(n.facility).name)}</strong>
      <p>${n.units ? units(n.units) + ' · ' + e(n.urgency) : 'Closed'}</p>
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
      'Sign in as a coordinator to manage drives, check in donors and update demand. New coordinators can request access from their account.',
    )
  const { scopes, queue, needs, drives } = ui.data
  if (!scopes.length)
    return prompt(
      'Partner desk',
      'Request access for your facility to manage drives, check in donors and update demand.',
    )
  const site = scopes.find((f) => f.id === ui.filter.deskSite)
  const assigned = (x) =>
    scopes.some((y) => y.id === x.facility) && (!site || x.facility === site.id)
  const today = facilityDay()
  const rows = queue.filter(assigned)
  const stages = ['Registered', 'Checked in', 'Collected', 'Used']
  const visible = rows
    .filter(
      (v) =>
        (!ui.filter.visitStage || v.status === ui.filter.visitStage) &&
        (!ui.filter.reference || v.reference.includes(ui.filter.reference)),
    )
    .sort(
      (a, b) =>
        stages.indexOf(a.status) - stages.indexOf(b.status) ||
        b.date.localeCompare(a.date),
    )
  const registry = drives
    .filter(assigned)
    .sort(
      (a, b) =>
        (a.date < today) - (b.date < today) || a.date.localeCompare(b.date),
    )
    .map((d) => deskDrive(d, today))
    .join('')
  const requests = needs
    .filter(assigned)
    .sort((a, b) => Number(!a.units) - Number(!b.units) || byPriority(a, b))
    .map(deskRequest)
    .join('')
  const filtered = ui.filter.reference || ui.filter.visitStage
  return `<div class="stack desk">
   <div class="between">
    <h1>Partner desk</h1>
    <div class="row">${btn('New drive', 'new', '', 'secondary', 'plus')}${btn('Update demand', 'update', '', 'primary', 'activity')}</div>
   </div>
   ${scopes.length === 1 ? `<p class="location">${icon('hospital')}${e(scopes[0].name)}</p>` : `<div class="scope-select">${select('Facility', 'deskSite', [['', 'All facilities'], ...scopes.map((f) => [f.id, f.name])], site?.id)}</div>`}
   <section class="workqueue">
    <div class="between"><h2>Check-in queue</h2><strong role="status">${visible.length} of ${rows.length} visits</strong></div>
    <p>Match the reference on the donor’s registration before checking them in.</p>
    <div class="visit-filters">
     ${select('Visit status', 'visitStage', [['', 'All statuses'], ...stages], ui.filter.visitStage)}
     ${form('visit-search', input('Check-in reference', 'reference', 'search', ui.filter.reference || '', 'maxlength="8" autocomplete="off" autocapitalize="characters" spellcheck="false"'), 'Find visit')}
     ${filtered ? btn('Clear', 'all-visits', '', 'plain') : ''}
    </div>
    ${visible.map(deskVisit).join('') || empty(filtered ? 'No matching visits. Clear the filters to see all visits.' : 'New registrations will appear here.')}
   </section>
   <div class="grid desk-columns">
    <section><h2>Drive registry</h2>${registry || empty('Choose New drive to schedule a collection.')}</section>
    <section><h2>Facility requests</h2><p>In-app broadcasts reach only matching donors who opted in.</p>${requests || empty('Choose Update demand to add a request.')}</section>
   </div>
 </div>`
}

export function render() {
  return [demandMap, drives, donorId, impact, partners][ui.page]()
}

export function change(el) {
  const key = {
    groupFilter: 'group',
    priorityFilter: 'priority',
    visitStage: 'visitStage',
    deskSite: 'deskSite',
  }[el.name]
  if (typeof key === 'string') {
    ui.filter[key] = el.value
    if (el.name === 'deskSite') {
      ui.filter.reference = ''
      ui.filter.visitStage = ''
    }
    draw(true)
  }
}

const facilities = () =>
  select(
    'Facility',
    'facility',
    ui.data.scopes.map((f) => [f.id, f.name]),
    ui.filter.deskSite || '',
    'required',
  )

export async function click(t, id = '') {
  const [f, g] = id.split('|')
  const request = ui.data.needs.find((n) => n.group === g && n.facility === f)
  if (t === 'all-requests' || t === 'all-visits') {
    if (t === 'all-requests') {
      ui.filter.group = ''
      ui.filter.priority = ''
    } else {
      ui.filter.reference = ''
      ui.filter.visitStage = ''
    }
    draw(true)
    return
  }
  if (t === 'detail' || t === 'site-details') {
    const rows = matches().filter(
      (n) => n.facility === f && (t === 'site-details' || n.group === g),
    )
    if (!rows.length) return
    const upcoming = ui.data.drives
      .filter((d) => d.open && d.facility === f && d.date >= facilityDay())
      .sort((a, b) => a.date.localeCompare(b.date))[0]
    return modal(
      e(facility(f).name),
      rows.map(requestSummary).join('') +
        '<p>These requests are fictional. Locations are illustrative.</p>' +
        (upcoming
          ? `<p>Next drive at this facility<br><strong>${e(upcoming.name)}</strong> on ${date(upcoming.date)}</p>`
          : '<p>No upcoming drive is open at this facility.</p>') +
        link('Browse drives', 1, 'primary', 'calendar-days'),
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
  if (t === 'visit-search') {
    ui.filter.reference = d.reference.trim().toUpperCase()
    draw(true)
    return
  }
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
