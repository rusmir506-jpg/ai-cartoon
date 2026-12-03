// Серия 2 «Полоса» — покадровая анимация. render(t). Нужны: ../../ep01/art/lib.js, lib2.js, words.js (WORDS, SEGS)
(function () {
  const A = ART, B = ART2, W = window.WORDS, SEGS = window.SEGS; // SEGS: [{who, s, e}]
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
  const ramp = (t, a, b) => ease((t - a) / (b - a));
  const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  const lines = []; W.forEach((w) => (lines[w.line] = lines[w.line] || []).push(w));
  const ws = (n, k) => lines[n][k].s;
  const segS = (n) => SEGS[n].s, segE = (n) => SEGS[n].e;
  const NS = SEGS.length;
  const cut = (n) => (n === 0 ? 0 : n >= NS ? segE(NS - 1) + 0.8 : Math.max(segE(n - 1) + 0.05, segS(n) - 0.25));
  const END = cut(NS) + 3.0;

  function blink(t, seed = 0) { const p = 3.3 + seed * 0.7, ph = (t + seed * 1.3) % p; return ph < 0.13 ? Math.abs(ph - 0.065) / 0.065 : 1; }
  const talk = (t, a, b) => (t > a && t < b ? 0.25 + 0.45 * Math.abs(Math.sin(t * 17)) * Math.abs(Math.sin(t * 6.3 + 1)) : 0);
  const talkSeg = (t, n) => talk(t, segS(n), segE(n));

  // таймер топлива: 38 минут в начале → 30 на реплике курьера → дальше тает
  function fuel(t) { const k = segS(9); return t < k ? lerp(38, 30.5, ease(t / k)) : 30 - (t - k) * 0.1; }
  const hhmm = (m) => `00:${String(Math.max(0, Math.floor(m))).padStart(2, '0')}`;

  const noise = [];
  (function () { for (let k = 0; k < 6; k++) { const c = document.createElement('canvas'); c.width = 360; c.height = 640; const x = c.getContext('2d'), d = x.createImageData(360, 640); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 28; } x.putImageData(d, 0, 0); noise.push(c.toDataURL()); } })();
  const fx = (t) => `<image href="${noise[Math.floor(t * 15) % 6]}" width="1080" height="1920" preserveAspectRatio="none" style="mix-blend-mode:overlay"/><rect width="1080" height="1920" fill="url(#scan)"/><rect y="${(t * 140) % 2100 - 120}" width="1080" height="90" fill="#fff" opacity="0.03"/><rect width="1080" height="1920" fill="url(#vign)"/>`;
  function dust(t, col = '#f2d2a0', n = 22) { let s = ''; for (let i = 0; i < n; i++) { const x = (rnd(i) * 1080 + Math.sin(t * 0.3 + i) * 40) % 1080, y = (rnd(i + 3) * 1920 - t * (8 + rnd(i + 5) * 14) + 7680) % 1920; s += `<circle cx="${x}" cy="${y}" r="${1.5 + rnd(i + 7) * 2.5}" fill="${col}" opacity="${0.12 + 0.2 * rnd(i + 2)}"/>`; } return s; }
  const cam = (inner, s = 1, fx0 = 540, fy0 = 960, dx = 0, dy = 0) => `<g transform="translate(${fx0 + dx},${fy0 + dy}) scale(${s}) translate(${-fx0},${-fy0})">${inner}</g>`;
  const place = (inner, x, y, s) => `<g transform="translate(${x},${y}) scale(${s})">${inner}</g>`;
  const tint = (c, o) => `<rect width="1080" height="1920" fill="${c}" opacity="${o}"/>`;
  const drift = (t, a = 6) => [Math.sin(t * 0.5) * a, Math.cos(t * 0.37) * a];
  function breathWaves(t, x, y, on, col = '#7ee0a0') { if (!on) return ''; let s = ''; for (let i = 0; i < 3; i++) { const r = 40 + ((t * 60 + i * 50) % 150); s += `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${col}" stroke-width="4" opacity="${(1 - r / 190) * 0.4}"/>`; } return s; }
  const sv = (o) => A.sveta(o), cr = (o) => A.courier(o), tc = (o) => B.tech(o);
  const BOARD = (t, where = 'БОРТ') => ({ where, when: '??:??', timer: hhmm(fuel(t)), timerAlarm: true });

  const S = [];
  const scene = (from, to, plates, draw) => S.push({ from, to, plates, draw });

  // 0 — рука с рацией
  scene(0, 0, BOARD, (t, lt, d) => cam(B.hatchWithRadio(t, 1, lerp(0.7, 1.05, ease(lt / d)), Math.sin(t * 2.4) > -0.3), lerp(1.45, 1.2, ease(lt / d)), 540, 1150));
  // 1 — курьер закрывает сумкой
  scene(1, 1, BOARD, (t, lt) => {
    const up = ramp(lt, 0.1, 0.7);
    const body = A.bgCabin(t) + tint('#0b0f14', 0.35) +
      place(sv({ eyes: 1.2 * blink(t, 1), brows: 1, mouthOpen: 0.3, look: { x: -0.5, y: 0.4 } }), -40, 650, 1.35) +
      place(cr({ eyes: blink(t, 2), brows: 0.8, look: { x: -0.3, y: 0.5 }, lamp: 1 }), 470, 820, 1.35);
    return cam(body, 1.05, 540, 1000, ...drift(t, 6)) + `<g transform="translate(0,${lerp(700, 0, up)})"><path d="M-40,1360 L700,1300 L740,1960 L-60,1960Z" fill="#9b8038"/><path d="M-40,1360 L700,1300 L700,1340 L-40,1400Z" fill="#b39648"/><text x="60" y="1560" font-family="JetBrains Mono" font-weight="800" font-size="80" fill="#3d3418" opacity="0.6" transform="rotate(-4 300 1560)">ЕДА·24</text></g>`;
  });
  // 2 — техник вылезает из люка
  scene(2, 2, BOARD, (t, lt, d) => {
    const rise = ease(lt / (d * 0.8));
    const body = A.bgHatch(t, 1, 0) + place(tc({ eyes: blink(t, 4), look: { x: 0, y: -0.3 }, dark: lerp(0.6, 0.15, rise), lamp: 1 }), 90, lerp(1500, 620, rise), 1.5);
    return cam(body, 1.05, 540, 1100) + tint('#ffcf8a', 0.04);
  });
  // 3 — папин пропуск крупно
  scene(3, 3, BOARD, (t, lt, d) => {
    const z = ramp(t, ws(3, 2) - 0.2, ws(3, 2) + 0.6);
    const body = A.bgCabin(t) + tint('#0b0f14', 0.45) + place(tc({ eyes: blink(t, 4), lamp: 1, look: { x: -0.3, y: 0 } }), 15, 430, 1.75);
    return cam(body, lerp(1.0, 2.2, z), lerp(540, 753, z), lerp(960, 1450, z));
  });
  // 4 — «Где мой папа?»
  scene(4, 4, BOARD, (t, lt) => {
    const q = ws(4, 2) + 0.35;
    const body = A.bgCabin(t) + tint('#0b0f14', 0.35) + place(sv({ eyes: blink(t, 1), brows: -1, mouthOpen: talk(t, segS(4), q), look: { x: 0.5, y: 0 }, radio: true, radioLit: false }), 15, 430, 1.75);
    return cam(body, lerp(1.0, 1.15, lt / 4), 540, 920);
  });
  // 5–6 — техник отвечает
  scene(5, 6, BOARD, (t, lt, d) => {
    const fl = rnd(Math.floor(t * 10)) > 0.85 ? 0.25 : 0;
    const body = A.bgCabin(t) + tint('#0b0f14', 0.4) + place(tc({ eyes: blink(t, 4), brows: 0.3, mouthOpen: talkSeg(t, 5) + talkSeg(t, 6), look: { x: -0.5, y: 0 }, lamp: 1 }), 15, 430, 1.75) + dust(t);
    return cam(body, lerp(1.0, 1.3, ease(lt / d)), 540, 900) + tint('#000', fl);
  });
  // 7 — он дышал в рацию
  scene(7, 7, BOARD, (t, lt) => {
    const body = A.bgCabin(t) + tint('#0b0f14', 0.4) + place(sv({ eyes: blink(t, 3), brows: 0.6, radio: true, radioLit: Math.sin(t * 2.4) > 0, look: { x: 0, y: 0.7 } }), 15, 430, 1.75) + breathWaves(t, 15 + 1.75 * 345, 430 + 1.75 * 600, true);
    return cam(body, lerp(1.0, 1.2, lt / 3), 540, 1100);
  });
  // 8–9 — курьер и часы: «на тридцать минут»
  scene(8, 9, BOARD, (t, lt) => {
    const body = A.bgCabin(t) + tint('#0b0f14', 0.4) + place(cr({ eyes: blink(t, 2), brows: 1, mouthOpen: talkSeg(t, 9), look: { x: 0.4, y: t < segS(9) ? 0.7 : 0 }, lamp: -1 }), 15, 470, 1.75);
    return cam(body, lerp(1.0, 1.15, lt / 4), 540, 900) + tint('#ff3020', t > segS(9) ? 0.05 + 0.05 * Math.sin(t * 8) : 0);
  });
  // 10 — код и дверь
  scene(10, 10, BOARD, (t, lt) => {
    const L = lines[10], codeA = L[0].s, codeB = L[Math.min(2, L.length - 1)].e;
    const pressed = t > codeA && t < codeB + 0.3 ? Math.floor((t - codeA) * 6) % 12 : -1;
    const open = ramp(t, L[L.length - 1].s - 0.1, segE(10) + 0.4);
    const z = 1 - ramp(t, codeB + 0.2, codeB + 0.8);
    return cam(B.keypadDoor(t, pressed, open), lerp(1.0, 2.6, z), lerp(540, 830, z), lerp(960, 1060, z));
  });
  // 11 — пустая кабина, штурвал сам
  scene(11, 11, (t) => BOARD(t, 'КАБИНА'), (t, lt, d) => cam(B.bgCockpit(t, Math.sin(t * 1.7) * 9, 0), lerp(1.0, 1.12, ease(lt / d)), 540, 1100));
  // 12 — «Я не умею сажать самолёт»
  scene(12, 12, (t) => BOARD(t, 'КАБИНА'), (t, lt) => {
    const body = B.bgCockpit(t, Math.sin(t * 1.7) * 9, 0) + tint('#05080c', 0.55) + place(tc({ eyes: blink(t, 4), brows: 0.8, mouthOpen: talkSeg(t, 12), lamp: -1, look: { x: 0.3, y: 0.2 } }), 15, 470, 1.75) + tint('#7ee0a0', 0.05);
    return cam(body, lerp(1.0, 1.12, lt / 4), 540, 900);
  });
  // 13–14 — огни полосы
  scene(13, 14, (t) => BOARD(t, 'КАБИНА'), (t, lt, d) => {
    const n = Math.floor(lerp(0, 23, clamp((t - ws(13, 4)) / (segE(13) - ws(13, 4) + 0.6))) );
    const first = t > ws(13, 4) ? Math.max(n, 1) : 0;
    return cam(B.bgCockpit(t, Math.sin(t * 1.7) * 9, first), lerp(1.0, 1.8, ease(lt / d)), 600, 820);
  });
  // 15–16 — рация шипит папиным голосом
  scene(15, 16, BOARD, (t, lt, d) => {
    const lvl = t > segS(16) && t < segE(16) ? 0.35 + 0.65 * Math.abs(Math.sin(t * 9)) : 0.08;
    return cam(B.radioClose(t, lvl, true), lerp(1.0, 1.15, ease(lt / d)), 540, 800, ...drift(t, 4));
  });
  // 17 — техник хватает за руку
  scene(17, 17, BOARD, (t, lt) => {
    const g = ramp(lt, 0.3, 0.9);
    const body = A.bgCabin(t) + tint('#05080c', 0.5) +
      place(sv({ eyes: 1.25 * blink(t, 1), brows: 1, mouthOpen: 0.4, radio: true, radioLit: true, look: { x: 0.8, y: 0 }, lamp: -1 }), -170, 760, 1.3) +
      place(tc({ eyes: blink(t, 4), brows: -0.6, look: { x: -0.8, y: 0.2 }, lamp: 1 }), 470, 760, 1.3) +
      `<g transform="translate(${lerp(1150, 430, g)},${lerp(1300, 1380, g)}) rotate(-20)"><path d="M0,0 L160,-30 L180,40 L10,70Z" fill="#141920"/><path d="M-60,-10 Q-80,20 -60,50 L10,70 L0,0Z" fill="#1b2129"/>${[0, 1, 2, 3].map((i) => `<rect x="${-110 + i * 6}" y="${-4 + i * 18}" width="70" height="16" rx="8" fill="#141920"/>`).join('')}</g>`;
    return cam(body, 1.05, 540, 1100, ...drift(t, 5));
  });
  // 18 — «Не отвечай. Твой папа исчез первым»
  scene(18, 18, BOARD, (t, lt, d) => {
    const body = A.bgCabin(t) + tint('#05080c', 0.6) + place(tc({ eyes: blink(t, 4), brows: -0.8, mouthOpen: talkSeg(t, 18) * 0.7, dark: 0.3, look: { x: -0.2, y: 0 }, lamp: 1 }), 15, 430, 1.75);
    return cam(body, lerp(1.05, 1.45, ease(lt / d)), 540, 880) + tint('#ff3020', t > lines[18][lines[18].length - 1].s ? 0.08 : 0);
  });

  // ---- субтитры (цвет по говорящему) ----
  const KEY = ['рука', 'рация', 'сумкой', 'техника', 'перчатки', 'папин', 'соколов', 'диспетчер', 'папа', 'земле', 'вывел', 'оставил', 'исчезли', 'дышал', 'тридцать', 'код', 'пусты', 'сам', 'никто', 'огонёк', 'полосы', 'папиным', 'садитесь', 'отвечай', 'исчез', 'первым'];
  const RED = ['исчез', 'отвечай', 'тридцать', 'пусты', 'первым'];
  const VOICE_COL = { N: '#ffffff', T: '#a8d4ff', C: '#ffffff', D: '#7ee0a0' };
  const chunks = lines.map((L) => { const out = [[]]; let len = 0; L.forEach((w, i) => { if (len + w.w.length > 22 && out[out.length - 1].length) { out.push([]); len = 0; } out[out.length - 1].push(w); len += w.w.length + 1; if (/[.…:?»]$/.test(w.w) && len > 12 && i < L.length - 1) { out.push([]); len = 0; } }); return out.filter((c) => c.length); });
  function subs(t) {
    let li = -1; for (let i = 0; i < lines.length; i++) if (t >= lines[i][0].s - 0.05 && t <= lines[i][lines[i].length - 1].e + 0.5) li = i;
    if (li < 0) return '';
    let ch = chunks[li][0]; for (const c of chunks[li]) if (t >= c[0].s - 0.05) ch = c;
    const rows = [[]]; let len = 0; ch.forEach((w) => { if (len + w.w.length > 15 && rows[rows.length - 1].length) { rows.push([]); len = 0; } rows[rows.length - 1].push(w); len += w.w.length + 1; });
    const who = SEGS[li].who, base = VOICE_COL[who];
    let s = `<g font-family="Inter" font-weight="900" text-anchor="middle">`;
    const y0 = 1580 - (rows.length - 1) * 46;
    if (who !== 'N') s += `<text x="540" y="${y0 - 90}" font-family="JetBrains Mono" font-size="34" fill="${base}" stroke="#05070a" stroke-width="8" paint-order="stroke">${{ T: 'ТЕХНИК', C: 'КУРЬЕР', D: '📻 ПАПА?' }[who]}</text>`;
    rows.forEach((r, ri) => {
      const tsp = r.map((w) => { const c = w.w.toLowerCase().replace(/[^а-яё]/g, ''); const key = KEY.some((k) => c.startsWith(k)), red = RED.some((k) => c.startsWith(k)); const on = t >= w.s - 0.04, act = on && t <= w.e + 0.05; const col = key ? (red ? '#ff6b5a' : '#f0d060') : base; return `<tspan fill="${col}" fill-opacity="${on ? 1 : 0}" stroke-opacity="${on ? 1 : 0}" font-size="${act ? 84 : 78}">${w.w.replace(/—/g, ' —')} </tspan>`; }).join('');
      s += `<text x="540" y="${y0 + ri * 96}" stroke="#05070a" stroke-width="14" stroke-linejoin="round" paint-order="stroke">${tsp}</text>`;
    });
    return s + '</g>';
  }
  function endCard(t) {
    const k = t - cut(NS), txt = 'ПРОДОЛЖЕНИЕ СЛЕДУЕТ', n = Math.floor(clamp(k) * txt.length), cur = Math.floor(t * 3) % 2 ? '▌' : ' ';
    return `<rect width="1080" height="1920" fill="#06080b"/><g font-family="JetBrains Mono" font-weight="800" text-anchor="middle">
      <text x="540" y="900" font-size="62" fill="#e8eef2">${txt.slice(0, n)}${cur}</text>
      <text x="540" y="1000" font-size="34" fill="#8fa0b4" opacity="${ramp(k, 1.2, 1.6)}">ВСЕ ЛЮДИ ИСЧЕЗЛИ · СЕРИЯ 3</text>
      <text x="540" y="1120" font-size="44" fill="#7ee0a0" opacity="${ramp(k, 1.6, 2.0) * (Math.floor(t * 2) % 2 ? 1 : 0.4)}">📻 КАНАЛ · ПАПА</text></g>`;
  }
  function render(t) {
    let body, pl = null;
    if (t >= cut(NS)) body = endCard(t);
    else {
      let idx = 0; for (let i = 0; i < S.length; i++) if (t >= cut(S[i].from)) idx = i;
      const sc = S[idx], a = cut(sc.from), b = cut(sc.to + 1);
      body = sc.draw(t, t - a, b - a);
      const since = t - a;
      if (since < 0.12 && idx > 0) body = `<g transform="translate(${(rnd(Math.floor(t * 30)) - 0.5) * 60},0)">${body}</g><rect width="1080" height="1920" fill="#cfe6ff" opacity="${0.18 * (1 - since / 0.12)}"/>`;
      pl = sc.plates(t);
    }
    document.getElementById('stage').innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><defs>${A.defsCommon()}</defs><rect width="1080" height="1920" fill="#000"/>${body}${fx(t)}${pl ? A.plates(pl) : ''}${subs(t)}</svg>`;
  }
  window.render = render; window.END = END; window.CUT_END = cut(NS);
})();
