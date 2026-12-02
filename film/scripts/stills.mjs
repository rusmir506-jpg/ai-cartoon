// Render preview stills: node scripts/stills.mjs <outDir> <comp> <frame...>
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';
const [outDir, compId, ...frames] = process.argv.slice(2);
fs.mkdirSync(outDir, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const composition = await selectComposition({serveUrl, id: compId, browserExecutable});
for (const fr of frames) {
  await renderStill({composition, serveUrl, frame: Number(fr), output: path.join(outDir, `${compId}_${fr}.jpg`), imageFormat: 'jpeg', jpegQuality: 80, browserExecutable, scale: 0.5});
  console.log('still', fr);
}
