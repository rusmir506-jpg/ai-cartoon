// Quote still: photo + wordmark top-left + uppercase text. Usage: node make_quote.js <photo> <text lines separated by |> <out_prefix>
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const [, , PHOTO, TEXT, OUTP] = process.argv;
const F = 'file://' + path.resolve(__dirname, 'assets/fonts') + '/';
const CYR = 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116';
const face = (fam, file, w, st = 'normal') => ['cyrillic', 'latin'].map(s =>
  `@font-face{font-family:'${fam}';font-weight:${w};font-style:${st};src:url('${F}${file}-${s}-${w}-${st}.woff2') format('woff2');` +
  (s === 'cyrillic' ? `unicode-range:${CYR};` : '') + '}').join('');
const CSS = `${face('CG', 'cormorant-garamond', 500, 'italic')}${face('TS', 'tenor-sans', 400)}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;overflow:hidden;background:#0b0e11}
.bg{position:absolute;inset:0;background:url(file://${path.resolve(PHOTO)}) 50% 50%/cover}
.sh{position:absolute;inset:0;background:linear-gradient(180deg,rgba(6,9,12,.45) 0%,rgba(6,9,12,0) 22%,rgba(6,9,12,.12) 50%,rgba(6,9,12,.82) 100%)}
.wm{position:absolute;left:72px;font:italic 500 58px/1 CG;color:#F5F3EE;text-shadow:0 2px 14px rgba(0,0,0,.45)}
.blk{position:absolute;left:72px;right:72px}
.q{font:400 56px/1.24 TS;letter-spacing:.04em;color:#F5F3EE;text-transform:uppercase;white-space:nowrap;text-shadow:0 2px 22px rgba(0,0,0,.5)}
.rule{width:84px;height:2px;background:rgba(245,243,238,.85);margin-bottom:34px}
`;
(async () => {
  const b = await chromium.launch(), tmp = path.resolve(path.dirname(OUTP), '_q.html');
  fs.mkdirSync(path.dirname(OUTP), { recursive: true });
  for (const [H, tag] of [[1920, '916'], [1350, '45']]) {
    const p = await b.newPage({ viewport: { width: 1080, height: H } });
    const tall = H > 1500, lines = TEXT.split('|');
    const qb = tall ? 170 : 110;
    fs.writeFileSync(tmp, `<meta charset="utf-8"><style>${CSS}html,body{height:${H}px}.blk{bottom:${qb}px}</style>` +
      `<div class="bg"></div><div class="sh"></div><div class="wm" style="top:${tall ? 84 : 56}px">InVoyage</div><div class="blk"><div class="rule"></div><div class="q">${lines.join('<br>')}</div></div>`);
    await p.goto('file://' + tmp); await p.evaluate(() => document.fonts.ready);
    await p.waitForFunction(() => document.fonts.status === 'loaded'); await p.waitForTimeout(300);
    await p.screenshot({ path: `${OUTP}_${tag}.png` }); await p.close();
  }
  fs.unlinkSync(tmp); await b.close();
})();
