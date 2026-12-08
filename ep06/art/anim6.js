// ГИГАНТСКИЕ МУТАНТЫ — серия 6 «Река» (финал). Собрано из ep01/art/anim.js (движок) + scenes6.js (сцены).
// ГИГАНТСКИЕ МУТАНТЫ — серия 1 «Завод». Анимация: renderFrame(t) -> SVG 1080×1920.
// Все действия привязаны к словам озвучки (WORDS из words.js).

const FPS = 30, VW = 1080, VH = 1920;
const VOICE_END = WORDS[WORDS.length - 1].e;
const END = VOICE_END + 3.4;           // финальная заставка
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
const easeOut = k => 1 - Math.pow(1 - k, 3);
const seg = (t, a, b) => clamp((t - a) / (b - a));
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const norm = w => w.toLowerCase().replace(/[^а-яёa-z]/g, '');

// ---------- время слов ----------
const LINES = [];
WORDS.forEach(w => { (LINES[w.line] = LINES[w.line] || []).push(w); });
// W(строка, кусок слова, номер совпадения) -> время начала слова
function W(line, stem, k = 0, end = false) {
  const m = LINES[line].filter(w => norm(w.w).includes(stem));
  const w = m[Math.min(k, m.length - 1)];
  if (!w) throw new Error('нет слова ' + stem + ' в строке ' + line);
  return end ? w.e : w.s;
}
const LSTART = LINES.map((l, i) => i === 0 ? 0 : l[0].s - 0.12);
const LEND = LINES.map((l, i) => i < LINES.length - 1 ? LSTART[i + 1] : END);

// ---------- эффекты ----------
function rain(t, { n = 150, slant = .28, speed = 2600, len = 70, op = .35, seed = 1, color = '#9fb4c0', w = 2.2 } = {}) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const x0 = hash(seed * 1000 + i) * 1600 - 300, y0 = hash(seed * 2000 + i) * 2200;
    const sp = speed * (.75 + hash(i * 7 + seed) * .5);
    const y = ((y0 + t * sp) % 2200) - 140, x = x0 + y * slant;
    const l = len * (.6 + hash(i * 3) * .8);
    s += `<path d="M${x.toFixed(1)} ${y.toFixed(1)} l${(l * slant).toFixed(1)} ${l.toFixed(1)}" stroke="${color}" stroke-width="${w}" opacity="${(op * (.5 + hash(i) * .5)).toFixed(2)}" stroke-linecap="round"/>`;
  }
  return s;
}
function dust(t, { n = 50, seed = 3, color = '#e8d9a0', op = .35, wind = 30 } = {}) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = ((hash(seed + i) * 1200 + t * wind * (.5 + hash(i + 9))) % 1200) - 60;
    const y = ((hash(seed * 3 + i) * 2000 - t * 18 * hash(i + 4)) % 2000 + 2000) % 2000;
    s += `<circle cx="${(x + Math.sin(t * 1.3 + i) * 12).toFixed(1)}" cy="${y.toFixed(1)}" r="${(1.5 + hash(i * 5) * 2.5).toFixed(1)}" fill="${color}" opacity="${(op * hash(i * 11)).toFixed(2)}"/>`;
  }
  return s;
}
function embers(t, { n = 40, seed = 5, x0 = 0, x1 = 1080, y = 1500 } = {}) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const ph = (t * (.4 + hash(i + seed) * .5) + hash(i * 3 + seed)) % 1;
    const x = x0 + hash(i * 7 + seed) * (x1 - x0) + Math.sin(t * 3 + i) * 30 + ph * 80;
    s += `<circle cx="${x.toFixed(1)}" cy="${(y - ph * 900).toFixed(1)}" r="${(2 + hash(i) * 4).toFixed(1)}" fill="${hash(i * 13) > .5 ? PAL.fire0 : PAL.fire1}" opacity="${(1 - ph).toFixed(2)}"/>`;
  }
  return s;
}
function leaves(t, { n = 12, seed = 8, op = .9 } = {}) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const sp = 700 + hash(i + seed) * 600, ph = hash(i * 5 + seed) * 2000;
    const x = 1200 - ((ph + t * sp) % 1500), y = hash(i * 9 + seed) * 1800 + Math.sin(t * 4 + i) * 60;
    s += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${((t * 400 + i * 50) % 360).toFixed(0)})"><path d="M-14 0 Q0 -10 14 0 Q0 10 -14 0Z" fill="${['#5a3a1c', '#6e4a1a', '#3e2a16'][i % 3]}" opacity="${op}"/></g>`;
  }
  return s;
}
function ripples(t, { n = 22, y0 = 1000, y1 = 1900, seed = 4 } = {}) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const ph = (t * 1.6 + hash(i + seed)) % 1, k = Math.floor(t * 1.6 + hash(i + seed));
    const x = hash(i * 17 + k * 3 + seed) * 1080, y = y0 + hash(i * 23 + k * 5) * (y1 - y0);
    const sc = .4 + (y - y0) / (y1 - y0);
    s += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${(ph * 40 * sc).toFixed(1)}" ry="${(ph * 10 * sc).toFixed(1)}" fill="none" stroke="#5f8a94" stroke-width="2" opacity="${(.6 * (1 - ph)).toFixed(2)}"/>`;
  }
  return s;
}
// мерцание лампы: 1 — горит, иногда проседает
function flicker(t, seed = 1, rate = 14) {
  const k = Math.floor(t * rate), h = hash(k * 3.7 + seed);
  if (h > .93) return .15; if (h > .85) return .55; return .9 + .1 * hash(k + seed * 9);
}
function fireWall(t, { x0 = -40, x1 = 1120, y = 1500, h = 420, n = 22, seed = 2 } = {}) {
  let back = '', mid = '', front = '';
  for (let i = 0; i < n; i++) {
    const x = x0 + (i + .5) * (x1 - x0) / n, w = (x1 - x0) / n * 1.6;
    const hh = h * (.6 + .4 * Math.sin(t * 9 + i * 1.7) * Math.sin(t * 5.3 + i)) * (.7 + hash(i + seed) * .5);
    const sw = Math.sin(t * 7 + i) * 25;
    const tongue = (k, c) => `<path d="M${x - w / 2 * k} ${y} Q${x - w * .3 * k + sw} ${y - hh * k * .5} ${x + sw * 1.4} ${y - hh * k} Q${x + w * .3 * k + sw} ${y - hh * k * .5} ${x + w / 2 * k} ${y}Z" fill="${c}"/>`;
    back += tongue(1, PAL.fire2); mid += tongue(.72, PAL.fire1); front += tongue(.42, PAL.fire0);
  }
  return `<ellipse cx="${(x0 + x1) / 2}" cy="${y - h * .3}" rx="${(x1 - x0) * .7}" ry="${h * 1.4}" fill="${PAL.fire1}" opacity=".18"/>${back}${mid}${front}<rect x="${x0}" y="${y - 4}" width="${x1 - x0}" height="40" fill="${PAL.fire0}" opacity=".9"/>`;
}
const darkness = (cx, cy, r, op = .94, id = 'hole') => `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}">
   <stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".45" stop-color="#000" stop-opacity="${op * .35}"/><stop offset="1" stop-color="#030406" stop-opacity="${op}"/></radialGradient>
   <rect x="-500" y="-500" width="2080" height="2920" fill="url(#${id})"/>`;
const tint = (c, op) => `<rect x="-500" y="-500" width="2080" height="2920" fill="${c}" opacity="${op}"/>`;
const SIL = `<filter id="sil" color-interpolation-filters="sRGB"><feFlood flood-color="#04060a"/><feComposite in2="SourceAlpha" operator="in"/></filter>`;
const at = (x, y, s, inner, extra = '') => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})" ${extra}>${inner}</g>`;
const walk = (t, sp = 7, a = 22) => { const s = Math.sin(t * sp); return { legL: a * s, legR: -a * s, armL: 6 - a * .7 * s, armR: -6 + a * .7 * s, bob: Math.abs(Math.cos(t * sp)) * 8 }; };

// ---------- крупный план руки Аси ----------
// hard: 0..1.25 — 0 нет; 1 — до локтя (x=250); >1 — заползает под рукав
function armCloseup(t, hard, { scratch = 1, knock = 0 } = {}) {
  const sx = 690; // царапина
  const reach = hard <= 0 ? 0 : hard <= 1 ? lerp(0, sx - 250, hard) : sx - 250 + (hard - 1) * 600;
  let plates = '';
  if (hard > 0) {
    plates += `<clipPath id="armc"><path d="M250 905 Q600 880 900 925 L900 1075 Q600 1110 250 1095Z"/></clipPath>
      <g clip-path="url(#armc)"><path d="M${sx - reach} 880 Q${sx - reach - 20} 1000 ${sx - reach} 1120 L${sx + reach * .45 + 40} 1120 Q${sx + reach * .45 + 60} 1000 ${sx + reach * .45 + 40} 880Z" fill="${PAL.hard}"/>`;
    for (let x = sx - reach + 10; x < sx + reach * .45 + 30; x += 34) plates += `<path d="M${x} 915 l18 ${30} l-18 ${30} l18 30 l-18 30 l18 30" stroke="${PAL.hardSh}" stroke-width="4" fill="none"/><path d="M${x + 6} 925 l10 18" stroke="${PAL.hardHi}" stroke-width="3"/>`;
    plates += `</g>`;
    if (hard > 1) { // серые прожилки на рукаве выше локтя
      const k = hard - 1;
      for (let i = 0; i < 6; i++) plates += `<path d="M250 ${930 + i * 28} q${-60 * k - i * 8} ${-10 + i * 3} ${-180 * k - i * 20} ${-20 + i * 9}" stroke="${PAL.hardHi}" stroke-width="5" fill="none" opacity=".75"/>`;
    }
  }
  const scr = scratch ? `<path d="M${sx - 20} 945 l50 70 M${sx - 2} 940 l50 70 M${sx + 16} 942 l44 62" stroke="${PAL.red}" stroke-width="7" stroke-linecap="round" opacity=".9"/>` : '';
  const kx = 1000 - knock * 70;
  const knockHand = knock > 0 ? `<g transform="translate(${kx} 820)"><rect x="0" y="-40" width="300" height="90" rx="40" fill="${PAL.parka}"/><circle cx="0" cy="5" r="44" fill="${PAL.skin}"/><path d="M-30 -20 h20 M-34 5 h20 M-30 30 h20" stroke="${PAL.skinSh}" stroke-width="5" stroke-linecap="round"/></g>` : '';
  return `<rect width="1080" height="1920" fill="#0c1014"/>
    <path d="M-100 860 Q100 850 260 890 L260 1110 Q100 1150 -100 1140Z" fill="${PAL.coat}"/>
    <path d="M200 880 Q240 1000 210 1120" stroke="${PAL.coatSh}" stroke-width="16" fill="none"/>
    <path d="M250 905 Q600 880 900 925 L900 1075 Q600 1110 250 1095Z" fill="${PAL.skin}"/>
    <path d="M250 1060 Q600 1090 900 1050" stroke="${PAL.skinSh}" stroke-width="18" fill="none" opacity=".6"/>
    <ellipse cx="960" cy="1000" rx="95" ry="85" fill="${PAL.skin}"/>
    ${[0, 1, 2, 3].map(i => `<rect x="1000" y="${930 + i * 38}" width="110" height="30" rx="15" fill="${PAL.skin}"/>`).join('')}
    ${plates}${scr}${knockHand}`;
}

// ---------- телефон ----------
function phoneBig(state) {
  const body = state === 'loading'
    ? `<text x="0" y="40" fill="#8fb3c4" font-family="Inter" font-size="34" font-weight="700" text-anchor="middle">Поиск…</text>`
    : `<rect x="-200" y="0" width="400" height="120" rx="14" fill="#4a1c1a"/><text x="0" y="80" fill="#ff7a6a" font-family="Inter" font-size="54" text-anchor="middle" font-weight="900">НЕ НАЙДЕН</text>`;
  return `<rect x="-260" y="-470" width="520" height="940" rx="60" fill="#0c0f12" stroke="#3a4650" stroke-width="10"/>
    <rect x="-226" y="-420" width="452" height="840" rx="20" fill="#16242c"/>
    <text x="0" y="-260" fill="#8fb3c4" font-family="Inter" font-size="40" text-anchor="middle" font-weight="700">ЛАБОРАТОРИЯ</text>
    <text x="0" y="-150" fill="#e9e4d8" font-family="Inter" font-size="50" text-anchor="middle" font-weight="900">Образец № 417</text>
    <text x="0" y="-90" fill="#6f8794" font-family="Inter" font-size="30" text-anchor="middle">вода, р. Река, у моста</text>${body}`;
}

// ---------- журнал ----------
function journalBig(t, L) {
  const lines = [[W(L, 'насосы'), 'НАСОСЫ НЕ', 34, PAL.red, 900], [W(L, 'останав'), 'ОСТАНАВЛИВАТЬ.', 34, PAL.red, 900],
    [W(L, 'реагент'), 'Реагент держит', 30, '#3a2e22', 700], [W(L, 'их'), 'их во сне.', 30, '#3a2e22', 700]];
  let txt = '';
  lines.forEach(([tt, s, fs, c, fw], i) => { const k = seg(t, tt - .05, tt + .35);
    txt += `<text x="30" y="${-110 + i * 60 + (i > 1 ? 20 : 0)}" fill="${c === PAL.red ? '#7a1f1a' : c}" font-family="Inter" font-size="${fs}" font-weight="${fw}" font-style="italic" opacity="${k}">${s}</text>`;
    if (k > 0 && k < 1) txt += `<circle cx="${30 + k * 300}" cy="${-118 + i * 60 + (i > 1 ? 20 : 0)}" r="5" fill="#1a120c"/>`; });
  return `<rect x="-380" y="-260" width="760" height="520" rx="12" fill="#6b5f48"/><rect x="-360" y="-240" width="350" height="480" fill="#e3d9c2"/><rect x="10" y="-240" width="350" height="480" fill="#ddd2b8"/>
    <path d="M0 -240 V240" stroke="#8b7d62" stroke-width="10"/>
    ${[...Array(10)].map((_, i) => `<path d="M-340 ${-190 + i * 44} H-30 M30 ${-190 + i * 44} H340" stroke="#b7ab90" stroke-width="2"/>`).join('')}
    <text font-family="Inter" font-size="28" fill="#3a2e22" font-style="italic"><tspan x="-330" y="-170">22.10 — ночь</tspan><tspan x="-330" y="-110">Давление 4,1</tspan><tspan x="-330" y="-50">Реагент — норма</tspan><tspan x="-330" y="10">Насос 3 — шум</tspan><tspan x="-330" y="70">Смена: Орлов,</tspan><tspan x="-330" y="110">Орлова</tspan></text>
    ${txt}`;
}

// ---------- решётка коллектора ----------
function grate(bend, heat) {
  const col = heat > 0 ? `rgb(${(75 + 180 * heat) | 0},${(53 + 80 * heat) | 0},${(36 + 10 * heat) | 0})` : '#4b3524';
  let s = `<g transform="translate(540 960)">`;
  if (heat > .2) s += `<rect x="-320" y="-440" width="640" height="880" fill="${PAL.fire1}" opacity="${(.12 * heat).toFixed(2)}"/>`;
  s += `<rect x="-300" y="-420" width="600" height="840" fill="none" stroke="${col}" stroke-width="22"/>`;
  [-240, -160, -80, 0, 80, 160, 240].forEach((x, i) => {
    const dir = x < 0 ? -1 : x > 0 ? 1 : 0, mid = (i === 2 || i === 3 || i === 4);
    const b = mid ? (x === 0 ? -1 : dir) * bend * (x === 0 ? 150 : 110) : 0;
    s += `<path d="M${x} -420 Q${x + b * 1.6} 0 ${x} 420" stroke="${col}" stroke-width="16" fill="none"/>`;
  });
  [-200, 0, 200].forEach(y => s += `<path d="M-300 ${y} H${-90 + 0} M90 ${y} H300" stroke="${col}" stroke-width="14"/>` + (bend < .3 ? `<path d="M-90 ${y} H90" stroke="${col}" stroke-width="14"/>` : ''));
  return s + `</g>`;
}

// ---------- СЦЕНЫ СЕРИИ 6 «Река» (ФИНАЛ) ----------
const SCENES = [];
const steps = (t, times, dur = .25) => times.reduce((a, tt) => a + (t > tt && t < tt + dur ? 1 - (t - tt) / dur : 0), 0);
const glare = (x, y, k = 1) => `<circle cx="${x}" cy="${y}" r="900" fill="#fff6d0" opacity="${.12 * k}"/><circle cx="${x}" cy="${y}" r="300" fill="#fff6d0" opacity="${.2 * k}"/>`;
const sideCar = (x, y, s = .5, f = 1) => `<g transform="translate(${x} ${y}) scale(${s * f} ${s})">${car(1)}</g>`;
const darkEyes = (t, k = 1, off = 0, n = 30, y0 = 700, y1 = 1400) => { let s = ''; for (let i = 0; i < n; i++) { const o = clampN((k - hashN(i) * .6) / .4) * (hashN(i * 9.7) < off ? 0 : 1); if (o <= 0) continue; const x = hashN(i * 3.3) * 1000 + 40, y = y0 + hashN(i * 7.1) * (y1 - y0); s += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${(.7 + hashN(i) * .6).toFixed(2)})"><circle cx="-14" r="22" fill="${PAL.eyeGlow}" opacity="${.15 * o}"/><ellipse cx="-14" rx="9" ry="${9 * o}" fill="${PAL.eye}"/><ellipse cx="14" rx="9" ry="${9 * o}" fill="${PAL.eye}"/></g>`; } return s; };
const eyePlates = (x, y, s, k) => { let p = ''; [[-32, -262], [-36, -270], [-28, -272], [-40, -258]].forEach(([a, b], i) => { if (k > i / 4) p += `<path d="M${x + a * s} ${y + (b - 5) * s} l${5 * s} ${5 * s} l${-5 * s} ${5 * s} l${-5 * s} ${-5 * s}Z" fill="${PAL.hard}" stroke="${PAL.hardSh}" stroke-width="${1.2 * s}"/>`; }); return p; };

// 0. Река вышла из берегов и пошла за песней
SCENES[0] = (t, lt, L) => {
  const lv = ease(seg(t, LSTART[L], W(L, 'песней') + .5));
  return {
    world: `${bgHighway()}<g transform="translate(540 1110)">${soundRings(t, seg(t, W(L, 'песней') - .3, W(L, 'песней') + .3), { max: 300, speed: .6 })}</g>${floodWater(t, lv * .55, lv)}`,
    cam: { s: lerp(1.05, 1.15, lv), x: 540, y: lerp(1300, 1400, lv) }, shake: 2,
    fx: rain(t, { op: .15, slant: .1, n: 50 }),
  };
};

// 1. Машины Вершинина перегородили трассу. Ждали Асю.
SCENES[1] = (t, lt, L) => {
  const k = easeOut(seg(t, W(L, 'машины') - .3, W(L, 'трассу') + .3));
  return {
    world: `${bgHighway()}${glare(540, 1450, .6)}${sideCar(lerp(-300, 330, k), 1560, .7)}${sideCar(lerp(1400, 750, k), 1560, .7, -1)}${sideCar(540, lerp(1900, 1500, k), .55)}`,
    cam: { s: lerp(1.0, 1.3, seg(t, LSTART[L], LEND[L])), x: 540, y: 1420 },
    fx: '',
  };
};

// 2. А дождались записи. И всех, кто шёл за ней.
SCENES[2] = (t, lt, L) => {
  const rise = ease(seg(t, W(L, 'всех') - .4, LEND[L] + .3));
  return {
    world: `${bgHighway()}<g transform="translate(540 ${1150 + (1 - rise) * 200}) scale(.35)">${giant({ rise: lerp(.2, 1, rise), eyes: rise })}</g>
      <g transform="translate(540 1150) scale(.12)"><rect x="-260" y="-420" width="520" height="400" rx="20" fill="#3f5a3a"/></g><g transform="translate(540 1110)">${soundRings(t, .8, { max: 350, speed: .6 })}</g>
      ${floodWater(t, .3 + rise * .25, 1)}${sideCar(330, 1560, .7)}${sideCar(750, 1560, .7, -1)}`,
    cam: { s: lerp(1.3, 1.0, rise), x: 540, y: lerp(1450, 1250, rise) }, shake: 2 + rise * 5,
    fx: '',
  };
};

// 3. Люди бросили машины и побежали. Вершинин остался один — и не улыбался.
SCENES[3] = (t, lt, L) => {
  const tV = W(L, 'вершинин') - .1;
  if (t < tV) {
    const run = seg(t, W(L, 'побежали') - .4, tV);
    return {
      world: `${bgHighway()}${floodWater(t, .5, 1)}${sideCar(330, 1560, .7)}${sideCar(750, 1560, .7, -1)}
        ${[[400, -1], [540, 1], [680, -1], [460, 1]].map(([x, d], i) => at(x + d * run * 700, 1800, .9, agent({ pose: Object.assign(walk(t + i * .3, 14, 28), { lean: d * 8 }) }))).join('')}`,
      cam: { s: 1.2, x: 540, y: 1500 }, shake: 5,
      fx: '',
    };
  }
  return {
    world: `<rect width="1080" height="1920" fill="#0a0d10"/><circle cx="540" cy="700" r="800" fill="${PAL.eyeGlow}" opacity=".08"/><g transform="translate(540 2200) scale(2.6)">${professor({ face: 'cold', pose: { head: Math.sin(t * 9) * 1.5 } })}</g>`,
    cam: { s: lerp(1.2, 1.5, seg(t, tV, LEND[L])), x: 540, y: 1050 }, shake: 2,
    fx: '',
  };
};

// 4. Ася нашла телефон по шёпоту — в кузове
SCENES[4] = (t, lt, L) => {
  const found = easeOut(seg(t, W(L, 'нашла') - .2, W(L, 'кузове') + .3));
  return {
    world: `${bgHighway()}${at(460, 1700, 1.0, garbageTruck(1))}<g transform="translate(330 1450)">${phoneWhisper(t, 1 - found * .5)}</g>
      ${at(lerp(700, 420, found), 1900, 1.3, asya({ face: 'calm', hard: 2.8, torch: false, green: 1, pose: { armL: lerp(10, 150, found) } }))}
      ${found > .6 ? `<g transform="translate(${420 - 60} ${1900 - 400})"><rect x="-16" y="-28" width="32" height="56" rx="6" fill="#0c0f12" stroke="#3a4650" stroke-width="3"/><circle r="40" fill="${PAL.eye}" opacity=".15"/></g>` : ''}`,
    cam: { s: 1.3, x: 480, y: 1500 },
    fx: '',
  };
};

// 5. Короткая дорога: дыра в заборе, коллектор
SCENES[5] = (t, lt, L) => {
  const k = easeOut(seg(t, LSTART[L], W(L, 'дыру') + .2)), wk = walk(t, 13, 28), wa = walk(t + .2, 15, 26), gone = seg(t, W(L, 'коллектор') - .3, W(L, 'коллектор') + .3);
  return {
    world: `${bgFactory()}<g opacity="${1 - gone}">${at(lerp(950, 260, k), 1700 + wk.bob, .9, nikita({ face: 'tense', phone: true, pose: Object.assign(wk, { lean: -8 }) }))}${at(lerp(1100, 320, k), 1700 + wa.bob, .95, asya({ face: 'calm', hard: 2.8, torch: false, green: 1, pose: Object.assign(wa, { lean: -8 }) }))}</g>`,
    cam: { s: lerp(1.0, 1.3, k), x: lerp(620, 300, k), y: lerp(1100, 1350, k) },
    fx: leaves(t, { n: 6 }),
  };
};

// 6. Коллектор, зажигалка, за спиной дрожит асфальт
SCENES[6] = (t, lt, L) => {
  const tr = t > W(L, 'дрожал') - .2 ? 6 + Math.sin(t * 20) * 4 : 0, fl = 1 + Math.sin(t * 23) * .05;
  return {
    world: `${bgCollector()}${darkEyes(t, 1, 0, 16, 860, 1000)}${at(450, 1900, 1.3, nikita({ face: 'scared', lighter: 'on', flame: fl, pose: walk(t, 10, 16) }))}${at(620, 1900, 1.35, asya({ face: 'calm', hard: 2.8, torch: false, green: 1, pose: walk(t + .2, 11, 14) }))}
      ${darkness(560, 1250, 620 * fl, .93, 'h6')}`,
    cam: { s: lerp(1.0, 1.2, seg(t, LSTART[L], LEND[L])), x: 540, y: 1250 }, shake: tr,
    fx: dust(t, { op: .3 }),
  };
};

// 7. Тот самый цех: запись на повтор — и они вошли все
SCENES[7] = (t, lt, L) => {
  const put = easeOut(seg(t, W(L, 'поставил') - .2, W(L, 'повтор') + .3)), come = seg(t, W(L, 'вошли') - .3, LEND[L]);
  const muts = [0, 1, 2, 3].map(i => { const k = clampN(come * 1.6 - i * .2); return k > 0 ? `<g opacity="${k}">${at(lerp(-300, 180 + i * 230, k), 1640 + (i % 2) * 60, .55, mutant({ seed: 7 + i, mouth: .2, eyes: 1 }))}</g>` : ''; }).join('');
  return {
    world: `${bgWorkshop()}${tint('#000', .45)}<g transform="translate(860 ${lerp(1500, 1330, put)})"><rect x="-22" y="-38" width="44" height="76" rx="8" fill="#0c0f12" stroke="#3a4650" stroke-width="4"/>${soundRings(t, put, { max: 500, speed: .6 })}</g>${muts}`,
    cam: { s: lerp(1.4, 1.0, ease(come)), x: lerp(800, 540, ease(come)), y: lerp(1350, 1300, come) }, shake: come * 4,
    fx: dust(t, { op: .3 }),
  };
};

// 8. Гигант лёг вокруг завода, как кот вокруг печки
SCENES[8] = (t, lt, L) => {
  const lay = ease(seg(t, LSTART[L], W(L, 'лёг') + .8));
  return {
    world: `${bgFactory()}${at(560, lerp(1900, 1350, lay), .95, giantCurl(t, 1))}`,
    cam: { s: lerp(1.1, .95, lay), x: 560, y: lerp(1200, 1000, lay) }, shake: (1 - lay) * 6,
    fx: rain(t, { op: .2, slant: .3, n: 60 }),
  };
};

// 9. Усыпить. Живым голосом.
SCENES[9] = (t, lt, L) => ({
  world: `${bgWorkshop()}${tint('#000', .7)}${darkEyes(t, 1, 0, 34, 600, 1500)}`,
  cam: { s: lerp(1.0, 1.25, seg(t, LSTART[L], LEND[L])), x: 540, y: 1050 },
  fx: dust(t, { op: .2 }),
});

// 10. «Серое дойдёт до глаз. Как у папы» — и всё равно запела
SCENES[10] = (t, lt, L) => {
  const sing = t > W(L, 'запела') - .1, up = seg(t, W(L, 'запела'), LEND[L] + .5);
  return {
    world: `${bgWorkshop()}${tint('#000', .6)}${at(540, 2120, 4.2, asya({ face: sing ? 'sing' : 'calm', hard: 2.8, torch: false, green: sing ? 0 : 1 }))}${eyePlates(540, 2120, 4.2, up)}
      ${sing ? `<g transform="translate(540 1100)">${soundRings(t, .8, { max: 900, speed: .5 })}</g>` : ''}`,
    cam: { s: lerp(1.0, 1.3, seg(t, LSTART[L], LEND[L])), x: lerp(540, 470, seg(t, W(L, 'глаз') - .3, LEND[L])), y: 980 },
    fx: '',
  };
};

// 11. Из темноты ей ответил второй голос — хриплый, нечеловеческий
SCENES[11] = (t, lt, L) => {
  const g2 = seg(t, W(L, 'второй') - .2, W(L, 'голос') + .3);
  return {
    world: `${bgWorkshop()}${tint('#000', .7)}${at(280, 1880, 1.4, asya({ face: 'sing', hard: 2.85, torch: false }))}<g transform="translate(280 1520)">${soundRings(t, .6, { max: 500, speed: .5 })}</g>
      <g opacity="${g2}"><circle cx="880" cy="1300" r="38" fill="${PAL.eyeGlow}" opacity=".25"/><circle cx="860" cy="1300" r="13" fill="${PAL.eye}"/><circle cx="905" cy="1296" r="11" fill="${PAL.eye}"/></g>
      <g transform="translate(880 1330)">${soundRings(t + .3, g2, { max: 600, speed: .4, color: '#9be04a' })}</g>`,
    cam: { s: lerp(1.0, 1.25, g2), x: lerp(540, 700, g2), y: 1350 },
    fx: dust(t, { op: .2 }),
  };
};

// 12. Мама. Она помнила колыбельную даже такой.
SCENES[12] = (t, lt, L) => {
  const rev = easeOut(seg(t, W(L, 'мама') - .2, W(L, 'мама') + .5));
  return {
    world: `${bgWorkshop()}${tint('#000', .55)}<circle cx="540" cy="1300" r="${300 + rev * 500}" fill="${PAL.eyeGlow}" opacity="${.06 * rev}"/>${at(700, 1700, 1.3, momSinging(t, 1))}`,
    cam: { s: lerp(1.6, 1.3, rev), x: lerp(420, 480, rev), y: 1400 },
    fx: dust(t, { op: .2, color: '#c8ff9e' }),
  };
};

// 13. Пели вдвоём — серое впервые поползло вниз
SCENES[13] = (t, lt, L) => {
  const down = ease(seg(t, W(L, 'вниз') - .6, LEND[L] + .3));
  return {
    world: `${bgWorkshop()}${tint('#000', .55)}${at(540, 2120, 4.2, asya({ face: 'sing', hard: lerp(2.85, 2.2, down), torch: false }))}<g transform="translate(540 1100)">${soundRings(t, .7, { max: 900, speed: .5 })}</g><g transform="translate(1200 1100)">${soundRings(t + .4, .6, { max: 900, speed: .4, color: '#9be04a' })}</g>`,
    cam: { s: lerp(1.3, 1.5, seg(t, LSTART[L], LEND[L])), x: 460, y: 1000 },
    fx: '',
  };
};

// 14. Глаза гасли один за другим. Последним уснул гигант.
SCENES[14] = (t, lt, L) => {
  const tG = W(L, 'последним') - .1;
  if (t < tG) return { world: `${bgWorkshop()}${tint('#000', .7)}${darkEyes(t, 1, seg(t, W(L, 'гасли') - .2, tG), 34, 600, 1500)}`, cam: { s: 1.15, x: 540, y: 1050 }, fx: '' };
  const sl = seg(t, W(L, 'уснул') - .2, W(L, 'уснул') + .8);
  return { world: `${bgFactory()}${at(560, 1350, .95, giantCurl(t, 1 - sl))}`, cam: { s: lerp(1.2, 1.5, sl), x: 900, y: 1200 }, fx: '' };
};

// 15. Мама осталась с ними — петь каждую ночь вместо Аси
SCENES[15] = (t, lt, L) => {
  const wave = Math.sin(t * 6) * 25;
  return {
    world: `${bgFactory()}<rect width="1080" height="1920" fill="#5a4a40" opacity=".15"/>${at(900, 1720, .9, giantCurl(t, 0))}
      ${at(520, 1500, .55, momSinging(t, .5))}
      ${at(330, 1900, 1.2, asya({ face: 'calm', hard: 2.2, torch: false, green: .4, pose: { armR: -150 + wave } }))}${at(170, 1900, 1.15, nikita({ face: 'calm' }))}`,
    cam: { s: lerp(1.05, 1.2, seg(t, LSTART[L], LEND[L])), x: 420, y: 1450 },
    fx: leaves(t, { n: 4 }),
  };
};

// 16. Папа очнулся через неделю — серое сходит, как лёд весной
SCENES[16] = (t, lt, L) => {
  const wake = easeOut(seg(t, W(L, 'очнулся') - .2, W(L, 'очнулся') + .5)), melt = seg(t, W(L, 'серое'), LEND[L] + .5);
  return {
    world: `${bgWard()}${at(560, 1500, 1.0, fatherBed(lerp(.7, .2, melt), wake))}${at(880, 1700, 1.3, asya({ face: 'calm', hard: 2.0, torch: false, pose: { head: -8 } }))}`,
    cam: { s: lerp(1.05, 1.3, seg(t, LSTART[L], LEND[L])), x: lerp(560, 420, wake), y: 1400 },
    fx: dust(t, { op: .15, color: '#fff6d0', wind: 5 }),
  };
};

// 17. А трубы на заводе снова тёплые
SCENES[17] = (t, lt, L) => {
  let st = '';
  for (let i = 0; i < 9; i++) { const ph = (t * .5 + i / 9) % 1; st += `<circle cx="${655 + Math.sin(t + i) * 20 + ph * 60}" cy="${290 - ph * 300}" r="${18 + ph * 50}" fill="#c9d3d8" opacity="${(.4 * (1 - ph)).toFixed(2)}"/>`; }
  return {
    world: `${bgFactory()}<rect width="1080" height="1920" fill="#8a6450" opacity=".18"/>${st}`,
    cam: { s: 2.0, x: 660, y: lerp(420, 360, seg(t, LSTART[L], LEND[L])) },
    fx: '',
  };
};

// 18. Рыба в реке больше не смотрит на тебя... Она спит.
SCENES[18] = (t, lt, L) => {
  const sleep = t > W(L, 'спит') - .2;
  return {
    world: `<rect width="1080" height="1920" fill="url(#deep6)"/><defs><linearGradient id="deep6" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a2f36"/><stop offset="1" stop-color="#04080a"/></linearGradient></defs>
      ${at(560, 980 + Math.sin(t * 1.5) * 8, 3.6, fish({ watching: !sleep, look: 0 }))}${ripples(t, { y0: 0, y1: 1920, n: 8 })}`,
    cam: { s: lerp(1.15, 1.0, seg(t, LSTART[L], LEND[L])), x: 540, y: 960 },
    fx: dust(t, { color: '#9ec4cc', op: .35, wind: 8 }),
  };
};

const KEY = {
  '#c8ff6e': ['река', 'реке', 'песней', 'гигант', 'глаза', 'гасли', 'уснул', 'спит', 'колыбельн', 'голос', 'пели', 'запела', 'рыба'],
  '#ff6a55': ['серое', 'глаз', 'вершинин', 'хриплый', 'нечеловеческ', 'асфальт', 'записи', 'запись'],
  '#ffa23c': ['зажигалк', 'заводу', 'завода', 'заводе', 'цех', 'трубы', 'тёплые', 'коллектор'],
  '#f2c15a': ['асю', 'ася', 'аси', 'мама', 'папа', 'папы'],
};
const EP_LABEL = 'финал · «Река»';

// ---------- СУБТИТРЫ ----------

const keyColor = w => { const n = norm(w); for (const [c, l] of Object.entries(KEY)) if (l.some(k => n.startsWith(k))) return c; return null; };
// куски по 1–3 слова
const CHUNKS = [];
LINES.forEach((ws, li) => {
  let cur = [];
  const push = () => { if (cur.length) CHUNKS.push({ words: cur, line: li }); cur = []; };
  ws.forEach(w => {
    if (/^[—–-]+$/.test(w.w)) { if (cur.length) cur[cur.length - 1] = Object.assign({}, cur[cur.length - 1], { w: cur[cur.length - 1].w + ' —' }); return; }
    const len = cur.reduce((a, x) => a + x.w.length + 1, 0) + w.w.length;
    if (cur.length && (cur.length >= 3 || len > 17)) push();
    cur.push(w);
    if (/[.…!?]$/.test(w.w)) push();
  });
  push();
});
CHUNKS.forEach(c => { c.s = c.words[0].s - .05; });
CHUNKS.forEach((c, i) => { const nx = CHUNKS[i + 1]; c.e = nx ? Math.min(nx.s, c.words[c.words.length - 1].e + .9) : VOICE_END + .8; });

function subtitles(t) {
  const c = CHUNKS.find(c => t >= c.s && t < c.e); if (!c) return '';
  const pop = 1 + .08 * (1 - easeOut(seg(t, c.s, c.s + .18)));
  const clean = w => w.replace(/\.\.\.+|…/g, '').replace(/[«»]/g, '').toUpperCase();
  const txt = c.words.map(w => clean(w.w)).join(' ');
  const fs = Math.min(92, 1220 / Math.max(8, txt.length));
  const spans = c.words.map(w => {
    const said = t >= w.s - .02, now = t >= w.s - .02 && t < w.e + .05, kc = keyColor(w.w);
    const col = kc || '#ffffff';
    return `<tspan fill="${col}" fill-opacity="${said ? 1 : .4}" stroke-opacity="${said ? 1 : .45}">${clean(w.w)}</tspan>`;
  }).join(' ');
  return `<g transform="translate(540 1440) scale(${pop.toFixed(3)})"><text x="0" y="0" text-anchor="middle" font-family="Inter" font-weight="900" font-size="${fs.toFixed(0)}" letter-spacing="1"
    stroke="#000" stroke-width="${(fs * .2).toFixed(0)}" stroke-linejoin="round" paint-order="stroke">${spans}</text></g>`;
}

// ---------- КАДР ----------
function renderFrame(t) {
  globalThis.__T = t;
  let body = '';
  if (t >= VOICE_END + .9) { // финальная заставка
    const k = seg(t, VOICE_END + .9, VOICE_END + 1.6), fl = flicker(t, 2, 10);
    body = `<rect width="1080" height="1920" fill="#000"/>
      <g opacity="${k}"><text x="540" y="900" fill="${PAL.eye}" font-family="Inter" font-weight="900" font-size="104" text-anchor="middle" opacity="${fl}">ГИГАНТСКИЕ</text>
      <text x="540" y="1010" fill="${PAL.eye}" font-family="Inter" font-weight="900" font-size="104" text-anchor="middle" opacity="${fl}">МУТАНТЫ</text>
      <text x="540" y="1110" fill="#8a98a3" font-family="Inter" font-weight="700" font-size="40" text-anchor="middle">${EP_LABEL}</text>
      <text x="540" y="1320" fill="#e9e4d8" font-family="Inter" font-size="120" font-weight="900" text-anchor="middle" opacity="${seg(t, VOICE_END + 1.6, VOICE_END + 2.2)}">КОНЕЦ</text></g>`;
  } else {
    const L = Math.max(0, LSTART.findIndex((s, i) => t >= s && t < LEND[i]));
    const sc = SCENES[L](t, t - LSTART[L], L);
    const cam = sc.cam || { s: 1, x: 540, y: 960 };
    const sh = (sc.shake || 0) + 3; // лёгкая «ручная камера» всегда
    const dx = (Math.sin(t * 13.1) + Math.sin(t * 7.3)) * sh * .5, dy = (Math.cos(t * 11.7) + Math.sin(t * 5.1)) * sh * .5;
    const cut = 1 - seg(t - LSTART[L], 0, .16);
    body = `<g transform="translate(${(540 + dx).toFixed(1)} ${(960 + dy).toFixed(1)}) rotate(${cam.r || 0}) scale(${cam.s.toFixed(4)}) translate(${(-cam.x).toFixed(1)} ${(-cam.y).toFixed(1)})">${sc.world}</g>
      ${sc.fx || ''}<rect width="1080" height="1920" fill="url(#vignette)"/>
      <rect width="1080" height="1920" fill="#000" opacity="${(cut * .85).toFixed(2)}"/>
      ${t > VOICE_END + .3 ? `<rect width="1080" height="1920" fill="#000" opacity="${seg(t, VOICE_END + .3, VOICE_END + .9)}"/>` : ''}
      ${subtitles(t)}`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${defsCommon}<defs>${SIL}</defs><rect width="1080" height="1920" fill="#000"/>${body}</svg>`;
}
