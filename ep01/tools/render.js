// node render.js outDir fps [from to] [workers] [--times=a,b,c] — рендер кадров JPEG
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const args = process.argv.slice(2);
  const times = (args.find(a => a.startsWith('--times=')) || '').slice(8);
  const [out, fps = 30, from = 0, to = -1, workers = 4] = args.filter(a => !a.startsWith('--'));
  const page0 = 'file://' + path.resolve(__dirname, '../anim/render.html');
  const b = await chromium.launch();
  const mk = async () => { const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
    p.on('pageerror', e => console.error('ERR', e.message)); await p.goto(page0);
    await p.evaluate(async () => { await document.fonts.load('900 40px Rubik'); await document.fonts.load('40px Neucha'); await document.fonts.ready; }); return p; };
  let jobs;
  if (times) jobs = times.split(',').map((t, i) => ({ t: +t, f: `${out}/still_${String(t).replace('.', '_')}.jpg` }));
  else {
    const total = await (await mk()).evaluate(() => TL.total);
    const end = +to > 0 ? +to : total; jobs = [];
    for (let i = Math.round(from * fps); i < Math.round(end * fps); i++) jobs.push({ t: i / fps, f: `${out}/f_${String(i).padStart(5, '0')}.jpg` });
  }
  let k = 0, done = 0; const t0 = Date.now();
  await Promise.all([...Array(+workers)].map(async () => { const p = await mk();
    while (k < jobs.length) { const j = jobs[k++]; await p.evaluate(t => show(t), j.t); await p.screenshot({ path: j.f, type: 'jpeg', quality: 93 });
      if (++done % 300 === 0) console.log(done, '/', jobs.length, ((Date.now() - t0) / 1000).toFixed(0) + 's'); } }));
  await b.close(); console.log('done', jobs.length);
})();
