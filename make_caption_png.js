// Transparent caption layer (1080x1920): InVoyage top-left, uppercase Tenor Sans text in the lower third.
// Usage: node make_caption_png.js "<line1>|<line2>|..." <out.png>
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const [, , TEXT, OUT, HH, EMJ, BIG] = process.argv; const H = +(HH || 1920);
const F = 'file://' + path.resolve(__dirname, 'assets/fonts') + '/';
const CYR = 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116';
const face = (fam, file, w, st = 'normal') => ['cyrillic', 'latin'].map(s =>
  `@font-face{font-family:'${fam}';font-weight:${w};font-style:${st};src:url('${F}${file}-${s}-${w}-${st}.woff2') format('woff2');` + (s === 'cyrillic' ? `unicode-range:${CYR};` : '') + '}').join('');
const EM = 'file://' + path.resolve(__dirname, 'assets/emoji/1f60d.png');
const CSS = `${face('CG','cormorant-garamond',500,'italic')}${face('CG','cormorant-garamond',600,'italic')}${face('OS','oswald',700)}
*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;height:${H}px;overflow:hidden;background:transparent}
.sh{position:absolute;left:0;right:0;bottom:0;height:1400px;background:linear-gradient(180deg,rgba(6,9,12,0),rgba(6,9,12,.45) 38%,rgba(6,9,12,.8))}
.top{position:absolute;left:0;right:0;top:0;height:330px;background:linear-gradient(180deg,rgba(6,9,12,.38),rgba(6,9,12,0))}
.dk{position:absolute;left:0;right:0;top:${H > 1500 ? 560 : 300}px;height:900px;background:radial-gradient(ellipse 80% 52% at 50% 50%,rgba(6,9,12,.55),rgba(6,9,12,0))}
.wm{position:absolute;left:64px;top:84px;font:italic 500 58px/1 CG;color:#F5F3EE;text-shadow:0 2px 14px rgba(0,0,0,.5)}
.q{position:absolute;left:70px;right:70px;bottom:${H > 1500 ? 840 : 540}px;text-align:left;color:#fff;text-shadow:0 2px 24px rgba(0,0,0,.8),0 0 8px rgba(0,0,0,.5)}
.q .l{font-family:CG,serif;font-style:italic;font-weight:600;font-size:68px;line-height:1.14;white-space:nowrap}
.q .big{font-family:OS,sans-serif;font-weight:700;font-size:138px;line-height:1.1;letter-spacing:.01em;text-transform:uppercase;margin-top:16px;white-space:nowrap;display:flex;align-items:center;gap:.08em}
.q .big img{width:.92em;height:.92em;filter:drop-shadow(0 3px 8px rgba(0,0,0,.35));flex:none}
.q .big span{margin-right:.1em}
.q .em{margin-top:30px;display:flex;justify-content:flex-start;gap:16px}
.q .em img{width:92px;height:92px;filter:drop-shadow(0 4px 10px rgba(0,0,0,.35))}`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: H } });
  fs.writeFileSync('/tmp/_cap.html', `<meta charset="utf-8"><style>${CSS}</style><div class="top"></div><div class="sh"></div><div class="dk"></div><div class="wm">InVoyage</div><div class="q">${TEXT.split('|').slice(0, -1).map(l => `<div class="l">${l}</div>`).join('')}<div class="big"${BIG ? ` style="font-size:${BIG}px;margin-top:0"` : ''}><span>${TEXT.split('|').slice(-1)[0]}</span>${EMJ === 'noemoji' ? '' : `<img src="${EM}">`}</div></div>`);
  await p.goto('file:///tmp/_cap.html'); await p.evaluate(() => document.fonts.ready);
  await p.waitForFunction(() => document.fonts.status === 'loaded' && [...document.images].every(i => i.complete)); await p.waitForTimeout(300);
  await p.screenshot({ path: OUT, omitBackground: true }); await b.close();
})();
