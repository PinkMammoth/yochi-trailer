// node tools/render.mjs <out.mp4> [scale=1] [crf=14] [fromFrame toFrame]   picture only; tools/render.sh adds the sound
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';
import path from 'path'; import fs from 'fs';
const [out, scale = '1', crf = '14', a, b] = process.argv.slice(2); fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell', chromiumOptions = { gl: 'swangle' };
const n = (m) => path.resolve('node_modules/' + m);
const serveUrl = process.env.BUNDLE ?? await bundle({ entryPoint: path.resolve('src/index.ts'), webpackOverride: (c) => ({ ...c, resolve: { ...c.resolve, alias: { ...(c.resolve?.alias ?? {}), react: n('react'), 'react-dom': n('react-dom'), remotion: n('remotion') } } }) });
const composition = await selectComposition({ serveUrl, id: process.env.COMP ?? 'OneCandle', browserExecutable, chromiumOptions });
let last = 0; const T0 = Date.now();
await renderMedia({ serveUrl, composition, codec: 'h264', crf: +crf, pixelFormat: 'yuv420p', colorSpace: 'bt709', imageFormat: 'jpeg', jpegQuality: 95, scale: +scale, muted: true, concurrency: +(process.env.CONC ?? 4), timeoutInMilliseconds: 120000,
  frameRange: a ? [+a, +b] : null, outputLocation: out, browserExecutable, chromiumOptions, onProgress: ({ renderedFrames }) => { if (renderedFrames - last >= 200) { last = renderedFrames; console.log(renderedFrames, ((Date.now() - T0) / 1000).toFixed(0) + 's'); } } });
console.log('done', ((Date.now() - T0) / 1000).toFixed(0) + 's'); process.exit(0);
