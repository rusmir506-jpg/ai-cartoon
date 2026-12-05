// Серия 3 «Ответ»: тёмная башня, снижение, открытая сумка с запиской, «настоящая» рация.
(function (root) {
  const A = root.ART, B = root.ART2;

  // кабина: башня без окон, высота падает, огни можно гасить
  function cockpit3(t, { yoke = 0, lights = 0, alt = 9800, tower = true, alarm = false } = {}) {
    let s = B.bgCockpit(t, yoke, lights).replace('ALT 9800', `ALT ${String(Math.round(alt)).padStart(4, ' ')}`);
    if (tower) {
      // диспетчерская вышка у полосы — тёмная, ни одного окна
      s = s.replace('<path d="M0,200 L1080,200', `<g transform="translate(760,560)">
        <rect x="-10" y="40" width="20" height="300" fill="#05070a"/>
        <path d="M-46,40 L46,40 L36,0 L-36,0Z" fill="#06080b"/>
        <rect x="-40" y="4" width="80" height="30" fill="#0b0f15"/>
        <path d="M-3,0 L-3,-30 M3,-30 L3,0" stroke="#06080b" stroke-width="3"/>
        <circle cx="0" cy="-32" r="3" fill="#2a1010"/></g><path d="M0,200 L1080,200`);
    }
    if (alarm) s += `<rect width="1080" height="1920" fill="#ff3020" opacity="${Math.floor(t * 4) % 2 ? 0.10 : 0.02}"/>`;
    return s;
  }

  // открытая сумка (вид сверху): две порции, под ними рация и записка
  function bagOpen(t, k = 0, noteZoom = 0) {
    const lift = (i) => Math.min(1, Math.max(0, k * 2 - i * 0.5));
    const led = Math.floor(t * 3) % 2 ? 1 : 0.25;
    let s = `<rect width="1080" height="1920" fill="#141a22"/>
      <circle cx="540" cy="700" r="700" fill="#f2b56b" opacity="0.12" filter="url(#soft30)"/>
      <path d="M90,420 L990,420 L1040,1700 L40,1700Z" fill="#9b8038"/>
      <path d="M150,480 L930,480 L960,1640 L120,1640Z" fill="#2a2414"/>
      <path d="M150,480 L930,480 L930,560 L150,560Z" fill="#000" opacity="0.35"/>
      <path d="M90,420 L990,420 L960,380 L120,380Z" fill="#b39648"/>
      <text x="540" y="1760" text-anchor="middle" font-family="JetBrains Mono" font-weight="800" font-size="60" fill="#3d3418" opacity="0.6">ЕДА·24</text>`;
    // рация (старая, жёлтый корпус) и записка на дне
    s += `<g transform="translate(330,880) rotate(-8)">
        <rect x="0" y="0" width="200" height="420" rx="24" fill="#6a5524"/><rect x="0" y="0" width="100" height="420" rx="24" fill="#fff" opacity="0.05"/>
        <rect x="140" y="-160" width="22" height="170" rx="6" fill="#2b2616"/>
        <rect x="28" y="40" width="144" height="90" rx="8" fill="#2a1e08"/>
        <circle cx="160" cy="-170" r="12" fill="#ffb45a" opacity="${led}"/><circle cx="160" cy="-170" r="50" fill="#ffb45a" opacity="${0.25 * led}" filter="url(#soft10)"/>
        ${[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => `<circle cx="${50 + c * 50}" cy="${190 + r * 45}" r="11" fill="#3a2e14"/>`).join('')).join('')}</g>
      <g transform="translate(560,1020) rotate(6)">
        <rect x="0" y="0" width="320" height="240" fill="#ece6d6"/><rect x="0" y="0" width="320" height="240" fill="url(#rcptShade)"/>
        <path d="M20,60 L300,60 M20,120 L300,120 M20,180 L300,180" stroke="#9fb4c8" stroke-width="2" opacity="0.6"/>
        <text x="30" y="105" font-family="DejaVu Serif" font-style="italic" font-size="46" fill="#1f2a44">Для Светы</text>
        <text x="150" y="200" font-family="DejaVu Serif" font-style="italic" font-size="36" fill="#1f2a44">— папа</text></g>`;
    // две порции поверх — их поднимают
    [[200, 560], [560, 600]].forEach(([x, y], i) => {
      const l = lift(i);
      s += `<g transform="translate(${x + (i ? 1 : -1) * l * 500},${y - l * 300}) rotate(${(i ? 1 : -1) * (4 + l * 20)})" opacity="${1 - l * 0.2}">
        <rect x="0" y="0" width="330" height="420" rx="14" fill="#a8835a"/><rect x="0" y="0" width="330" height="60" rx="14" fill="#c49c6c"/>
        <rect x="40" y="150" width="250" height="90" fill="#e6dcc6"/><text x="165" y="210" text-anchor="middle" font-family="JetBrains Mono" font-weight="800" font-size="40" fill="#3d3418">№ ${i + 1}</text>
        <rect x="0" y="380" width="330" height="40" fill="#000" opacity="0.25"/></g>`;
    });
    return s;
  }

  // «настоящая» рация — жёлтый корпус, янтарный экран
  function radioReal(t, level = 0) {
    return B.radioClose(t, level, true)
      .replace(/#7ee0a0/g, '#ffb45a').replace('#173022', '#2a1e08').replace(/#2a3038/g, '#6a5524').replace('КАНАЛ · ПАПА', 'ЧУЖОЙ КАНАЛ');
  }

  root.ART3 = { cockpit3, bagOpen, radioReal };
})(typeof window !== 'undefined' ? window : globalThis);
