// Writes InVoyage (top-left) and city / country / Apple-style flag (centre) on top of the collages exactly as received.
// Usage: node make_collage_labels.js <out_dir>
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const OUT = path.resolve(process.argv[2]);
const F = 'file://' + path.resolve(__dirname, 'assets/fonts') + '/';
const CYR = 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116';
const face = (fam, file, w, st = 'normal') => ['cyrillic', 'latin'].map(s =>
  `@font-face{font-family:'${fam}';font-weight:${w};font-style:${st};src:url('${F}${file}-${s}-${w}-${st}.woff2') format('woff2');` +
  (s === 'cyrillic' ? `unicode-range:${CYR};` : '') + '}').join('');
const flag = e => 'file://' + path.resolve(__dirname, 'assets/flags', [...e].map(c => c.codePointAt(0).toString(16)).join('-') + '.png');
const places = [['ривьера_майя', 'Ривьера-Майя', 'Мексика', '🇲🇽'], ['аланья', 'Аланья', 'Турция', '🇹🇷'], ['сингапур', 'Сингапур', '', '🇸🇬'],
  ['куала_лумпур', 'Куала-Лумпур', 'Малайзия', '🇲🇾'], ['тбилиси', 'Тбилиси', 'Грузия', '🇬🇪'], ['дубай', 'Дубай', 'ОАЭ', '🇦🇪'],
  ['сен_тропе', 'Сен-Тропе', 'Франция', '🇫🇷'], ['париж', 'Париж', 'Франция', '🇫🇷'], ['кёльн', 'Кёльн', 'Германия', '🇩🇪'], ['нюрнберг', 'Нюрнберг', 'Германия', '🇩🇪'],
  ['пхукет', 'Пхукет', 'Таиланд', '🇹🇭'], ['тель_авив', 'Тель-Авив', 'Израиль', '🇮🇱']];
const CSS = `${face('CG', 'cormorant-garamond', 500, 'italic')}${face('TS', 'tenor-sans', 400)}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1920px;overflow:hidden;background:#000}
img.ph{position:absolute;left:0;top:0;width:1080px;height:1920px}
.sh{position:absolute;left:0;top:0;width:1080px;height:1920px;background:radial-gradient(ellipse 62% 14% at 50% 50%,rgba(6,9,12,.5),rgba(6,9,12,0) 100%)}
.wm{position:absolute;left:60px;top:70px;font:italic 500 58px/1 CG;color:#F5F3EE;text-shadow:0 2px 14px rgba(0,0,0,.6)}
.txt{position:absolute;left:0;right:0;top:960px;transform:translateY(-50%);text-align:center;color:#F5F3EE;text-shadow:0 2px 18px rgba(0,0,0,.85),0 0 8px rgba(0,0,0,.6),0 1px 2px rgba(0,0,0,.6)}
.city{font:400 84px/1.05 TS;letter-spacing:.1em;text-transform:uppercase;margin-right:-.1em;white-space:nowrap}
.rule{width:84px;height:2px;background:rgba(245,243,238,.9);margin:22px auto 20px}
.country{font:400 46px/1 TS;letter-spacing:.2em;text-transform:uppercase;margin-right:-.2em}
.flag{display:block;width:72px;height:72px;margin:22px auto 0}`;
const extras = [['тель_авив', 'Тель-Авив', 'Израиль', '🇮🇱', 'library/2026-11-30/israel_beach.jpg', 1080, 1440]];
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  if (process.argv[3] === 'extras') {
    const b = await chromium.launch(), tmp = path.join(OUT, '_c.html');
    for (const [slug, city, country, fl, file, W, H] of extras) {
      const p = await b.newPage({ viewport: { width: W, height: H } });
      fs.writeFileSync(tmp, `<meta charset="utf-8"><style>${CSS}html,body{width:${W}px;height:${H}px}img.ph,.sh{width:${W}px;height:${H}px}.txt{top:${H / 2}px}</style><img class="ph" src="file://${path.resolve(__dirname, file)}"><div class="sh"></div><div class="wm">InVoyage</div>` +
        `<div class="txt"><div class="city">${city}</div><div class="rule"></div><div class="country">${country}</div><img class="flag" src="${flag(fl)}"></div>`);
      await p.goto('file://' + tmp); await p.evaluate(() => document.fonts.ready);
      await p.waitForFunction(() => [...document.images].every(x => x.complete)); await p.waitForTimeout(150);
      await p.screenshot({ path: `${OUT}/single_${slug}.jpg`, type: 'jpeg', quality: 94 }); await p.close();
    }
    fs.unlinkSync(tmp); await b.close(); return;
  }
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } }), tmp = path.join(OUT, '_c.html');
  for (let i = 0; i < places.length; i++) {
    const [slug, city, country, fl] = places[i], n = String(i + 1).padStart(2, '0');
    const src = 'file://' + path.resolve(__dirname, `library/2026-12-01/collages/trip_${n}.jpg`);
    const mid = country ? `<div class="rule"></div><div class="country">${country}</div>` : '<div style="height:4px"></div>';
    fs.writeFileSync(tmp, `<meta charset="utf-8"><style>${CSS}</style><img class="ph" src="${src}"><div class="sh"></div><div class="wm">InVoyage</div>` +
      `<div class="txt"><div class="city">${city}</div>${mid}<img class="flag" src="${flag(fl)}"></div>`);
    await p.goto('file://' + tmp); await p.evaluate(() => document.fonts.ready);
    await p.waitForFunction(() => [...document.images].every(x => x.complete)); await p.waitForTimeout(150);
    await p.screenshot({ path: `${OUT}/${n}_${slug}.jpg`, type: 'jpeg', quality: 94 });
  }
  fs.unlinkSync(tmp); await b.close();
})();
