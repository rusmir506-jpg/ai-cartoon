// Style B caption: editorial mix. Serif italic for normal words, bold Oswald capitals for the two key words.
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const OUT = path.resolve(__dirname, 'out/eurotrip/caption_B.png');
const F = 'file://' + path.resolve(__dirname, 'assets/fonts') + '/';
const CYR = 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116';
const face = (fam, file, w, st = 'normal') => ['cyrillic', 'latin'].map(s =>
  `@font-face{font-family:'${fam}';font-weight:${w};font-style:${st};src:url('${F}${file}-${s}-${w}-${st}.woff2') format('woff2');` + (s === 'cyrillic' ? `unicode-range:${CYR};` : '') + '}').join('');
const CSS = `${face('CG','cormorant-garamond',500,'italic')}${face('OS','oswald',700)}
*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;height:1920px;overflow:hidden;background:transparent}
.top{position:absolute;left:0;right:0;top:0;height:300px;background:linear-gradient(180deg,rgba(6,9,12,.32),rgba(6,9,12,0))}
.sh{position:absolute;left:0;right:0;top:820px;height:860px;background:linear-gradient(180deg,rgba(6,9,12,0),rgba(6,9,12,.55) 42%,rgba(6,9,12,.55) 62%,rgba(6,9,12,0))}
.wm{position:absolute;left:64px;top:84px;font:italic 500 58px/1 CG;color:#F5F3EE;text-shadow:0 2px 14px rgba(0,0,0,.5)}
.t{position:absolute;left:60px;right:60px;top:1250px;transform:translateY(-50%);text-align:center;color:#fff;text-shadow:0 2px 18px rgba(0,0,0,.8),0 0 6px rgba(0,0,0,.5)}
.t .l{font:italic 500 70px/1.22 CG;white-space:nowrap}
.t b{font:700 84px/1 OS;letter-spacing:.03em;text-transform:uppercase;font-style:normal;padding:0 .04em}
.t .rl{width:96px;height:2px;background:rgba(255,255,255,.85);margin:26px auto 0}`;
const L = ['Однажды финансово', 'неграмотный друг предложит', 'тебе улететь в <b>евротрип</b>,', 'в этот момент важно', '<b>согласиться</b>'];
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  fs.writeFileSync('/tmp/_m4.html', `<meta charset="utf-8"><style>${CSS}</style><div class="top"></div><div class="sh"></div><div class="wm">InVoyage</div><div class="t">${L.map(l => `<div class="l">${l}</div>`).join('')}</div>`);
  await p.goto('file:///tmp/_m4.html'); await p.evaluate(() => document.fonts.ready);
  await p.waitForFunction(() => document.fonts.status === 'loaded'); await p.waitForTimeout(250);
  await p.screenshot({ path: OUT, omitBackground: true }); await b.close();
})();
