// Instagram carousel versions (1080x1350, 4:5): each photo fits fully (nothing cropped), centred on a dark page,
// InVoyage top-left of the photo, city / country / Apple-style flag in the centre. Usage: node make_ig_labels.js <out_dir>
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
  ['пхукет', 'Пхукет', 'Таиланд', '🇹🇭'], ['тель_авив', 'Тель-Авив', 'Израиль', '🇮🇱']].map((p, i) => [...p, `library/2026-12-01/collages/trip_${String(i + 1).padStart(2, '0')}.jpg`, `${String(i + 1).padStart(2, '0')}_${p[0]}`]);
places.push(['тель_авив', 'Тель-Авив', 'Израиль', '🇮🇱', 'library/2026-11-30/israel_beach.jpg', 'single_тель_авив']);
const CSS = `${face('CG', 'cormorant-garamond', 500, 'italic')}${face('TS', 'tenor-sans', 400)}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1350px;overflow:hidden;background:#0f1317}
.ph{position:absolute;top:0;height:1350px;object-fit:cover}
.sh{position:absolute;top:0;height:1350px;background:radial-gradient(ellipse 62% 14% at 50% 50%,rgba(6,9,12,.5),rgba(6,9,12,0) 100%)}
.wm{position:absolute;top:46px;font:italic 500 52px/1 CG;color:#F5F3EE;text-shadow:0 2px 14px rgba(0,0,0,.6)}
.txt{position:absolute;top:675px;transform:translateY(-50%);text-align:center;color:#F5F3EE;text-shadow:0 2px 18px rgba(0,0,0,.85),0 0 8px rgba(0,0,0,.6),0 1px 2px rgba(0,0,0,.6)}
.city{letter-spacing:.1em;text-transform:uppercase;margin-right:-.1em;white-space:nowrap;font:400 76px/1.05 TS;letter-spacing:.1em}
.rule{width:76px;height:2px;background:rgba(245,243,238,.9);margin:20px auto 18px}
.country{font:400 40px/1 TS;letter-spacing:.2em;text-transform:uppercase;margin-right:-.2em}
.flag{display:block;width:64px;height:64px;margin:20px auto 0}`;
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1350 } }), tmp = path.join(OUT, '_i.html');
  const sizeOf = f => require('child_process').execSync(`python3 -c "from PIL import Image;im=Image.open('${f}');print(im.size[0],im.size[1])"`).toString().trim().split(' ').map(Number);
  for (const [slug, city, country, fl, file, name] of places) {
    const f = path.resolve(__dirname, file), [w, h] = sizeOf(f);
    const pw = Math.min(1080, Math.round(1350 * w / h)), px = Math.round((1080 - pw) / 2);
    const fs2 = Math.min(76, Math.floor((pw - 70) / (city.length * 0.8)));
    const mid = country ? `<div class="rule"></div><div class="country">${country}</div>` : '<div style="height:4px"></div>';
    fs.writeFileSync(tmp, `<meta charset="utf-8"><style>${CSS}.ph,.sh{left:${px}px;width:${pw}px}.wm{left:${px + 26}px}.txt{left:${px}px;width:${pw}px}.city{font-size:${fs2}px}</style>` +
      `<img class="ph" src="file://${f}"><div class="sh"></div><div class="wm">InVoyage</div><div class="txt"><div class="city">${city}</div>${mid}<img class="flag" src="${flag(fl)}"></div>`);
    await p.goto('file://' + tmp); await p.evaluate(() => document.fonts.ready);
    await p.waitForFunction(() => [...document.images].every(x => x.complete)); await p.waitForTimeout(150);
    await p.screenshot({ path: `${OUT}/${name}.jpg`, type: 'jpeg', quality: 94 });
  }
  fs.unlinkSync(tmp); await b.close();
})();
