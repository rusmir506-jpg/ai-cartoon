// ГИГАНТСКИЕ МУТАНТЫ — новое для серии 6 «Река» (финал). Подключается после assets.js … assets5.js.

// Вода на трассе: перелив реки. level 0..1, глаза в воде
function floodWater(t, level = 1, eyes = 1) {
  const y = 1920 - level * 620;
  let s = `<path d="M-100 ${y} Q270 ${y - 30 + Math.sin(t * 2) * 15} 540 ${y} T1180 ${y} V2100 H-100Z" fill="#12232a" opacity=".92"/>`;
  for (let i = 0; i < 10; i++) s += `<path d="M${(i * 137 + t * 60) % 1200 - 60} ${y + 30 + i * 50} h${60 + (i * 53) % 120}" stroke="#2c4a52" stroke-width="4" opacity=".6"/>`;
  if (eyes > 0) for (let i = 0; i < 14; i++) { const x = hashN(i * 4.1) * 1000 + 40, yy = y + 60 + hashN(i * 2.7) * 500; s += `<g transform="translate(${x.toFixed(0)} ${yy.toFixed(0)}) scale(${(.6 + hashN(i) * .6).toFixed(2)})"><circle r="24" fill="${PAL.eyeGlow}" opacity="${.18 * eyes}"/><ellipse rx="10" ry="${10 * eyes}" fill="${PAL.eye}"/><ellipse rx="2.4" ry="${7 * eyes}" fill="#0b0f08"/></g>`; }
  return s;
}

// Гигант, свернувшийся вокруг завода (кольцо шерсти). eyes 0..1
function giantCurl(t = 0, eyes = 1, { seed = 51 } = {}) {
  const breath = 1 + Math.sin(t * 1.2) * .015;
  return `<g transform="scale(${breath})">
    ${furBlob(-80, 0, 640, 150, { seed, spike: .14, fill: '#0e1011', n: 70, stroke: '#35525a', sw: 8 })}
    ${furBlob(420, -110, 230, 190, { seed: seed + 1, spike: .16, fill: '#121414', n: 46, stroke: '#35525a', sw: 8 })}
    ${furStrands(0, 0, 600, 140, { seed: seed + 2, n: 30, color: '#24282a' })}
    ${[[370, -150, 22], [470, -170, 26], [420, -80, 14]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${(r * eyes).toFixed(1)}" fill="${PAL.eye}"/>${eyes < .2 ? `<path d="M${x - r} ${y} q${r} ${r * .4} ${r * 2} 0" stroke="#35525a" stroke-width="4" fill="none"/>` : ''}`).join('')}
  </g>`;
}

// Мама-мутант поёт: мутант со шнурком + круги звука изо рта
function momSinging(t, k = 1) {
  return `${mutant({ lanyard: true, mouth: .5 + .3 * Math.sin(t * 6) * k, eyes: 1, pose: { head: -8 + Math.sin(t * 2) * 4 } })}
    <g transform="translate(-300 -190)">${soundRings(t, k * .8, { max: 420, speed: .45 })}</g>`;
}

// Отец в больничной кровати. grey 0..1 — сколько серого осталось; eyes 0..1 — открыты
function fatherBed(grey = .5, eyes = 1) {
  let plates = '';
  for (let i = 0; i < 6; i++) plates += `<path d="M${-40 + i * 22} -160 l11 -8 l11 8" stroke="${PAL.hardSh}" stroke-width="3" fill="none" opacity="${grey}"/>`;
  return `<g><rect x="-420" y="-40" width="840" height="120" rx="20" fill="#cfd6d9"/><rect x="-440" y="-160" width="40" height="300" rx="10" fill="#8a959b"/><rect x="400" y="-100" width="40" height="240" rx="10" fill="#8a959b"/>
    <rect x="-400" y="-120" width="200" height="90" rx="40" fill="#f2f4f4"/>
    <path d="M-220 -110 Q100 -170 400 -100 L400 -20 L-220 -20Z" fill="#a9c4cf"/>
    <ellipse cx="-300" cy="-150" rx="58" ry="66" fill="${PAL.skin}"/>
    <ellipse cx="-300" cy="-150" rx="58" ry="66" fill="${PAL.hard}" opacity="${(grey * .8).toFixed(2)}"/>
    <path d="M-352 -168 Q-350 -222 -300 -220 Q-250 -222 -246 -172 Q-270 -196 -300 -194 Q-332 -196 -352 -168Z" fill="#3b2a1c"/>
    ${eyes > .5 ? `<circle cx="-322" cy="-156" r="5" fill="#111"/><circle cx="-280" cy="-156" r="5" fill="#111"/>` : `<path d="M-330 -156 h16 M-288 -156 h16" stroke="#111" stroke-width="4" stroke-linecap="round"/>`}
    <path d="M-314 -122 q14 6 28 0" stroke="#3a1d1a" stroke-width="4" fill="none" stroke-linecap="round"/>
    <g transform="translate(-200 0)">${plates}</g></g>`;
}

// ---------- ФОНЫ ----------
// Q. Больничная палата, утро
function bgWard() {
  return `${defsCommon}<rect width="1080" height="1920" fill="#c8cfd2"/>
  <rect y="1300" width="1080" height="620" fill="#9fa9ad"/>${[...Array(6)].map((_, i) => `<path d="M0 ${1330 + i * 100} H1080" stroke="#8e999d" stroke-width="3"/>`).join('')}
  <rect x="560" y="260" width="420" height="560" fill="#e8f0f4" stroke="#7d898e" stroke-width="16"/><path d="M770 260 V820 M560 540 H980" stroke="#7d898e" stroke-width="10"/>
  <path d="M560 260 L980 260 L700 1300 L140 1300Z" fill="#fff8e0" opacity=".25"/>
  <rect x="80" y="420" width="16" height="760" fill="#7d898e"/><rect x="40" y="420" width="96" height="140" rx="10" fill="#dfe8ec" stroke="#7d898e" stroke-width="6"/>
  <path d="M88 560 Q120 900 330 1000" stroke="#9fb5bf" stroke-width="5" fill="none"/>
  <rect width="1080" height="1920" fill="url(#vignette)" opacity=".5"/>`;
}

if (typeof module !== 'undefined') module.exports = { floodWater, giantCurl, momSinging, fatherBed, bgWard };
