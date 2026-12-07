// Final Mexico cover (checklist tiles), 9:16 and 4:5. out/focus2027/cover_mexico_B_916.png and _45.png
const { chromium } = require('playwright');
const fs = require('fs');
const R = __dirname + '/', F = 'file://' + R + 'assets/fonts/';
const P = n => 'file://' + R + 'library/2026-12-07/photos/mexico_' + n + '.jpg';
const CYR = 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116';
const face = (fam, file, w, st = 'normal') => ['cyrillic', 'latin'].map(s =>
  `@font-face{font-family:'${fam}';font-weight:${w};font-style:${st};src:url('${F}${file}-${s}-${w}-${st}.woff2') format('woff2');` + (s === 'cyrillic' ? `unicode-range:${CYR};` : '') + '}').join('');
const CSS = `${face('CG','cormorant-garamond',500,'italic')}${face('OS','oswald',700)}${face('MT','montserrat',500)}
*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;overflow:hidden;background:#10181B}`;
const tile = (img, pos, n, t, y, h, fs) => `<div style="position:absolute;left:70px;top:${y}px;width:940px;height:${h}px;border-radius:30px;overflow:hidden"><div style="position:absolute;inset:0;background:url(${P(img)}) center ${pos}/cover;filter:saturate(1.15)"></div><div style="position:absolute;inset:0;background:linear-gradient(90deg,rgba(8,12,14,.62),rgba(8,12,14,.05) 70%)"></div>
<div style="position:absolute;left:46px;top:50%;transform:translateY(-50%);display:flex;align-items:center;gap:34px"><div style="width:86px;height:86px;border:5px solid #fff;border-radius:22px;display:flex;align-items:center;justify-content:center"><svg width="56" height="56" viewBox="0 0 56 56"><path d="M8 30 L22 44 L48 12" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
<div style="color:#fff;text-shadow:0 2px 14px rgba(0,0,0,.6)"><div style="font:500 28px/1 MT;letter-spacing:.3em">${n}</div><div style="font:700 ${fs}px/1.05 OS;text-transform:uppercase;margin-top:10px;white-space:nowrap">${t}</div></div></div></div>`;
const page = tall => {
  const H = tall ? 1920 : 1350, th = tall ? 420 : 288, gap = tall ? 30 : 26, y0 = tall ? 560 : 388, ty = tall ? 190 : 120, tf = tall ? 96 : 84, fs = tall ? 62 : 54;
  return `<style>html,body{height:${H}px}</style><div style="position:absolute;left:64px;top:${tall ? 84 : 50}px;font:italic 500 58px/1 CG;color:#F5F3EE">InVoyage</div>
<div style="position:absolute;left:70px;right:70px;top:${ty}px;color:#fff;font:700 ${tf}px/1.05 OS;text-transform:uppercase">3 вещи для фокуса<br>на 2027</div>` +
  tile('sunrise_palms', '58%', '01', 'Трип в Мексику', y0, th, fs) + tile('cenote_boat', '50%', '02', 'Другой трип в Мексику', y0 + th + gap, th, fs) + tile('flamingos', '50%', '03', 'Деньги для Мексики', y0 + 2 * (th + gap), th, fs);
};
(async () => {
  const b = await chromium.launch();
  for (const [tall, name] of [[true, '916'], [false, '45']]) {
    const p = await b.newPage({ viewport: { width: 1080, height: tall ? 1920 : 1350 } });
    fs.writeFileSync('/tmp/_cb.html', `<meta charset="utf-8"><style>${CSS}</style>${page(tall)}`);
    await p.goto('file:///tmp/_cb.html'); await p.evaluate(() => document.fonts.ready);
    await p.waitForFunction(() => document.fonts.status === 'loaded' && [...document.images].every(i => i.complete)); await p.waitForTimeout(300);
    await p.screenshot({ path: R + `out/focus2027/cover_mexico_B_${name}.png` }); await p.close();
  }
  await b.close();
})();
