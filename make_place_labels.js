// City / country / flag labels written on the photo itself (no blur, no letterboxing).
// Usage: node make_place_labels.js <labels.json> <out_dir>   (Apple-style flags from assets/flags/)
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), { execSync } = require('child_process');
const items = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), OUT = path.resolve(process.argv[3]);
const F = 'file://' + path.resolve(__dirname, 'assets/fonts') + '/';
const CYR = 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116';
const face = (fam, file, w, st = 'normal') => ['cyrillic', 'latin'].map(s =>
  `@font-face{font-family:'${fam}';font-weight:${w};font-style:${st};src:url('${F}${file}-${s}-${w}-${st}.woff2') format('woff2');` +
  (s === 'cyrillic' ? `unicode-range:${CYR};` : '') + '}').join('');
const flagFile = e => 'file://' + path.resolve(__dirname, 'assets/flags', [...e].map(c => c.codePointAt(0).toString(16)).join('-') + '.png');
const W = 1600;
const CSS = `${face('CG', 'cormorant-garamond', 500, 'italic')}${face('TS', 'tenor-sans', 400)}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${W}px;overflow:hidden;background:#000}
img.ph{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover}
.sh{position:absolute;inset:0;background:radial-gradient(ellipse 55% 50% at 50% 50%,rgba(6,9,12,.42),rgba(6,9,12,0) 100%)}
.wm{position:absolute;left:64px;top:52px;font:italic 500 64px/1 CG;color:#F5F3EE;text-shadow:0 2px 14px rgba(0,0,0,.5)}
.txt{position:absolute;left:0;right:0;text-align:center;color:#F5F3EE;text-shadow:0 2px 22px rgba(0,0,0,.6)}
.city{font:400 118px/1.05 TS;letter-spacing:.1em;text-transform:uppercase;margin-right:-.1em;white-space:nowrap}
.rule{width:110px;height:2px;background:rgba(245,243,238,.9);margin:28px auto 26px}
.country{font:400 52px/1 TS;letter-spacing:.2em;text-transform:uppercase;margin-right:-.2em}
.flag{display:block;width:92px;height:92px;margin:26px auto 0}
`;
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch(), tmp = path.join(OUT, '_l.html');
  const p = await b.newPage({ viewport: { width: W, height: 940 } });
  for (const it of items) {
    const f = path.resolve(it.file);
    const [w, h] = execSync(`python3 -c "from PIL import Image;im=Image.open('${f}');print(im.size[0],im.size[1])"`).toString().trim().split(' ').map(Number);
    const H = Math.round(W * h / w);
    await p.setViewportSize({ width: W, height: H });
    const ln = it.country ? `<div class="rule"></div><div class="country">${it.country}</div>` : '<div style="height:6px"></div>';
    fs.writeFileSync(tmp, `<meta charset="utf-8"><style>${CSS}html,body{height:${H}px}</style><img class="ph" src="file://${f}"><div class="sh"></div>` +
      `<div class="wm">InVoyage</div><div class="txt" style="top:${H / 2 - (it.country ? 170 : 130)}px"><div class="city">${it.city}</div>${ln}<img class="flag" src="${flagFile(it.flag)}"></div>`);
    await p.goto('file://' + tmp); await p.evaluate(() => document.fonts.ready);
    await p.waitForFunction(() => [...document.images].every(i => i.complete)); await p.waitForTimeout(150);
    await p.screenshot({ path: `${OUT}/${it.name}.jpg`, type: 'jpeg', quality: 94 });
  }
  fs.unlinkSync(tmp); await b.close();
})();
