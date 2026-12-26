// Original schematic, deliberately not a street map or a route planner.
// The three pin anchors use the same 520 × 380 coordinate space in workspace.css.
const shoreline =
  'M-5 -5H405L393 16L398 31L392 54L400 77L393 85L403 101L412 103L413 121L401 129L384 131L367 141L354 162L347 175L354 189L355 208L350 217L359 234L365 250L358 264L350 275L334 279L324 285L312 285L289 278L280 281L263 277L248 280L228 292L214 313L198 340L181 356L157 365L129 385H-5Z'
const river =
  'M-6 123C31 116 21 156 63 150S92 169 127 174S153 205 172 199S239 147 235 192S212 239 263 236S279 213 306 221S318 243 366 230'
const highways =
  'M-5 337L31 324L88 321L129 298L157 271L191 257Q214 250 233 220L246 196Q250 186 267 175L321 134Q340 121 349 93L365 52L376 13L382 -6 M-5 92L28 105L89 99L162 114L196 128L228 143L260 171L280 181L305 195L328 217L343 240L348 250 M51 -5L82 29L129 49L152 78L177 155L196 200L197 233L189 285L170 323L130 382 M165 -6L172 15L193 39L230 55L277 63L304 92L330 124L368 141 M-6 247L67 241L113 217L151 206L229 223L250 252L327 274 M239 -4L234 33L225 56L221 86L196 128'
const avenues =
  'M68 382L76 342L57 300L63 241L47 171L51 105L74 64L95 35 M13 384L21 326L17 292L26 241L16 184L21 101L41 64L35 17 M98 330L101 257L112 220L147 174L171 138L245 133L273 137L318 145L334 169L347 179 M26 270L62 277L149 248L171 228L177 199L212 142L228 120L255 93L265 53L287 0 M113 0L130 53L166 44L239 31L286 44L325 41L349 17 M299 0L302 45L322 74L344 83L373 97L402 96 M104 383L164 334L174 306L196 288L206 291L232 273L248 251L301 202L349 170 M202 213L239 197L258 197L333 234L357 235 M180 202L214 162L249 138L290 122L309 95L365 52L391 56 M275 59L320 44L369 57 M219 331L250 282L277 268L302 267L321 256L348 249 M144 118L131 159L98 165L92 103L127 52'
const blocks = (id, angle) =>
  `<pattern id="${id}" width="67" height="54" patternUnits="userSpaceOnUse" patternTransform="rotate(${angle})"><rect width="67" height="54" fill="#efede6"/><path fill="#e8e6de" d="M6 3h11v13H6zM46 28h16v20H46zM31 5h19v6H31z"/><path stroke="#fff" stroke-width="1.8" fill="none" d="M0 0H67V54H0Z M22 0V54 M0 21H67 M42 21V54 M0 39H42 M33 0V21"/></pattern>`

export function coast() {
  return `<svg viewBox="0 0 520 380" class="city-map" aria-hidden="true" focusable="false">
  <defs>
    ${blocks('north-streets', 21)}${blocks('city-streets', -32)}${blocks('south-streets', -11)}
    <clipPath id="land"><path d="${shoreline}"/></clipPath>
    <pattern id="waves" width="21" height="19" patternUnits="userSpaceOnUse"><path d="M0 4q3 -3 7 0t7 0t7 0" stroke="#f0fffc" stroke-width=".75" fill="none" opacity=".36"/></pattern>
  </defs>
  <rect width="520" height="380" fill="#a7d7e4"/>
  <path d="${shoreline}" fill="none" stroke="#b5e1e8" stroke-width="59"/>
  <path d="${shoreline}" fill="none" stroke="#d3efec" stroke-width="19"/>
  <path d="M418 280q51 -2 101 -83v122l-66 31h-78zM415 80l20 -39h51l-30 70zM251 356h89v24h-89z" fill="url(#waves)"/>
  <g clip-path="url(#land)">
    <rect width="520" height="380" fill="url(#north-streets)"/>
    <path d="M-4 124L231 189L322 126L363 54L406 87V386H0Z" fill="url(#city-streets)"/>
    <path d="M-5 128L130 173L198 193L195 250L180 320L135 382H0Z" fill="url(#south-streets)"/>
    <path fill="#c7dfbd" d="M0 0H119L94 40L54 65L44 98L0 86ZM0 154L42 165L59 207L37 226L0 213ZM109 85l28 -18 11 23 -24 9zM202 6l21 4 -5 27 -18 -6zM312 0l12 31 35 -21 5 -10zM266 81l15 5 -9 22 -19 -7zM4 300l43 -11 3 20 -32 15 -14 -2zM129 215l13 23 -26 14 -8 -24zM225 154l12 13 -26 13 -8 -12zM222 271l12 7 -4 9 -16 5zM314 173l19 -8 9 9 -24 11zM289 242l13 17 -19 9 -15 -13zM84 356l19 -9 4 21 -14 12H84z"/>
    <g fill="none" stroke-linejoin="round" stroke-linecap="round">
    <path d="${river}" stroke="#d3efec" stroke-width="12"/><path d="${river}" stroke="#a7d7e4" stroke-width="8"/>
    <path d="${avenues}" stroke="white" stroke-width="3.2"/>
    <path d="${highways}" stroke="#fffefa" stroke-width="7"/>
    <path d="${highways}" stroke="#f6d29b" stroke-width="3.8"/>
    </g>
  </g>
  <g fill="#525853" font-size="11" font-weight="730" stroke="#fffdf7" stroke-width="3" paint-order="stroke" stroke-linejoin="round">
    <text x="69" y="65">Buhangin</text>
    <text x="266" y="122">Bajada</text>
    <text x="53" y="208">Talomo</text>
    <text x="190" y="266">Matina</text>
    <text x="260" y="224">Poblacion</text>
  </g>
  <text x="377" y="300" fill="#356a7a" font-family="Display, Georgia, serif" font-size="14" font-style="italic">Davao Gulf</text>
  </svg>`
}

// Repeated contour lines take the form of a suspended droplet.
export function current() {
  return `<svg class="current" aria-hidden="true" focusable="false" viewBox="0 0 330 226">
   <g stroke="currentColor" fill="none" stroke-width="1.2" transform="rotate(24 176 110)">
   ${Array.from({ length: 24 }, (_, i) => `<path transform="translate(${i * 2.9} ${i * 2}) scale(${1 - i * 0.031})" d="M203 -35C183 7 80 62 80 133a99 99 0 1 0 198 0c0 -55 -67 -101 -75 -168Z"/>`).join('')}
   </g>
  </svg>`
}
