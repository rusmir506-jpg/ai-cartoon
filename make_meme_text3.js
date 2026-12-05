// One continuous caption for the whole video (1080x1920): classic short-video style, white bold Montserrat, centred, soft shadow.
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const OUT = path.resolve(__dirname, 'out/eurotrip/caption_one.png');
const F = 'file://' + path.resolve(__dirname, 'assets/fonts') + '/';
const CYR = 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116';
const face = (fam, file, w, st = 'normal') => ['cyrillic', 'latin'].map(s =>
  `@font-face{font-family:'${fam}';font-weight:${w};font-style:${st};src:url('${F}${file}-${s}-${w}-${st}.woff2') format('woff2');` + (s === 'cyrillic' ? `unicode-range:${CYR};` : '') + '}').join('');
const TEXT = 'Однажды финансово<br>неграмотный друг предложит<br>тебе улететь в евротрип,<br>в этот момент важно согласиться';
const CSS = `${face('CG','cormorant-garamond',500,'italic')}${face('MT','montserrat',700)}
*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;height:1920px;overflow:hidden;background:transparent}
.top{position:absolute;left:0;right:0;top:0;height:300px;background:linear-gradient(180deg,rgba(6,9,12,.32),rgba(6,9,12,0))}
.sh{position:absolute;left:0;right:0;top:880px;height:700px;background:linear-gradient(180deg,rgba(6,9,12,0),rgba(6,9,12,.5) 45%,rgba(6,9,12,.5) 60%,rgba(6,9,12,0))}
.wm{position:absolute;left:64px;top:84px;font:italic 500 58px/1 CG;color:#F5F3EE;text-shadow:0 2px 14px rgba(0,0,0,.5)}
.t{position:absolute;left:90px;right:90px;top:1230px;transform:translateY(-50%);text-align:center;color:#fff;font:700 46px/1.38 MT;text-shadow:0 2px 14px rgba(0,0,0,.75),0 0 4px rgba(0,0,0,.45)}`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  fs.writeFileSync('/tmp/_m3.html', `<meta charset="utf-8"><style>${CSS}</style><div class="top"></div><div class="sh"></div><div class="wm">InVoyage</div><div class="t">${TEXT}</div>`);
  await p.goto('file:///tmp/_m3.html'); await p.evaluate(() => document.fonts.ready);
  await p.waitForFunction(() => document.fonts.status === 'loaded'); await p.waitForTimeout(250);
  await p.screenshot({ path: OUT, omitBackground: true }); await b.close();
})();
