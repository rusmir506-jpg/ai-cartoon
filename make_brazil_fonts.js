const { chromium } = require('playwright');
const fs = require('fs');
const R = '/home/user/ai-cartoon/', F = 'file://' + R + 'assets/fonts/';
const CYR = 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116';
const face = (fam, file, w, st = 'normal') => ['cyrillic', 'latin'].map(s =>
  `@font-face{font-family:'${fam}';font-weight:${w};font-style:${st};src:url('${F}${file}-${s}-${w}-${st}.woff2') format('woff2');` + (s === 'cyrillic' ? `unicode-range:${CYR};` : '') + '}').join('');
const CSS = `${face('CG','cormorant-garamond',500,'italic')}${face('CG','cormorant-garamond',600)}${face('OS','oswald',700)}${face('MT','montserrat',600)}${face('MT','montserrat',700)}${face('MT','montserrat',500)}${face('MT','montserrat',400)}${face('MS','marck-script',400)}
*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;height:1920px;overflow:hidden;background:#000}
.bg{position:absolute;inset:0;background:url(file:///tmp/bz_bg.png) center/cover}
.sh{position:absolute;inset:0;background:linear-gradient(180deg,rgba(6,9,12,.3),rgba(6,9,12,0) 24%,rgba(6,9,12,0) 44%,rgba(6,9,12,.85) 100%)}
.wm{position:absolute;left:64px;top:84px;font:italic 500 58px/1 CG;color:#fff}
.b{position:absolute;left:72px;right:72px;bottom:225px;color:#fff;text-shadow:0 2px 24px rgba(0,0,0,.55)}`;
const V = {
 A: ['font:700 230px/.92 OS;text-transform:uppercase', 'font:700 60px/1.05 OS;text-transform:uppercase;letter-spacing:.03em', 'font:400 33px/1.45 MT', 'font:italic 500 62px/1 CG'],
 B: ['font:italic 600 230px/.95 CG', 'font:italic 500 66px/1.05 CG', 'font:400 33px/1.45 MT', 'font:italic 500 62px/1 CG'],
 C: ['font:700 170px/1 MT;text-transform:uppercase;letter-spacing:-.01em', 'font:600 48px/1.1 MT;text-transform:uppercase;letter-spacing:.14em', 'font:400 33px/1.45 MT', 'font:600 40px/1 MT'],
};
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const n of 'ABC') {
    const [h, nm, sub, num] = V[n];
    fs.writeFileSync('/tmp/_bf.html', `<meta charset="utf-8"><style>${CSS}</style><div class="bg"></div><div class="sh"></div><div class="wm">InVoyage</div><div class="b"><div style="${num}">02</div><div style="${h};margin-top:10px">Мокро</div><div style="${nm};margin-top:14px">Лодка к водопадам</div><div style="${sub};margin-top:22px;max-width:880px;color:rgba(255,255,255,.9)">На мокром маршруте промокают насквозь. Возьмите купальник или сменную одежду.</div></div>`);
    await p.goto('file:///tmp/_bf.html'); await p.evaluate(() => document.fonts.ready);
    await p.waitForFunction(() => document.fonts.status === 'loaded'); await p.waitForTimeout(250);
    await p.screenshot({ path: `${R}out/frames_brazil/font_${n}.png` });
  }
  await b.close();
})();
