// Brand end slide: InVoyage emblem + subscribe call. Usage: node make_end_card.js "<line1>|<line2>|<line3>" <out_prefix>
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const [, , TEXT, OUTP] = process.argv;
const F = 'file://' + path.resolve(__dirname, 'assets/fonts') + '/';
const LOGO = 'file://' + path.resolve(__dirname, 'assets/invoyage_logo.jpg');
const CYR = 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116';
const face = (fam, file, w, st = 'normal') => ['cyrillic', 'latin'].map(s =>
  `@font-face{font-family:'${fam}';font-weight:${w};font-style:${st};src:url('${F}${file}-${s}-${w}-${st}.woff2') format('woff2');` +
  (s === 'cyrillic' ? `unicode-range:${CYR};` : '') + '}').join('');
const CSS = `${face('CG', 'cormorant-garamond', 500, 'italic')}*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;overflow:hidden}
.end{position:absolute;inset:0;background:radial-gradient(ellipse 75% 60% at 50% 45%,#fff 0%,#fbfcfc 45%,#f0f4f5 100%)}
.end img{position:absolute;left:50%;width:1010px;transform:translateX(-50%);mix-blend-mode:multiply;-webkit-mask-image:radial-gradient(ellipse 50% 50% at 50% 50%,#000 62%,transparent 100%)}
.tag{position:absolute;left:0;right:0;text-align:center;font:italic 500 62px/1.3 CG;color:#2c8f97}`;
(async () => {
  const b = await chromium.launch(), tmp = path.resolve(path.dirname(OUTP), '_e.html');
  fs.mkdirSync(path.dirname(OUTP), { recursive: true });
  for (const [H, tag] of [[1920, '916'], [1350, '45']]) {
    const p = await b.newPage({ viewport: { width: 1080, height: H } });
    fs.writeFileSync(tmp, `<meta charset="utf-8"><style>${CSS}html,body{height:${H}px}</style><div class="end"><img src="${LOGO}" style="top:${H > 1500 ? H * 0.17 : -60}px"><div class="tag" style="top:${H > 1500 ? H * 0.58 : 640}px">${TEXT.split('|').join('<br>')}</div></div>`);
    await p.goto('file://' + tmp); await p.evaluate(() => document.fonts.ready);
    await p.waitForFunction(() => [...document.images].every(i => i.complete)); await p.waitForTimeout(300);
    await p.screenshot({ path: `${OUTP}_${tag}.png` }); await p.close();
  }
  fs.unlinkSync(tmp); await b.close();
})();
