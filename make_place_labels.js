// City / country / flag labels for photos. Usage: node make_place_labels.js <labels.json> <out_dir>
// Each photo sits as a sharp band in the middle of a blurred, darkened copy of itself (9:16 and 4:5).
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const items = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), OUT = path.resolve(process.argv[3]);
const F = 'file://' + path.resolve(__dirname, 'assets/fonts') + '/';
const CYR = 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116';
const face = (fam, file, w, st = 'normal') => ['cyrillic', 'latin'].map(s =>
  `@font-face{font-family:'${fam}';font-weight:${w};font-style:${st};src:url('${F}${file}-${s}-${w}-${st}.woff2') format('woff2');` +
  (s === 'cyrillic' ? `unicode-range:${CYR};` : '') + '}').join('');
const CSS = `${face('CG', 'cormorant-garamond', 500, 'italic')}${face('TS', 'tenor-sans', 400)}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;overflow:hidden;background:#0b0e11}
.bg{position:absolute;inset:-80px;background-size:cover;background-position:center;filter:blur(38px) brightness(.68) saturate(1.15)}
.band{position:absolute;left:0;right:0;overflow:hidden}
.band img{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover}
.band .sh{position:absolute;inset:0;background:radial-gradient(ellipse 70% 80% at 50% 50%,rgba(6,9,12,.58),rgba(6,9,12,.22) 80%)}
.wm{position:absolute;left:72px;font:italic 500 58px/1 CG;color:#F5F3EE;text-shadow:0 2px 14px rgba(0,0,0,.45);z-index:5}
.txt{position:absolute;left:0;right:0;text-align:center;color:#F5F3EE;z-index:6;text-shadow:0 2px 22px rgba(0,0,0,.55)}
.city{font:400 86px/1.05 TS;letter-spacing:.1em;text-transform:uppercase;margin-right:-.1em;white-space:nowrap}
.rule{width:84px;height:2px;background:rgba(245,243,238,.85);margin:22px auto 20px}
.country{font:400 40px/1 TS;letter-spacing:.2em;text-transform:uppercase;margin-right:-.2em}
.flag{font-family:'Noto Color Emoji';font-size:60px;line-height:1;margin-top:22px}
`;
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch(), tmp = path.join(OUT, '_l.html');
  for (const [H, tag] of [[1920, '916'], [1350, '45']]) {
    const p = await b.newPage({ viewport: { width: 1080, height: H } });
    for (const it of items) {
      const src = 'file://' + path.resolve(it.file);
      const dim = await (async () => { const m = require('child_process').execSync(`python3 -c "from PIL import Image;im=Image.open('${path.resolve(it.file)}');print(im.size[0],im.size[1])"`).toString().trim().split(' ').map(Number); return m; })();
      const bh = Math.round(1080 * dim[1] / dim[0]), by = Math.round((H - bh) / 2);
      const ln = it.country ? `<div class="rule"></div><div class="country">${it.country}</div>` : '';
      fs.writeFileSync(tmp, `<meta charset="utf-8"><style>${CSS}html,body{height:${H}px}</style>` +
        `<div class="bg" style="background-image:url(${src})"></div><div class="band" style="top:${by}px;height:${bh}px"><img src="${src}"><div class="sh"></div></div>` +
        `<div class="wm" style="top:${H > 1500 ? 84 : 56}px">InVoyage</div>` +
        `<div class="txt" style="top:${H / 2 - (it.country ? 120 : 80)}px"><div class="city">${it.city}</div>${ln}<div class="flag">${it.flag}</div></div>`);
      await p.goto('file://' + tmp); await p.evaluate(() => document.fonts.ready);
      await p.waitForFunction(() => [...document.images].every(i => i.complete)); await p.waitForTimeout(200);
      await p.screenshot({ path: `${OUT}/${it.name}_${tag}.jpg`, type: 'jpeg', quality: 93 });
    }
    await p.close();
  }
  fs.unlinkSync(tmp); await b.close();
})();
