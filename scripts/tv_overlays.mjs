// Transparent overlays for the TV slots of an episode: the frame and the
// typography of each TV shot, with the 16:9 window cut out, so the team can
// put its own clip underneath. Needs a video.js with `shots` and `drawOverlay`.
//
// Usage: node scripts/tv_overlays.mjs <slug> <outDir> <suffix> [lang] [all]
// Writes <outDir>/overlay_<id><suffix>.mov (PNG codec, RGBA, 30 fps).
// With `all`, FULL shots get one too (their typography only), for the real-scenes version.
import puppeteer from 'puppeteer';
import { spawn } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';

const [slug, outDir, suffix = '', lang, all] = process.argv.slice(2);
if (!slug || !outDir) { console.error('usage: node scripts/tv_overlays.mjs <slug> <outDir> <suffix> [lang]'); process.exit(1); }
const root = process.cwd();
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = createServer((req, res) => {
  const p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
  const file = join(root, p === '/' ? 'index.html' : p);
  if (!file.startsWith(root) || !existsSync(file) || statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream' });
  createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const browser = await puppeteer.launch({ headless: true, args: ['--force-device-scale-factor=1'] });
try {
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html?video=${slug}&render${lang && lang !== '-' ? `&lang=${lang}` : ''}`);
  await page.waitForFunction('window.READY === true || window.BOOT_ERROR', { timeout: 120000 });
  const shots = await page.evaluate((all) => window.VIDEO.shots.filter((s) => all || s.type === 'TV').map((s) => ({ id: s.id, start: s.start, dur: s.dur })), all === 'all');
  mkdirSync(outDir, { recursive: true });
  for (const s of shots) {
    const out = join(outDir, `overlay_${s.id}${suffix}.mov`);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'png', '-framerate', '30', '-i', '-', '-c:v', 'png', '-pix_fmt', 'rgba', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = new Promise((r, j) => ff.on('close', (c) => (c ? j(new Error(`ffmpeg ${c}`)) : r())));
    const n = Math.round(s.dur * 30);
    for (let i = 0; i < n; i++) {
      const b64 = await page.evaluate((t, id) => { window.VIDEO.drawOverlay(window.CTX, t, id); return document.getElementById('c').toDataURL('image/png').split(',')[1]; }, s.start + i / 30, s.id);
      if (!ff.stdin.write(Buffer.from(b64, 'base64'))) await new Promise((r) => ff.stdin.once('drain', r));
    }
    ff.stdin.end(); await done;
    console.log(`${out}: ${s.dur.toFixed(2)} s`);
  }
} finally { await browser.close(); server.close(); }
