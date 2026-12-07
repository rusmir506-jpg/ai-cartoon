const { chromium } = require('playwright');
const fs = require('fs');
const R = '/home/user/ai-cartoon/', F = 'file://' + R + 'assets/fonts/';
const CYR = 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116';
const face = (fam, file, w, st = 'normal') => ['cyrillic', 'latin'].map(s =>
  `@font-face{font-family:'${fam}';font-weight:${w};font-style:${st};src:url('${F}${file}-${s}-${w}-${st}.woff2') format('woff2');` + (s === 'cyrillic' ? `unicode-range:${CYR};` : '') + '}').join('');
const CSS = `${face('CG','cormorant-garamond',500,'italic')}${face('OS','oswald',700)}${face('FR','forum',400)}${face('MT','montserrat',700)}
*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;height:1920px;overflow:hidden;background:#000}
.bg{position:absolute;inset:0;background:url(file://${R}library/2026-12-07/photos/mexico_cenote_boat.jpg) center/cover;filter:saturate(1.12) contrast(1.05) brightness(.95)}
.sh{position:absolute;left:0;right:0;top:760px;height:860px;background:linear-gradient(180deg,rgba(6,9,12,0),rgba(6,9,12,.6) 38%,rgba(6,9,12,.6) 64%,rgba(6,9,12,0))}
.wm{position:absolute;left:64px;top:84px;font:italic 500 58px/1 CG;color:#F5F3EE;z-index:9}
.t{position:absolute;left:50px;right:50px;top:1190px;transform:translateY(-50%);text-align:center;color:#fff;text-shadow:0 2px 16px rgba(0,0,0,.9)}
.t .r{width:90px;height:2px;background:rgba(255,255,255,.85);margin:26px auto 30px}`;
const H = ['3 вещи для фокуса', 'на 2027'], L = ['1. Трип в Мексику', '2. Другой трип в Мексику', '3. Деньги для Мексики'];
const V = {
  A: ['font:700 62px/1.15 OS;letter-spacing:.04em;text-transform:uppercase', 'font:700 50px/1.55 OS;letter-spacing:.03em;text-transform:uppercase'],
  B: ['font:400 60px/1.2 FR;letter-spacing:.1em;text-transform:uppercase', 'font:400 46px/1.6 FR;letter-spacing:.06em;text-transform:uppercase'],
  C: ['font:italic 500 82px/1.1 CG', 'font:italic 500 60px/1.5 CG'],
};
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const n of 'ABC') {
    const [a, c] = V[n];
    fs.writeFileSync('/tmp/_ff.html', `<meta charset="utf-8"><style>${CSS}</style><div class="bg"></div><div class="sh"></div><div class="wm">InVoyage</div><div class="t"><div style="${a}">${H.map(x => `<div>${x}</div>`).join('')}</div><div class="r"></div>${L.map(x => `<div style="${c};white-space:nowrap">${x}</div>`).join('')}</div>`);
    await p.goto('file:///tmp/_ff.html'); await p.evaluate(() => document.fonts.ready);
    await p.waitForFunction(() => document.fonts.status === 'loaded'); await p.waitForTimeout(250);
    await p.screenshot({ path: `${R}out/focus2027/font_${n}.png` });
  }
  await b.close();
})();
