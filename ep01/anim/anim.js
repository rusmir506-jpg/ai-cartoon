// «Не та смена» — анимация: frame(t) возвращает SVG кадра 1080×1920 на момент t (секунды).
(function () {
const A = ART, C = A.C, st = A.st, line = A.line;
const TL = window.TL;
// время слова: W('11','кран') — начало слова в реплике
const W = (n, w, k = 0) => { const a = TL.words.filter(x => x.line === n && x.w.toLowerCase() === w.toLowerCase()); return a[k] ? a[k].s : TL.lines[n]; };
const L = n => TL.lines[n];
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const prog = (t, a, b) => clamp((t - a) / (b - a));
const ease = x => x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
const back = x => { const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const pop = (t, a, d = 0.35) => t < a ? 0 : back(prog(t, a, a + d));
const noise = (t, s = 1) => Math.sin(t * 7.3 * s) * 0.5 + Math.sin(t * 13.1 * s + 1.7) * 0.3 + Math.sin(t * 29.7 * s + 4.1) * 0.2;
// моргание раз в ~3 с, своя фаза у каждого
const blink = (t, ph = 0) => { const x = (t + ph) % 3.3; return x < 0.12 ? 1 : 0; };
// рот при речи (вожатая и т.п.)
function talk(t, a, b) { if (t < a || t > b) return 0; return clamp(0.25 + 0.75 * Math.abs(Math.sin((t - a) * 17))); }

const g = (tr, s) => `<g transform="${tr}">${s}</g>`;
const hdr = () => A.header();
function polaroid(x, y, rot, sc, kind, label, extra = '') {
  return g(`translate(${x},${y}) rotate(${rot}) scale(${sc})`, `
   <rect x="-170" y="-420" width="340" height="440" ${st(C.white)}/>
   <rect x="-140" y="-390" width="280" height="330" fill="${C.greyblueLt}"/>
   <clipPath id="pc${kind}"><rect x="-140" y="-390" width="280" height="330"/></clipPath>
   <g clip-path="url(#pc${kind})"><g transform="translate(0,-55) scale(0.92)">${A.kid(kind)}</g></g>
   <rect x="-140" y="-390" width="280" height="330" fill="none" stroke="${C.ink}" stroke-width="7"/>
   <text x="0" y="-12" text-anchor="middle" font-family="Neucha" font-size="42">${label}</text>${extra}`);
}
function bubble(x, y, sc, inner) {
  return g(`translate(${x},${y}) scale(${sc})`, `
   <circle cx="-170" cy="190" r="16" ${st(C.white)}/><circle cx="-130" cy="150" r="24" ${st(C.white)}/>
   <ellipse cx="0" cy="0" rx="230" ry="160" ${st(C.white)}/>${inner}`);
}
function clockIcon(x, y, sc, txt, hand) {
  return g(`translate(${x},${y}) scale(${sc})`, `<circle r="110" ${st(C.white)}/>
   ${line(`M0,0 L0,-70`, 12)}${line(`M0,0 L${Math.sin(hand) * 55},${-Math.cos(hand) * 55}`, 12)}<circle r="10" fill="${C.ink}"/>
   <rect x="-110" y="120" width="220" height="80" rx="16" ${st(C.red)}/>
   <text y="180" text-anchor="middle" font-family="Rubik" font-weight="900" font-size="58" fill="${C.white}">${txt}</text>`);
}
// затемнение с пятном света
function spotlight(id, cx, cy, r, dark, soft = 0.55) {
  return `<defs><radialGradient id="rg${id}"><stop offset="0" stop-color="#000"/><stop offset="${soft}" stop-color="#000"/><stop offset="1" stop-color="#fff"/></radialGradient>
   <mask id="m${id}"><rect x="-500" y="-500" width="2100" height="2900" fill="#fff"/>${r > 0 ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#rg${id})"/>` : ''}</mask></defs>
   <rect x="-500" y="-500" width="2100" height="2900" fill="#08080c" opacity="${dark}" mask="url(#m${id})"/>`;
}
function walkStep(t, a, b) { return t > a && t < b ? Math.sin((t - a) * 9) : 0; }

// ---------- сцены ----------
const S = [];
// 1. Список смены (крупно) → пустая кровать
S.push({ a: 0, b: W('01', 'А'), f(t) {
  const z = 1.25 + t * 0.03;
  const names = ['Артём Б.', 'Соня Г.', 'Паша Д.', 'Миша Е.', 'Вика Ж.', 'Лёша З.', 'Катя И.'];
  const yName = i => 640 + i * 120;
  const target = 3, tHit = W('01', 'имя');
  const fy = t < tHit ? yName(0) + (yName(target) - yName(0)) * ease(prog(t, 0.2, tHit)) : yName(target);
  const circ = prog(t, tHit, tHit + 0.6);
  return `<rect width="1080" height="1920" fill="#b58f63"/>
   ${g(`translate(540,960) scale(${z}) translate(-540,-960)`, `
    <rect x="130" y="330" width="820" height="1250" ${st(C.white)} transform="rotate(-2,540,960)"/>
    <g transform="rotate(-2,540,960)">
     <circle cx="540" cy="360" r="22" ${st(C.red)}/>
     <text x="540" y="500" text-anchor="middle" font-family="Neucha" font-size="80">СПИСОК СМЕНЫ</text>
     <text x="540" y="560" text-anchor="middle" font-family="Neucha" font-size="44" fill="${C.greyblueDk}">2-й отряд · июнь</text>
     ${names.map((n, i) => `<text x="230" y="${yName(i) + 40}" font-family="Neucha" font-size="76" fill="${C.ink}">${i + 1}. ${n}</text>`).join('')}
     ${line(`M${180},${yName(target) + 14} m0,0`, 1)}
     <ellipse cx="400" cy="${yName(target) + 14}" rx="230" ry="62" fill="none" stroke="${C.red}" stroke-width="12" stroke-dasharray="1100" stroke-dashoffset="${1100 * (1 - circ)}" transform="rotate(-4,400,${yName(target) + 14})"/>
    </g>
    ${A.tube([[1200, fy + 300], [760, fy + 60]], 46, C.mustard)}<circle cx="740" cy="${fy + 50}" r="34" ${st(C.skin)}/>
    ${line(`M716,${fy + 40} L640,${fy + 20}`, 22, C.ink)}${line(`M716,${fy + 40} L640,${fy + 20}`, 10, C.skin)}`)}
   ${spotlight('s1', 700, 1000, 760, 0.35 + noise(t, 0.6) * 0.05)}`;
} });
S.push({ a: W('01', 'А'), b: L('02'), f(t, lt) {
  const z = 1 + lt * 0.05, wind = Math.sin(t * 2.2);
  const flick = (Math.sin(t * 40) > 0.6 && (t % 1.7) < 0.3) ? 0.25 : 0;
  return g(`translate(540,1200) scale(${z}) translate(-540,-1200)`, A.BG.room({ wind }) +
    `<clipPath id="win1"><rect x="590" y="410" width="340" height="460"/></clipPath><g clip-path="url(#win1)">${A.rain(t, 40, 4, '#eef2f7', 0.8)}</g>`) +
   `<rect width="1080" height="1920" fill="#0b0d14" opacity="${0.18 + flick}"/>` + hdr();
} });
// 2. Ворота на рассвете, Захар входит, фото Миши
S.push({ a: L('02'), b: L('03'), f(t, lt) {
  const x = -200 + 560 * ease(prog(t, L('02'), L('02') + 1.6));
  const mp = pop(t, W('02', 'Миша')), mout = prog(t, W('02', 'Лагерь') - 0.2, W('02', 'Лагерь') + 0.1);
  const z = 1 + prog(t, W('02', 'Лагерь'), L('03')) * 0.12;
  return g(`translate(540,1000) scale(${z}) translate(-540,-1000)`, A.BG.gate({ lamp: Math.sin(t * 30) > -0.2 }) +
     g(`translate(${x},1560) scale(0.82)`, A.zakhar({ look: [1, 0], step: walkStep(t, L('02'), L('02') + 1.6), blink: blink(t), hold: 'phone', rec: true, recOn: (t % 1) < 0.6, armR: [-8, -120], brow: 0.4 }))) +
   A.rain(t, 50, 7) +
   (mp > 0 && mout < 1 ? g(`translate(${790 + mout * 600},650) scale(${mp})`, polaroid(0, 0, 6, 0.9, 'misha', 'Миша, 10')) : '') + hdr();
} });
// 3. Крупно Захар с телефоном
S.push({ a: L('03'), b: L('04'), f(t, lt) {
  const bob = Math.sin(t * 2) * 6, worried = prog(t, W('03', 'Сегодня'), W('03', 'Сегодня') + 0.4);
  const up = ease(prog(t, W('03', 'Привык') - 0.2, W('03', 'Привык') + 0.4));
  return g('translate(540,1000) scale(1.7) translate(-540,-1150)', A.BG.gate({ lamp: true })) + `<rect width="1080" height="1920" fill="#d8c9a6" opacity="0.25"/>` +
   A.rain(t, 35, 9, '#e8eef5', 0.5) +
   g(`translate(560,${2380 + bob}) scale(1.95)`, A.zakhar({ look: [-1 + up * 1.6, 0.1], blink: blink(t, 1), hold: 'phone', rec: true, recOn: (t % 1) < 0.6, armR: [-8 + up * -10, -100 - up * 30], armL: [14, 6], brow: 0.2 + worried * 0.8, mouth: -worried * 0.5 })) +
   hdr();
} });
// 4. Ольга подходит; пузырь «одна парта»
S.push({ a: L('04'), b: L('05'), f(t, lt) {
  const ox = 1300 - 520 * ease(prog(t, L('04'), L('04') + 1.3));
  const bp = pop(t, W('04', 'Когда-то') - 0.1) * (1 - prog(t, W('04', 'Теперь'), W('04', 'Теперь') + 0.25));
  const cap = pop(t, W('04', 'полиции'), 0.3);
  const desk = `<rect x="-150" y="10" width="300" height="70" ${st('#b58f63')}/>
    ${[-70, 70].map((x, i) => `<circle cx="${x}" cy="-50" r="52" ${st(C.skin)}/>${A.eye(x - 16, -60, 15, i ? -1 : 1, 0)}${A.eye(x + 16, -60, 15, i ? -1 : 1, 0)}${line(`M${x - 14},-20 Q${x},-8 ${x + 14},-20`, 5)}`).join('')}
    <path d="M-115,-95 Q-70,-140 -25,-95 L-25,-75 L-115,-75 Z" ${st(C.hairGrey)}/><path d="M25,-95 Q70,-145 115,-95 L120,-30 L100,-60 L40,-60 L20,-30 Z" ${st(C.hairBrown)}/>
    <text x="0" y="125" text-anchor="middle" font-family="Neucha" font-size="40">1-й «Б»</text>`;
  return A.BG.gate({ lamp: true }) +
   g(`translate(330,1560) scale(0.82)`, A.zakhar({ look: [1, 0], blink: blink(t, 0.4), hold: 'phone', rec: true, recOn: (t % 1) < 0.6, armR: [-8, -120], mouth: 0.3 * bp })) +
   g(`translate(${ox},1560) scale(0.82)`, A.olga({ look: [-1, 0], step: walkStep(t, L('04'), L('04') + 1.3), blink: blink(t, 1.7), mouth: 0.2, armR: [12 + cap * 0, 6] })) +
   (bp > 0.01 ? bubble(560, 520, bp, desk) : '') +
   (cap > 0 ? g(`translate(${ox},700) scale(${cap})`, `<rect x="-140" y="-46" width="280" height="80" rx="14" ${st(C.navy)}/><text y="14" text-anchor="middle" font-family="Rubik" font-weight="900" font-size="44" fill="${C.white}">ПОЛИЦИЯ</text>`) : '') +
   A.rain(t, 40, 13) + hdr();
} });
// 5. Телефон Кирилла в траве → крупно Захар
S.push({ a: L('05'), b: L('06'), f(t, lt) {
  const tUp = W('05', 'поднимает'), up = ease(prog(t, tUp, tUp + 1.0));
  const px = 540, py = 1250 - up * 450, rot = -70 * (1 - up), sc = 1.6 + up * 1.4;
  const lock = prog(t, W('05', 'Это') - 0.2, W('05', 'Это') + 0.2), name = pop(t, W('05', 'Кирилла'));
  const handY = tUp > t ? -400 : -400 + (py - 60 + 400) * ease(prog(t, tUp - 0.4, tUp));
  let blades = '';
  for (let i = 0; i < 26; i++) { const x = (i * 97) % 1120 - 20, y = 980 + (i * 53) % 700, sw = Math.sin(t * 2 + i) * 14;
    blades += line(`M${x},${y} Q${x + sw},${y - 50} ${x + sw * 2},${y - 110}`, 10, '#6c7a4b'); }
  return `<rect width="1080" height="1920" fill="${C.grass}"/>${blades}
   <g transform="translate(${px},${py}) rotate(${rot}) scale(${sc})">
    <rect x="-26" y="-48" width="52" height="92" rx="9" ${st(C.navy, 4)}/>
    <rect x="-17" y="-38" width="34" height="68" rx="3" fill="${lock > 0 ? '#3d5378' : '#20283a'}"/>
    <circle cx="8" cy="22" r="7" ${st(C.mustard, 3)}/>
    ${lock > 0 ? `<text y="-14" text-anchor="middle" font-family="Rubik" font-weight="700" font-size="12" fill="${C.white}" opacity="${lock}">05:12</text>
      <text y="4" text-anchor="middle" font-family="Neucha" font-size="7" fill="${C.white}" opacity="${lock}">1 голосовое</text>` : ''}
    ${line('M-17,-38 L10,-10', 2, '#ffffff55')}
   </g>
   ${A.tube([[620, -200], [600, handY]], 46, C.greyblueLt)}<circle cx="600" cy="${handY}" r="34" ${st(C.skin)}/>
   ${name > 0 ? g(`translate(540,560) scale(${name})`, `<rect x="-250" y="-70" width="500" height="120" rx="22" ${st(C.white)}/><text y="18" text-anchor="middle" font-family="Rubik" font-weight="900" font-size="60" fill="${C.ink}">КИРИЛЛ, 16</text>`) : ''}
   ${A.rain(t, 40, 17)}${hdr()}`;
} });
S.push({ a: L('06'), b: L('07'), f(t, lt) {
  const city = pop(t, W('06', 'дома'));
  const town = g('translate(-150,40) scale(0.38)', A.panel(0, 0, 300, 360, 4, 3, {}) + A.panel(360, 60, 300, 420, 5, 3, {}) + A.panel(720, -20, 260, 300, 3, 2, {}));
  return A.BG.gate({ lamp: true }) + `<rect width="1080" height="1920" fill="#d8c9a6" opacity="0.3"/>` +
   g(`translate(500,${2500 + Math.sin(t * 2) * 5}) scale(2.3)`, A.zakhar({ look: [-1, -0.3], blink: blink(t, 2), brow: 0.9, mouth: -0.5, armL: [10, 4], armR: [10, 4] })) +
   (city > 0 ? bubble(720, 470, city * 0.85, town + `<text y="110" text-anchor="middle" font-family="Neucha" font-size="48">город</text>`) : '') +
   A.rain(t, 35, 19) + hdr();
} });
// 6. Голосовое на экране телефона, чужой голос
S.push({ a: L('07'), b: L('08'), f(t, lt) {
  const tv = L('07v'), voice = t >= tv && t < tv + 2.2;
  const pl = prog(t, tv, tv + 1.9);
  const jit = voice ? noise(t * 3, 2) * 10 : 0;
  const flick = voice && Math.sin(t * 50) > 0.3 ? 0.35 : 0;
  let bars = '';
  for (let i = 0; i < 22; i++) {
    const base = 26 + Math.abs(Math.sin(i * 1.7)) * 80;
    const h = voice ? base * (0.5 + Math.abs(noise(t + i * 0.37, 2))) * 1.4 : base;
    bars += `<rect x="${-300 + i * 27}" y="${-h / 2}" width="16" height="${h}" rx="8" fill="${i / 22 < pl ? C.red : C.greyblueLt}"/>`;
  }
  return `<rect width="1080" height="1920" fill="#141822"/>
   ${g(`translate(${540 + jit},1000) rotate(${jit * 0.2})`, `
    <rect x="-420" y="-720" width="840" height="1440" rx="80" ${st(C.navy)}/>
    <rect x="-380" y="-650" width="760" height="1300" rx="20" fill="#1f2a3e"/>
    <text x="0" y="-560" text-anchor="middle" font-family="Rubik" font-weight="700" font-size="44" fill="${C.greyblueLt}">Неизвестный номер</text>
    <text x="0" y="-500" text-anchor="middle" font-family="Neucha" font-size="40" fill="${C.greyblue}">сегодня, 03:47</text>
    <g transform="translate(0,-160)"><rect x="-360" y="-90" width="720" height="180" rx="40" ${st(C.white)}/>
     <circle cx="-290" cy="0" r="48" ${st(voice ? C.red : C.mustard)}/>
     ${voice ? `<rect x="-308" y="-22" width="12" height="44" fill="${C.white}"/><rect x="-286" y="-22" width="12" height="44" fill="${C.white}"/>` : `<path d="M-305,-24 L-268,0 L-305,24 Z" fill="${C.white}"/>`}
     <g transform="translate(60,0)">${bars}</g></g>
    ${t > W('07', 'Чужой') ? `<text x="0" y="140" text-anchor="middle" font-family="Neucha" font-size="56" fill="${C.greyblueLt}" opacity="${prog(t, W('07', 'Чужой'), W('07', 'Чужой') + 0.3)}">чужой голос…</text>` : ''}
    ${voice ? `<text x="${noise(t * 5) * 8}" y="330" text-anchor="middle" font-family="Neucha" font-size="74" fill="${C.red}">Смена ещё</text><text x="${-noise(t * 5) * 8}" y="420" text-anchor="middle" font-family="Neucha" font-size="74" fill="${C.red}">не закончилась.</text>` : ''}`)}
   <rect width="1080" height="1920" fill="#000" opacity="${flick}"/>
   ${voice ? `<rect y="${(t * 900) % 1920}" width="1080" height="18" fill="${C.white}" opacity="0.15"/>` : ''}
   ${hdr()}`;
} });
// 7. Рация: «ждите три часа» → Захар уходит
S.push({ a: L('08'), b: L('10'), f(t, lt) {
  const ck = pop(t, W('08', 'Три')) * (1 - prog(t, L('09'), L('09') + 0.25));
  const turn = t > L('09'), go = ease(prog(t, L('09') + 0.6, L('10')));
  const pan = go * 260;
  const radio = t > W('08', 'Ответ') && t < L('09');
  return g(`translate(${-pan},0)`, A.BG.gate({ lamp: Math.sin(t * 23) > -0.4 }) +
     g(`translate(${330 + go * 900},1560) scale(0.82)`, A.zakhar({ look: turn ? [1, 0] : [1, 0], step: walkStep(t, L('09') + 0.6, L('10')), blink: blink(t, 0.4), hold: 'phone', rec: true, recOn: (t % 1) < 0.6, armR: [-8, -120], brow: turn ? -0.6 : 0.4, mouth: turn ? -0.3 : 0 })) +
     g(`translate(760,1560) scale(0.82)`, A.olga({ look: turn ? [1, 0] : [-1, 0], blink: blink(t, 1.2), holdL: 'radio', armL: [-6, -125], brow: radio ? 0.6 : 0, mouth: radio ? -0.4 : 0 })) +
     (radio ? [0, 1, 2].map(i => `<path d="M${620 - i * 26},${700 - i * 30} q${-30 - i * 10},${40 + i * 10} 0,${80 + i * 20}" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linecap="round" opacity="${(Math.sin(t * 8 - i) + 1) / 2}"/>`).join('') : '')) +
   (ck > 0 ? clockIcon(540, 560, ck, '3 ЧАСА', t * 2) : '') + A.rain(t, 45, 23) + hdr();
} });
// 8. Цех: фонарик, стрелки, кран, гаснет, вспышка телефона
S.push({ a: L('10'), b: L('13'), f(t, lt) {
  const t1 = W('11', 'стрелки'), t2 = W('11', 'кран'), tOff = W('12', 'гаснет'), tSnap = W('12', 'телефон');
  let cx, cy;
  const P = [[L('10'), 860, 600], [L('10') + 2.5, 520, 900], [t1 - 0.3, 260, 1060], [t1 + 0.6, 520, 1150], [t2 - 0.3, 740, 1230], [99, 740, 1230]];
  for (let i = 0; i < P.length - 1; i++) if (t >= P[i][0] && t < P[i + 1][0]) { const k = ease(prog(t, P[i][0], P[i + 1][0])); cx = P[i][1] + (P[i + 1][1] - P[i][1]) * k; cy = P[i][2] + (P[i + 1][2] - P[i][2]) * k; }
  cx += noise(t, 0.7) * 12; cy += noise(t + 3, 0.7) * 10;
  // фонарик подсаживается: мигает, а потом гаснет
  let r = 300 + noise(t, 2) * 20;
  if (t > W('10', 'Фонарик') && t < W('10', 'Фонарик') + 1.2 && Math.sin(t * 45) > 0.5) r *= 0.4;
  if (t > tOff) { const k = prog(t, tOff, tOff + 0.7); r = (Math.sin(t * 60) > 0 ? r : 0) * (1 - k); }
  const marks = prog(t, t1 - 0.3, t1 + 0.4);
  const flash = t > tSnap ? Math.max(0, 1 - (t - tSnap) / 0.35) : 0;
  const shot = t > tSnap + 0.15 ? pop(t, tSnap + 0.15) : 0;
  const zx = 1 + prog(t, t2, tOff) * 0.15;
  const fl = r > 40 ? `<path d="M310,1420 L${cx - r * 0.45},${cy - r * 0.2} L${cx + r * 0.45},${cy + r * 0.2} Z" fill="${C.lit}" opacity="0.18"/>` : '';
  return g(`translate(${cx},${cy}) scale(${zx}) translate(${-cx},${-cy})`, A.BG.workshop({ marksOp: marks }) + fl +
     spotlight('s8', cx, cy, r, 0.93)) +
   g('translate(170,1700) scale(0.8)', A.zakhar({ look: [1, -0.5], blink: blink(t), holdL: 'flashlight', armL: [-20, -110], flashAng: -40, flashOn: r > 40, hold: 'phone', rec: true, armR: [10, 4], brow: 0.6 })) +
   `<rect x="0" y="1000" width="1080" height="920" fill="#08080c" opacity="${t > tOff + 0.7 ? 0.7 : 0.45}"/>` +
   (shot > 0 ? g(`translate(820,${780}) rotate(6) scale(${shot})`, `<rect x="-190" y="-320" width="380" height="640" rx="40" ${st(C.navy)}/>
      <clipPath id="ph8"><rect x="-160" y="-280" width="320" height="560" rx="10"/></clipPath>
      <g clip-path="url(#ph8)"><g transform="translate(-160,-280) scale(0.6) translate(-560,-900)">${A.BG.workshop({})}</g></g>
      <rect x="-160" y="-280" width="320" height="560" rx="10" fill="none" stroke="${C.ink}" stroke-width="6"/>
      <circle cx="0" cy="285" r="0" />`) : '') +
   `<rect width="1080" height="1920" fill="#fff" opacity="${flash}"/>` + hdr();
} });
// 9. Вожатая шепчет у ворот
S.push({ a: L('13'), b: L('14'), f(t, lt) {
  const peek = ease(prog(t, L('13'), L('13') + 0.8));
  const ck = pop(t, W('13', 'шесть')) * 1;
  return A.BG.gate({ lamp: true }) + `<rect width="1080" height="1920" fill="#e6cb8e" opacity="0.12"/>` +
   g(`translate(300,1560) scale(0.82)`, A.zakhar({ look: [1, 0], blink: blink(t, 0.6), hold: 'phone', rec: true, recOn: (t % 1) < 0.6, armR: [-8, -120], brow: 0.5 })) +
   g(`translate(${1180 - peek * 360},1560) scale(0.86)`, A.lena({ look: [-1, 0.1], blink: blink(t, 2.2), brow: 0.9, open: talk(t, W('13', 'Не'), L('14') - 0.6) * 0.6, armR: [-30, -150], armL: [10, 10] })) +
   (t > W('13', 'Не') && t < L('14') - 0.4 ? `<text x="${610 + noise(t) * 4}" y="640" font-family="Neucha" font-size="64" fill="${C.greyblueDk}" opacity="0.8">шшш…</text>` : '') +
   (ck > 0 ? clockIcon(540, 460, ck * 0.8, '06:00', Math.PI) : '') + A.rain(t, 25, 29) + hdr();
} });
// 10. Котельная, 06:00: «ушли сами», Денис
S.push({ a: L('14'), b: L('16'), f(t, lt) {
  const tSelf = W('14', 'ушли'), tD = W('15', 'Денисом'), tLost = W('15', 'пропал'), tBan = W('15', 'запретили');
  const steps = prog(t, tSelf, tSelf + 1.6);
  const dp = pop(t, tD), stamp = pop(t, tLost, 0.25);
  const hush = t > tBan;
  let prints = '';
  for (let i = 0; i < 9; i++) if (steps * 9 > i) { const x = 520 + i * 60, y = 1720 - i * 34; prints += `<ellipse cx="${x + (i % 2) * 26}" cy="${y}" rx="14" ry="22" fill="${C.ink}" opacity="0.55" transform="rotate(30,${x},${y})"/>`; }
  const z = 1 + prog(t, L('14'), L('16')) * 0.06;
  return g(`translate(540,1300) scale(${z}) translate(-540,-1300)`, A.BG.boiler() + prints +
     g(`translate(250,1640) scale(0.8)`, A.zakhar({ look: [1, 0], blink: blink(t, 0.5), hold: 'phone', rec: true, recOn: (t % 1) < 0.6, armR: [-8, -120], brow: t > tSelf ? 0.9 : 0.3, mouth: t > tSelf ? -0.5 : 0, open: t > tD + 0.4 && t < tD + 0.9 ? 0.4 : 0 })) +
     g(`translate(640,1640) scale(0.82)`, A.lena({ look: hush ? [Math.sin(t * 3) > 0 ? 1 : -1, 0] : [-1, 0], blink: blink(t, 1.1), brow: 0.8, open: hush ? 0 : (talk(t, W('14', 'Их'), W('14', 'сами') + 0.4) + talk(t, tD, tBan)) * 0.55, armR: hush ? [-20, -165] : [10, 8], armL: [10, 8] }))) +
   (dp > 0 ? polaroid(820, 760, 5, 0.85 * dp, 'denis', 'Денис',
       stamp > 0 ? g(`translate(0,-220) rotate(-14) scale(${stamp})`, `<rect x="-160" y="-56" width="320" height="96" rx="10" fill="none" stroke="${C.red}" stroke-width="12"/><text y="20" text-anchor="middle" font-family="Rubik" font-weight="900" font-size="62" fill="${C.red}">ПРОПАЛ</text>`) : '') : '') +
   (hush ? `<text x="420" y="820" font-family="Rubik" font-weight="900" font-size="90" fill="${C.ink}" opacity="${prog(t, tBan, tBan + 0.3)}">ТСС!</text>` : '') +
   g('translate(0,0)', `<text x="900" y="300" text-anchor="middle" font-family="Rubik" font-weight="900" font-size="72" fill="${C.ink}">06:00</text>`) + hdr();
} });
// 11. Вечер: ворота на цепь, окна гаснут
S.push({ a: L('16'), b: L('17'), f(t, lt) {
  const lit = new Set(), n = 12, off = prog(t, W('16', 'Цепь'), W('16', 'Ни') + 0.3);
  for (let i = 0; i < n; i++) if (i / n >= off) lit.add((i * 5) % 12);
  const sw = W('16', 'Цепь'), shake = t > sw && t < sw + 0.4 ? Math.sin((t - sw) * 70) * 8 : 0;
  return g(`translate(${shake},0)`, A.BG.gate({ evening: true, closed: t > sw - 0.1, lit, lamp: (t % 2.3) > 0.2 })) +
   `<rect width="1080" height="1920" fill="#1c2238" opacity="${0.15 + off * 0.3}"/>` + A.rain(t, 70, 31) +
   g('translate(0,0)', `<rect x="380" y="1330" width="320" height="90" rx="14" ${st(C.white)} opacity="${prog(t, sw, sw + 0.3)}"/><text x="540" y="1392" text-anchor="middle" font-family="Rubik" font-weight="900" font-size="50" fill="${C.red}" opacity="${prog(t, sw, sw + 0.3)}">ЗАКРЫТО</text>`) +
   A.header('СУББОТА, 13 ИЮНЯ · 21:40');
} });
// 12. Ночь: съёмка с дороги, свет в корпусе, голос, тьма
S.push({ a: L('17'), b: 99, f(t, lt) {
  const tLight = W('18', 'горит'), tV = L('19v'), tEnd = tV + 2.2;
  if (t > tEnd) {
    const k = prog(t, tEnd + 0.3, tEnd + 0.8);
    return `<rect width="1080" height="1920" fill="#000"/>
      <text x="540" y="900" text-anchor="middle" font-family="Rubik" font-weight="900" font-size="92" fill="${C.white}" opacity="${k}">ПРОДОЛЖЕНИЕ</text>
      <text x="540" y="1010" text-anchor="middle" font-family="Rubik" font-weight="900" font-size="92" fill="${C.red}" opacity="${k}">СЛЕДУЕТ…</text>
      <text x="540" y="1120" text-anchor="middle" font-family="Neucha" font-size="56" fill="${C.greyblueLt}" opacity="${k}">серия 2 — скоро</text>`;
  }
  const on = t > tLight && !(t < tLight + 0.5 && Math.sin(t * 50) < 0);
  const z = 1 + prog(t, L('17'), tV) * 0.55;
  const voice = t > tV;
  const jit = voice ? noise(t * 4, 2) * 14 : 0;
  const rec = (t % 1) < 0.6;
  const secs = Math.floor(t - L('17')) + 23, tc = `00:00:${String(secs).padStart(2, '0')}`;
  const fc = `stroke="${C.white}" stroke-width="10" fill="none" stroke-linecap="round"`;
  return g(`translate(${jit},0) translate(770,980) scale(${z}) translate(-770,-980)`, A.BG.night({ litB: on ? new Set([5]) : new Set() })) +
   A.rain(t, 90, 37, '#9fb0c8', 0.6) +
   `<path d="M80,300 L80,220 L160,220 M920,220 L1000,220 L1000,300 M1000,1380 L1000,1460 L920,1460 M160,1460 L80,1460 L80,1380" ${fc}/>
    <circle cx="140" cy="290" r="16" fill="${C.red}" opacity="${rec ? 1 : 0.2}"/><text x="170" y="306" font-family="Rubik" font-weight="700" font-size="44" fill="${C.white}">REC ${tc}</text>
    <text x="930" y="306" text-anchor="end" font-family="Rubik" font-weight="700" font-size="40" fill="${C.white}">▮▯ 3%</text>` +
   (on ? `<circle cx="770" cy="980" r="${60 + Math.sin(t * 6) * 6}" fill="none" stroke="${C.lit}" stroke-width="8" opacity="0.8"/>` : '') +
   (voice ? `<rect width="1080" height="1920" fill="#000" opacity="${Math.sin(t * 40) > 0.4 ? 0.4 : 0.1}"/><rect y="${(t * 1300) % 1920}" width="1080" height="26" fill="${C.white}" opacity="0.2"/>` : '') +
   hdr().replace('СУББОТА, 13 ИЮНЯ', 'СУББОТА, 13 ИЮНЯ · 23:58');
} });

// ---------- субтитры ----------
let mt; const mcache = {};
function measure(txt, size) {
  const key = txt + '|' + size; if (mcache[key]) return mcache[key];
  if (!mt) { const sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sv.setAttribute('style', 'position:absolute;left:-9999px');
    mt = document.createElementNS('http://www.w3.org/2000/svg', 'text'); mt.setAttribute('font-family', 'Rubik'); mt.setAttribute('font-weight', '900'); sv.appendChild(mt); document.body.appendChild(sv); }
  mt.setAttribute('font-size', size); mt.textContent = txt; return (mcache[key] = mt.getComputedTextLength());
}
function subs(t) {
  const c = TL.chunks.find(c => t >= c.s && t < c.e);
  if (!c) return '';
  const size = 92, space = 30, maxW = 960;
  const ws = c.words.map(w => ({ ...w, wd: measure(w.w, size) }));
  const rows = [[]]; let rw = 0;
  for (const w of ws) { if (rw + w.wd > maxW && rows[rows.length - 1].length) { rows.push([]); rw = 0; } rows[rows.length - 1].push(w); rw += w.wd + space; }
  const k = prog(t, c.s, c.s + 0.12), y0 = 1700 - (rows.length - 1) * 55;
  let s = '';
  rows.forEach((row, ri) => {
    const tw = row.reduce((a, w) => a + w.wd, 0) + space * (row.length - 1);
    let x = 540 - tw / 2;
    for (const w of row) {
      const said = t >= w.s - 0.03, now = t >= w.s - 0.03 && t < w.e + 0.08;
      const col = w.c === 'r' ? '#ff5a4a' : w.c === 'y' ? '#ffcf4a' : C.white;
      const sc = now ? 1.08 : 1, cx = x + w.wd / 2, cy = y0 + ri * 110;
      s += `<text x="${cx}" y="${cy}" text-anchor="middle" font-family="Rubik" font-weight="900" font-size="${size}" fill="${col}" opacity="${said ? 1 : 0.6}"
        stroke="${C.ink}" stroke-width="16" paint-order="stroke" stroke-linejoin="round" transform="translate(${cx},${cy}) scale(${sc}) translate(${-cx},${-cy})">${w.w}</text>`;
      x += w.wd + space;
    }
  });
  return `<g opacity="${k}" transform="translate(0,${(1 - k) * 20})">${s}</g>`;
}

function frame(t) {
  const sc = S.find(s => t >= s.a && t < s.b) || S[S.length - 1];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><rect width="1080" height="1920" fill="#000"/>
    <clipPath id="full"><rect width="1080" height="1920"/></clipPath><g clip-path="url(#full)">${sc.f(t, t - sc.a)}${subs(t)}</g></svg>`;
}
window.ANIM = { frame, S };
})();
