// "Magazine page" frames: photo on top, dark panel with serif title below (9:16 and 4:5).
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const F = 'file://' + path.resolve(__dirname, 'assets/fonts') + '/';
const L = n => 'file://' + path.resolve(__dirname, 'library/2026-11-28/' + n + '.jpg');
const CYR = 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116';
const face = (fam, file, w, st = 'normal') => ['cyrillic', 'latin'].map(s =>
  `@font-face{font-family:'${fam}';font-weight:${w};font-style:${st};src:url('${F}${file}-${s}-${w}-${st}.woff2') format('woff2');` +
  (s === 'cyrillic' ? `unicode-range:${CYR};` : '') + '}').join('');
const CSS = `${face('CG', 'cormorant-garamond', 500)}${face('CG', 'cormorant-garamond', 500, 'italic')}${face('MT', 'montserrat', 400)}${face('MT', 'montserrat', 500)}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;overflow:hidden;background:#14181c;color:#F3EEE4}
.ph{position:absolute;left:0;right:0;top:0;overflow:hidden}
.ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:saturate(.92) sepia(.08) contrast(1.04) brightness(.96)}
.ph .g{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.35),rgba(0,0,0,0) 22%)}
.wm{position:absolute;left:72px;font:italic 500 44px/1 CG;color:#F3EEE4;text-shadow:0 2px 14px rgba(0,0,0,.4)}
.pn{position:absolute;left:0;right:0;bottom:0;padding:0 80px;background:#14181c}
.k{font:500 24px/1 MT;letter-spacing:.42em;text-transform:uppercase;color:#C9A55C}
.t{font:italic 500 92px/1.04 CG;color:#F3EEE4;margin-top:26px}
.rule{width:84px;height:1.5px;background:#C9A55C;margin:32px 0 30px}
.s{font:400 34px/1.45 MT;color:rgba(243,238,228,.78)}
.pg{position:absolute;right:80px;font:italic 500 40px/1 CG;color:#C9A55C}
.line{position:absolute;left:80px;right:80px;top:0;height:1.5px;background:rgba(201,165,92,.5)}
`;
const slides = [
  { photo: 'batch2_07', cover: true },
  { photo: 'batch2_15', n: '01', k: 'еда', t: 'Один ресторан', s: 'Рядом может быть город с местной кухней, а вы каждый день едите в одном месте.' },
  { photo: 'batch1_14', n: '02', k: 'деньги', t: 'Посчитайте', s: 'Если вы едите немного и не пьёте алкоголь, отдельные обеды могут выйти дешевле.' },
  { photo: 'batch1_08', n: '03', k: 'время', t: 'Расписание', s: 'Еда в отеле идёт по часам, а на экскурсию можно не успеть к обеду.' },
  { photo: 'batch3_03', n: '04', k: 'когда удобно', t: 'С детьми и в покое', s: 'В спокойном пляжном отпуске «всё включено» действительно удобно.' },
  { photo: 'batch1_03', n: '05', k: 'вывод', t: 'Сначала посчитайте', s: 'Представьте свой отпуск по дням, а потом выбирайте формат питания.' },
];
const page = (s, H) => {
  const tall = H > 1500, ph = s.cover ? (tall ? 1220 : 730) : (tall ? 1100 : 660), pn = H - ph;
  let h = `<meta charset="utf-8"><style>${CSS}html,body{height:${H}px}</style>`;
  h += `<div class="ph" style="height:${ph}px"><img src="${L(s.photo)}"><div class="g"></div></div><div class="wm" style="top:${tall ? 72 : 44}px">InVoyage</div>`;
  if (s.cover) {
    h += `<div class="pn" style="height:${pn}px;display:flex;flex-direction:column;justify-content:center"><div class="k">непопулярное мнение</div>` +
         `<div class="t" style="font-size:${tall ? 136 : 104}px;margin-top:22px">всё включено</div><div class="t" style="font-size:${tall ? 70 : 56}px;color:#C9A55C;margin-top:6px">для всех?</div></div>`;
  } else {
    h += `<div class="pn" style="height:${pn}px;display:flex;flex-direction:column;justify-content:center"><div class="k">${s.n} · ${s.k}</div>` +
         `<div class="t" style="font-size:${tall ? 92 : 76}px;margin-top:${tall ? 26 : 16}px">${s.t}</div><div class="rule" style="margin:${tall ? 32 : 20}px 0 ${tall ? 30 : 18}px"></div><div class="s" style="font-size:${tall ? 34 : 28}px">${s.s}</div></div>`;
  }
  return h;
};
(async () => {
  const OUT = path.resolve(__dirname, 'out/frames_allinc_mag'); fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch(), tmp = path.join(OUT, '_m.html');
  for (const [H, tag] of [[1920, '916'], [1350, '45']]) {
    const p = await b.newPage({ viewport: { width: 1080, height: H } });
    for (let i = 0; i < slides.length; i++) {
      fs.writeFileSync(tmp, page(slides[i], H));
      await p.goto('file://' + tmp); await p.evaluate(() => document.fonts.ready);
      await p.waitForFunction(() => [...document.images].every(x => x.complete)); await p.waitForTimeout(150);
      await p.screenshot({ path: `${OUT}/${String(i + 1).padStart(2, '0')}_${tag}.png` });
    }
    await p.close();
  }
  fs.unlinkSync(tmp); await b.close();
})();
