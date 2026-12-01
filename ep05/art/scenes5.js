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
