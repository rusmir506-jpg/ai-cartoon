// Cover for "my dreams don't live at home": Eiffel Tower night frame + big Oswald caption. out/dreams/cover_916.png and _45.png
const { chromium } = require('playwright');
const fs = require('fs');
const R = __dirname + '/', F = 'file://' + R + 'assets/fonts/';
const CYR = 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116';
const face = (fam, file, w, st = 'normal') => ['cyrillic', 'latin'].map(s =>
  `@font-face{font-family:'${fam}';font-weight:${w};font-style:${st};src:url('${F}${file}-${s}-${w}-${st}.woff2') format('woff2');` + (s === 'cyrillic' ? `unicode-range:${CYR};` : '') + '}').join('');
const BG = 'file://' + R + 'out/dreams/cover_bg.png';
const CSS = `${face('CG','cormorant-garamond',500,'italic')}${face('OS','oswald',700)}
*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;overflow:hidden;background:#000}
.bg{position:absolute;left:0;top:0;width:1080px;background-size:1080px 1920px;background-repeat:no-repeat}
.top{position:absolute;left:0;right:0;top:0;height:300px;background:linear-gradient(180deg,rgba(6,9,12,.35),rgba(6,9,12,0))}
.wm{position:absolute;left:64px;font:italic 500 58px/1 CG;color:#F5F3EE;text-shadow:0 2px 14px rgba(0,0,0,.5)}
.t{position:absolute;left:50px;right:50px;text-align:center;transform:translateY(-50%);color:#fff;font:700 150px/1.03 OS;text-transform:uppercase;text-shadow:0 2px 28px rgba(0,0,0,.8),0 0 10px rgba(0,0,0,.5)}`;
(async () => {
  const b = await chromium.launch();
  for (const [H, name, off] of [[1920, '916', 0], [1350, '45', 285]]) {
    const p = await b.newPage({ viewport: { width: 1080, height: H } });
    const cy = 1000 - off;
    fs.writeFileSync('/tmp/_cd.html', `<meta charset="utf-8"><style>${CSS}html,body{height:${H}px}.bg{height:${H}px;background-image:url(${BG});background-position:0 -${off}px}</style><div class="bg"></div><div class="top"></div><div style="position:absolute;left:0;right:0;bottom:0;height:300px;background:linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,1) 75%)"></div><div style="position:absolute;left:0;right:0;top:${cy - 330}px;height:660px;background:radial-gradient(ellipse 90% 50% at 50% 50%,rgba(6,9,12,.5),rgba(6,9,12,0))"></div><div class="wm" style="top:${H > 1500 ? 84 : 56}px">InVoyage</div><div class="t" style="top:${cy}px">my dreams<br>don’t live<br>at home</div>`);
    await p.goto('file:///tmp/_cd.html'); await p.evaluate(() => document.fonts.ready);
    await p.waitForFunction(() => document.fonts.status === 'loaded'); await p.waitForTimeout(250);
    await p.screenshot({ path: R + `out/dreams/cover_${name}.png` }); await p.close();
  }
  await b.close();
})();
