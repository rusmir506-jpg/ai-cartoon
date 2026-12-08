// Cover ideas for "my dreams don't live at home" not tied to one city. A: 6-frame multi-city collage, B: single Saint-Tropez frame.
const { chromium } = require('playwright');
const fs = require('fs');
const R = __dirname + '/', F = 'file://' + R + 'assets/fonts/';
const FR = n => 'file://' + R + 'out/dreams/frames/' + n + '.png';
const CYR = 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116';
const face = (fam, file, w, st = 'normal') => ['cyrillic', 'latin'].map(s =>
  `@font-face{font-family:'${fam}';font-weight:${w};font-style:${st};src:url('${F}${file}-${s}-${w}-${st}.woff2') format('woff2');` + (s === 'cyrillic' ? `unicode-range:${CYR};` : '') + '}').join('');
const CSS = `${face('CG','cormorant-garamond',500,'italic')}${face('OS','oswald',700)}
*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;overflow:hidden;background:#0c1013}
.tile{position:absolute;background-size:cover;background-position:center}
.wm{position:absolute;left:64px;font:italic 500 58px/1 CG;color:#F5F3EE;text-shadow:0 2px 14px rgba(0,0,0,.6);z-index:5}
.t{position:absolute;left:40px;right:40px;text-align:center;transform:translateY(-50%);color:#fff;font:700 160px/1.03 OS;text-transform:uppercase;text-shadow:0 2px 30px rgba(0,0,0,.85),0 0 10px rgba(0,0,0,.55);z-index:5}`;
const grid = (H, off) => {
  const g = 10, tw = (1080 - g) / 2, th = (H - 2 * g) / 3, names = ['st', 'dubai', 'sg', 'th', 'paris', 'koln'];
  return names.map((n, i) => `<div class="tile" style="left:${(i % 2) * (tw + g)}px;top:${Math.floor(i / 2) * (th + g)}px;width:${tw}px;height:${th}px;background-image:url(${FR(n)})"></div>`).join('');
};
(async () => {
  const b = await chromium.launch();
  for (const [H, name] of [[1920, '916'], [1350, '45']]) {
    const p = await b.newPage({ viewport: { width: 1080, height: H } });
    const cy = H / 2 + (H > 1500 ? 60 : 0);
    const A = `${grid(H)}<div style="position:absolute;inset:0;background:radial-gradient(ellipse 90% 34% at 50% ${(cy / H) * 100}%,rgba(6,9,12,.62),rgba(6,9,12,.1) 85%);z-index:4"></div><div class="wm" style="top:${H > 1500 ? 84 : 52}px">InVoyage</div><div class="t" style="top:${cy}px">my dreams<br>don’t live<br>at home</div>`;
    fs.writeFileSync('/tmp/_c2.html', `<meta charset="utf-8"><style>${CSS}html,body{height:${H}px}</style>${A}`);
    await p.goto('file:///tmp/_c2.html'); await p.evaluate(() => document.fonts.ready);
    await p.waitForFunction(() => document.fonts.status === 'loaded' && [...document.images].every(i => i.complete)); await p.waitForTimeout(300);
    await p.screenshot({ path: R + `out/dreams/cover_collage_${name}.png` });
    const off = H > 1500 ? 0 : 285;
    const B = `<div class="tile" style="left:0;top:${-off}px;width:1080px;height:1920px;background-image:url(${FR('st')})"></div><div style="position:absolute;left:0;right:0;top:${H * 0.28}px;height:${H * 0.5}px;background:radial-gradient(ellipse 90% 50% at 50% 50%,rgba(6,9,12,.5),rgba(6,9,12,0));z-index:4"></div><div class="wm" style="top:${H > 1500 ? 84 : 52}px">InVoyage</div><div class="t" style="top:${H * 0.53}px">my dreams<br>don’t live<br>at home</div>`;
    fs.writeFileSync('/tmp/_c3.html', `<meta charset="utf-8"><style>${CSS}html,body{height:${H}px}</style>${B}`);
    await p.goto('file:///tmp/_c3.html'); await p.evaluate(() => document.fonts.ready);
    await p.waitForFunction(() => document.fonts.status === 'loaded' && [...document.images].every(i => i.complete)); await p.waitForTimeout(300);
    await p.screenshot({ path: R + `out/dreams/cover_single_${name}.png` });
    await p.close();
  }
  await b.close();
})();
