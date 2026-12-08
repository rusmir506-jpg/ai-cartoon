// Overlay PNGs for the Brazil video: one caption block + place label with iPhone-style flag. out/brazil/lab_rio.png, lab_recife.png
const { chromium } = require('playwright');
const fs = require('fs');
const R = __dirname + '/', F = 'file://' + R + 'assets/fonts/';
const CYR = 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116';
const face = (fam, file, w, st = 'normal') => ['cyrillic', 'latin'].map(s =>
  `@font-face{font-family:'${fam}';font-weight:${w};font-style:${st};src:url('${F}${file}-${s}-${w}-${st}.woff2') format('woff2');` + (s === 'cyrillic' ? `unicode-range:${CYR};` : '') + '}').join('');
const FLAG = 'file://' + R + 'assets/flags/1f1e7-1f1f7.png';
const CSS = `${face('CG','cormorant-garamond',500,'italic')}${face('TS','tenor-sans',400)}
*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;height:1920px;overflow:hidden;background:transparent}
.top{position:absolute;left:0;right:0;top:0;height:300px;background:linear-gradient(180deg,rgba(6,9,12,.32),rgba(6,9,12,0))}
.sh{position:absolute;left:0;right:0;top:820px;height:760px;background:linear-gradient(180deg,rgba(6,9,12,0),rgba(6,9,12,.58) 40%,rgba(6,9,12,.58) 64%,rgba(6,9,12,0))}
.wm{position:absolute;left:64px;top:84px;font:italic 500 58px/1 CG;color:#F5F3EE;text-shadow:0 2px 14px rgba(0,0,0,.5)}
.t{position:absolute;left:60px;right:60px;top:1150px;transform:translateY(-50%);text-align:center;color:#fff;text-shadow:0 2px 16px rgba(0,0,0,.9),0 0 6px rgba(0,0,0,.6)}
.t .l{font:400 36px/1.75 TS;letter-spacing:.12em;text-transform:uppercase;white-space:nowrap}
.t .r{width:84px;height:2px;background:rgba(255,255,255,.85);margin:22px auto 20px}
.t .p{display:flex;justify-content:center;align-items:center;gap:20px;font:400 50px/1 TS;letter-spacing:.14em;text-transform:uppercase}
.t .p img{width:54px;height:54px;filter:drop-shadow(0 3px 8px rgba(0,0,0,.4))}`;
const L = ['Бразилия: за одну поездку', 'проживаешь сразу несколько', 'маленьких жизней'];
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const [k, place] of [['rio', 'Рио-де-Жанейро'], ['recife', 'Ресифи']]) {
    fs.writeFileSync('/tmp/_br.html', `<meta charset="utf-8"><style>${CSS}</style><div class="top"></div><div class="sh"></div><div class="wm">InVoyage</div><div class="t">${L.map(x => `<div class="l">${x}</div>`).join('')}<div class="r"></div><div class="p"><span>${place}</span><img src="${FLAG}"></div></div>`);
    await p.goto('file:///tmp/_br.html'); await p.evaluate(() => document.fonts.ready);
    await p.waitForFunction(() => document.fonts.status === 'loaded' && [...document.images].every(i => i.complete)); await p.waitForTimeout(200);
    await p.screenshot({ path: R + `out/brazil/lab_${k}.png`, omitBackground: true });
  }
  await b.close();
})();
