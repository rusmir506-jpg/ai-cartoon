// Покадровый рендер: node render.js --m ep01_s7 --out out.mp4 [--fps 24] [--from 0] [--to T] [--stills 1,2,3 --dir path]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const args = Object.fromEntries(process.argv.slice(2).reduce((a, x, i, arr) => (x.startsWith('--') ? a.concat([[x.slice(2), arr[i + 1]]]) : a), []));
const ROOT = __dirname;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
});
(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('[page]', m.text()); });
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  await page.goto(`http://127.0.0.1:${port}/index.html?m=${args.m || 'ep01_s7'}`);
  await page.waitForFunction('window.READY === true', null, { timeout: 120000 });
  if (args.dbg) await page.evaluate((d) => { window.DBG = JSON.parse(d); }, args.dbg);
  const total = await page.evaluate('window.TOTAL');
  console.log('TOTAL', total.toFixed(2), 's');
  const grab = async (T) => Buffer.from((await page.evaluate((T) => window.renderAt(T), T)).split(',')[1], 'base64');
  if (args.stills) {
    const dir = args.dir || '.'; fs.mkdirSync(dir, { recursive: true });
    for (const s of args.stills.split(',')) { fs.writeFileSync(path.join(dir, `still_${args.tag || ''}${s}.jpg`), await grab(parseFloat(s))); }
  } else {
    const fps = +(args.fps || 24), from = +(args.from || 0), to = Math.min(+(args.to || total), total);
    const n = Math.round((to - from) * fps);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', args.out || 'out.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
    const t0 = Date.now();
    for (let i = 0; i < n; i++) {
      const buf = await grab(from + i / fps);
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
      if (i % 48 === 0) console.log(`frame ${i}/${n}  ${((Date.now() - t0) / 1000 / (i + 1)).toFixed(2)} s/frame`);
    }
    ff.stdin.end(); await new Promise((r) => ff.on('close', r));
    console.log('done', args.out, ((Date.now() - t0) / 1000).toFixed(0), 's');
  }
  await browser.close(); server.close();
})();
