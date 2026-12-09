// Three cover ideas for Le Verger Maelvi (9:16) with a new type style (Forum caps + Tenor Sans). out/frames_hw_verger/idea_{A,B,C}.png
const { chromium } = require('playwright');
const fs = require('fs');
const R = __dirname + '/', F = 'file://' + R + 'assets/fonts/';
const V = n => 'file://' + R + 'library/2026-12-09/verger/' + n;
const CYR = 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116';
const face = (fam, file, w, st = 'normal') => ['cyrillic', 'latin'].map(s =>
  `@font-face{font-family:'${fam}';font-weight:${w};font-style:${st};src:url('${F}${file}-${s}-${w}-${st}.woff2') format('woff2');` + (s === 'cyrillic' ? `unicode-range:${CYR};` : '') + '}').join('');
const CSS = `${face('FR','forum',400)}${face('TS','tenor-sans',400)}${face('CG','cormorant-garamond',500,'italic')}
*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;height:1920px;overflow:hidden;background:#111}
.bg{position:absolute;inset:0;background-size:cover;background-position:center}
.wm{position:absolute;left:64px;top:84px;font:italic 500 58px/1 CG;color:#fff;text-shadow:0 2px 14px rgba(0,0,0,.5);z-index:9}`;
const A = `<div class="bg" style="background-image:url(${V('c_breakfast.jpg')});filter:saturate(1.15) brightness(1.02)"></div><div style="position:absolute;left:0;right:0;top:0;height:900px;background:linear-gradient(180deg,rgba(8,12,10,.55),rgba(8,12,10,0))"></div><div class="wm">InVoyage</div>
<div style="position:absolute;left:0;right:0;top:230px;text-align:center;color:#fff;text-shadow:0 2px 24px rgba(0,0,0,.6)"><div style="font:400 32px/1 TS;letter-spacing:.5em;margin-right:-.5em">ОТЕЛЬ НЕДЕЛИ</div><div style="font:400 150px/1.02 FR;margin-top:36px;letter-spacing:.02em">Le Verger<br>Maelvi</div><div style="font:400 32px/1 TS;letter-spacing:.42em;margin-top:34px;margin-right:-.42em">ГРИМО · ФРАНЦИЯ</div></div>`;
const B = `<div class="bg" style="background-image:url(${V('c_room.jpg')});filter:saturate(1.1)"></div><div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,10,10,.1),rgba(10,10,10,.1) 50%,rgba(10,10,10,.82) 100%)"></div><div class="wm">InVoyage</div>
<div style="position:absolute;left:70px;right:70px;bottom:180px;color:#fff;text-shadow:0 2px 20px rgba(0,0,0,.6)"><div style="font:400 30px/1 TS;letter-spacing:.42em">ОТЕЛЬ НЕДЕЛИ</div><div style="width:90px;height:2px;background:#fff;margin:34px 0"></div><div style="font:400 128px/1.02 FR">Le Verger<br>Maelvi</div><div style="font:400 36px/1 TS;letter-spacing:.3em;margin-top:30px">ГРИМО · У СЕН-ТРОПЕ</div></div>`;
const C = `<div class="bg" style="background:#EDE6D8"></div><div class="wm" style="color:#3a4a3f;text-shadow:none">InVoyage</div>
<div style="position:absolute;left:90px;top:230px;width:900px;height:1010px;background:url(${V('c_pool_right.jpg')}) center/cover;filter:saturate(1.15)"></div>
<div style="position:absolute;left:90px;right:90px;top:1300px;text-align:center;color:#2f3d34"><div style="font:400 30px/1 TS;letter-spacing:.5em;margin-right:-.5em">ОТЕЛЬ НЕДЕЛИ</div><div style="font:400 118px/1.02 FR;margin-top:30px">Le Verger Maelvi</div><div style="font:400 30px/1 TS;letter-spacing:.4em;margin-top:30px;margin-right:-.4em">ГРИМО · ФРАНЦИЯ</div></div>`;

const CF = tall => { const H = tall ? 1920 : 1350, bot = tall ? 170 : 400;
  return `<style>html,body{height:${H}px}</style><div class="bg" style="background-image:url(${V('c_breakfast.jpg')});filter:saturate(1.15) brightness(1.02)"></div>
<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(8,10,8,.42),rgba(8,10,8,0) 24%,rgba(8,10,8,0) 46%,rgba(8,10,8,.82) 100%)"></div>
<div class="wm" style="top:${tall ? 84 : 50}px">InVoyage</div>
<div style="position:absolute;left:70px;right:70px;bottom:${bot}px;color:#fff;text-shadow:0 2px 22px rgba(0,0,0,.65)"><div style="font:400 30px/1 TS;letter-spacing:.42em">ОТЕЛЬ НЕДЕЛИ</div><div style="width:90px;height:2px;background:#fff;margin:32px 0"></div><div style="font:400 ${tall ? 128 : 108}px/1.02 FR">Le Verger<br>Maelvi</div><div style="font:400 34px/1 TS;letter-spacing:.3em;margin-top:28px">ГРИМО · ФРАНЦИЯ</div></div>`; };
(async () => {
  const b = await chromium.launch();
  for (const [tall, nm] of [[true, '916'], [false, '45']]) {
    const p = await b.newPage({ viewport: { width: 1080, height: tall ? 1920 : 1350 } });
    fs.writeFileSync('/tmp/_cf.html', `<meta charset="utf-8"><style>${CSS}</style>${CF(tall)}`);
    await p.goto('file:///tmp/_cf.html'); await p.evaluate(() => document.fonts.ready);
    await p.waitForFunction(() => document.fonts.status === 'loaded' && [...document.images].every(i => i.complete)); await p.waitForTimeout(300);
    await p.screenshot({ path: R + `out/cover_verger_${nm}.png` }); await p.close();
  }
  await b.close();
})();
