// node tools/stills.mjs <outdir> <scale> <t1> <t2> ...   bundles once, renders 4 at a time
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition, openBrowser } from '@remotion/renderer';
import path from 'path'; import fs from 'fs';
const [outDir, scale, ...times] = process.argv.slice(2); fs.mkdirSync(outDir, { recursive: true });
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell', chromiumOptions = { gl: 'swangle' };
const n = (m) => path.resolve('node_modules/' + m);
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts'), webpackOverride: (c) => ({ ...c, resolve: { ...c.resolve, alias: { ...(c.resolve?.alias ?? {}), react: n('react'), 'react-dom': n('react-dom'), remotion: n('remotion') } } }) });
const composition = await selectComposition({ serveUrl, id: process.env.COMP ?? 'OneCandle', browserExecutable, chromiumOptions });
const q = [...times];
await Promise.all([0, 1, 2, 3].map(async () => { const puppeteerInstance = await openBrowser('chrome', { browserExecutable, chromiumOptions });
  while (q.length) { const ts = parseFloat(q.shift()); await renderStill({ serveUrl, composition, frame: Math.min(composition.durationInFrames - 1, Math.round(ts * 60)), output: path.join(outDir, 't' + ts.toFixed(2).padStart(5, '0') + '.jpeg'), imageFormat: 'jpeg', jpegQuality: 90, scale: +scale, browserExecutable, chromiumOptions, puppeteerInstance }); }
  await puppeteerInstance.close({ silent: true }); }));
process.exit(0);
