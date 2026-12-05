const { chromium } = require('playwright');
const fs = require('fs');
const R = '/home/user/ai-cartoon/', F = 'file://' + R + 'assets/fonts/';
const CYR = 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116';
const face = (fam, file, w, st = 'normal') => ['cyrillic', 'latin'].map(s =>
  `@font-face{font-family:'${fam}';font-weight:${w};font-style:${st};src:url('${F}${file}-${s}-${w}-${st}.woff2') format('woff2');` + (s === 'cyrillic' ? `unicode-range:${CYR};` : '') + '}').join('');
const CSS = `${face('CG','cormorant-garamond',500,'italic')}${face('MT','montserrat',600)}${face('MT','montserrat',700)}${face('TS','tenor-sans',400)}
*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;height:1920px;overflow:hidden;background:#000}
.bg{position:absolute;inset:0;background:url(file:///tmp/prev_bg.png) center/cover}
.wm{z-index:9;position:absolute;left:64px;top:84px;font:italic 500 58px/1 CG;color:#F5F3EE;text-shadow:0 2px 14px rgba(0,0,0,.5)}
.sh{position:absolute;left:0;right:0;top:880px;height:700px;background:linear-gradient(180deg,rgba(6,9,12,0),rgba(6,9,12,.5) 45%,rgba(6,9,12,.5) 60%,rgba(6,9,12,0))}`;
const L = ['Однажды финансово', 'неграмотный друг предложит', 'тебе улететь в евротрип,', 'в этот момент важно согласиться'];
const C = `<div class="sh"></div><div style="position:absolute;left:60px;right:60px;top:1230px;transform:translateY(-50%);text-align:center;color:#fff;font:400 34px/1.75 TS;letter-spacing:.13em;text-transform:uppercase;text-shadow:0 2px 16px rgba(0,0,0,.8)">${L.map(l => `<div>${l}</div>`).join('')}</div>`;
const D = `<div style="position:absolute;left:0;right:0;top:0;height:760px;background:linear-gradient(180deg,rgba(6,9,12,.55),rgba(6,9,12,0))"></div><div style="position:absolute;left:90px;right:90px;top:330px;text-align:center;color:#fff;font:700 46px/1.38 MT;text-shadow:0 2px 14px rgba(0,0,0,.75),0 0 4px rgba(0,0,0,.45)">${L.map(l => `<div>${l}</div>`).join('')}</div>`;
const E = `<div style="position:absolute;left:0;right:0;top:1230px;transform:translateY(-50%);text-align:center">${L.map(l => `<div style="margin:7px 0"><span style="display:inline-block;background:rgba(0,0,0,.66);color:#fff;font:700 42px/1.25 MT;padding:12px 26px;border-radius:16px">${l}</span></div>`).join('')}</div>`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const [n, h] of [['C', C], ['D', D], ['E', E]]) {
    fs.writeFileSync('/tmp/_ps.html', `<meta charset="utf-8"><style>${CSS}</style><div class="bg"></div><div class="wm">InVoyage</div>${h}`);
    await p.goto('file:///tmp/_ps.html'); await p.evaluate(() => document.fonts.ready);
    await p.waitForFunction(() => document.fonts.status === 'loaded'); await p.waitForTimeout(250);
    await p.screenshot({ path: `/home/user/ai-cartoon/out/eurotrip/style_${n}.png` });
  }
  await b.close();
})();
