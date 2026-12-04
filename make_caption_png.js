// Transparent caption layer (1080x1920): InVoyage top-left, uppercase Tenor Sans text in the lower third.
// Usage: node make_caption_png.js "<line1>|<line2>|..." <out.png>
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const [, , TEXT, OUT] = process.argv;
const F = 'file://' + path.resolve(__dirname, 'assets/fonts') + '/';
const CYR = 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116';
const face = (fam, file, w, st = 'normal') => ['cyrillic', 'latin'].map(s =>
  `@font-face{font-family:'${fam}';font-weight:${w};font-style:${st};src:url('${F}${file}-${s}-${w}-${st}.woff2') format('woff2');` + (s === 'cyrillic' ? `unicode-range:${CYR};` : '') + '}').join('');
const CSS = `${face('CG','cormorant-garamond',500,'italic')}${face('TS','tenor-sans',400)}
*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;height:1920px;overflow:hidden;background:transparent}
.sh{position:absolute;left:0;right:0;bottom:0;height:1050px;background:linear-gradient(180deg,rgba(6,9,12,0),rgba(6,9,12,.42) 45%,rgba(6,9,12,.72))}
.top{position:absolute;left:0;right:0;top:0;height:330px;background:linear-gradient(180deg,rgba(6,9,12,.32),rgba(6,9,12,0))}
.wm{position:absolute;left:64px;top:84px;font:italic 500 58px/1 CG;color:#F5F3EE;text-shadow:0 2px 14px rgba(0,0,0,.5)}
.q{position:absolute;left:72px;right:72px;bottom:230px;text-align:center;color:#F5F3EE;text-shadow:0 2px 22px rgba(0,0,0,.75),0 0 8px rgba(0,0,0,.5),0 1px 2px rgba(0,0,0,.5)}
.q .r{width:84px;height:2px;background:rgba(245,243,238,.9);margin:0 auto 34px}
.q div.l{font:400 56px/1.28 TS;letter-spacing:.04em;text-transform:uppercase;white-space:nowrap}`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  fs.writeFileSync('/tmp/_cap.html', `<meta charset="utf-8"><style>${CSS}</style><div class="top"></div><div class="sh"></div><div class="wm">InVoyage</div><div class="q"><div class="r"></div>${TEXT.split('|').map(l => `<div class="l">${l}</div>`).join('')}</div>`);
  await p.goto('file:///tmp/_cap.html'); await p.evaluate(() => document.fonts.ready);
  await p.waitForFunction(() => document.fonts.status === 'loaded'); await p.waitForTimeout(300);
  await p.screenshot({ path: OUT, omitBackground: true }); await b.close();
})();
