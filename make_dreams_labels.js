// Overlay PNGs for "my dreams don't live at home": big 3-line caption + small place label with an iPhone-style flag. out/dreams/lab_N.png
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const R = __dirname + '/', F = 'file://' + R + 'assets/fonts/';
const CYR = 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116';
const face = (fam, file, w, st = 'normal') => ['cyrillic', 'latin'].map(s =>
  `@font-face{font-family:'${fam}';font-weight:${w};font-style:${st};src:url('${F}${file}-${s}-${w}-${st}.woff2') format('woff2');` + (s === 'cyrillic' ? `unicode-range:${CYR};` : '') + '}').join('');
const flag = e => 'file://' + R + 'assets/flags/' + [...e].map(c => c.codePointAt(0).toString(16)).join('-') + '.png';
const LABELS = JSON.parse(fs.readFileSync(R + 'out/dreams/labels.json', 'utf8'));
const CSS = `${face('CG','cormorant-garamond',500,'italic')}${face('OS','oswald',700)}
*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;height:1920px;overflow:hidden;background:transparent}
.dk{position:absolute;left:0;right:0;top:620px;height:760px;background:radial-gradient(ellipse 85% 50% at 50% 50%,rgba(6,9,12,.42),rgba(6,9,12,0))}
.top{position:absolute;left:0;right:0;top:0;height:300px;background:linear-gradient(180deg,rgba(6,9,12,.3),rgba(6,9,12,0))}
.wm{position:absolute;left:64px;top:84px;font:italic 500 58px/1 CG;color:#F5F3EE;text-shadow:0 2px 14px rgba(0,0,0,.5)}
.t{position:absolute;left:60px;right:60px;top:900px;transform:translateY(-50%);text-align:center;color:#fff;font:700 128px/1.04 OS;text-transform:uppercase;letter-spacing:.01em;text-shadow:0 2px 24px rgba(0,0,0,.75),0 0 8px rgba(0,0,0,.45)}
.lb{position:absolute;left:0;right:0;top:1180px;display:flex;justify-content:center;align-items:center;gap:22px;color:#fff;font:700 54px/1 OS;letter-spacing:.14em;text-transform:uppercase;text-shadow:0 2px 16px rgba(0,0,0,.8),0 0 6px rgba(0,0,0,.5)}
.lb img{width:58px;height:58px;filter:drop-shadow(0 3px 8px rgba(0,0,0,.4))}`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (let i = 0; i < LABELS.length; i++) {
    const [name, fl] = LABELS[i];
    fs.writeFileSync('/tmp/_dl.html', `<meta charset="utf-8"><style>${CSS}</style><div class="top"></div><div class="dk"></div><div class="wm">InVoyage</div><div class="t">my dreams<br>don’t live<br>at home</div><div class="lb"><span>${name}</span><img src="${flag(fl)}"></div>`);
    await p.goto('file:///tmp/_dl.html'); await p.evaluate(() => document.fonts.ready);
    await p.waitForFunction(() => document.fonts.status === 'loaded' && [...document.images].every(x => x.complete)); await p.waitForTimeout(150);
    await p.screenshot({ path: R + `out/dreams/lab_${i + 1}.png`, omitBackground: true });
  }
  await b.close();
})();
