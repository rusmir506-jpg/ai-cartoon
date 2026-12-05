// Three transparent text layers (1080x1920) for the "eurotrip" meme video: bold Oswald, uppercase, InVoyage top-left.
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const OUTD = path.resolve(__dirname, 'out/eurotrip');
const F = 'file://' + path.resolve(__dirname, 'assets/fonts') + '/';
const CYR = 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116';
const face = (fam, file, w, st = 'normal') => ['cyrillic', 'latin'].map(s =>
  `@font-face{font-family:'${fam}';font-weight:${w};font-style:${st};src:url('${F}${file}-${s}-${w}-${st}.woff2') format('woff2');` + (s === 'cyrillic' ? `unicode-range:${CYR};` : '') + '}').join('');
const CSS = `${face('CG','cormorant-garamond',500,'italic')}${face('OS','oswald',700)}
*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;height:1920px;overflow:hidden;background:transparent}
.dk{position:absolute;inset:0;background:radial-gradient(ellipse 95% 38% at 50% 52%,rgba(6,9,12,.62),rgba(6,9,12,.2) 70%,rgba(6,9,12,0)),linear-gradient(180deg,rgba(6,9,12,.35),rgba(6,9,12,0) 20%)}
.wm{position:absolute;left:64px;top:84px;font:italic 500 58px/1 CG;color:#F5F3EE;text-shadow:0 2px 14px rgba(0,0,0,.5)}
.t{position:absolute;left:70px;right:70px;top:960px;transform:translateY(-50%);text-align:center;color:#fff;font:700 92px/1.1 OS;text-transform:uppercase;letter-spacing:.01em;text-shadow:0 2px 26px rgba(0,0,0,.75),0 0 10px rgba(0,0,0,.5)}
.t div{white-space:nowrap}`;
const T = [['Однажды финансово', 'неграмотный друг'], ['предложит тебе', 'улететь в евротрип'], ['в этот момент', 'важно согласиться']];
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (let i = 0; i < T.length; i++) {
    fs.writeFileSync('/tmp/_m.html', `<meta charset="utf-8"><style>${CSS}</style><div class="dk"></div><div class="wm">InVoyage</div><div class="t">${T[i].map(l => `<div>${l}</div>`).join('')}</div>`);
    await p.goto('file:///tmp/_m.html'); await p.evaluate(() => document.fonts.ready);
    await p.waitForFunction(() => document.fonts.status === 'loaded'); await p.waitForTimeout(250);
    await p.screenshot({ path: `${OUTD}/t${i + 1}.png`, omitBackground: true });
  }
  await b.close();
})();
