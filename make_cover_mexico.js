// Mexico cover: bold Oswald title + iPhone-style flag over the sky/sea photo. Writes out/focus2027/cover_mexico_916.png and _45.png
const { chromium } = require('playwright');
const fs = require('fs');
const R = __dirname + '/', F = 'file://' + R + 'assets/fonts/';
const CYR = 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116';
const face = (fam, file, w, st = 'normal') => ['cyrillic', 'latin'].map(s =>
  `@font-face{font-family:'${fam}';font-weight:${w};font-style:${st};src:url('${F}${file}-${s}-${w}-${st}.woff2') format('woff2');` + (s === 'cyrillic' ? `unicode-range:${CYR};` : '') + '}').join('');
const FLAG = 'file://' + R + 'assets/flags/1f1f2-1f1fd.png', BG = 'file://' + R + 'out/focus2027/cover_bg.png';
const CSS = `${face('CG','cormorant-garamond',500,'italic')}${face('OS','oswald',700)}
*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;overflow:hidden;background:#000}
.bg{position:absolute;left:0;top:0;width:1080px;background-size:1080px 1920px;background-repeat:no-repeat}
.top{position:absolute;left:0;right:0;top:0;height:300px;background:linear-gradient(180deg,rgba(6,9,12,.3),rgba(6,9,12,0))}
.wm{position:absolute;left:64px;font:italic 500 58px/1 CG;color:#F5F3EE;text-shadow:0 2px 14px rgba(0,0,0,.5)}
.t{position:absolute;left:0;right:0;display:flex;justify-content:center;align-items:center;gap:.2em;color:#fff;font:700 168px/1 OS;letter-spacing:.03em;text-transform:uppercase;text-shadow:0 2px 26px rgba(0,0,0,.7),0 0 8px rgba(0,0,0,.4)}
.t img{width:.72em;height:.72em;filter:drop-shadow(0 4px 12px rgba(0,0,0,.4))}`;
(async () => {
  const b = await chromium.launch();
  for (const [H, name, off] of [[1920, '916', 0], [1350, '45', 285]]) {
    const p = await b.newPage({ viewport: { width: 1080, height: H } });
    const ty = 1200 - off;
    fs.writeFileSync('/tmp/_cm.html', `<meta charset="utf-8"><style>${CSS}html,body{height:${H}px}.bg{height:${H}px;background-image:url(${BG});background-position:0 -${off}px}</style><div class="bg"></div><div class="top"></div><div style="position:absolute;left:0;right:0;top:${ty - 200}px;height:400px;background:linear-gradient(180deg,rgba(6,9,12,0),rgba(6,9,12,.38) 50%,rgba(6,9,12,0))"></div><div class="wm" style="top:${H > 1500 ? 84 : 56}px">InVoyage</div><div class="t" style="top:${ty - 95}px"><span>Мексика</span><img src="${FLAG}"></div>`);
    await p.goto('file:///tmp/_cm.html'); await p.evaluate(() => document.fonts.ready);
    await p.waitForFunction(() => document.fonts.status === 'loaded' && [...document.images].every(i => i.complete)); await p.waitForTimeout(250);
    await p.screenshot({ path: R + `out/focus2027/cover_mexico_${name}.png` }); await p.close();
  }
  await b.close();
})();
