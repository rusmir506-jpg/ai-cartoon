// «Не та смена» — вся графика сериала кодом (SVG), стиль «Дудл».
// Каждая функция возвращает строку SVG. Персонажи рисуются от точки (0,0) = между ступнями.
(function () {
const SW = 7;                 // единая толщина контура
const D = Math.PI / 180;
const C = {
  ink: '#1e1e22', paper: '#efe9dc',
  skin: '#ecc8a0', skinDk: '#d9ad82',
  mustard: '#d4a73c', mustardLt: '#e6c56e',
  greyblue: '#6f84a0', greyblueLt: '#9aabc0', greyblueDk: '#4e607a',
  denim: '#4b6a99', denimDk: '#36507a', navy: '#2e3c54',
  brick: '#a8634b', brickDk: '#6e3f31',
  win: '#4f78b0', winDk: '#2b3d5c', lit: '#f3d47c',
  red: '#c4463a', white: '#f6f2e8', chalk: '#f1eee6',
  concrete: '#a3a9ae', concreteDk: '#6d737a',
  forest: '#506656', forestDk: '#334538', grass: '#83905e', ground: '#8b8a6c',
  hairGrey: '#8f9096', hairBrown: '#6b4a36', hairLight: '#b3824f', hairDark: '#3a2f2a',
};
const st = (fill, w = SW) => `fill="${fill}" stroke="${C.ink}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const line = (d, w = SW, col = C.ink) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const pts = p => 'M' + p.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' L');
// трубка с контуром (руки, ноги, трубы)
function tube(p, w, col) {
  const d = pts(p);
  return line(d, w + 2 * SW, C.ink) + line(d, w, col);
}
function limb(x, y, a1, l1, a2, l2) {
  const e = [x + Math.sin(a1 * D) * l1, y + Math.cos(a1 * D) * l1];
  const h = [e[0] + Math.sin((a1 + a2) * D) * l2, e[1] + Math.cos((a1 + a2) * D) * l2];
  return [[x, y], e, h];
}
function eye(x, y, r, lx, ly, blink) {
  const b = Math.max(0, Math.min(1, blink || 0));
  if (b > 0.85) return line(`M${x - r},${y} Q${x},${y + r * 0.35} ${x + r},${y}`);
  return `<g transform="translate(${x},${y}) scale(1,${1 - b * 0.9})">
    <circle r="${r}" ${st(C.white)}/>
    <circle cx="${lx * r * 0.48}" cy="${ly * r * 0.48}" r="${r * 0.4}" fill="${C.ink}"/></g>`;
}
function phone(x, y, o = {}) {
  const sc = o.screen || C.greyblueLt;
  let s = `<g transform="translate(${x},${y}) rotate(${o.rot || 0})">
   <rect x="-26" y="-48" width="52" height="92" rx="9" ${st(C.navy)}/>
   <rect x="-17" y="-38" width="34" height="68" rx="3" fill="${sc}"/>`;
  if (o.rec) s += `<circle cx="-7" cy="-28" r="6" fill="${C.red}" opacity="${o.recOn === false ? 0.25 : 1}"/>`;
  if (o.sticker) s += `<circle cx="8" cy="22" r="7" ${st(C.mustard, 4)}/>`;
  return s + '</g>';
}
function flashlight(x, y, ang, on) {
  return `<g transform="translate(${x},${y}) rotate(${ang})">
   <rect x="-12" y="-6" width="64" height="26" rx="6" ${st(C.greyblueDk)}/>
   <rect x="48" y="-12" width="22" height="38" rx="5" ${st(C.concrete)}/>
   ${on ? `<rect x="66" y="-6" width="6" height="26" fill="${C.lit}"/>` : ''}</g>`;
}

// ---------- универсальный человечек ----------
function person(P, o = {}) {
  o = Object.assign({ look: [1, 0], brow: 0, mouth: 0, open: 0, blink: 0,
    armL: [12, 8], armR: [12, 8], hold: null, tilt: 0, step: 0 }, o);
  const s = [];
  const hipY = P.hipY, shY = P.shY, hc = P.headY, r = P.headR;
  // ноги
  for (const side of [-1, 1]) {
    const sw = side * o.step * 18;
    const hip = [side * P.hipX, hipY], foot = [side * P.footX + sw, -26];
    if (P.shorts) {
      s.push(tube([hip, foot], P.legW, C.skin));
      s.push(tube([hip, [hip[0] + (foot[0] - hip[0]) * 0.42, hipY + (foot[1] - hipY) * 0.42]], P.legW + 14, P.pants));
    } else s.push(tube([hip, foot], P.legW, P.pants));
    s.push(`<ellipse cx="${foot[0] + side * 12}" cy="-18" rx="${P.shoeRx}" ry="22" ${st(P.shoes)}/>`);
  }
  // туловище
  const ws = P.ws, wb = P.wb, by = hipY + 26;
  s.push(`<path d="M${-ws / 2 + 24},${shY} L${ws / 2 - 24},${shY} Q${ws / 2},${shY} ${ws / 2},${shY + 28}
    L${wb / 2},${by - 20} Q${wb / 2},${by} ${wb / 2 - 20},${by} L${-wb / 2 + 20},${by} Q${-wb / 2},${by} ${-wb / 2},${by - 20}
    L${-ws / 2},${shY + 28} Q${-ws / 2},${shY} ${-ws / 2 + 24},${shY} Z" ${st(P.shirt)}/>`);
  if (P.body) s.push(P.body(o));
  // шея
  s.push(`<rect x="-22" y="${shY - 34}" width="44" height="42" rx="10" ${st(C.skin)}/>`);
  if (P.collar) s.push(P.collar(o));
  // руки
  const hands = {};
  for (const side of [-1, 1]) {
    const a = side < 0 ? o.armL : o.armR;
    const p = limb(side * (ws / 2 - 16), shY + 30, side * a[0], P.armL1, side * a[1], P.armL2);
    s.push(tube(p, P.armW, P.sleeve));
    if (P.cuff) s.push(tube([p[1], [p[1][0] + (p[2][0] - p[1][0]) * 0.55, p[1][1] + (p[2][1] - p[1][1]) * 0.55]], P.armW, P.cuff));
    hands[side] = p[2];
  }
  const hR = hands[1], hL = hands[-1];
  if (o.hold === 'phone') s.push(phone(hR[0] + 4, hR[1] - 40, { rec: o.rec, recOn: o.recOn, rot: o.phoneRot || 0 }));
  if (o.holdL === 'phone2') s.push(phone(hL[0] - 4, hL[1] - 40, { sticker: true, screen: o.phone2Screen }));
  if (o.holdL === 'flashlight') s.push(flashlight(hL[0] - 10, hL[1] - 12, o.flashAng || -30, o.flashOn));
  if (o.holdL === 'radio') s.push(`<g transform="translate(${hL[0]},${hL[1] - 50})"><rect x="-20" y="-36" width="40" height="76" rx="7" ${st(C.ink)}/><line x1="12" y1="-36" x2="12" y2="-74" stroke="${C.ink}" stroke-width="${SW + 2}" stroke-linecap="round"/><rect x="-11" y="-24" width="22" height="16" fill="${C.greyblueLt}"/></g>`);
  for (const side of [-1, 1]) s.push(`<circle cx="${hands[side][0]}" cy="${hands[side][1]}" r="${P.handR}" ${st(C.skin)}/>`);
  // голова
  const fx = o.look[0] * 9;
  s.push(`<g transform="rotate(${o.tilt},0,${hc + r})">`);
  if (P.hairBack) s.push(P.hairBack(hc, r, o));
  s.push(`<circle cx="${-r + 4}" cy="${hc + 6}" r="20" ${st(C.skin)}/><circle cx="${r - 4}" cy="${hc + 6}" r="20" ${st(C.skin)}/>`);
  s.push(`<circle cx="0" cy="${hc}" r="${r}" ${st(C.skin)}/>`);
  if (P.hairFront) s.push(P.hairFront(hc, r, o));
  const ey = hc - r * 0.1, er = r * 0.29, ex = r * 0.36;
  for (const side of [-1, 1]) {
    s.push(eye(side * ex + fx, ey, er, o.look[0], o.look[1], o.blink));
    const bx = side * ex + fx, by0 = ey - er - 16;
    const inner = [bx - side * er * 0.95, by0 - o.brow * 14], outer = [bx + side * er * 1.05, by0 + o.brow * 6];
    s.push(line(`M${inner[0]},${inner[1]} L${outer[0]},${outer[1]}`, 15));
    if (P.lashes) s.push(line(`M${bx + side * er * 0.8},${ey - er * 0.7} l${side * 14},-12 M${bx + side * er * 0.45},${ey - er * 0.95} l${side * 8},-15`, 5));
  }
  const dir = o.look[0] >= 0 ? 1 : -1, nx = fx * 1.3, ny = hc + r * 0.24;
  s.push(line(`M${nx},${ny - 24} Q${nx + dir * 40},${ny + 10} ${nx + dir * 2},${ny + 16}`));
  const mx = fx * 1.2, my = hc + r * 0.52;
  if (P.face) s.push(P.face(hc, r, o, mx, my));
  if (o.open > 0.05) s.push(`<ellipse cx="${mx}" cy="${my + 4}" rx="${16 + o.open * 6}" ry="${4 + o.open * 15}" ${st('#6b2e2e', 6)}/>`);
  else s.push(line(`M${mx - 26},${my} Q${mx},${my + o.mouth * 24} ${mx + 26},${my}`, 6));
  if (P.mustache) s.push(P.mustache(mx, my));
  if (P.hat) s.push(P.hat(hc, r, o));
  s.push('</g>');
  return s.join('\n');
}

// ---------- герои ----------
const ZAKHAR = {
  hipY: -330, shY: -620, headY: -770, headR: 118, hipX: 40, footX: 46, legW: 54, shoeRx: 48,
  ws: 236, wb: 262, armW: 46, armL1: 150, armL2: 140, handR: 30,
  pants: C.greyblueDk, shoes: '#3b3b3e', shirt: C.mustard, sleeve: C.mustard,
  body: () => `<path d="M-98,-500 L98,-500 L112,-306 L-112,-306 Z" ${st(C.greyblue)}/>
    ${line('M-86,-500 L-104,-616')}${line('M86,-500 L104,-616')}
    <circle cx="-70" cy="-478" r="9" ${st(C.mustardLt, 5)}/><circle cx="70" cy="-478" r="9" ${st(C.mustardLt, 5)}/>
    <rect x="30" y="-452" width="58" height="62" rx="6" ${st(C.greyblueDk)}/>
    <rect x="44" y="-488" width="20" height="40" rx="4" ${st(C.concrete, 5)}/>`,
  collar: () => line('M-40,-622 L-22,-600 L0,-618 L22,-600 L40,-622'),
  hairBack: (hc, r) => `<path d="M${-r - 8},${hc + 10} Q${-r - 10},${hc - r * 0.75} ${-r * 0.3},${hc - r - 6} L${r * 0.3},${hc - r - 6} Q${r + 10},${hc - r * 0.75} ${r + 8},${hc + 10} Z" ${st(C.hairGrey)}/>`,
  hairFront: (hc, r) => `<path d="M${-r * 0.55},${hc - r * 0.84} Q${-r * 0.1},${hc - r * 1.12} ${r * 0.5},${hc - r * 0.86}" fill="none" stroke="${C.ink}" stroke-width="${SW}" stroke-linecap="round"/>`,
  face: (hc, r, o, mx, my) => [[-60, 18], [-46, 34], [52, 22], [40, 38], [-20, 48], [18, 50]].map(p => `<circle cx="${mx + p[0]}" cy="${my + p[1] - 18}" r="3.5" fill="${C.ink}"/>`).join(''),
  mustache: (mx, my) => `<path d="M${mx - 44},${my - 10} Q${mx - 24},${my - 34} ${mx},${my - 20} Q${mx + 24},${my - 34} ${mx + 44},${my - 10} Q${mx + 22},${my - 2} ${mx},${my - 10} Q${mx - 22},${my - 2} ${mx - 44},${my - 10} Z" ${st('#5d5852', 6)}/>`,
};
const OLGA = {
  hipY: -316, shY: -590, headY: -735, headR: 110, hipX: 34, footX: 40, legW: 48, shoeRx: 42,
  ws: 206, wb: 214, armW: 42, armL1: 140, armL2: 132, handR: 28,
  pants: C.navy, shoes: '#2a2a2d', shirt: C.greyblueLt, sleeve: C.greyblueLt, lashes: true,
  body: () => `<rect x="-96" y="-600" width="44" height="18" rx="4" ${st(C.navy, 5)}/><rect x="52" y="-600" width="44" height="18" rx="4" ${st(C.navy, 5)}/>
    ${line('M0,-560 L0,-300')}<circle cx="0" cy="-520" r="7" ${st(C.mustard, 4)}/><circle cx="0" cy="-450" r="7" ${st(C.mustard, 4)}/><circle cx="0" cy="-380" r="7" ${st(C.mustard, 4)}/>
    <path d="M-80,-520 L-38,-520 L-38,-488 L-59,-474 L-80,-488 Z" ${st(C.mustard, 5)}/>
    <rect x="-112" y="-312" width="224" height="26" ${st(C.ink)}/>`,
  collar: () => line('M-34,-592 L-18,-566 L0,-588 L18,-566 L34,-592'),
  hairBack: (hc, r) => `<path d="M${-r - 14},${hc + r * 0.7} Q${-r - 20},${hc - r * 1.05} 0,${hc - r - 10} Q${r + 20},${hc - r * 1.05} ${r + 14},${hc + r * 0.7} Q${r * 0.6},${hc + r * 0.85} ${r * 0.5},${hc + r * 0.3} L${-r * 0.5},${hc + r * 0.3} Q${-r * 0.6},${hc + r * 0.85} ${-r - 14},${hc + r * 0.7} Z" ${st(C.hairBrown)}/>`,
  hairFront: (hc, r) => `<path d="M${-r * 0.92},${hc - r * 0.35} Q${-r * 0.5},${hc - r * 0.62} ${r * 0.1},${hc - r * 0.55} Q${r * 0.6},${hc - r * 0.62} ${r * 0.92},${hc - r * 0.35} L${r * 0.7},${hc - r * 0.9} L${-r * 0.7},${hc - r * 0.9} Z" ${st(C.hairBrown)}/>`,
  hat: (hc, r) => `<path d="M${-r * 0.95},${hc - r * 0.62} Q${-r * 1.15},${hc - r * 1.55} 0,${hc - r * 1.5} Q${r * 1.15},${hc - r * 1.55} ${r * 0.95},${hc - r * 0.62} Z" ${st(C.navy)}/>
    <rect x="${-r * 0.98}" y="${hc - r * 0.78}" width="${r * 1.96}" height="${r * 0.22}" ${st(C.greyblueDk)}/>
    <path d="M${-r * 0.8},${hc - r * 0.58} Q0,${hc - r * 0.3} ${r * 0.8},${hc - r * 0.58} Z" ${st(C.ink)}/>
    <circle cx="0" cy="${hc - r * 1.08}" r="17" ${st(C.mustard, 5)}/>`,
};
const LENA = {
  hipY: -300, shY: -556, headY: -694, headR: 104, hipX: 32, footX: 38, legW: 42, shoeRx: 40, shorts: true,
  ws: 180, wb: 196, armW: 38, armL1: 132, armL2: 124, handR: 26,
  pants: C.denim, shoes: C.white, shirt: C.white, sleeve: C.skin, cuff: null, lashes: true,
  body: () => `<path d="M-84,-560 L-110,-520 L-84,-500 Z M84,-560 L110,-520 L84,-500 Z" ${st(C.white)}/>
    ${line('M-30,-548 Q0,-470 26,-420', 4)}<rect x="16" y="-432" width="34" height="20" rx="8" ${st(C.concrete, 5)}/>
    <text x="-58" y="-360" font-family="Neucha" font-size="30" fill="${C.greyblueDk}">ВОЖАТАЯ</text>`,
  collar: () => `<path d="M-50,-562 L50,-562 L0,-494 Z" ${st(C.red)}/>`,
  hairBack: (hc, r) => `<path d="M${r * 0.6},${hc - r * 0.6} Q${r * 1.9},${hc - r * 0.5} ${r * 1.55},${hc + r * 0.9} Q${r * 1.25},${hc + r * 0.2} ${r * 0.7},${hc - r * 0.1} Z" ${st(C.hairLight)}/>
    <circle cx="${r * 0.95}" cy="${hc - r * 0.5}" r="13" ${st(C.red, 5)}/>`,
  hairFront: (hc, r) => `<path d="M${-r * 0.98},${hc - r * 0.2} Q${-r * 1.05},${hc - r * 1.08} 0,${hc - r * 1.04} Q${r * 1.05},${hc - r * 1.08} ${r * 0.98},${hc - r * 0.2} Q${r * 0.7},${hc - r * 0.6} ${r * 0.2},${hc - r * 0.62} Q${-r * 0.2},${hc - r * 0.48} ${-r * 0.5},${hc - r * 0.66} Q${-r * 0.8},${hc - r * 0.5} ${-r * 0.98},${hc - r * 0.2} Z" ${st(C.hairLight)}/>`,
  face: (hc, r, o, mx, my) => [[-62, -22], [-48, -30], [-54, -12], [56, -22], [42, -30], [48, -12]].map(p => `<circle cx="${mx + p[0]}" cy="${my + p[1]}" r="3.5" fill="#b5694a"/>`).join(''),
};
// портреты детей (фото/рисунки)
function kid(kind, o = {}) {
  o = Object.assign({ look: [1, 0], brow: 0.2, mouth: 0.6 }, o);
  const K = kind === 'misha' ? {
    shirt: C.mustard, hair: C.hairDark,
    hairF: (hc, r) => `<path d="M${-r},${hc - r * 0.1} Q${-r * 1.15},${hc - r * 1.2} 0,${hc - r * 1.1} Q${r * 1.2},${hc - r * 1.15} ${r},${hc - r * 0.15} L${r * 0.7},${hc - r * 0.6} L${r * 0.45},${hc - r * 0.42} L${r * 0.2},${hc - r * 0.66} L${-r * 0.1},${hc - r * 0.45} L${-r * 0.4},${hc - r * 0.68} L${-r * 0.7},${hc - r * 0.42} Z" ${st(C.hairDark)}/>`
  } : {
    shirt: C.greyblue, hair: C.hairLight,
    hairF: (hc, r) => `<path d="M${-r * 0.98},${hc - r * 0.3} Q${-r},${hc - r * 1.1} 0,${hc - r * 1.06} Q${r},${hc - r * 1.1} ${r * 0.98},${hc - r * 0.3} Q${r * 0.3},${hc - r * 0.72} ${-r * 0.98},${hc - r * 0.3} Z" ${st(C.hairLight)}/>`
  };
  const hc = -230, r = 100, fx = o.look[0] * 8, ey = hc - 10, er = 30;
  let s = `<path d="M-150,0 Q-150,-120 -60,-130 L60,-130 Q150,-120 150,0 Z" ${st(K.shirt)}/>
   ${line('M-30,-128 L-15,-106 L0,-126 L15,-106 L30,-128')}
   <circle cx="${-r + 4}" cy="${hc + 6}" r="18" ${st(C.skin)}/><circle cx="${r - 4}" cy="${hc + 6}" r="18" ${st(C.skin)}/>
   <circle cx="0" cy="${hc}" r="${r}" ${st(C.skin)}/>` + K.hairF(hc, r);
  for (const side of [-1, 1]) {
    s += eye(side * 36 + fx, ey, er, o.look[0], o.look[1], 0);
    s += line(`M${side * 36 + fx - side * 28},${ey - er - 14 - o.brow * 12} L${side * 36 + fx + side * 30},${ey - er - 12}`, 13);
  }
  if (kind === 'denis') s += `<g fill="none" stroke="${C.ink}" stroke-width="5"><circle cx="${-36 + fx}" cy="${ey}" r="${er + 7}"/><circle cx="${36 + fx}" cy="${ey}" r="${er + 7}"/><path d="M${-36 + fx + er + 7},${ey} L${36 + fx - er - 7},${ey}"/></g>`;
  s += line(`M${fx * 1.3},${hc + 4} Q${fx * 1.3 + 38},${hc + 38} ${fx * 1.3 + 4},${hc + 42}`);
  s += line(`M${fx - 22},${hc + 58} Q${fx},${hc + 58 + o.mouth * 20} ${fx + 22},${hc + 58}`, 6);
  return s;
}

// ---------- элементы фона ----------
function pine(x, y, h, col) {
  const w = h * 0.42;
  return `<path d="M${x},${y - h} L${x + w * 0.6},${y - h * 0.55} L${x + w * 0.35},${y - h * 0.55} L${x + w},${y - h * 0.12} L${x - w},${y - h * 0.12} L${x - w * 0.35},${y - h * 0.55} L${x - w * 0.6},${y - h * 0.55} Z" ${st(col || C.forest)}/>
    <rect x="${x - 10}" y="${y - h * 0.12}" width="20" height="${h * 0.12}" ${st('#6b5a48')}/>`;
}
function forestRow(y, h, n, seed, col, x0 = -60, x1 = 1140) {
  let s = '', r = seed;
  const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * i / (n - 1) + (rnd() - 0.5) * 40; s += pine(x, y + rnd() * 20, h * (0.8 + rnd() * 0.4), col); }
  return s;
}
// панельный корпус: lit — Set индексов светящихся окон, dark — ночь
function panel(x, y, w, h, floors, cols, o = {}) {
  let s = `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" ${st(o.wall || C.greyblueLt)}/>`;
  s += `<rect x="${x - 10}" y="${y - h - 18}" width="${w + 20}" height="24" ${st(o.roof || C.greyblueDk)}/>`;
  const fh = (h - 40) / floors, cw = w / cols, ww = cw * 0.52, wh = fh * 0.5;
  let k = 0;
  for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++, k++) {
    const wx = x + c * cw + (cw - ww) / 2, wy = y - h + 30 + f * fh + (fh - wh) / 2;
    const on = o.lit && o.lit.has(k);
    if (on && o.dark) s += `<rect x="${x + c * cw - 6}" y="${y - h + 30 + f * fh - 6}" width="${cw + 12}" height="${fh + 12}" rx="30" fill="${C.lit}" opacity="0.28"/>`;
    const col = on ? (o.litCol || C.lit) : (o.dark ? C.winDk : C.win);
    s += `<rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" ${st(col)}/>`;
    if (!on) s += line(`M${wx + ww / 2},${wy} L${wx + ww / 2},${wy + wh}`, 4);
  }
  if (o.door) s += `<rect x="${x + w / 2 - 50}" y="${y - 150}" width="100" height="150" ${st(C.mustard)}/><rect x="${x + w / 2 - 80}" y="${y - 176}" width="160" height="26" ${st(C.greyblueDk)}/>`;
  return s;
}
function bricks(x, y, w, h, o = {}) {
  const bw = o.bw || 150, bh = o.bh || 66;
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${o.fill || C.brick}"/>`;
  let d = '';
  for (let yy = y + bh, row = 0; yy < y + h; yy += bh, row++) d += `M${x},${yy} L${x + w},${yy} `;
  for (let yy = y, row = 0; yy < y + h; yy += bh, row++)
    for (let xx = x + (row % 2 ? bw / 2 : bw); xx < x + w; xx += bw) d += `M${xx},${yy} L${xx},${Math.min(yy + bh, y + h)} `;
  s += line(d, o.seam || SW * 0.7, o.seamCol || C.ink);
  return s + `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${st('none')}/>`;
}
function rain(t, n = 70, seed = 3, col = '#c9d6e6', op = 0.6) {
  let s = '', r = seed;
  const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < n; i++) {
    const x0 = rnd() * 1200 - 60, sp = 1400 + rnd() * 600, ph = rnd();
    const y = ((ph * 2200 + t * sp) % 2200) - 150, x = x0 - (y + 150) * 0.12;
    s += `<line x1="${x}" y1="${y}" x2="${x - 9}" y2="${y + 60}" stroke="${col}" stroke-width="4" stroke-linecap="round" opacity="${op}"/>`;
  }
  return s;
}
function lamp(x, y, on, h = 520) {
  return tube([[x, y], [x, y - h], [x + 70, y - h]], 16, C.greyblueDk) +
    `<path d="M${x + 40},${y - h - 4} L${x + 110},${y - h - 4} L${x + 96},${y - h + 30} L${x + 54},${y - h + 30} Z" ${st(on ? C.lit : C.concreteDk)}/>`;
}

// ---------- шапка кадра ----------
function header(day = 'СУББОТА, 13 ИЮНЯ', tag = 'ДЕНЬ 1') {
  return `<g><rect x="70" y="70" width="610" height="96" rx="20" ${st(C.white)}/>
   <text x="375" y="136" text-anchor="middle" font-family="Neucha" font-size="56" fill="${C.ink}">${day}</text>
   <rect x="710" y="62" width="300" height="112" rx="18" ${st(C.red)} transform="rotate(-3,860,118)"/>
   <text x="860" y="140" text-anchor="middle" font-family="Rubik" font-weight="900" font-size="64" fill="${C.white}" transform="rotate(-3,860,118)">${tag}</text></g>`;
}

// ---------- фоны 1080×1920 ----------
const BG = {};
// 1. Комната корпуса: пустая кровать, окно, список на доске
BG.room = (o = {}) => `
  <rect width="1080" height="1920" fill="${C.greyblueLt}"/>
  <rect x="0" y="1380" width="1080" height="540" ${st('#a28a68')}/>
  ${line('M0,1500 L1080,1500 M0,1640 L1080,1640 M0,1800 L1080,1800', 5)}
  <rect x="560" y="380" width="400" height="520" ${st(C.white)}/>
  <rect x="590" y="410" width="340" height="460" fill="${o.night ? C.winDk : '#c9cfd6'}"/>
  ${line('M760,410 L760,870 M590,640 L930,640')}
  ${forestRow(870, 220, 5, 7, o.night ? C.forestDk : C.forest, 600, 920)}
  <path d="M${560 - 30},360 Q${620 + (o.wind || 0) * 40},640 ${540 + (o.wind || 0) * 60},940 L${500},940 L${500},360 Z" ${st(C.mustardLt)}/>
  <rect x="440" y="350" width="560" height="26" rx="10" ${st(C.greyblueDk)}/>
  <rect x="80" y="430" width="360" height="460" ${st('#b58f63')}/>
  <rect x="112" y="462" width="296" height="400" ${st(C.white)}/>
  <text x="260" y="525" text-anchor="middle" font-family="Neucha" font-size="40" fill="${C.ink}">СПИСОК СМЕНЫ</text>
  ${[0, 1, 2, 3, 4, 5].map(i => line(`M140,${580 + i * 50} L${300 + (i * 37) % 90},${580 + i * 50}`, 6, C.greyblueDk)).join('')}
  <circle cx="260" cy="440" r="14" ${st(C.red, 5)}/>
  <rect x="120" y="1180" width="700" height="140" rx="16" ${st(C.mustard)}/>
  ${tube([[130, 1330], [130, 1480]], 20, C.concreteDk)}${tube([[810, 1330], [810, 1480]], 20, C.concreteDk)}
  <rect x="100" y="1040" width="40" height="300" rx="10" ${st(C.concreteDk)}/>
  <rect x="150" y="1120" width="220" height="80" rx="34" ${st(C.white)}/>
  ${line('M200,1250 Q450,1230 780,1262', 6)}`;
// 2. Ворота лагеря на рассвете
BG.gate = (o = {}) => {
  const night = o.night, eve = o.evening;
  const sky1 = night ? '#1d2638' : eve ? '#7f7f99' : '#b7c3cf', sky2 = night ? '#26324a' : eve ? '#c9926b' : '#e6cb8e';
  return `
  <rect width="1080" height="1920" fill="${sky1}"/>
  <rect y="700" width="1080" height="420" fill="${sky2}"/>
  ${night ? '' : `<circle cx="820" cy="980" r="90" ${st(eve ? '#e3a36a' : C.lit)}/>`}
  ${forestRow(1120, 360, 9, 11, night ? C.forestDk : C.forest)}
  ${panel(560, 1260, 420, 330, 3, 4, { dark: night, lit: o.lit, roof: C.greyblueDk })}
  <rect y="1240" width="1080" height="680" ${st(night ? '#4b4c42' : C.ground)}/>
  ${forestRow(1250, 240, 6, 5, night ? '#2a372d' : C.forestDk, -80, 360)}
  ${[...Array(12)].map((_, i) => `<rect x="${i * 92 - 20}" y="1300" width="70" height="200" ${st(C.concrete)}/>`).join('')}
  <rect x="330" y="1080" width="90" height="480" ${st(C.brick)}/><rect x="660" y="1080" width="90" height="480" ${st(C.brick)}/>
  ${tube([[375, 1080], [375, 1010], [705, 1010], [705, 1080]], 14, C.greyblueDk)}
  <rect x="400" y="960" width="280" height="96" rx="10" ${st(C.white)}/>
  <text x="540" y="1000" text-anchor="middle" font-family="Neucha" font-size="34" fill="${C.ink}">ЛАГЕРЬ</text>
  <text x="540" y="1040" text-anchor="middle" font-family="Neucha" font-size="40" fill="${C.red}">«СОСНОВЫЙ»</text>
  ${o.closed ? `<rect x="420" y="1170" width="240" height="380" fill="none" stroke="${C.ink}" stroke-width="${SW}"/>
    ${[...Array(7)].map((_, i) => line(`M${445 + i * 32},1170 L${445 + i * 32},1550`, 9)).join('')}
    ${line('M500,1330 Q540,1380 580,1330', 10, '#8c8c90')}<rect x="520" y="1350" width="40" height="44" rx="6" ${st(C.mustard)}/>`
    : `<path d="M420,1170 L330,1140 L330,1580 L420,1550 Z" fill="none" stroke="${C.ink}" stroke-width="${SW}"/><path d="M660,1170 L750,1140 L750,1580 L660,1550 Z" fill="none" stroke="${C.ink}" stroke-width="${SW}"/>`}
  <path d="M0,1920 L380,1560 L700,1560 L1080,1920 Z" ${st(night ? '#3a3b3d' : C.concreteDk)}/>
  ${lamp(160, 1560, o.lamp)}`;
};
// 3. Заброшенный цех: кирпичная стена, трубы, стрелки и кран мелом
BG.workshop = (o = {}) => {
  const marks = o.marks === false ? '' : `
   <g opacity="${o.marksOp ?? 1}">
   ${line('M150,1060 L330,1060 M290,1020 L330,1060 L290,1100', 12, C.chalk)}
   ${line('M420,1180 L600,1180 M560,1140 L600,1180 L560,1220', 12, C.chalk)}
   <g fill="none" stroke="${C.chalk}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="700" cy="1140" r="24"/><path d="M676,1140 L724,1140 M700,1116 L700,1164 M700,1164 L700,1210 M640,1210 L770,1210 L770,1240 L640,1240 Z M770,1225 Q830,1225 830,1270 L830,1290"/>
    <path d="M830,1320 Q815,1345 830,1355 Q845,1345 830,1320 Z"/></g>
   ${line('M790,1060 L860,1060 M830,1030 L860,1060 L830,1090', 10, C.chalk)}
   </g>`;
  return `
  <rect width="1080" height="1920" fill="#2b2a30"/>
  ${bricks(0, 300, 1080, 1260, { fill: C.brick })}
  <rect x="620" y="420" width="320" height="230" ${st(C.winDk)}/>
  ${line('M780,420 L780,650 M620,535 L940,535')}
  <path d="M640,440 L720,520 L700,440 Z M880,600 L920,560 L920,630 Z" fill="${C.greyblueLt}"/>
  ${tube([[-20, 820], [1100, 820]], 46, C.greyblue)}
  ${tube([[240, 820], [240, 1550]], 40, C.greyblue)}
  <rect x="204" y="780" width="72" height="80" rx="10" ${st(C.greyblueDk)}/>
  <circle cx="240" cy="740" r="36" ${st(C.red)}/>${line('M204,740 L276,740 M240,704 L240,776', 6)}
  ${marks}
  <rect y="1550" width="1080" height="370" ${st('#55534f')}/>
  ${line('M80,1700 L300,1680 M600,1820 L900,1790 M420,1620 L520,1640', 5)}`;
};
// 4. Котельная утром
BG.boiler = (o = {}) => `
  <rect width="1080" height="1920" fill="#c2cbd3"/>
  <rect y="760" width="1080" height="300" fill="#e2d2a8"/>
  ${forestRow(1060, 300, 8, 21, C.forest)}
  <rect x="640" y="240" width="130" height="900" ${st(C.brick)}/>
  ${line('M640,400 L770,400 M640,560 L770,560 M640,720 L770,720', 6)}
  <rect x="620" y="226" width="170" height="40" ${st(C.brickDk)}/>
  ${bricks(120, 900, 840, 520, { fill: C.brick })}
  <rect x="120" y="880" width="840" height="40" ${st(C.greyblueDk)}/>
  <rect x="260" y="980" width="440" height="80" rx="8" ${st(C.white)}/>
  <text x="480" y="1038" text-anchor="middle" font-family="Neucha" font-size="56" fill="${C.ink}">КОТЕЛЬНАЯ</text>
  <rect x="720" y="1120" width="170" height="300" ${st(C.greyblueDk)}/><circle cx="860" cy="1280" r="10" ${st(C.mustard, 5)}/>
  ${tube([[0, 1180], [120, 1180]], 40, C.greyblue)}
  <rect y="1410" width="1080" height="510" ${st(C.ground)}/>
  ${line('M100,1600 Q300,1580 500,1620 M600,1760 Q800,1730 1000,1770', 5)}`;
// 5. Ночной лагерь с дороги, один корпус светится
BG.night = (o = {}) => `
  <rect width="1080" height="1920" fill="#18202f"/>
  ${[[120, 300], [380, 220], [900, 360], [700, 180], [240, 520]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="${C.white}" opacity="0.5"/>`).join('')}
  ${forestRow(1060, 380, 9, 31, '#263429')}
  ${panel(110, 1180, 360, 360, 3, 3, { dark: true, lit: o.litA, wall: '#56647a', roof: '#3a465a' })}
  ${panel(560, 1180, 420, 420, 4, 4, { dark: true, lit: o.litB, wall: '#56647a', roof: '#3a465a' })}
  <rect y="1170" width="1080" height="750" ${st('#2f342f')}/>
  ${[...Array(12)].map((_, i) => `<rect x="${i * 92 - 20}" y="1210" width="70" height="170" ${st('#5f656b')}/>`).join('')}
  <path d="M0,1920 L420,1440 L660,1440 L1080,1920 Z" ${st('#3a3b3e')}/>
  ${line('M540,1480 L540,1540 M540,1600 L540,1690 M540,1770 L540,1900', 14, '#8d8a7c')}`;

window.ART = { SW, C, st, line, tube, limb, eye, phone, flashlight, person, ZAKHAR, OLGA, LENA, kid,
  pine, forestRow, panel, bricks, rain, lamp, header, BG,
  zakhar: o => person(ZAKHAR, o), olga: o => person(OLGA, o), lena: o => person(LENA, o) };
})();
