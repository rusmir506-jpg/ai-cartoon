// Telegram pair (1080x1350): 1 - title slide, 2 - the opinion points. Clean style, one photo.
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const F = 'file://' + path.resolve(__dirname, 'assets/fonts') + '/';
const PH = 'file://' + path.resolve(__dirname, 'library/2026-11-28/batch1_14.jpg');
const CYR = 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116';
const face = (fam, file, w) => ['cyrillic', 'latin'].map(s =>
  `@font-face{font-family:'${fam}';font-weight:${w};src:url('${F}${file}-${s}-${w}-normal.woff2') format('woff2');` +
  (s === 'cyrillic' ? `unicode-range:${CYR};` : '') + '}').join('');
const CSS = `${face('TS', 'tenor-sans', 400)}*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1350px;overflow:hidden;background:#0d1114;color:#F5F3EE;font-family:TS,sans-serif}
.bg{position:absolute;inset:0;background:url(${PH}) 50% 40%/cover;filter:saturate(.88) contrast(1.03) brightness(.9)}
.wm{position:absolute;left:84px;top:64px;font-size:26px;letter-spacing:.5em;text-transform:uppercase;color:rgba(245,243,238,.9)}
.k{font-size:24px;letter-spacing:.4em;text-transform:uppercase;color:rgba(245,243,238,.72)}
.rule{width:72px;height:2px;background:rgba(245,243,238,.8);margin:34px 0 30px}
.abs{position:absolute;left:84px;right:84px}
`;
const s1 = `<div class="bg"></div><div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(8,11,14,.5),rgba(8,11,14,.05) 26%,rgba(8,11,14,.2) 44%,rgba(8,11,14,.88))"></div>
<div class="wm">InVoyage</div><div class="abs" style="bottom:110px">
<div style="font-size:92px;line-height:1.08;text-transform:uppercase">Непопулярное<br>мнение</div><div class="rule"></div>
<div style="font-size:50px;line-height:1.25">о «всё включено»</div></div>`;
const pts = [['01', 'Один ресторан', 'Рядом может быть город с местной кухней, а вы каждый день едите в одном месте.'],
  ['02', 'Посчитайте', 'Если едите немного и не пьёте алкоголь, отдельные обеды могут выйти дешевле.'],
  ['03', 'Расписание', 'Еда в отеле идёт по часам, а на экскурсию можно не успеть к обеду.'],
  ['04', 'Когда удобно', 'С детьми или в спокойном пляжном отпуске это действительно удобно.']];
const CITY = 'file://' + path.resolve(__dirname, 'library/2026-11-29/paris_01.jpg');
const s2 = `<div style="position:absolute;left:0;top:0;bottom:0;width:410px;background:url(${CITY}) 50% 50%/cover;filter:saturate(.95) contrast(1.03)"></div>
<div style="position:absolute;left:0;top:0;bottom:0;width:410px;background:linear-gradient(90deg,rgba(8,11,14,.2),rgba(8,11,14,0) 70%,rgba(15,19,23,.55))"></div>
<div style="position:absolute;left:410px;right:0;top:0;bottom:0;background:#0f1317"></div>
<div style="position:absolute;left:60px;top:64px;font-size:24px;letter-spacing:.5em;text-transform:uppercase;color:rgba(245,243,238,.9)">InVoyage</div>
<div style="position:absolute;left:470px;right:64px;top:64px" class="k">моё мнение</div>
<div style="position:absolute;left:470px;right:64px;top:130px">` + pts.map(p => `<div style="padding:26px 0;border-top:1px solid rgba(245,243,238,.24)"><div style="font-size:26px;color:rgba(245,243,238,.55)">${p[0]}</div><div style="font-size:44px;line-height:1.1;margin-top:10px">${p[1]}</div><div style="font-size:26px;line-height:1.4;color:rgba(245,243,238,.78);margin-top:10px">${p[2]}</div></div>`).join('') + `</div>
<div style="position:absolute;left:470px;right:64px;bottom:56px;font-size:28px;line-height:1.35;color:rgba(245,243,238,.9)">Сначала посчитайте, потом выбирайте питание.</div>`;
(async () => {
  const OUT = path.resolve(__dirname, 'out/telegram_allinc'); fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1350 } }), tmp = path.join(OUT, '_t.html');
  for (const [n, h] of [['tg_1', s1], ['tg_2', s2]]) {
    fs.writeFileSync(tmp, `<meta charset="utf-8"><style>${CSS}</style>${h}`);
    await p.goto('file://' + tmp); await p.evaluate(() => document.fonts.ready);
    await p.waitForFunction(() => [...document.images].every(x => x.complete)); await p.waitForTimeout(250);
    await p.screenshot({ path: `${OUT}/${n}.png` });
  }
  fs.unlinkSync(tmp); await b.close();
})();
