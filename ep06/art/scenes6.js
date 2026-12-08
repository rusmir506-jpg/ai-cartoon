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
