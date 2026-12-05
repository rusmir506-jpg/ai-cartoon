// Subtitle-style text layers (1080x1920): compact sentence-case Montserrat on a dark glass panel, InVoyage top-left.
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const OUTD = path.resolve(__dirname, 'out/eurotrip');
const F = 'file://' + path.resolve(__dirname, 'assets/fonts') + '/';
const CYR = 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116';
const face = (fam, file, w, st = 'normal') => ['cyrillic', 'latin'].map(s =>
  `@font-face{font-family:'${fam}';font-weight:${w};font-style:${st};src:url('${F}${file}-${s}-${w}-${st}.woff2') format('woff2');` + (s === 'cyrillic' ? `unicode-range:${CYR};` : '') + '}').join('');
const CSS = `${face('CG','cormorant-garamond',500,'italic')}${face('MT','montserrat',600)}
*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;height:1920px;overflow:hidden;background:transparent}
.top{position:absolute;left:0;right:0;top:0;height:300px;background:linear-gradient(180deg,rgba(6,9,12,.3),rgba(6,9,12,0))}
.wm{position:absolute;left:64px;top:84px;font:italic 500 58px/1 CG;color:#F5F3EE;text-shadow:0 2px 14px rgba(0,0,0,.5)}
.wrap{position:absolute;left:0;right:0;top:1180px;display:flex;justify-content:center}
.p{background:rgba(10,14,18,.62);border:1.5px solid rgba(255,255,255,.28);border-radius:34px;padding:36px 52px;text-align:center;color:#fff;font:600 50px/1.36 MT;letter-spacing:.01em;box-shadow:0 12px 40px rgba(0,0,0,.35)}
.p div{white-space:nowrap}`;
const T = [['Однажды финансово', 'неграмотный друг'], ['предложит тебе', 'улететь в евротрип'], ['в этот момент', 'важно согласиться']];
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (let i = 0; i < T.length; i++) {
    fs.writeFileSync('/tmp/_m.html', `<meta charset="utf-8"><style>${CSS}</style><div class="top"></div><div class="wm">InVoyage</div><div class="wrap"><div class="p">${T[i].map(l => `<div>${l}</div>`).join('')}</div></div>`);
    await p.goto('file:///tmp/_m.html'); await p.evaluate(() => document.fonts.ready);
    await p.waitForFunction(() => document.fonts.status === 'loaded'); await p.waitForTimeout(250);
    await p.screenshot({ path: `${OUTD}/s${i + 1}.png`, omitBackground: true });
  }
  await b.close();
})();
