// Точка входа: собирает движок + модуль серии, отдаёт window.renderAt(T) для покадрового рендера.
import { createEngine, drawSubtitle, W, H } from './engine.js';

const params = new URLSearchParams(location.search);
const modName = params.get('m') || 'ep01_s7';
const mod = await import(`./${modName}.js`);
const E = createEngine();
const A = mod.build(E);
const overlay = document.createElement('canvas'); overlay.width = W; overlay.height = H;
const octx = overlay.getContext('2d');

let acc = 0;
const timeline = mod.shots.map((s) => { const o = { ...s, start: acc }; acc += s.dur; return o; });
window.TOTAL = acc;
window.SHOTS = timeline.map((s) => ({ id: s.id, start: s.start, dur: s.dur }));

window.renderAt = (T, quality = 0.92) => {
  let sh = timeline[timeline.length - 1];
  for (const s of timeline) if (T < s.start + s.dur) { sh = s; break; }
  const t = T - sh.start;
  for (const s of timeline) if (s.after) s.after(A);
  octx.clearRect(0, 0, W, H);
  E.grade.uniforms.uTime.value = T;
  sh.draw(E, A, t, T, octx);
  E.composer.render();
  E.ctx.drawImage(E.renderer.domElement, 0, 0);
  E.ctx.drawImage(overlay, 0, 0);
  if (sh.subs) for (const [a, b, txt] of sh.subs) if (t >= a && t <= b) drawSubtitle(E.ctx, txt, Math.min(1, (t - a) / 0.15, (b - t) / 0.15));
  return E.comp.toDataURL('image/jpeg', quality);
};
window.READY = true;
