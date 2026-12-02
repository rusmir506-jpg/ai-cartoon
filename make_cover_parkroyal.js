// Final Parkroyal cover (variant A): cream page, three tall photos, serif + Oswald title. Writes 9:16 and 4:5.
const { chromium } = require('playwright');
const fs = require('fs');
const R = __dirname + '/', F = 'file://' + R + 'assets/fonts/';
const S = n => 'file://' + R + 'footage/singapore/' + n;
const CYR = 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116';
const face = (fam, file, w, st = 'normal') => ['cyrillic', 'latin'].map(s =>
  `@font-face{font-family:'${fam}';font-weight:${w};font-style:${st};src:url('${F}${file}-${s}-${w}-${st}.woff2') format('woff2');` + (s === 'cyrillic' ? `unicode-range:${CYR};` : '') + '}').join('');
const CSS = `${face('CG','cormorant-garamond',500,'italic')}${face('OS','oswald',700)}${face('MT','montserrat',500)}
*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;overflow:hidden;background:#EFEBE2}
.ph{position:absolute;background-size:cover;background-position:center;filter:saturate(1.25) contrast(1.07) brightness(1.03)}
.t1{font:italic 500 112px/1 CG;color:#23413A}.t2{font:700 78px/1.05 OS;letter-spacing:.06em;color:#23413A;margin-top:24px}.t3{font:500 24px/1 MT;letter-spacing:.5em;color:#6B7A72;margin-top:24px}
.cap{position:absolute;font:italic 500 44px/1.3 CG;color:#23413A}`;
const page = tall => {
  const H = tall ? 1920 : 1350, top = tall ? 120 : 70, k = tall ? 0 : -330;
  return `<style>html,body{height:${H}px}</style><div style="position:absolute;left:0;right:0;top:${top}px;text-align:center"><div class="t1">Отель недели</div><div class="t2">PARKROYAL PICKERING</div><div class="t3">СИНГАПУР</div></div>` +
  (tall
   ? `<div class="ph" style="left:70px;top:560px;width:450px;height:760px;background-image:url(${S('cover_a_tree.jpg')})"></div><div class="ph" style="left:560px;top:700px;width:450px;height:760px;background-image:url(${S('cover_walkway.jpg')})"></div><div class="ph" style="left:70px;top:1360px;width:450px;height:400px;background-image:url(${S('03_night_underside.jpg')});background-position:50% 40%"></div><div class="cap" style="left:560px;top:1500px;width:450px">отель-сад на ярусах, где на террасах растут деревья</div>`
   : `<div class="ph" style="left:70px;top:400px;width:450px;height:560px;background-image:url(${S('cover_a_tree.jpg')})"></div><div class="ph" style="left:560px;top:480px;width:450px;height:560px;background-image:url(${S('cover_walkway.jpg')})"></div><div class="ph" style="left:70px;top:1000px;width:450px;height:290px;background-image:url(${S('03_night_underside.jpg')});background-position:50% 40%"></div><div class="cap" style="left:560px;top:1085px;width:450px;font-size:40px">отель-сад на ярусах, где на террасах растут деревья</div>`);
};
(async () => {
  const b = await chromium.launch();
  for (const [tall, name] of [[true, 'out/cover_parkroyal_916.png'], [false, 'out/cover_parkroyal_45.png']]) {
    const p = await b.newPage({ viewport: { width: 1080, height: tall ? 1920 : 1350 } });
    fs.writeFileSync('/tmp/_cp.html', `<meta charset="utf-8"><style>${CSS}</style>${page(tall)}`);
    await p.goto('file:///tmp/_cp.html'); await p.evaluate(() => document.fonts.ready);
    await p.waitForFunction(() => document.fonts.status === 'loaded'); await p.waitForTimeout(300);
    await p.screenshot({ path: R + name }); await p.close();
  }
  await b.close();
})();
