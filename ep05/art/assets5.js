// ГИГАНТСКИЕ МУТАНТЫ — новое для серии 5 «Запись». Подключается после assets.js … assets4.js.
const lerp5 = (a, b, k) => a + (b - a) * k;

// Человек Вершинина: серый плащ, капюшон, респиратор, без лица. pose как у nikita
function agent({ pose = {}, light = 0 } = {}) {
  const p = Object.assign({ armL: 6, armR: -6, legL: 0, legR: 0, head: 0, lean: 0 }, pose);
  const leg = (x, a) => `<g transform="${rot(a, x, -170)}"><rect x="${x - 17}" y="-172" width="34" height="160" rx="12" fill="#1c2024"/><rect x="${x - 19}" y="-24" width="42" height="24" rx="10" fill="#0b0c0e"/></g>`;
  return `<g class="agent" transform="rotate(${p.lean} 0 0)">
    ${leg(-22, p.legL)}${leg(22, p.legR)}
    <g transform="${rot(p.armL, -54, -385)}"><rect x="-76" y="-395" width="42" height="180" rx="16" fill="#4a5056"/><circle cx="-55" cy="-212" r="15" fill="#1c2024"/></g>
    <path d="M-66 -405 Q-80 -260 -90 -110 L90 -110 Q80 -260 66 -405 Q0 -425 -66 -405Z" fill="#5b6268"/>
    <path d="M0 -400 V-112" stroke="#40464c" stroke-width="5"/><path d="M-90 -130 H90" stroke="#40464c" stroke-width="10"/>
    <g transform="${rot(p.head, 0, -410)}">
      <path d="M-58 -415 Q-66 -545 0 -552 Q66 -545 58 -415 Q0 -398 -58 -415Z" fill="#4a5056"/>
      <ellipse cx="0" cy="-470" rx="40" ry="48" fill="#121518"/>
      <rect x="-30" y="-492" width="60" height="22" rx="10" fill="#2b3a40"/><rect x="-26" y="-488" width="52" height="14" rx="7" fill="${light ? '#fff6d0' : '#7fa3ad'}" opacity="${.5 + light * .4}"/>
      <ellipse cx="0" cy="-446" rx="24" ry="20" fill="#2a2f33"/><circle cx="-26" cy="-440" r="12" fill="#3a4046"/><circle cx="26" cy="-440" r="12" fill="#3a4046"/>
      ${[-8, 0, 8].map(x => `<circle cx="${x}" cy="-446" r="3" fill="#15181a"/>`).join('')}</g>
    <g transform="${rot(p.armR, 54, -385)}"><rect x="34" y="-395" width="42" height="180" rx="16" fill="#5b6268"/><circle cx="55" cy="-212" r="15" fill="#1c2024"/></g>
  </g>`;
}

// Мусоровоз, вид сбоку (кабина справа). lights 0..1
function garbageTruck(lights = 1) {
  return `<g><rect x="-420" y="-330" width="560" height="270" rx="16" fill="#3f5a3a"/>${[-360, -260, -160, -60, 40].map(x => `<rect x="${x}" y="-310" width="12" height="230" fill="#344a30"/>`).join('')}
    <path d="M-440 -320 L-470 -300 V-80 L-440 -60Z" fill="#2c3f2a"/>
    <text x="-140" y="-180" fill="#c9cfa0" font-family="Inter" font-weight="900" font-size="40" text-anchor="middle" opacity=".7">ЭКОСЕРВИС</text>
    <path d="M150 -60 V-260 H290 L350 -170 V-60Z" fill="#e0a83a"/><path d="M170 -240 H280 L326 -175 H170Z" fill="#1a2329"/>
    <rect x="-440" y="-70" width="800" height="30" fill="#1a1d20"/>
    ${[-330, -170, 250].map(x => `<circle cx="${x}" cy="-30" r="48" fill="#0b0c0e"/><circle cx="${x}" cy="-30" r="18" fill="#3a4046"/>`).join('')}
    <rect x="335" y="-120" width="22" height="22" rx="4" fill="#fff6d0" opacity="${lights}"/><circle cx="346" cy="-109" r="40" fill="#fff6d0" opacity="${.3 * lights}"/>
    <circle cx="220" cy="-270" r="12" fill="#ff9a3c" opacity="${.5 + .5 * lights}"/><circle cx="220" cy="-270" r="36" fill="#ff9a3c" opacity="${.25 * lights}"/></g>`;
}

// Красные волны «шёпота» телефона
function phoneWhisper(t, k = 1) { return soundRings(t, k, { max: 260, speed: 1.2, color: PAL.red }); }

// Телефон на экране записи. rec 0..1 — прогресс записи
function phoneRec(t, rec = 0, on = 1) {
  const bars = [...Array(18)].map((_, i) => { const h = on ? 10 + Math.abs(Math.sin(t * 9 + i * .9)) * 70 * (i / 18 < rec ? 1 : .15) : 6; return `<rect x="${-180 + i * 20}" y="${-h / 2}" width="12" height="${h.toFixed(0)}" rx="6" fill="${i / 18 < rec ? PAL.red : '#3a4650'}"/>`; }).join('');
  return `<rect x="-260" y="-470" width="520" height="940" rx="60" fill="#0c0f12" stroke="#3a4650" stroke-width="10"/><rect x="-226" y="-420" width="452" height="840" rx="20" fill="#12181d"/>
    <text x="0" y="-300" fill="#8fb3c4" font-family="Inter" font-size="38" text-anchor="middle" font-weight="800">Диктофон</text>
    <text x="0" y="-220" fill="#e9e4d8" font-family="Inter" font-size="64" text-anchor="middle" font-weight="900">0:${String(Math.floor(rec * 24)).padStart(2, '0')}</text>
    <g transform="translate(0 0)">${bars}</g>
    <circle cx="0" cy="250" r="70" fill="#2a1d1f"/><circle cx="0" cy="250" r="${on ? 40 + Math.sin(t * 6) * 4 : 40}" fill="${PAL.red}"/>
    <text x="0" y="-130" fill="${PAL.red}" font-family="Inter" font-size="30" text-anchor="middle" font-weight="800" opacity="${on ? .5 + .5 * Math.sin(t * 5) : 0}">● ЗАПИСЬ</text>`;
}

// ---------- ФОНЫ ----------
// N. Гаражи ночью: ряд ржавых ворот, узкие проходы
function bgGarages({ dawn = 0 } = {}) {
  const g = (x, w, c, i) => `<rect x="${x}" y="1000" width="${w}" height="600" fill="${c}"/><rect x="${x + 20}" y="1120" width="${w - 40}" height="480" fill="#1b2226"/>${[...Array(8)].map((_, j) => `<path d="M${x + 20} ${1140 + j * 58} H${x + w - 20}" stroke="#141a1d" stroke-width="5"/>`).join('')}<text x="${x + w / 2}" y="1090" fill="#8a6a4a" font-family="Inter" font-weight="900" font-size="34" text-anchor="middle" opacity=".7">${14 + i}</text>`;
  return `${defsCommon}<defs><linearGradient id="g5sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${dawn ? '#1c2430' : '#05070a'}"/><stop offset="1" stop-color="${dawn ? '#6a5547' : '#1c2a30'}"/></linearGradient></defs>
  <rect width="1080" height="1920" fill="url(#g5sky)"/>${clouds(37, 150)}${cityLights(1000, 51)}
  <path d="M-20 1000 L540 860 L1100 1000Z" fill="#0e1316"/>
  ${g(-40, 360, '#2a2f33', 0)}${g(380, 320, '#2f3438', 1)}${g(760, 360, '#2a2f33', 2)}
  <rect x="320" y="980" width="60" height="620" fill="#05070a"/><rect x="700" y="980" width="60" height="620" fill="#05070a"/>
  <rect y="1600" width="1080" height="320" fill="#101417"/>${[...Array(5)].map((_, i) => `<ellipse cx="${150 + i * 200}" cy="${1700 + (i % 2) * 80}" rx="90" ry="12" fill="#1c2a30" opacity=".8"/>`).join('')}
  <path d="M60 860 V1000 M60 860 h50" stroke="#2a3138" stroke-width="10"/><circle cx="110" cy="872" r="10" fill="#e8d9a0" opacity=".7"/>
  <rect width="1080" height="1920" fill="url(#vignette)"/>`;
}

// O. Старая котельная: трубы, котёл, окно (fl — свет фар в окне 0..1)
function bgBoiler({ fl = 0 } = {}) {
  return `${defsCommon}<rect width="1080" height="1920" fill="#120f0d"/>
  ${[...Array(12)].map((_, i) => `<path d="M0 ${150 + i * 140} H1080" stroke="#1a1512" stroke-width="5"/><path d="M${(i % 2) * 120} ${150 + i * 140} v140" stroke="#1a1512" stroke-width="5"/>`).join('')}
  <rect x="620" y="300" width="340" height="300" fill="#0a0d10" stroke="#2a221c" stroke-width="18"/>
  <rect x="629" y="309" width="322" height="282" fill="#fff6d0" opacity="${(fl * .85).toFixed(2)}"/>
  <path d="M790 300 V600 M620 450 H960" stroke="#2a221c" stroke-width="12"/>
  ${fl > 0 ? `<path d="M629 309 L951 309 L700 1700 L-200 1700Z" fill="#fff6d0" opacity="${(fl * .1).toFixed(2)}"/>` : ''}
  <rect x="80" y="900" width="420" height="700" rx="60" fill="#3a2a22"/><rect x="80" y="900" width="420" height="90" rx="40" fill="#4b3524"/>
  <circle cx="290" cy="1260" r="90" fill="#1a1210" stroke="#5e3322" stroke-width="16"/><path d="M230 1260 h120" stroke="#5e3322" stroke-width="10"/>
  <path d="M290 900 V200 Q290 120 380 120 H1100" stroke="#3d2a20" stroke-width="60" fill="none"/>
  <rect y="1600" width="1080" height="320" fill="#0d0b0a"/>
  <rect width="1080" height="1920" fill="url(#vignette)"/>`;
}

// P. Трасса на рассвете: фонари, отбойник, город вдали
function bgHighway({ dawn = 1 } = {}) {
  return `${defsCommon}<defs><linearGradient id="hw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#111821"/><stop offset=".55" stop-color="#3a3f44"/><stop offset=".72" stop-color="#8a6450"/><stop offset="1" stop-color="#2a2a2c"/></linearGradient></defs>
  <rect width="1080" height="1920" fill="url(#hw)"/>${clouds(43, 200)}${cityLights(1060, 61)}
  <path d="M-200 1920 L500 1060 H580 L1280 1920Z" fill="#1e2226"/>
  <path d="M540 1070 V1920" stroke="#d9d3c2" stroke-width="10" stroke-dasharray="60 60" opacity=".7"/>
  <path d="M-200 1920 L500 1060" stroke="#8a8f94" stroke-width="12"/><path d="M1280 1920 L580 1060" stroke="#8a8f94" stroke-width="12"/>
  ${[0, 1, 2, 3, 4].map(i => { const k = i / 5, x = lerp5(-60, 470, k), y = lerp5(1800, 1080, k), h = lerp5(700, 120, k); return `<path d="M${x} ${y} V${y - h} h${lerp5(120, 25, k)}" stroke="#2a3138" stroke-width="${lerp5(14, 4, k)}" fill="none"/><circle cx="${x + lerp5(120, 25, k)}" cy="${y - h + 6}" r="${lerp5(12, 4, k)}" fill="#e8d9a0"/><circle cx="${x + lerp5(120, 25, k)}" cy="${y - h + 6}" r="${lerp5(60, 18, k)}" fill="#e8d9a0" opacity=".2"/>`; }).join('')}
  <rect width="1080" height="1920" fill="url(#vignette)"/>`;
}

if (typeof module !== 'undefined') module.exports = { agent, garbageTruck, phoneWhisper, phoneRec, bgGarages, bgBoiler, bgHighway };
