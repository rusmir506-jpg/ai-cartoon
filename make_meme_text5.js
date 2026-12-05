// Style C caption (the owner's pick): Tenor Sans, uppercase, wide tracking, centred, with a soft backing for legibility.
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const OUT = path.resolve(__dirname, 'out/eurotrip/caption_C.png');
const F = 'file://' + path.resolve(__dirname, 'assets/fonts') + '/';
const CYR = 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116';
const face = (fam, file, w, st = 'normal') => ['cyrillic', 'latin'].map(s =>
  `@font-face{font-family:'${fam}';font-weight:${w};font-style:${st};src:url('${F}${file}-${s}-${w}-${st}.woff2') format('woff2');` + (s === 'cyrillic' ? `unicode-range:${CYR};` : '') + '}').join('');
const CSS = `${face('CG','cormorant-garamond',500,'italic')}${face('TS','tenor-sans',400)}
*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;height:1920px;overflow:hidden;background:transparent}
.top{position:absolute;left:0;right:0;top:0;height:300px;background:linear-gradient(180deg,rgba(6,9,12,.32),rgba(6,9,12,0))}
.sh{position:absolute;left:0;right:0;top:880px;height:720px;background:linear-gradient(180deg,rgba(6,9,12,0),rgba(6,9,12,.58) 40%,rgba(6,9,12,.58) 62%,rgba(6,9,12,0))}
.wm{position:absolute;left:64px;top:84px;font:italic 500 58px/1 CG;color:#F5F3EE;text-shadow:0 2px 14px rgba(0,0,0,.5)}
.t{position:absolute;left:60px;right:60px;top:1230px;transform:translateY(-50%);text-align:center;color:#fff;font:400 34px/1.75 TS;letter-spacing:.13em;text-transform:uppercase;text-shadow:0 2px 16px rgba(0,0,0,.9),0 0 6px rgba(0,0,0,.6)}`;
const L = ['Однажды финансово', 'неграмотный друг предложит', 'тебе улететь в евротрип,', 'в этот момент важно согласиться'];
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  fs.writeFileSync('/tmp/_m5.html', `<meta charset="utf-8"><style>${CSS}</style><div class="top"></div><div class="sh"></div><div class="wm">InVoyage</div><div class="t">${L.map(l => `<div>${l}</div>`).join('')}</div>`);
  await p.goto('file:///tmp/_m5.html'); await p.evaluate(() => document.fonts.ready);
  await p.waitForFunction(() => document.fonts.status === 'loaded'); await p.waitForTimeout(250);
  await p.screenshot({ path: OUT, omitBackground: true }); await b.close();
})();
