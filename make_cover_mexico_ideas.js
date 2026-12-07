// Three unusual Mexico cover ideas (9:16): A postcard, B checklist tiles, C "2027" filled with the photo. out/focus2027/idea_{A,B,C}.png
const { chromium } = require('playwright');
const fs = require('fs');
const R = __dirname + '/', F = 'file://' + R + 'assets/fonts/';
const P = n => 'file://' + R + 'library/2026-12-07/photos/mexico_' + n + '.jpg';
const FLAG = 'file://' + R + 'assets/flags/1f1f2-1f1fd.png';
const CYR = 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116';
const face = (fam, file, w, st = 'normal') => ['cyrillic', 'latin'].map(s =>
  `@font-face{font-family:'${fam}';font-weight:${w};font-style:${st};src:url('${F}${file}-${s}-${w}-${st}.woff2') format('woff2');` + (s === 'cyrillic' ? `unicode-range:${CYR};` : '') + '}').join('');
const CSS = `${face('CG','cormorant-garamond',500,'italic')}${face('OS','oswald',700)}${face('MS','marck-script',400)}${face('MT','montserrat',500)}
*{margin:0;padding:0;box-sizing:border-box}html,body{width:1080px;height:1920px;overflow:hidden}
.wm{position:absolute;left:64px;top:84px;font:italic 500 58px/1 CG;z-index:9}`;
const A = `<body style="background:#E9E2D3"><div class="wm" style="color:#2D3B38">InVoyage</div>
<div style="position:absolute;left:90px;top:220px;width:900px;height:1180px;background:#FBF8F1;padding:34px;box-shadow:0 30px 60px rgba(0,0,0,.28);transform:rotate(-2deg)"><div style="width:100%;height:100%;background:url(${P('flamingos')}) center/cover;filter:saturate(1.15)"></div>
<div style="position:absolute;right:-10px;top:-50px;width:210px;height:250px;background:#fff;padding:14px;transform:rotate(5deg);box-shadow:0 8px 18px rgba(0,0,0,.3);outline:3px dashed #d7cfbd;outline-offset:-4px"><div style="width:100%;height:100%;background:#0e5a3a url(${FLAG}) center/70% no-repeat"></div></div>
<div style="position:absolute;right:140px;top:170px;width:210px;height:210px;border:5px solid rgba(160,40,40,.75);border-radius:50%;transform:rotate(-14deg);display:flex;align-items:center;justify-content:center;flex-direction:column;color:rgba(160,40,40,.8);font:700 34px/1.1 OS;letter-spacing:.08em;background:rgba(255,255,255,.35)"><div>2027</div><div style="font-size:24px;letter-spacing:.12em">МЕКСИКА</div></div></div>
<div style="position:absolute;left:0;right:0;top:1490px;text-align:center;color:#2D3B38;font:400 104px/1 MS;transform:rotate(-3deg);white-space:nowrap">Привет из Мексики!</div>
<div style="position:absolute;left:0;right:0;top:1740px;text-align:center;color:#6F7A74;font:500 28px/1 MT;letter-spacing:.4em">3 ВЕЩИ ДЛЯ ФОКУСА НА 2027</div></body>`;
const tile = (img, n, t, y) => `<div style="position:absolute;left:70px;top:${y}px;width:940px;height:420px;border-radius:30px;overflow:hidden"><div style="position:absolute;inset:0;background:url(${P(img)}) center/cover;filter:saturate(1.15)"></div><div style="position:absolute;inset:0;background:linear-gradient(90deg,rgba(8,12,14,.62),rgba(8,12,14,.05) 70%)"></div>
<div style="position:absolute;left:46px;top:50%;transform:translateY(-50%);display:flex;align-items:center;gap:34px"><div style="width:86px;height:86px;border:5px solid #fff;border-radius:22px;display:flex;align-items:center;justify-content:center"><svg width="56" height="56" viewBox="0 0 56 56"><path d="M8 30 L22 44 L48 12" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
<div style="color:#fff;text-shadow:0 2px 14px rgba(0,0,0,.6)"><div style="font:500 28px/1 MT;letter-spacing:.3em">${n}</div><div style="font:700 62px/1.05 OS;text-transform:uppercase;margin-top:10px;white-space:nowrap">${t}</div></div></div></div>`;
const B = `<body style="background:#10181B"><div class="wm" style="color:#F5F3EE">InVoyage</div>
<div style="position:absolute;left:70px;right:70px;top:190px;color:#fff;font:700 96px/1.05 OS;text-transform:uppercase">3 вещи для фокуса<br>на 2027</div>
${tile('sky_sea_hotel', '01', 'Трип в Мексику', 560)}${tile('cenote_boat', '02', 'Другой трип в Мексику', 1010)}${tile('flamingos', '03', 'Деньги для Мексики', 1460)}</body>`;
const C = `<body style="background:#0F1519"><div class="wm" style="color:#F5F3EE">InVoyage</div>
<div style="position:absolute;left:0;right:0;top:640px;text-align:center;font:700 460px/1 OS;letter-spacing:.01em;color:transparent;background:url(${P('cenote_boat')}) center 88%/1080px auto;-webkit-background-clip:text;background-clip:text;filter:saturate(1.35) contrast(1.1) brightness(1.2)">2027</div>
<div style="position:absolute;left:0;right:0;top:1220px;display:flex;justify-content:center;align-items:center;gap:.2em;color:#fff;font:700 150px/1 OS;letter-spacing:.03em;text-transform:uppercase">Мексика<img src="${FLAG}" style="width:.72em;height:.72em"></div>
<div style="position:absolute;left:0;right:0;top:1450px;text-align:center;color:rgba(255,255,255,.7);font:500 28px/1 MT;letter-spacing:.42em">ТРИП · ТРИП · ДЕНЬГИ</div></body>`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const [n, h] of [['A', A], ['B', B], ['C', C]]) {
    fs.writeFileSync('/tmp/_mi.html', `<meta charset="utf-8"><style>${CSS}</style>${h}`);
    await p.goto('file:///tmp/_mi.html'); await p.evaluate(() => document.fonts.ready);
    await p.waitForFunction(() => document.fonts.status === 'loaded' && [...document.images].every(i => i.complete)); await p.waitForTimeout(300);
    await p.screenshot({ path: R + `out/focus2027/idea_${n}.png` });
  }
  await b.close();
})();
