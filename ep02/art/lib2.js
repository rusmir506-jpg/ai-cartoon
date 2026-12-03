// Серия 2 «Полоса»: новый герой (Техник) и новые фоны. Тот же стиль «Кино-2D».
(function (root) {
  const A = root.ART;
  let uid = 0; const id = (p) => `${p}x${++uid}`;

  // ---------- ТЕХНИК (~55 лет, комбинезон, перчатки, папин пропуск) ----------
  // opts: eyes, look, brows, mouthOpen, lamp (−1 свет слева / 1 справа), dark (0..1 — насколько лицо в тени)
  function tech(o = {}) {
    const { eyes = 1, look = { x: 0, y: 0 }, brows = 0, mouthOpen = 0, lamp = 1, dark = 0, badge = true } = o;
    const g = id('tc'); const L = lamp < 0;
    const skin = A.splitGrad(`${g}s`, '#c99a80', '#b38672', '#5e4848', '#3a2f38', lamp, 0.42, 0.54);
    const neck = A.splitGrad(`${g}n`, '#9a7464', '#87665a', '#4a3a40', '#33292f', lamp);
    const suit = A.splitGrad(`${g}u`, '#55606b', '#454f59', '#2c333b', '#1f252b', lamp, 0.35, 0.6);
    const hair = A.splitGrad(`${g}h`, '#9a9a9a', '#7a7a7c', '#46464a', '#2e2e32', lamp, 0.35, 0.6);
    const face = 'M300,166 C374,166 406,220 404,286 C402,344 392,380 368,410 C346,436 324,452 300,454 C276,452 254,436 232,410 C208,380 198,344 196,286 C194,220 226,166 300,166Z';
    let s = `<defs>${skin}${neck}${suit}${hair}<clipPath id="${g}f"><path d="${face}"/></clipPath></defs>`;
    // комбинезон
    s += `<path d="M24,800 L40,630 C52,555 122,516 214,496 L300,520 L386,496 C478,516 548,555 560,630 L576,800Z" fill="url(#${g}u)"/>`;
    s += `<path d="M222,500 L300,600 L378,500 L360,494 L300,570 L240,494Z" fill="#000" opacity="0.25"/>`; // ворот
    s += `<path d="M300,600 L300,800" stroke="#1a1f24" stroke-width="6"/>`;
    s += `<rect x="110" y="610" width="120" height="90" rx="6" fill="#000" opacity="0.18"/><path d="M110,630 L230,630" stroke="#000" opacity="0.3" stroke-width="4"/>`; // карман
    s += `<path d="M380,690 L520,676" stroke="#c9b25a" stroke-width="14" opacity="${L ? 0.35 : 0.6}"/>`; // светоотражающая полоса
    if (badge) {
      s += `<g transform="translate(372,560) rotate(4)">
        <path d="M30,-50 L30,0" stroke="#3a6aa0" stroke-width="6"/>
        <rect x="-10" y="0" width="120" height="150" rx="10" fill="#e8ecef"/>
        <rect x="-10" y="0" width="120" height="34" rx="10" fill="#2f5f96"/>
        <rect x="10" y="44" width="44" height="54" fill="#8a96a3"/>
        <circle cx="32" cy="62" r="11" fill="#5d6773"/><path d="M14,98 Q32,74 50,98Z" fill="#5d6773"/>
        <text x="50" y="25" text-anchor="middle" font-family="JetBrains Mono" font-weight="800" font-size="16" fill="#fff">ДИСПЕТЧЕР</text>
        <text x="62" y="62" font-family="JetBrains Mono" font-weight="800" font-size="15" fill="#20262c">СОКОЛОВ</text>
        <rect x="62" y="74" width="40" height="5" fill="#20262c" opacity="0.6"/><rect x="62" y="86" width="30" height="5" fill="#20262c" opacity="0.6"/>
        <rect x="-10" y="0" width="120" height="150" rx="10" fill="#000" opacity="${L ? 0.15 : 0.35}"/></g>`;
    }
    // шея, уши, лицо
    s += `<path d="M256,420 L256,505 Q300,528 344,505 L344,420Z" fill="url(#${g}n)"/>`;
    s += `<path d="M256,450 Q300,486 344,450 L344,490 Q300,510 256,490Z" fill="#20181e" opacity="0.5" filter="url(#soft4)"/>`;
    s += `<ellipse cx="197" cy="306" rx="15" ry="29" fill="${L ? '#c08f78' : '#4f3d42'}"/><ellipse cx="403" cy="306" rx="15" ry="29" fill="${L ? '#4f3d42' : '#c08f78'}"/>`;
    s += `<path d="${face}" fill="url(#${g}s)"/>`;
    s += `<g clip-path="url(#${g}f)">`;
    // морщины, впалые щёки, седая щетина
    s += `<path d="${L ? 'M378,320 Q356,372 326,392 Q360,404 390,372Z' : 'M222,320 Q244,372 274,392 Q240,404 210,372Z'}" fill="#1f1820" opacity="0.55" filter="url(#soft10)"/>`;
    s += `<path d="${L ? 'M222,322 Q240,370 268,384 Q236,396 214,372Z' : 'M378,322 Q360,370 332,384 Q364,396 386,372Z'}" fill="#6a453f" opacity="0.4" filter="url(#soft10)"/>`;
    s += `<path d="M228,370 Q240,440 300,458 Q360,440 372,370 Q356,420 330,426 Q300,410 270,426 Q244,420 228,370Z" fill="#b8b4b0" opacity="0.28" filter="url(#soft4)"/>`;
    s += `<path d="M262,382 Q300,372 338,382 Q300,390 262,382Z" fill="#b8b4b0" opacity="0.35"/>`;
    s += `<path d="M240,214 Q300,206 360,214 M250,230 Q300,224 350,230" stroke="#5a4040" stroke-width="2.5" fill="none" opacity="0.35"/>`; // морщины лба
    s += `<path d="M262,350 Q256,380 268,404 M338,350 Q344,380 332,404" stroke="#4a3434" stroke-width="3" fill="none" opacity="0.4"/>`; // носогубные
    s += `</g>`;
    const by = 258 - brows * 10;
    s += `<path d="M214,${by + 4} Q246,${by - 8} 284,${by + 6}" stroke="#8a8a8a" stroke-width="10" fill="none" stroke-linecap="round"/>
          <path d="M386,${by + 4} Q354,${by - 8} 316,${by + 6}" stroke="#6a6a6c" stroke-width="10" fill="none" stroke-linecap="round"/>`;
    s += A.eye({ cx: 252, cy: 296, w: 46, h: 11, open: eyes, look, mirror: true, lit: L ? 1 : 0.2, iris: '#4f5f6a', skinDark: '#5a4040' });
    s += A.eye({ cx: 348, cy: 296, w: 46, h: 11, open: eyes, look, mirror: false, lit: L ? 0.2 : 1, iris: '#4f5f6a', skinDark: '#5a4040' });
    s += `<path d="M230,314 Q252,326 274,314 M326,314 Q348,326 370,314" stroke="#4a3436" stroke-width="3" fill="none" opacity="0.5"/>`;
    const nx = L ? 1 : -1;
    s += `<path d="M${300 + nx * 6},300 C${300 + nx * 18},330 ${300 + nx * 24},352 ${300 + nx * 28},370 C${300 + nx * 14},382 ${300 - nx * 4},382 ${300 - nx * 14},374 C${300 + nx * 6},362 ${300 + nx * 6},330 ${300 + nx * 6},300Z" fill="#2a1f26" opacity="0.55" filter="url(#soft4)"/>`;
    s += `<ellipse cx="288" cy="374" rx="6" ry="3.5" fill="#3a2626" opacity="0.7"/><ellipse cx="312" cy="374" rx="6" ry="3.5" fill="#3a2626" opacity="0.7"/>`;
    s += A.mouth(300, 412, 50, mouthOpen, L ? '#8a5e58' : '#6a4a48', '#3e2a2c');
    // короткая седая стрижка
    s += `<path d="M194,270 C186,196 230,150 300,148 C370,150 414,196 406,270 C396,226 380,200 352,190 C330,184 270,184 248,190 C220,200 204,226 194,270Z" fill="url(#${g}h)"/>`;
    if (dark > 0) s += `<rect x="150" y="120" width="300" height="360" fill="#05080c" opacity="${dark}" filter="url(#soft10)"/>`;
    return s;
  }

  // рука в перчатке с рацией (продолжение люка из серии 1)
  function hatchWithRadio(t, open, hand, radioOn) {
    let s = A.bgHatch(t, open, hand);
    const ry = 1240 + 260 - hand * 520;
    s += `<g transform="translate(520,${ry}) rotate(-6) translate(0,-60) scale(1.7)">
      <rect x="-34" y="-190" width="70" height="140" rx="10" fill="#2a3038"/>
      <rect x="14" y="-260" width="9" height="80" rx="3" fill="#20252c"/>
      <rect x="-22" y="-170" width="46" height="28" rx="3" fill="${radioOn ? '#4f8f5f' : '#1b2a22'}"/>
      <circle cx="-14" cy="-180" r="5" fill="${radioOn ? '#7ee0a0' : '#355040'}"/>
      <path d="M-48,-60 C-60,-110 -40,-150 -20,-150 L40,-150 C58,-120 60,-80 50,-50Z" fill="#141920"/>
    </g>`;
    if (radioOn) s += `<circle cx="${520 - 24}" cy="${ry - 370}" r="70" fill="#7ee0a0" opacity="0.18" filter="url(#soft10)"/>`;
    return s;
  }

  // кабина пилотов: вид из-за кресел, лобовое стекло, огни полосы
  function bgCockpit(t, yoke = 0, lightsN = 0, lightsOn = 1) {
    let s = `<defs>
      <linearGradient id="ckSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0f1a"/><stop offset="0.55" stop-color="#1e2a40"/><stop offset="0.62" stop-color="#4a4a5a"/><stop offset="0.66" stop-color="#10151e"/><stop offset="1" stop-color="#06090d"/></linearGradient>
      <radialGradient id="ckGlow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#7ee0a0" stop-opacity="0.35"/><stop offset="1" stop-color="#7ee0a0" stop-opacity="0"/></radialGradient></defs>`;
    s += `<rect width="1080" height="1920" fill="#0b0f14"/>`;
    // лобовое стекло
    s += `<path d="M60,240 L1020,240 L1060,900 L20,900Z" fill="url(#ckSky)"/>`;
    // тёмный город: сетка
    s += `<g stroke="#2a3446" stroke-width="2" opacity="0.6">`;
    for (let i = 0; i < 12; i++) { const y = 660 + Math.pow(i / 11, 2) * 240; s += `<path d="M20,${y} L1060,${y}"/>`; }
    for (let i = -10; i <= 10; i++) s += `<path d="M${540 + i * 10},640 L${540 + i * 110},900"/>`;
    s += `</g>`;
    // огни посадочной полосы: две сходящиеся линии
    const total = 22;
    for (let i = 0; i < Math.min(lightsN, total); i++) {
      const side = i % 2 ? 1 : -1, k = Math.floor(i / 2) / (total / 2);
      const y = 880 - k * 210, x = 540 + side * (70 - k * 60) + (Math.floor(i / 2) === 0 ? 0 : 0);
      const r = 7 - k * 5;
      s += `<circle cx="${x + 60}" cy="${y}" r="${r + 1}" fill="#ffe6a8" opacity="${lightsOn}"/><circle cx="${x + 60}" cy="${y}" r="${r * 4}" fill="#ffcf7a" opacity="${0.25 * lightsOn}" filter="url(#soft10)"/>`;
    }
    // рамы
    s += `<path d="M0,200 L1080,200 L1080,250 L0,250Z" fill="#161b22"/><path d="M520,240 L560,240 L570,900 L510,900Z" fill="#161b22"/>`;
    s += `<path d="M0,240 L60,240 L20,900 L0,900Z M1080,240 L1020,240 L1060,900 L1080,900Z" fill="#161b22"/>`;
    // приборная панель
    s += `<path d="M0,880 L1080,880 L1080,1180 L0,1180Z" fill="#1a2028"/>`;
    const screens = [[90, 930], [330, 930], [590, 930], [830, 930]];
    screens.forEach(([x, y], i) => {
      s += `<rect x="${x}" y="${y}" width="170" height="150" rx="6" fill="#05080c"/>`;
      if (i === 1) s += `<rect x="${x + 10}" y="${y + 10}" width="150" height="65" fill="#1e4a7a"/><rect x="${x + 10}" y="${y + 75}" width="150" height="65" fill="#5a3a1e"/><path d="M${x + 10},${y + 75 + Math.sin(t) * 6} L${x + 160},${y + 75 - Math.sin(t) * 6}" stroke="#fff" stroke-width="3"/>`;
      else s += `<text x="${x + 85}" y="${y + 85}" text-anchor="middle" font-family="JetBrains Mono" font-weight="800" font-size="${i === 2 ? 26 : 30}" fill="#7ee0a0" opacity="${0.75 + 0.25 * Math.sin(t * 3 + i)}">${['ALT 9800', '', 'AUTOPILOT', 'FUEL LOW'][i]}</text>`;
      if (i === 3) s += `<rect x="${x}" y="${y}" width="170" height="150" rx="6" fill="#ff6b5a" opacity="${Math.floor(t * 2) % 2 ? 0.25 : 0.05}"/>`;
    });
    s += `<ellipse cx="540" cy="1000" rx="520" ry="160" fill="url(#ckGlow)"/>`;
    // кресла пилотов (пустые, спинки)
    for (const [x, sh] of [[90, '#232b36'], [650, '#1e252e']]) {
      s += `<path d="M${x},1920 L${x + 20},1260 Q${x + 170},1180 ${x + 320},1260 L${x + 340},1920Z" fill="${sh}"/>`;
      s += `<rect x="${x + 90}" y="1150" width="160" height="130" rx="40" fill="${sh}"/>`;
      s += `<path d="M${x + 40},1300 L${x + 300},1300" stroke="#7ee0a0" stroke-width="2" opacity="0.12"/>`;
    }
    // штурвал, который двигается сам (перед левым креслом)
    s += `<g transform="translate(260,1180) rotate(${yoke})">
      <rect x="-10" y="0" width="20" height="120" fill="#11151a"/>
      <path d="M-110,-20 L-110,30 Q-110,50 -90,50 L90,50 Q110,50 110,30 L110,-20 L80,-20 L80,20 L-80,20 L-80,-20Z" fill="#1d232b"/></g>`;
    return s;
  }

  // рация крупно: волна папиного голоса
  function radioClose(t, level = 0, on = true) {
    let s = `<rect width="1080" height="1920" fill="#10151c"/>
      <circle cx="540" cy="900" r="600" fill="#f2b56b" opacity="0.08" filter="url(#soft30)"/>
      <g transform="translate(540,1000) rotate(-6)">
        <rect x="-60" y="-760" width="40" height="420" rx="14" fill="#1a1f25"/>
        <rect x="-230" y="-380" width="460" height="880" rx="50" fill="#2a3038"/>
        <rect x="-230" y="-380" width="230" height="880" rx="50" fill="#fff" opacity="0.04"/>
        <rect x="-170" y="-310" width="340" height="200" rx="12" fill="${on ? '#173022' : '#0b120e'}"/>
        <circle cx="160" cy="-410" r="20" fill="${on ? '#7ee0a0' : '#2a3a30'}"/>`;
    if (on) {
      let p = 'M-150,-210';
      for (let i = 0; i <= 60; i++) { const x = -150 + i * 5; const a = level * 70 * Math.sin(i * 0.7 + t * 30) * Math.sin(i * 0.11 + t * 4) * (0.4 + Math.random() * 0.6); p += ` L${x},${-210 + a}`; }
      s += `<path d="${p}" stroke="#7ee0a0" stroke-width="4" fill="none"/><text x="0" y="-130" text-anchor="middle" font-family="JetBrains Mono" font-weight="800" font-size="30" fill="#7ee0a0">КАНАЛ · ПАПА</text>`;
    }
    for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) s += `<circle cx="${-150 + c * 50}" cy="${40 + r * 50}" r="12" fill="#14181d"/>`;
    s += `<rect x="-150" y="330" width="300" height="80" rx="16" fill="#1c2128"/>
      <path d="M-300,500 C-320,300 -260,200 -230,180 L-230,500Z" fill="#b98f7b"/><path d="M230,180 C300,240 320,360 300,500 L230,500Z" fill="#6a5458"/></g>`;
    if (on) s += `<circle cx="700" cy="590" r="${80 + level * 60}" fill="#7ee0a0" opacity="${0.08 + level * 0.12}" filter="url(#soft30)"/>`;
    return s;
  }

  // кодовая панель крупно + открывающаяся дверь
  function keypadDoor(t, pressed = -1, openK = 0) {
    let s = A.bgCockpitDoor(t);
    // подсветка нажатой клавиши
    if (pressed >= 0) { const r = Math.floor(pressed / 3), c = pressed % 3; s += `<rect x="${798 + c * 24}" y="${1010 + r * 26}" width="18" height="18" rx="3" fill="#7ee0a0"/>`; }
    if (openK > 0) {
      s = s.replace('fill="#ff6b5a" opacity', 'fill="#7ee0a0" opacity');
      s += `<rect x="380" y="400" width="${520 * openK}" height="1520" fill="#0a1a14"/><rect x="380" y="400" width="${520 * openK}" height="1520" fill="#7ee0a0" opacity="0.10"/>`;
      s += `<path d="M380,400 L${380 + 520 * openK},400 L${560 + 520 * openK},1920 L200,1920Z" fill="#7ee0a0" opacity="${0.08 * openK}"/>`;
    }
    return s;
  }

  root.ART2 = { tech, hatchWithRadio, bgCockpit, radioClose, keypadDoor };
})(typeof window !== 'undefined' ? window : globalThis);
