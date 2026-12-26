import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
export async function importDemand(origin, credentials, request) {
  const url = new URL(origin)
  if (
    url.origin !== origin ||
    (!['localhost', '127.0.0.1'].includes(url.hostname) &&
      url.protocol !== 'https:')
  )
    throw Error('Use an exact HTTPS origin or loopback address.')
  const post = async (path, data, cookie = '') => {
    const r = await fetch(origin + '/api/' + path, {
      method: 'POST',
      redirect: 'error',
      headers: { origin, 'Content-Type': 'application/json', cookie },
      body: JSON.stringify(data),
    })
    if (!r.ok) throw Error('Facility update failed. HTTP ' + r.status)
    return r
  }
  const login = await post('login', credentials)
  const cookie = login.headers.get('set-cookie').split(';')[0]
  try {
    const { revision, scopes } = await login.json()
    if (scopes.length !== 1 || scopes[0].id !== request.facility)
      throw Error('Use an account assigned to this facility alone.')
    const { facility, group, urgency, units } = request
    await post(
      'action',
      { revision, type: 'demand', values: { facility, group, urgency, units } },
      cookie,
    )
  } finally {
    await post('logout', {}, cookie)
  }
}
if (
  process.argv[1] &&
  pathToFileURL(process.argv[1]).href === import.meta.url
) {
  if (!process.env.FACILITY_USERNAME || !process.env.FACILITY_PASSWORD)
    throw Error('Set FACILITY_USERNAME and FACILITY_PASSWORD in the environment.')
  await importDemand(
    process.env.DALOY_ORIGIN || 'http://127.0.0.1:4182',
    {username:process.env.FACILITY_USERNAME,password:process.env.FACILITY_PASSWORD},
    JSON.parse(await readFile(process.argv[2], 'utf8')),
  )
  console.log('Demand updated.')
}
