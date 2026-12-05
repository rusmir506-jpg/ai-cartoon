// Серия 3 «Ответ» — покадровая анимация. render(t). Нужны: ../../ep01/art/lib.js, lib2.js, words.js (WORDS, SEGS)
(function () {
  const A = ART, B = ART2, C3 = ART3, W = window.WORDS, SEGS = window.SEGS; // SEGS: [{who, s, e}]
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
  // топливо: 25 минут → 12 на реплике Светы (сег. 11) → дальше тает
  function fuel(t) { const k = ws(11, 2); return t < segS(9) ? 25 - t * 0.04 : t < k ? lerp(25 - segS(9) * 0.04, 12.5, ease((t - segS(9)) / (k - segS(9)))) : 12 - (t - k) * 0.05; }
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
  const CK = (t) => BOARD(t, 'КАБИНА');
  const lvl = (t, n) => (t > segS(n) && t < segE(n) ? 0.35 + 0.65 * Math.abs(Math.sin(t * 9)) : 0.06);

  // 0–1 — «Света, ответь» (ложный голос)
  scene(0, 1, BOARD, (t, lt, d) => cam(B.radioClose(t, lvl(t, 1), true), lerp(1.25, 1.05, ease(lt / d)), 540, 800, ...drift(t, 4)));
  // 2 — папин голос: Света сомневается
  scene(2, 2, BOARD, (t, lt) => {
    const body = A.bgCabin(t) + tint('#0b0f14', 0.4) + place(sv({ eyes: blink(t, 1), brows: 0.7, radio: true, radioLit: true, look: { x: 0, y: 0.6 } }), 15, 430, 1.75);
    return cam(body, lerp(1.0, 1.2, lt / 3), 540, 920);
  });
  // 3 — сумка тяжелее, чем две порции
  scene(3, 3, BOARD, (t, lt, d) => {
    const body = A.bgCabin(t) + tint('#0b0f14', 0.4) + place(cr({ eyes: blink(t, 2), brows: 0.5, look: { x: 0.3, y: 0.7 }, lamp: 1 }), 15, 470, 1.75);
    return cam(body, lerp(1.0, 1.5, ease(lt / d)), 540, lerp(900, 1500, ease(lt / d)));
  });
  // 4–5 — «Я никогда не вру… Где ты сейчас?»
  scene(4, 5, BOARD, (t, lt, d) => {
    const body = A.bgCabin(t) + tint('#0b0f14', 0.4) + place(sv({ eyes: blink(t, 1), brows: -1, mouthOpen: talkSeg(t, 5), radio: true, radioLit: true, look: { x: 0.2, y: t > segS(5) - 0.2 ? 0.6 : 0 } }), 15, 430, 1.75);
    return cam(body, lerp(1.0, 1.3, ease(lt / d)), 540, 950);
  });
  // 6 — «В диспетчерской. Я вижу ваш самолёт»
  scene(6, 6, BOARD, (t, lt, d) => cam(B.radioClose(t, lvl(t, 6), true), lerp(1.05, 1.2, ease(lt / d)), 540, 800, ...drift(t, 4)));
  // 7 — курьер: башня тёмная
  scene(7, 7, CK, (t, lt, d) => cam(C3.cockpit3(t, { lights: 22, alt: 9800 }), lerp(1.2, 2.6, ease(lt / d)), lerp(600, 760, ease(lt / d)), lerp(820, 640, ease(lt / d))));
  // 8 — значит, это не он
  scene(8, 8, BOARD, (t, lt) => {
    const body = A.bgCabin(t) + tint('#05080c', 0.5) + place(sv({ eyes: blink(t, 1), brows: -0.5, look: { x: -0.4, y: 0.1 }, lamp: 1 }), 15, 430, 1.75);
    return cam(body, lerp(1.05, 1.25, lt / 3), 540, 920);
  });
  // 9–10 — самолёт сам идёт вниз, штурвал не слушается
  scene(9, 10, CK, (t, lt, d) => {
    const dive = ease(lt / d), sh = Math.sin(t * 40) * 4 * dive;
    const alt = lerp(9800, 2400, dive);
    if (t < segS(10) - 0.2) return `<g transform="rotate(${-4 * dive} 540 960)">${cam(C3.cockpit3(t, { yoke: 12 * dive, lights: 22, alt, alarm: true }), 1.1 + 0.1 * dive, 540, 1000, sh, sh)}</g>`;
    const body = C3.cockpit3(t, { yoke: 12, lights: 22, alt, alarm: true }) + tint('#05080c', 0.5) + place(tc({ eyes: blink(t, 4), brows: -1, mouthOpen: talkSeg(t, 10), lamp: -1, look: { x: 0.2, y: 0.4 } }), 15, 470, 1.75);
    return cam(body, 1.1, 540, 900, sh, sh);
  });
  // 11–12 — «Ты не мой папа»
  scene(11, 12, BOARD, (t, lt, d) => {
    const body = A.bgCabin(t) + tint('#05080c', 0.45) + place(sv({ eyes: blink(t, 3), brows: -1, mouthOpen: talkSeg(t, 12), radio: true, radioLit: true, look: { x: 0, y: t > segS(12) - 0.2 ? 0.6 : 0.1 } }), 15, 430, 1.75);
    const sh = Math.sin(t * 40) * 3;
    return cam(body, lerp(1.0, 1.45, ease(lt / d)), 540, 940, sh, sh) + tint('#ff3020', t < segS(12) ? 0.06 : 0);
  });
  // 13 — голос замолкает, огни гаснут по одному
  scene(13, 13, CK, (t, lt, d) => {
    const n = Math.round(lerp(22, 0, clamp((t - ws(13, 2)) / (segE(13) - ws(13, 2)))));
    return cam(C3.cockpit3(t, { yoke: 12 * (1 - ease(lt / d)), lights: n, alt: 2400 - lt * 20 }), lerp(1.3, 1.5, ease(lt / d)), 600, 840);
  });
  // 14 — «Сигнала нет. Управление наше»
  scene(14, 14, CK, (t, lt) => {
    const body = C3.cockpit3(t, { lights: 0, alt: 2300 }) + tint('#05080c', 0.5) + place(tc({ eyes: blink(t, 4), brows: 0.2, mouthOpen: talkSeg(t, 14), lamp: -1, look: { x: 0.3, y: 0 } }), 15, 470, 1.75);
    return cam(body, lerp(1.0, 1.1, lt / 3), 540, 900);
  });
  // 15 — в сумке что-то пищит
  scene(15, 15, BOARD, (t, lt) => {
    const led = Math.floor(t * 3) % 2;
    const body = A.bgCabin(t) + tint('#0b0f14', 0.45) + place(cr({ eyes: 1.2 * blink(t, 2), brows: 1, mouthOpen: 0.3, look: { x: 0.2, y: 0.8 }, lamp: 1 }), 15, 470, 1.75) +
      `<circle cx="300" cy="1640" r="${120 + led * 40}" fill="#ffb45a" opacity="${0.15 + led * 0.2}" filter="url(#soft30)"/>`;
    return cam(body, lerp(1.0, 1.15, lt / 2.5), 540, 1200);
  });
  // 16 — под едой рация и записка
  scene(16, 16, BOARD, (t, lt, d) => {
    const k = ramp(t, segS(16), segS(16) + 1.6);
    const nz = ramp(t, ws(16, 4) - 0.2, ws(16, 4) + 0.8);
    return cam(C3.bagOpen(t, k), lerp(1.0, 2.0, nz), lerp(540, 720, nz), lerp(960, 1140, nz));
  });
  // 17 — настоящий папа: «Не садись. Я не на земле»
  scene(17, 17, BOARD, (t, lt, d) => cam(C3.radioReal(t, lvl(t, 17)), lerp(1.05, 1.35, ease(lt / d)), 540, 760));

  // ---- субтитры (цвет по говорящему) ----
  const KEY = ['ответь', 'папин', 'тяжелее', 'вру', 'уверена', 'спросить', 'диспетчерской', 'вижу', 'башня', 'тёмная', 'окна', 'не он', 'вниз', 'автопилот', 'слушается', 'двенадцать', 'правду', 'мой', 'гаснут', 'сигнала', 'наше', 'пищит', 'рация', 'записка', 'почерком', 'светы', 'садись', 'земле', 'рука', 'рация', 'сумкой', 'техника', 'перчатки', 'папин', 'соколов', 'диспетчер', 'папа', 'земле', 'вывел', 'оставил', 'исчезли', 'дышал', 'тридцать', 'код', 'пусты', 'сам', 'никто', 'огонёк', 'полосы', 'папиным', 'садитесь', 'отвечай', 'исчез', 'первым'];
  const RED = ['тёмная', 'слушается', 'двенадцать', 'гаснут', 'земле', 'садись', 'исчез', 'отвечай', 'тридцать', 'пусты', 'первым'];
  const VOICE_COL = { N: '#ffffff', T: '#a8d4ff', C: '#ffffff', D: '#7ee0a0', L: '#7ee0a0', R: '#ffb45a' };
  const chunks = lines.map((L) => { const out = [[]]; let len = 0; L.forEach((w, i) => { if (len + w.w.length > 22 && out[out.length - 1].length) { out.push([]); len = 0; } out[out.length - 1].push(w); len += w.w.length + 1; if (/[.…:?»]$/.test(w.w) && len > 12 && i < L.length - 1) { out.push([]); len = 0; } }); return out.filter((c) => c.length); });
  function subs(t) {
    let li = -1; for (let i = 0; i < lines.length; i++) if (t >= lines[i][0].s - 0.05 && t <= lines[i][lines[i].length - 1].e + 0.5) li = i;
    if (li < 0) return '';
    let ch = chunks[li][0]; for (const c of chunks[li]) if (t >= c[0].s - 0.05) ch = c;
    const rows = [[]]; let len = 0; ch.forEach((w) => { if (len + w.w.length > 15 && rows[rows.length - 1].length) { rows.push([]); len = 0; } rows[rows.length - 1].push(w); len += w.w.length + 1; });
    const who = SEGS[li].who, base = VOICE_COL[who];
    let s = `<g font-family="Inter" font-weight="900" text-anchor="middle">`;
    const y0 = 1580 - (rows.length - 1) * 46;
    if (who !== 'N') s += `<text x="540" y="${y0 - 90}" font-family="JetBrains Mono" font-size="34" fill="${base}" stroke="#05070a" stroke-width="8" paint-order="stroke">${{ T: 'ТЕХНИК', C: 'КУРЬЕР', D: '📻 ПАПА?', L: '📻 ПАПА?', R: '📻 ПАПА' }[who]}</text>`;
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
      <text x="540" y="1000" font-size="34" fill="#8fa0b4" opacity="${ramp(k, 1.2, 1.6)}">ВСЕ ЛЮДИ ИСЧЕЗЛИ · СЕРИЯ 4</text>
      <text x="540" y="1120" font-size="44" fill="#ffb45a" opacity="${ramp(k, 1.6, 2.0) * (Math.floor(t * 2) % 2 ? 1 : 0.4)}">📻 Я НЕ НА ЗЕМЛЕ</text></g>`;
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
    document.getElementById('stage').innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><defs>${A.defsCommon()}<linearGradient id="rcptShade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0.1"/><stop offset="1" stop-color="#000" stop-opacity="0.3"/></linearGradient></defs><rect width="1080" height="1920" fill="#000"/>${body}${fx(t)}${pl ? A.plates(pl) : ''}${subs(t)}</svg>`;
  }
  window.render = render; window.END = END; window.CUT_END = cut(NS);
})();
