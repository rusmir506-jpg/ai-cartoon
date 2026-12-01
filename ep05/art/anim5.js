// ГИГАНТСКИЕ МУТАНТЫ — серия 5 «Запись». Собрано из ep01/art/anim.js (движок) + scenes5.js (сцены).
// ГИГАНТСКИЕ МУТАНТЫ — серия 1 «Завод». Анимация: renderFrame(t) -> SVG 1080×1920.
// Все действия привязаны к словам озвучки (WORDS из words.js).

const FPS = 30, VW = 1080, VH = 1920;
const VOICE_END = WORDS[WORDS.length - 1].e;
const END = VOICE_END + 2.7;           // финальная заставка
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

// ---------- СЦЕНЫ СЕРИИ 5 «Запись» ----------
const SCENES = [];
const steps = (t, times, dur = .25) => times.reduce((a, tt) => a + (t > tt && t < tt + dur ? 1 - (t - tt) / dur : 0), 0);
const dusk = (k = .35) => `<rect x="-500" y="-500" width="2080" height="2920" fill="#0a0d1a" opacity="${k}"/>`;
const glare = (x, y, k = 1) => `<circle cx="${x}" cy="${y}" r="900" fill="#fff6d0" opacity="${.12 * k}"/><circle cx="${x}" cy="${y}" r="300" fill="#fff6d0" opacity="${.2 * k}"/>`;

// 0. Он улыбался — знал, где мы будем
SCENES[0] = (t, lt, L) => {
  const fl = t > W(L, 'всегда') && t < W(L, 'всегда') + .15 ? 1 : 0;
  return {
    world: `<rect width="1080" height="1920" fill="#05070a"/>${glare(820, 760, 1 + fl)}<g transform="translate(540 2200) scale(2.6)">${professor({ face: 'calm' })}</g>`,
    cam: { s: lerp(1.6, 1.3, seg(t, LSTART[L], LEND[L])), x: 540, y: lerp(1150, 1050, seg(t, LSTART[L], LEND[L])) },
    fx: '',
  };
};

// 1. Люди в серых плащах, в респираторах
SCENES[1] = (t, lt, L) => {
  const k = easeOut(seg(t, W(L, 'вышли') - .3, W(L, 'плащах') + .5)), z = ease(seg(t, W(L, 'респиратор') - .3, LEND[L]));
  const ag = [[300, .95, 0], [540, 1.1, .3], [780, .95, .6]].map(([x, s, d]) => at(x, lerp(1350, 1800, k) , s * lerp(.5, 1, k), agent({ pose: walk(t + d, 6, 14 * (1 - z)), light: z })));
  return {
    world: `${bgRiver()}${dusk(.4)}${[330, 560, 790].map(x => `<g transform="translate(${x} 752) scale(.5)">${car(1)}</g>`).join('')}${ag.join('')}`,
    cam: { s: lerp(1.0, 2.6, z), x: lerp(540, 540, z), y: lerp(1300, lerp(1350, 1800, 1) - 470 * 1.1, z) },
    fx: rain(t, { op: .15, slant: .1, n: 50 }),
  };
};

// 2. «Отдай девочку, Никита»
SCENES[2] = (t, lt, L) => {
  const hand = easeOut(seg(t, W(L, 'отдай') - .2, W(L, 'девочку') + .3));
  return {
    world: `<rect width="1080" height="1920" fill="#05070a"/>${glare(900, 700, .8)}
      <g filter="url(#sil)">${at(150, 1850, 1.1, agent())}${at(930, 1850, 1.1, agent())}</g>
      <g transform="translate(540 2150) scale(2.3)">${professor({ face: 'calm', pose: { armR: lerp(-6, -70, hand) } })}</g>`,
    cam: { s: lerp(1.05, 1.2, seg(t, LSTART[L], LEND[L])), x: 560, y: 1050 },
    fx: '',
  };
};

// 3. Бегом через гаражи — каждую щель
SCENES[3] = (t, lt, L) => {
  const k = seg(t, W(L, 'побежал') - .2, W(L, 'щель') + .3), wk = walk(t, 14, 30), wa = walk(t + .2, 16, 28);
  const gone = seg(t, W(L, 'щель'), W(L, 'щель') + .4);
  return {
    world: `${bgGarages()}<g opacity="${1 - gone}">${at(lerp(1100, 340, k), 1720 + wk.bob, .9, nikita({ face: 'scared', pose: Object.assign(wk, { lean: -10 }) }))}${at(lerp(1250, 360, k), 1720 + wa.bob, .95, asya({ face: 'scared', hard: 2.85, torch: false, green: 1, pose: Object.assign(wa, { lean: -10 }) }))}</g>`,
    cam: { s: lerp(1.05, 1.4, k), x: lerp(720, 360, k), y: lerp(1300, 1400, k) }, shake: 3,
    fx: '',
  };
};

// 4. Котельная — фары в окне
SCENES[4] = (t, lt, L) => {
  const fl = easeOut(seg(t, W(L, 'фары') - .2, W(L, 'фары') + .2));
  return {
    world: `${bgBoiler({ fl })}${tint('#000', .35 - fl * .2)}
      ${at(560, 1880, 1.2, nikita({ face: fl > .5 ? 'scared' : 'tense', pose: { lean: -6, head: fl * -18 } }))}${at(700, 1880, 1.25, asya({ face: 'calm', hard: 2.85, torch: false, green: 1 }))}`,
    cam: { s: lerp(1.15, 1.05, fl), x: lerp(620, 700, fl), y: lerp(1350, 1150, fl) }, shake: fl > 0 && fl < 1 ? 5 : 0,
    fx: dust(t, { op: .3 }),
  };
};

// 5. И снова — они уже ждали
SCENES[5] = (t, lt, L) => {
  const hits = [W(L, 'снова'), W(L, 'бежали'), W(L, 'ждали')];
  const i = hits.filter(h => t > h - .05).length - 1;
  const side = [[-100, 1300], [1180, 1250], [540, 1500]][Math.max(0, i)];
  const k = i >= 0 ? Math.max(0, 1 - (t - hits[i]) / 1.2) * .7 + .3 : 0;
  return {
    world: `${bgGarages()}${i >= 0 ? glare(side[0], side[1], k * 1.5) : ''}
      ${at(500, 1750, 1, nikita({ face: 'scared', pose: { head: [-16, 16, 0][Math.max(0, i)] } }))}${at(620, 1750, 1.05, asya({ face: 'scared', hard: 2.85, torch: false, green: 1 }))}`,
    cam: { s: 1.3, x: 560, y: 1400 }, shake: steps(t, hits, .2) * 10,
    fx: '',
  };
};

// 6. Ладонь на кармане — «Твой телефон шепчет»
SCENES[6] = (t, lt, L) => {
  const pr = easeOut(seg(t, W(L, 'приложила') - .2, W(L, 'карман') + .2)), wh = seg(t, W(L, 'шепчет') - .3, W(L, 'шепчет') + .3);
  return {
    world: `<rect width="1080" height="1920" fill="#0d1113"/>${at(540, 2700, 6, nikita({ face: "tense" }))}
      <g transform="translate(${lerp(1250, 700, pr)} ${lerp(1500, 1240, pr)}) rotate(-20)"><rect x="0" y="-55" width="420" height="110" rx="50" fill="${PAL.coat}"/><ellipse cx="0" cy="0" rx="70" ry="60" fill="${PAL.skin}"/>${[0, 1, 2, 3].map(i => `<rect x="-95" y="${-50 + i * 26}" width="80" height="22" rx="11" fill="${PAL.skin}"/>`).join('')}</g>
      <g transform="translate(720 1240)">${phoneWhisper(t, wh)}</g>`,
    cam: { s: 1.0, x: 540, y: 1100 },
    fx: '',
  };
};

// 7. Телефон передавал всё — с той самой эсэмэски
SCENES[7] = (t, lt, L) => ({
  world: `<rect width="1080" height="1920" fill="#040506"/><g transform="translate(540 960)">${phoneWhisper(t, 1)}</g>${at(540, 960, 1.1, phoneSMS(1, 1))}
    <rect x="-500" y="-500" width="2080" height="2920" fill="${PAL.red}" opacity="${t > W(L, 'эсэмэски') ? .08 + .06 * Math.sin(t * 8) : 0}"/>`,
  cam: { s: lerp(1.0, 1.25, seg(t, LSTART[L], LEND[L])), x: 540, y: lerp(960, 820, seg(t, W(L, 'эсэмэски') - .3, LEND[L])) },
  fx: '',
});

// 8. Я сам водил их за нами
SCENES[8] = (t, lt, L) => {
  const z = t > W(L, 'водил') ? easeOut(seg(t, W(L, 'водил'), W(L, 'водил') + .25)) : 0;
  return {
    world: `${bgGarages()}${tint('#000', .5)}${at(540, 2500, 3.2, nikita({ face: 'tense', pose: { head: Math.sin(t * 2) * 2 } }))}${tint(PAL.red, .1 * z)}`,
    cam: { s: 1 + z * .2, x: 540, y: 960 + z * 40 }, shake: z > 0 && z < 1 ? 6 : 0,
    fx: '',
  };
};

// 9. Выбросить? Нет. Придумал лучше
SCENES[9] = (t, lt, L) => {
  const idea = easeOut(seg(t, W(L, 'придумал') - .2, W(L, 'придумал') + .4));
  return {
    world: `${bgGarages()}${tint('#000', .45)}${at(540, 2350, 2.5, nikita({ face: idea > .5 ? 'calm' : 'tense', phone: true }))}<circle cx="760" cy="980" r="${200 + idea * 200}" fill="#5f8fa8" opacity="${.08 + idea * .1}"/>`,
    cam: { s: lerp(1.05, 1.25, idea), x: lerp(540, 640, idea), y: lerp(1050, 1000, idea) },
    fx: '',
  };
};

// 10. Запись: «Спой, Ася. Совсем тихо» — один куплет
SCENES[10] = (t, lt, L) => {
  const rec = seg(t, W(L, 'спой') - .2, LEND[L]), sing = t > W(L, 'спела') - .3;
  return {
    world: `<rect width="1080" height="1920" fill="#06080b"/>${at(540, 700, .9, phoneRec(t, rec, t > W(L, 'запись')))}
      <g transform="translate(540 1820)"><clipPath id="as10"><rect x="-540" y="-700" width="1080" height="700"/></clipPath><g clip-path="url(#as10)">${at(0, 600, 3.0, asya({ face: sing ? 'sing' : 'calm', hard: 2.85, torch: false, green: sing ? 0 : 1 }))}</g></g>
      ${sing ? `<g transform="translate(540 1500)">${soundRings(t, .6, { max: 500, speed: .5 })}</g>` : ''}`,
    cam: { s: 1.0, x: 540, y: 960 },
    fx: '',
  };
};

// 11. Серое дрогнуло — но не поползло
SCENES[11] = (t, lt, L) => {
  const tr = t > W(L, 'дрогнуло') && t < W(L, 'дрогнуло') + .6 ? Math.sin(t * 50) * .04 : 0;
  return {
    world: `${bgBoiler()}${tint('#000', .5)}${at(560, 2300, 5.2, asya({ face: 'calm', hard: 2.85 + tr, torch: false, green: .8 }))}`,
    cam: { s: lerp(1.2, 1.5, seg(t, LSTART[L], LEND[L])), x: lerp(500, 430, seg(t, LSTART[L], LEND[L])), y: 1060 }, shake: Math.abs(tr) * 60,
    fx: '',
  };
};

// 12. Мусоровоз в пять утра — телефон в кузов
SCENES[12] = (t, lt, L) => {
  const drive = seg(t, LSTART[L], LEND[L] + 1), tx = lerp(-700, 1100, drive);
  const th = seg(t, W(L, 'сунул') - .1, W(L, 'кузов') + .1);
  const px = lerp(760, tx - 150, th), py = 1480 - Math.sin(th * Math.PI) * 300;
  return {
    world: `${bgGarages({ dawn: 1 })}${at(tx, 1760, .75, garbageTruck(1))}
      ${at(820, 1880, 1.1, nikita({ face: 'tense', pose: { armR: -110 + th * 60 } }))}${at(950, 1880, 1.15, asya({ face: 'calm', hard: 2.85, torch: false, green: 1 }))}
      ${th > 0 && th < 1 ? `<g transform="translate(${px} ${py}) rotate(${th * 540})"><rect x="-14" y="-24" width="28" height="48" rx="5" fill="#0c0f12" stroke="#3a4650" stroke-width="3"/></g>` : ''}`,
    cam: { s: 1.15, x: lerp(500, 640, drive), y: 1450 },
    fx: dust(t, { op: .2, wind: 60 }),
  };
};

// 13. Фары ушли за ним — колыбельная на всю трассу
SCENES[13] = (t, lt, L) => {
  const k = ease(seg(t, LSTART[L], LEND[L] + .5));
  const tr = (d, sc) => { const kk = clampN(k - d); return { x: lerp(560, 535, kk), y: lerp(1800, 1100, kk), s: lerp(sc, .08, kk) }; };
  const T = tr(0, .9), cars = [.15, .25, .35].map(d => tr(d, .7));
  return {
    world: `${bgHighway()}
      ${cars.reverse().map(c => `<g transform="translate(${c.x} ${c.y}) scale(${c.s})"><rect x="-150" y="-110" width="300" height="100" rx="20" fill="#07090b"/><rect x="-130" y="-80" width="40" height="18" fill="${PAL.red}"/><rect x="90" y="-80" width="40" height="18" fill="${PAL.red}"/><circle cx="-110" cy="-70" r="50" fill="${PAL.red}" opacity=".25"/><circle cx="110" cy="-70" r="50" fill="${PAL.red}" opacity=".25"/></g>`).join('')}
      <g transform="translate(${T.x} ${T.y}) scale(${T.s})"><rect x="-260" y="-420" width="520" height="400" rx="20" fill="#3f5a3a"/><rect x="-260" y="-40" width="520" height="40" fill="#1a1d20"/><rect x="-240" y="-140" width="40" height="24" fill="${PAL.red}"/><rect x="200" y="-140" width="40" height="24" fill="${PAL.red}"/></g>
      ${t > W(L, 'колыбельн') - .3 ? `<g transform="translate(${T.x} ${T.y - 200 * T.s})">${soundRings(t, .8, { max: 400, speed: .6 })}</g>` : ''}`,
    cam: { s: 1.05, x: 540, y: 1250 },
    fx: '',
  };
};

// 14. Мы остались одни
SCENES[14] = (t, lt, L) => ({
  world: `${bgGarages({ dawn: 1 })}${at(470, 1760, .85, nikita({ face: 'calm' }))}${at(600, 1760, .9, asya({ face: 'calm', hard: 2.85, torch: false, green: 1 }))}`,
  cam: { s: lerp(1.0, 1.2, seg(t, LSTART[L], LEND[L])), x: 540, y: lerp(1200, 1350, seg(t, LSTART[L], LEND[L])) },
  fx: leaves(t, { n: 5 }) + dust(t, { op: .15, wind: 40 }),
});

// 15. Ася подняла голову и прислушалась к реке
SCENES[15] = (t, lt, L) => {
  const up = easeOut(seg(t, W(L, 'подняла') - .2, W(L, 'подняла') + .5)), river = seg(t, W(L, 'реке') - .3, LEND[L]);
  return {
    world: `${bgGarages({ dawn: 1 })}${tint('#000', .3)}<g transform="translate(1200 900)">${soundRings(t, .3 + river * .7, { max: 900, speed: .6 })}</g>
      ${at(540, 2120, 4.2, asya({ face: 'calm', hard: 2.85, torch: false, green: 1, pose: { head: lerp(8, -12, up) } }))}`,
    cam: { s: lerp(1.0, 1.2, seg(t, LSTART[L], LEND[L])), x: 540, y: 980 },
    fx: '',
  };
};

// 16. «Они слышат песню. И идут за ней»
SCENES[16] = (t, lt, L) => {
  const g = seg(t, W(L, 'песню') - .3, LEND[L]);
  return {
    world: `${bgGarages({ dawn: 1 })}${tint('#000', .4)}${at(540, 2300, 5.0, asya({ face: 'scared', hard: 2.85, torch: false, green: 1 }))}<circle cx="540" cy="980" r="600" fill="${PAL.eyeGlow}" opacity="${.05 + .06 * g}"/>`,
    cam: { s: lerp(1.1, 1.4, seg(t, LSTART[L], LEND[L])), x: 540, y: 1000 },
    fx: '',
  };
};

// 17. По трассе к городу двигалось что-то больше мусоровоза
SCENES[17] = (t, lt, L) => {
  const walkk = seg(t, LSTART[L], LEND[L] + 2), z = ease(seg(t, W(L, 'больше') - .3, W(L, 'мусоровоза') + .8));
  const gy = lerp(1500, 1250, walkk), gs = lerp(.32, .18, walkk);
  return {
    world: `${bgHighway()}<g transform="translate(${lerp(620, 560, walkk) + Math.sin(t * 3) * 6} ${gy + Math.abs(Math.sin(t * 3)) * 10}) scale(${gs})">${giant({ rise: 1, eyes: 1 })}</g>
      <g transform="translate(537 1090) scale(.05)"><rect x="-260" y="-420" width="520" height="400" rx="20" fill="#3f5a3a"/></g>`,
    cam: { s: lerp(1.0, 1.5, z), x: 560, y: lerp(1200, 1050, z) }, shake: 3 + Math.abs(Math.sin(t * 3)) * 4,
    fx: '',
  };
};

const KEY = {
  '#c8ff6e': ['реке', 'спят', 'слышат', 'песню', 'идут', 'колыбельн', 'спела', 'спой'],
  '#ff6a55': ['телефон', 'шепчет', 'эсэмэски', 'передавал', 'серое', 'щеке', 'респиратор', 'фары', 'водил', 'больше', 'мусоровоза'],
  '#ffa23c': ['гаражи', 'котельной', 'мусоровоз', 'запись'],
  '#f2c15a': ['ася', 'асю', 'девочку', 'никита', 'город'],
};
const EP_LABEL = 'серия 5 · «Запись»';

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
      <text x="540" y="1250" fill="#e9e4d8" font-family="Inter" font-weight="800" font-size="48" text-anchor="middle" opacity="${seg(t, VOICE_END + 1.4, VOICE_END + 1.8)}">Продолжение следует…</text></g>`;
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
