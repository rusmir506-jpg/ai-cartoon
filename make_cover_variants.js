// Three cover ideas for the Parkroyal hotel-of-the-week (1080x1920). Output: out/cover_cand/var_{A,B,C}.png
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const R = __dirname + '/', F = 'file://' + R + 'assets/fonts/';
const S = n => 'file://' + R + 'footage/singapore/' + n;
const CYR = 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116';
const face = (fam, file, w, st = 'normal') => ['cyrillic', 'latin'].map(s =>
  `@font-face{font-family:'${fam}';font-weight:${w};font-style:${st};src:url('${F}${file}-${s}-${w}-${st}.woff2') format('woff2');` + (s === 'cyrillic' ? `unicode-range:${CYR};` : '') + '}').join('');
const CSS = `${face('CG','cormorant-garamond',500,'italic')}${face('CG','cormorant-garamond',600)}${face('OS','oswald',600)}${face('OS','oswald',700)}${face('MT','montserrat',500)}
*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;height:1920px;overflow:hidden}
.ph{position:absolute;background-size:cover;background-position:center}`;
// A: cream page, staggered tall photo tiles (no polaroids), serif + Oswald title
const A = `<body style="background:#EFEBE2"><div style="position:absolute;left:0;right:0;top:120px;text-align:center"><div style="font:italic 500 112px/1 CG;color:#23413A">Отель недели</div>
<div style="font:700 78px/1.05 OS;letter-spacing:.06em;color:#23413A;margin-top:26px">PARKROYAL PICKERING</div><div style="font:500 24px/1 MT;letter-spacing:.5em;color:#6B7A72;margin-top:26px">СИНГАПУР</div></div>
<div class="ph" style="left:70px;top:560px;width:450px;height:760px;background-image:url(${S('cover_a_tree.jpg')})"></div>
<div class="ph" style="left:560px;top:700px;width:450px;height:760px;background-image:url(${S('cover_walkway.jpg')})"></div>
<div class="ph" style="left:70px;top:1360px;width:450px;height:400px;background-image:url(${S('03_night_underside.jpg')});background-position:50% 40%"></div>
<div style="position:absolute;left:560px;top:1500px;width:450px;font:italic 500 44px/1.3 CG;color:#23413A">отель-сад на ярусах, где на террасах растут деревья</div></body>`;
// B: full-bleed photo, huge vertical word on the left edge, title bottom-right
const B = `<body style="background:#101512"><div class="ph" style="inset:0;background-image:url(${S('cover_walkway.jpg')})"></div>
<div style="position:absolute;inset:0;background:linear-gradient(90deg,rgba(8,12,10,.62),rgba(8,12,10,0) 52%),linear-gradient(180deg,rgba(0,0,0,.25),rgba(0,0,0,0) 30%,rgba(0,0,0,.55) 100%)"></div>
<div style="position:absolute;left:-20px;top:1760px;transform-origin:0 0;transform:rotate(-90deg);font:700 240px/.9 OS;color:#fff;letter-spacing:.01em;white-space:nowrap">ОТЕЛЬ НЕДЕЛИ</div>
<div style="position:absolute;right:70px;bottom:150px;text-align:right;color:#fff;text-shadow:0 2px 20px rgba(0,0,0,.5)"><div style="font:italic 500 100px/1 CG">Parkroyal</div><div style="font:500 26px/1 MT;letter-spacing:.42em;margin-top:22px">COLLECTION PICKERING</div><div style="font:500 24px/1 MT;letter-spacing:.42em;margin-top:18px;opacity:.8">СИНГАПУР</div></div>
<div style="position:absolute;right:70px;top:90px;font:italic 500 56px/1 CG;color:#fff">InVoyage</div></body>`;
// C: deep green page, one tall photo window, hotel name on the page, thin gold-free line
const C = `<body style="background:#1E3A31"><div style="position:absolute;left:0;right:0;top:110px;text-align:center;color:#EAE4D6"><div style="font:500 26px/1 MT;letter-spacing:.5em">КАЖДУЮ СРЕДУ</div><div style="font:italic 500 130px/1 CG;margin-top:24px">Отель недели</div></div>
<div class="ph" style="left:140px;top:420px;width:800px;height:1000px;background-image:url(${S('cover_a_tree.jpg')});border-radius:6px"></div>
<div style="position:absolute;left:140px;top:420px;width:800px;height:1000px;box-shadow:0 0 0 14px #1E3A31, 0 0 0 16px rgba(234,228,214,.7);border-radius:6px"></div>
<div style="position:absolute;left:0;right:0;top:1530px;text-align:center;color:#EAE4D6"><div style="font:700 112px/1 OS;letter-spacing:.05em">PARKROYAL</div><div style="font:500 28px/1 MT;letter-spacing:.5em;margin-top:26px">COLLECTION PICKERING · СИНГАПУР</div></div></body>`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  fs.mkdirSync(R + 'out/cover_cand', { recursive: true });
  for (const [n, h] of [['A', A], ['B', B], ['C', C]]) {
    fs.writeFileSync('/tmp/_v.html', `<meta charset="utf-8"><style>${CSS}</style>${h}`);
    await p.goto('file:///tmp/_v.html'); await p.evaluate(() => document.fonts.ready);
    await p.waitForFunction(() => document.fonts.status === 'loaded'); await p.waitForTimeout(300);
    await p.screenshot({ path: R + `out/cover_cand/var_${n}.png` });
  }
  await b.close();
})();
