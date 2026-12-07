// "3 things to focus on in 2027": one static caption block, Tenor Sans caps (the owner's chosen font), soft backing.
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const OUT = path.resolve(__dirname, 'out/focus2027/caption.png');
const F = 'file://' + path.resolve(__dirname, 'assets/fonts') + '/';
const CYR = 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116';
const face = (fam, file, w, st = 'normal') => ['cyrillic', 'latin'].map(s =>
  `@font-face{font-family:'${fam}';font-weight:${w};font-style:${st};src:url('${F}${file}-${s}-${w}-${st}.woff2') format('woff2');` + (s === 'cyrillic' ? `unicode-range:${CYR};` : '') + '}').join('');
const CSS = `${face('CG','cormorant-garamond',500,'italic')}${face('TS','tenor-sans',400)}
*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;height:1920px;overflow:hidden;background:transparent}
.top{position:absolute;left:0;right:0;top:0;height:300px;background:linear-gradient(180deg,rgba(6,9,12,.32),rgba(6,9,12,0))}
.sh{position:absolute;left:0;right:0;top:760px;height:860px;background:linear-gradient(180deg,rgba(6,9,12,0),rgba(6,9,12,.6) 38%,rgba(6,9,12,.6) 64%,rgba(6,9,12,0))}
.wm{position:absolute;left:64px;top:84px;font:italic 500 58px/1 CG;color:#F5F3EE;text-shadow:0 2px 14px rgba(0,0,0,.5)}
.t{position:absolute;left:60px;right:60px;top:1190px;transform:translateY(-50%);text-align:center;color:#fff;text-transform:uppercase;text-shadow:0 2px 16px rgba(0,0,0,.9),0 0 6px rgba(0,0,0,.6)}
.t .h{font:400 40px/1.4 TS;letter-spacing:.16em}
.t .r{width:90px;height:2px;background:rgba(255,255,255,.85);margin:30px auto 34px}
.t .l{font:400 38px/1.9 TS;letter-spacing:.12em;white-space:nowrap}`;
const L = ['1. Трип в Сен-Тропе', '2. Другой трип в Сен-Тропе', '3. Деньги для Сен-Тропе'];
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  fs.writeFileSync('/tmp/_f.html', `<meta charset="utf-8"><style>${CSS}</style><div class="top"></div><div class="sh"></div><div class="wm">InVoyage</div><div class="t"><div class="h">3 вещи для фокуса</div><div class="h">на 2027</div><div class="r"></div>${L.map(l => `<div class="l">${l}</div>`).join('')}</div>`);
  await p.goto('file:///tmp/_f.html'); await p.evaluate(() => document.fonts.ready);
  await p.waitForFunction(() => document.fonts.status === 'loaded'); await p.waitForTimeout(250);
  await p.screenshot({ path: OUT, omitBackground: true }); await b.close();
})();
