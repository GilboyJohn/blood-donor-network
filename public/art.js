export function coast(needs) {
  const pins = new Map()
  for (const n of needs)
    pins.set(n.id, { ...n, total: n.units + (pins.get(n.id)?.total || 0) })
  return `<svg viewBox="0 0 520 380" role="img" aria-label="Schematic demand by facility. All requests are listed beside the map.">
<defs><pattern id="streets" width="48" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)"><rect width="48" height="40" fill="#edece4"/><path d="M0 0H48V40H0Z M0 15H48 M16 15V40" fill="none" stroke="#fffefa" stroke-width="3"/></pattern></defs>
<rect width="520" height="380" fill="url(#streets)"/><path d="M405 -5Q369 36 403 90L418 131Q333 146 358 220T289 279Q245 252 216 309T146 389H525V-5Z" fill="#acdae2"/>
<path d="M0 152Q52 96 129 161T245 194Q258 280 358 229" stroke="#acdae2" fill="none" stroke-width="15"/>
<path d="M0 0H115L63 70L0 112M310 0L252 46L225 0M70 261L110 203L145 231L110 274Z" fill="#c0dbbd"/>
<g stroke="#fbca71" stroke-width="7" fill="none"><path d="M-5 326Q168 281 229 203T347 0M-10 90L179 115L327 213M86 380L145 260L300 270M80 0L200 173L193 300"/></g>
<g fill="#45555a" font-size="13" font-weight="730"><text x="90" y="65">Buhangin</text><text x="232" y="138">Bajada</text><text x="179" y="250">Matina</text><text x="250" y="222">Poblacion</text><text x="365" y="323" fill="#386573">Davao Gulf</text></g>
${[...pins.values()].map((n) => `<g transform="translate(${n.x} ${n.y})"><g class="pulse"><circle r="33" fill="#a91d3e" opacity=".14"/><circle r="20" fill="#a91d3e" stroke="white" stroke-width="3"/><text text-anchor="middle" y="5" fill="white" font-size="15" font-weight="800">${n.total}</text></g></g>`).join('')}</svg>`
}
