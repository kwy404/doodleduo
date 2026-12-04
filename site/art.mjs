// Hand drawn SVG for the site: Mabel and Otto as rubber ducks, the bathroom the hero mirror
// reflects (clawfoot tub, window with the sun or the moon, towel stool), bath bottles for the
// tools shelf, the occupied door, the tap knob and a few props. Every function takes a palette
// object whose values are CSS colors. On the page they are var(--x) so the same markup follows
// the light and dark theme; for standalone files (the README banner, the og image) they are hex.

export const VARS = {
  line: 'var(--line)', duck: 'var(--duck)', duckD: 'var(--duck-d)', beak: 'var(--beak)', cheek: 'var(--pink)',
  white: 'var(--porcelain)', aqua: 'var(--aqua)', aquaD: 'var(--aqua-d)', pink: 'var(--pink)', pinkD: 'var(--pink-d)',
  sky1: 'var(--sky1)', sky2: 'var(--sky2)', glow: 'var(--lamp)', chrome1: 'var(--chrome1)', chrome2: 'var(--chrome2)',
  wood: 'var(--wood)', leaf: 'var(--leaf)', leafD: 'var(--leaf-d)', foam: 'var(--foam)', wall: 'var(--wall-tint)',
  towel: 'var(--towel)', sun: 'var(--sun)', lilac: 'var(--lilac)',
};

export const LIGHT = {
  line: '#14303d', duck: '#ffcb2b', duckD: '#f2a60c', beak: '#ff8a3d', cheek: '#f08fb0', white: '#ffffff', aqua: '#2fb4c8',
  aquaD: '#0d6f82', pink: '#f08fb0', pinkD: '#d86a93', sky1: '#8fd3ee', sky2: '#e3f6fc', glow: '#ffd98a', chrome1: '#f4f8fa',
  chrome2: '#aebcc4', wood: '#c9a679', leaf: '#59b36d', leafD: '#2f8a4b', foam: '#ffffff', wall: '#dff0ee', towel: '#ff9f80',
  sun: '#ffd23f', lilac: '#b9a4f0',
};

export const DARK = {
  line: '#061218', duck: '#ffd23f', duckD: '#f0a30a', beak: '#ff8f45', cheek: '#ff9fc0', white: '#e9f3f1', aqua: '#5fd3e6',
  aquaD: '#5fd3e6', pink: '#ff9fc0', pinkD: '#e87aa3', sky1: '#0a1f33', sky2: '#12365a', glow: '#ffb45e', chrome1: '#c3d2d8',
  chrome2: '#5a7580', wood: '#7b5d3d', leaf: '#4cae6c', leafD: '#2b7c4a', foam: '#e9f3f1', wall: '#0d252e', towel: '#e8826a',
  sun: '#f4f1d0', lilac: '#9d8ae6',
};

const f = (fill, c, w = 4, extra = '') => `style="fill:${fill};stroke:${c.line};stroke-width:${w};stroke-linejoin:round;stroke-linecap:round;${extra}"`;
const nf = (stroke, w = 4, extra = '') => `style="fill:none;stroke:${stroke};stroke-width:${w};stroke-linecap:round;stroke-linejoin:round;${extra}"`;
const fo = (fill, extra = '') => `style="fill:${fill};stroke:none;${extra}"`;

/**
 * A rubber duck facing right in a 200 by 190 box. who: 'mabel' (a pink shower cap and a crayon)
 * or 'otto' (swim goggles on the forehead and a sponge). flip mirrors it to face left.
 */
export function duck(c, who = 'mabel', { flip = false, cls = '' } = {}) {
  const cap =
    who === 'mabel'
      ? `<path d="M70 52 C66 18 142 14 148 50 C130 44 92 42 70 52 Z" ${f(c.pink, c)}/>
         <path d="M68 54 q6 8 13 0 q6 8 13 0 q6 8 13 0 q6 8 13 0 q6 8 13 0 q4 4 8 -2" ${f(c.pink, c, 4)}/>
         <circle cx="92" cy="34" r="4" ${fo(c.white, 'opacity:.85')}/><circle cx="114" cy="28" r="3.4" ${fo(c.white, 'opacity:.85')}/><circle cx="130" cy="38" r="3.8" ${fo(c.white, 'opacity:.85')}/>`
      : `<path d="M70 44 C86 28 134 30 150 46" ${nf(c.line, 11)}/>
         <path d="M70 44 C86 28 134 30 150 46" ${nf(c.aqua, 5)}/>
         <circle cx="96" cy="36" r="13" ${f(c.aqua, c)}/><circle cx="127" cy="37" r="13" ${f(c.aqua, c)}/>
         <circle cx="96" cy="36" r="6.5" ${fo(c.white, 'opacity:.55')}/><circle cx="127" cy="37" r="6.5" ${fo(c.white, 'opacity:.55')}/>`;
  const prop =
    who === 'mabel'
      ? `<g transform="rotate(-24 150 150)"><rect x="132" y="140" width="46" height="13" rx="4" ${f(c.pink, c, 3.5)}/><path d="M178 141 l11 6 l-11 6 z" ${f(c.pinkD, c, 3.5)}/><path d="M140 146 h26" ${nf(c.white, 3, 'opacity:.8')}/></g>`
      : `<g transform="rotate(14 148 152)"><rect x="132" y="138" width="38" height="24" rx="9" ${f(c.aqua, c, 3.5)}/><circle cx="144" cy="146" r="2.4" ${fo(c.line, 'opacity:.55')}/><circle cx="155" cy="152" r="2.4" ${fo(c.line, 'opacity:.55')}/><circle cx="148" cy="157" r="2" ${fo(c.line, 'opacity:.55')}/></g>`;
  const body = `
    <path d="M14 82 C30 86 40 92 48 100 C60 86 84 80 108 80 C142 80 164 102 164 128 C164 156 130 174 94 174 C52 174 26 154 26 124 C26 112 30 104 38 98 C28 96 18 90 14 82 Z" ${f(c.duck, c)}/>
    <path d="M30 138 C44 160 76 168 108 164 C132 160 152 148 160 132" ${nf(c.duckD, 7, 'opacity:.55')}/>
    <path d="M58 98 C76 90 98 90 112 94" ${nf(c.white, 5, 'opacity:.7')}/>
    <path d="M70 118 C84 104 118 106 128 124 C116 142 82 142 70 118 Z" ${f(c.duckD, c, 3.5)}/>
    <path d="M84 120 C96 114 108 116 114 124" ${nf(c.line, 2.6, 'opacity:.4')}/>
    <circle cx="112" cy="58" r="40" ${f(c.duck, c)}/>
    <path d="M86 36 C92 28 104 24 114 26" ${nf(c.white, 5, 'opacity:.75')}/>
    <path d="M146 56 C164 50 182 54 186 63 C184 74 164 77 146 72 Z" ${f(c.beak, c)}/>
    <path d="M148 65 C162 66 174 66 183 63" ${nf(c.line, 3)}/>
    <ellipse cx="136" cy="70" rx="8" ry="6" ${fo(c.cheek, 'opacity:.6')}/>
    <circle cx="128" cy="52" r="6.2" ${fo(c.line)}/><circle cx="130" cy="50" r="2.1" ${fo('#ffffff')}/>
    ${cap}`;
  return `<g class="${cls}" ${flip ? 'transform="translate(200 0) scale(-1 1)"' : ''}>${body}${prop}</g>`;
}

/** A soap bubble ring for use inside SVG. */
export function bubble(c, x, y, r, o = 0.9) {
  return `<g opacity="${o}"><circle cx="${x}" cy="${y}" r="${r}" ${nf(c.aqua, 2.4)}/><circle cx="${x}" cy="${y}" r="${r}" ${fo(c.white, 'opacity:.14')}/><path d="M${x - r * 0.55} ${y - r * 0.15} A${r * 0.62} ${r * 0.62} 0 0 1 ${x - r * 0.1} ${y - r * 0.6}" ${nf(c.white, Math.max(1.6, r / 7), 'opacity:.9')}/></g>`;
}

/** The clawfoot tub with Mabel and Otto (about 526 wide, 306 high, origin at the top left of the left duck's row). */
export function tubGroup(c, transform = '') {
  return `<g transform="${transform}">${`
      <g transform="translate(86 -2)">${duck(c, 'mabel')}</g>
      <g transform="translate(236 8) scale(.9)">${duck(c, 'otto', { flip: true })}</g>
      <path d="M-34 170 C-34 170 -26 262 60 282 H362 C448 262 456 170 456 170 Z" ${f(c.white, c, 5)}/>
      <path d="M-4 196 C0 226 24 258 64 264" ${nf(c.aqua, 7, 'opacity:.35')}/>
      <rect x="-52" y="152" width="526" height="30" rx="15" ${f(c.white, c, 5)}/>
      <path d="M-30 164 H220" ${nf(c.chrome2, 4, 'opacity:.4')}/>
      <path d="M26 282 c-8 8 -12 16 -4 22 c8 4 18 -2 26 -8 M338 282 c-8 8 -12 16 -4 22 c8 4 18 -2 26 -8 M52 282 v10 M364 282 v10" ${nf(c.line, 5)}/>
      <g ${f(c.chrome1, c, 4)}><path d="M418 152 V70 C418 52 392 52 392 70 V84" ${nf(c.line, 14)}/><path d="M418 152 V70 C418 52 392 52 392 70 V84" ${nf(c.chrome1, 7)}/><rect x="380" y="82" width="26" height="14" rx="4"/></g>
      ${[ [26,150,26],[58,138,18],[96,152,14],[-8,144,18],[300,150,22],[332,140,16],[270,146,12],[148,150,10] ].map(([x,y,r]) => `<circle cx="${x}" cy="${y}" r="${r}" ${f(c.foam, c, 3.5)}/>`).join('')}
`}</g>`;
}

/** The room in the mirror: window, towel stool, plant and the clawfoot tub with Mabel and Otto. 640 by 420. */
export function room(c, { dark = false } = {}) {
  const win = `
    <g transform="translate(70 40)">
      <rect x="0" y="0" width="150" height="190" rx="75" ${f(c.sky2, c, 5)}/>
      <clipPath id="rwin"><rect x="2" y="2" width="146" height="186" rx="73"/></clipPath>
      <g clip-path="url(#rwin)">
        <rect x="0" y="0" width="150" height="190" ${fo(c.sky1)}/>
        ${dark
          ? `<circle cx="104" cy="58" r="22" ${fo(c.sun)}/><circle cx="114" cy="52" r="20" ${fo(c.sky1)}/><circle cx="40" cy="40" r="2" ${fo('#fff')}/><circle cx="76" cy="26" r="2.4" ${fo('#fff')}/><circle cx="30" cy="92" r="1.8" ${fo('#fff')}/><circle cx="120" cy="104" r="1.8" ${fo('#fff')}/>`
          : `<circle cx="104" cy="62" r="24" ${fo(c.sun)}/><g ${fo('#ffffff')}><ellipse cx="46" cy="104" rx="30" ry="11"/><ellipse cx="68" cy="96" rx="22" ry="12"/><ellipse cx="108" cy="140" rx="30" ry="10"/></g>`}
      </g>
      <path d="M75 0 V190 M0 100 H150" ${nf(c.line, 5)}/>
      <path d="M-10 190 H160" ${nf(c.line, 6)}/>
      <rect x="-12" y="188" width="174" height="14" rx="6" ${f(c.white, c, 4)}/>
      <g transform="translate(18 150)"><path d="M0 38 h34 l-5 -30 h-24 z" ${f(c.aqua, c, 4)}/><path d="M17 8 C6 -6 -4 -2 -2 10 M17 8 C28 -8 40 -2 36 12 M17 8 C16 -10 20 -22 28 -26 M17 8 C10 -8 4 -18 -2 -20" ${nf(c.leafD, 4)}/><path d="M-2 10 C-6 -2 4 -6 12 4 Z M36 12 C42 0 32 -8 24 2 Z M28 -26 C36 -22 38 -10 26 -8 Z M-2 -20 C6 -26 14 -18 8 -10 Z" ${f(c.leaf, c, 3)}/></g>
    </g>`;
  const stool = `
    <g transform="translate(300 250)">
      <path d="M0 40 h92 v14 h-92 z" ${f(c.wood, c, 4)}/><path d="M10 54 v62 M82 54 v62" ${nf(c.line, 6)}/><path d="M10 90 H82" ${nf(c.line, 4)}/>
      <rect x="6" y="14" width="80" height="28" rx="9" ${f(c.towel, c, 4)}/><rect x="14" y="0" width="64" height="20" rx="9" ${f(c.white, c, 4)}/><path d="M22 28 H70" ${nf(c.white, 3, 'opacity:.6')}/>
    </g>`;
  const tub = tubGroup(c, 'translate(260 140)');
  const drops = [ [60, 300, 5], [120, 340, 4], [220, 330, 6] ].map(([x, y, r]) => bubble(c, x, y, r, 0.7)).join('');
  return `<svg class="room-svg" viewBox="0 0 740 470" role="img" xmlns="http://www.w3.org/2000/svg">${win}${stool}${tub}${drops}</svg>`;
}

/** A 120 wide, 190 high bath bottle. shape: pump, jar, tube or flask. */
export function bottle(c, shape, color, icon) {
  const label = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" ${f(c.white, c, 3.5)}/>`;
  const g = {
    pump: `<rect x="40" y="6" width="34" height="12" rx="5" ${f(c.chrome1, c, 3.5)}/><path d="M57 18 V34 M57 12 H92 V22" ${nf(c.line, 5)}/><rect x="44" y="34" width="26" height="14" rx="4" ${f(c.chrome1, c, 3.5)}/><rect x="22" y="46" width="72" height="136" rx="22" ${f(color, c, 4)}/>${label(34, 82, 48, 62)}<path d="M32 62 q0 -8 8 -10" ${nf(c.white, 4, 'opacity:.7')}/>`,
    jar: `<rect x="16" y="52" width="88" height="22" rx="8" ${f(c.chrome1, c, 4)}/><rect x="10" y="72" width="100" height="108" rx="22" ${f(color, c, 4)}/>${label(24, 96, 72, 56)}<path d="M20 90 q0 -8 8 -10" ${nf(c.white, 4, 'opacity:.7')}/>`,
    tube: `<path d="M30 40 H90 L98 170 H22 Z" ${f(color, c, 4)}/><rect x="40" y="14" width="40" height="28" rx="6" ${f(c.chrome1, c, 4)}/><path d="M22 170 H98 M26 178 H94" ${nf(c.line, 4)}/>${label(34, 78, 52, 62)}`,
    flask: `<rect x="44" y="8" width="32" height="26" rx="6" ${f(c.chrome1, c, 4)}/><path d="M48 34 H72 V52 C100 68 108 96 108 126 C108 160 90 182 60 182 C30 182 12 160 12 126 C12 96 20 68 48 52 Z" ${f(color, c, 4)}/>${label(30, 100, 60, 54)}<path d="M26 112 q2 -16 14 -26" ${nf(c.white, 4, 'opacity:.7')}/>`,
  }[shape];
  const cy = { pump: 113, jar: 124, tube: 109, flask: 127 }[shape];
  return `<svg class="bottle-svg" viewBox="0 0 120 190" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${g}<use href="#i-${icon}" x="48" y="${cy - 12}" width="24" height="24" style="color:${c.line}"/></svg>`;
}

/** The bathroom door with the occupied sign, 360 by 420. */
export function door(c, label) {
  return `<svg class="door-svg" viewBox="0 0 360 420" role="img" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect x="30" y="10" width="300" height="400" rx="16" ${f(c.wood, c, 5)}/>
    <rect x="62" y="44" width="110" height="140" rx="10" ${f(c.wood, c, 4, 'filter:brightness(.92)')}/><rect x="188" y="44" width="110" height="140" rx="10" ${f(c.wood, c, 4, 'filter:brightness(.92)')}/>
    <rect x="62" y="210" width="236" height="170" rx="10" ${f(c.wood, c, 4, 'filter:brightness(.92)')}/>
    <path d="M112 90 q12 -14 24 0 M224 90 q12 -14 24 0" ${nf(c.line, 3, 'opacity:.3')}/>
    <circle cx="288" cy="214" r="22" ${f(c.chrome1, c, 4)}/><circle cx="288" cy="214" r="9" ${f(c.chrome2, c, 3)}/>
    <rect x="270" y="244" width="36" height="44" rx="10" ${f(c.chrome1, c, 4)}/><circle cx="288" cy="262" r="7" ${f(c.pinkD, c, 3)}/><rect x="285" y="262" width="6" height="16" rx="2" ${fo(c.line)}/>
    <g transform="translate(180 120)">
      <path d="M0 -4 V-36" ${nf(c.line, 4)}/>
      <rect x="-86" y="-4" width="172" height="62" rx="14" ${f(c.pinkD, c, 5)}/>
      <rect x="-78" y="4" width="156" height="46" rx="9" ${nf(c.white, 2.5, 'opacity:.7')}/>
      <text x="0" y="40" text-anchor="middle" style="font:700 28px 'Sono',monospace;letter-spacing:.06em;fill:${c.white}">${label}</text>
    </g>
  </svg>`;
}

/** A lonely drip of soap bubbles for the footer mat and the end section. Uses the same palette. */
export function sponge(c) {
  return `<svg viewBox="0 0 120 80" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><rect x="8" y="22" width="104" height="48" rx="16" ${f(c.duck, c, 4)}/><rect x="8" y="12" width="104" height="26" rx="13" ${f(c.aqua, c, 4)}/>${[ [30,52],[58,58],[88,50],[46,44],[76,38] ].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="4" ${fo(c.line, 'opacity:.35')}/>`).join('')}</svg>`;
}

/** The tap knob (a four arm cross handle) used as the theme switch. 64 by 64. */
export function tapKnob(c) {
  return `<svg class="tap-svg" viewBox="0 0 64 64" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <g class="tap-turn"><path d="M32 6 C40 6 38 24 32 28 C26 24 24 6 32 6 Z M58 32 C58 40 40 38 36 32 C40 26 58 24 58 32 Z M32 58 C24 58 26 40 32 36 C38 40 40 58 32 58 Z M6 32 C6 24 24 26 28 32 C24 38 6 40 6 32 Z" ${f(c.chrome1, c, 3.2)}/>
    <circle cx="32" cy="32" r="8" ${f(c.chrome2, c, 3)}/><circle cx="32" cy="32" r="3" ${fo(c.line)}/></g>
    <path d="M32 6 C40 6 38 24 32 28" ${nf(c.aqua, 3.4)}/>
  </svg>`;
}

/** A small mirror stroke set: three doodles drawn on the same board (a house, a sun, a heart). */
export const DOODLES = {
  house: 'M40 118 V76 L80 42 L120 76 V118 Z M68 118 V92 H92 V118',
  sun: 'M150 52 m-20 0 a20 20 0 1 0 40 0 a20 20 0 1 0 -40 0 M150 18 V8 M176 28 L184 20 M184 52 H194 M124 28 L116 20',
  heart: 'M196 118 C150 96 170 70 196 90 C222 70 242 96 196 118 Z',
  wave: 'M30 140 q16 -14 32 0 t32 0 t32 0 t32 0 t32 0',
};

/** Mabel and Otto in the tub, for the closing section and the banner. 600 by 340. */
export function pairScene(c) {
  return `<svg class="pair-svg" viewBox="0 -20 600 360" role="img" xmlns="http://www.w3.org/2000/svg">${tubGroup(c, 'translate(60 20)')}${[ [30, 250, 7], [560, 220, 9], [520, 150, 6], [90, 120, 8], [570, 90, 5] ].map(([x, y, r]) => bubble(c, x, y, r, 0.8)).join('')}</svg>`;
}
