// node shot.js page.html?query out.png — скриншот страницы по размеру SVG
const { chromium } = require('playwright');
(async () => {
  const [url, out] = process.argv.slice(2);
  const b = await chromium.launch(); const p = await b.newPage();
  p.on('pageerror', e => console.error('ERR', e.message));
  await p.goto('file://' + url); await p.evaluate(() => document.fonts.ready);
  const el = await p.$('svg'); const bb = await el.boundingBox();
  await p.setViewportSize({ width: Math.ceil(bb.width), height: Math.ceil(bb.height) });
  await el.screenshot({ path: out }); await b.close();
})();
