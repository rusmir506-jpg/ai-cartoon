// Split "hotel / city" frames (9:16 and 4:5) for the all-inclusive opinion video.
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
html,body{width:1080px;overflow:hidden;background:#0f1317;color:#F3EEE4}
.h{position:absolute;left:0;right:0;overflow:hidden}
.h img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:saturate(.9) sepia(.08) contrast(1.04) brightness(.9)}
.h .g{position:absolute;inset:0}
.top .g{background:linear-gradient(180deg,rgba(0,0,0,.4),rgba(0,0,0,0) 28%,rgba(0,0,0,.55))}
.bot .g{background:linear-gradient(180deg,rgba(0,0,0,.4),rgba(0,0,0,0) 28%,rgba(0,0,0,.35) 55%,rgba(0,0,0,.82))}
.lab{position:absolute;left:72px;font:500 24px/1 MT;letter-spacing:.42em;text-transform:uppercase;color:#C9A55C}
.tt{position:absolute;left:72px;right:72px}
.tt b{display:block;font:italic 500 74px/1.04 CG;color:#F3EEE4;font-weight:500}
.tt span{display:block;margin-top:16px;font:400 30px/1.4 MT;color:rgba(243,238,228,.82)}
.wm{position:absolute;right:72px;top:70px;font:italic 500 42px/1 CG;z-index:5}
.num{position:absolute;left:72px;top:70px;font:italic 500 42px/1 CG;color:#C9A55C;z-index:5}
.mid{position:absolute;left:0;right:0;height:2px;background:rgba(243,238,228,.85);z-index:4}
.or{position:absolute;left:50%;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;background:#0f1317;border:2px solid #C9A55C;display:flex;align-items:center;justify-content:center;font:italic 500 46px/1 CG;z-index:6;color:#F3EEE4}
.band{position:absolute;left:0;right:0;background:rgba(14,18,22,.86);z-index:6;text-align:center;display:flex;flex-direction:column;justify-content:center}
.band .k{font:500 24px/1 MT;letter-spacing:.42em;text-transform:uppercase;color:#C9A55C;margin-right:-.42em}
.band .t{font:italic 500 128px/1 CG;margin-top:24px}
.band .t2{font:italic 500 60px/1 CG;color:#C9A55C;margin-top:14px}
`;
const S = [
  { c: 1, top: ['b2_07', 'Пляж у отеля'], hotel: ['batch2_07'], city: ['batch2_15'] },
];
const slides = [
  { cover: true, a: 'batch2_07', b: 'batch2_15' },
  { n: '01', a: 'batch1_14', b: 'batch2_05', at: ['Всё под рукой', 'Еда и напитки рядом, не нужно искать'], bt: ['Местная кухня', 'Рядом может быть целый город с кафе'] },
  { n: '02', a: 'batch3_03', b: 'batch2_04', at: ['Оплачено заранее', 'Один платёж, понятный бюджет'], bt: ['Платите за съеденное', 'Если едите немного, может выйти дешевле'] },
  { n: '03', a: 'batch1_08', b: 'batch1_07', at: ['Еда по часам', 'Завтрак, обед и ужин по расписанию'], bt: ['Свободный день', 'Обедаете там, где вас застала прогулка'] },
  { n: '04', a: 'batch1_03', b: 'batch1_06', at: ['С детьми и в покое', 'Пляжный отпуск без лишних планов'], bt: ['Для любопытных', 'Если хочется гулять и пробовать новое'] },
  { n: '05', a: 'batch3_01', b: 'batch1_12', at: ['Сначала посчитайте', 'Представьте свой отпуск по дням'], bt: ['Потом выбирайте', 'Формат питания под вашу поездку'] },
];
const page = (s, H) => {
  const half = H / 2;
  let h = `<meta charset="utf-8"><style>${CSS}html,body{height:${H}px}</style>`;
  h += `<div class="h top" style="top:0;height:${half}px"><img src="${L(s.a)}"><div class="g"></div></div>`;
  h += `<div class="h bot" style="top:${half}px;height:${half}px"><img src="${L(s.b)}"><div class="g"></div></div>`;
  h += `<div class="mid" style="top:${half - 1}px"></div>`;
  if (s.cover) {
    const bh = H > 1500 ? 440 : 330;
    h += `<div class="band" style="top:${half - bh / 2}px;height:${bh}px"><div class="k">непопулярное мнение</div><div class="t" style="font-size:${H > 1500 ? 128 : 104}px">всё включено</div><div class="t2">для всех?</div></div>`;
    h += `<div class="wm" style="top:${H > 1500 ? 70 : 40}px">InVoyage</div>`;
    h += `<div class="lab" style="top:${half - bh / 2 - 60}px;display:none"></div>`;
  } else {
    const pad = H > 1500 ? 70 : 40, tb = H > 1500 ? 170 : 90;
    h += `<div class="num" style="top:${pad}px">${s.n}</div><div class="wm" style="top:${pad}px">InVoyage</div>`;
    h += `<div class="lab" style="top:${half - tb - 150}px">отель</div><div class="tt" style="top:${half - tb - 100}px"><b>${s.at[0]}</b><span>${s.at[1]}</span></div>`;
    h += `<div class="lab" style="top:${H - (H > 1500 ? 340 : 270)}px">город</div><div class="tt" style="top:${H - (H > 1500 ? 290 : 220)}px"><b>${s.bt[0]}</b><span>${s.bt[1]}</span></div>`;
    h += `<div class="or" style="top:${half}px">или</div>`;
  }
  return h;
};
(async () => {
  const OUT = path.resolve(__dirname, 'out/frames_allinc_split'); fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch(), tmp = path.join(OUT, '_s.html');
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
