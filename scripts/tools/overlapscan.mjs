// Finds type that overlaps a flag, a picture, a speech bubble or other type (owner 2026-11-11: "type flag pe nahi, overlap kahin nahi").
// Needs the overlap hook in the episode's scene code (sets window.__OVB when window.__OVR is true; see ch1/ep10/src/scenes_e10.js).
// Usage: node scripts/tools/overlapscan.mjs <slug> [step=0.5] [pad=4]
import puppeteer from 'puppeteer';
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { join, extname, normalize } from 'node:path';
const [slug, step = 0.5, pad = 4] = process.argv.slice(2);
const root = process.cwd();
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.jpg': 'image/jpeg', '.png': 'image/png' };
const server = createServer((req, res) => { const p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)); const f = join(root, p === '/' ? 'index.html' : p); if (!f.startsWith(root) || !existsSync(f) || statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' }); createReadStream(f).pipe(res); });
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const browser = await puppeteer.launch({ headless: true, protocolTimeout: 900000, args: ['--disable-background-timer-throttling', '--disable-renderer-backgrounding'] });
const page = await browser.newPage();
await page.evaluateOnNewDocument(() => { window.__OVR = true; });
await page.setViewport({ width: 1920, height: 1080 });
await page.goto(`http://127.0.0.1:${server.address().port}/index.html?video=${slug}&render`);
await page.waitForFunction('window.READY === true || window.BOOT_ERROR', { timeout: 120000 });
const dur = await page.evaluate(() => window.DURATION);
const seen = new Map();
const P = Number(pad);
const hit = (a, b) => a.x0 + P < b.x1 && b.x0 + P < a.x1 && a.y0 + P < b.y1 && b.y0 + P < a.y1;
for (let t = 0.2; t < dur; t += Number(step)) {
  const boxes = await page.evaluate(async (t) => { window.__OVB = []; await window.renderFrame(t); return window.__OVB.filter((b) => b.x1 > 0 && b.x0 < 1920 && b.y1 > 0 && b.y0 < 1080); }, t);
  for (let i = 0; i < boxes.length; i++) for (let j = 0; j < boxes.length; j++) {
    if (i === j) continue; const a = boxes[i], b = boxes[j];
    if (a.kind !== 'text') continue; if (b.kind === 'text' && j < i) continue;
    if (!hit(a, b)) continue;
    const k = `${a.s} × ${b.kind}:${b.s}`;
    if (!seen.has(k)) seen.set(k, { t: t.toFixed(2), n: 0 }); seen.get(k).n++;
  }
}
for (const [k, v] of seen) console.log(`${v.t}s  x${v.n}  ${k}`);
console.log(`done ${seen.size} overlaps, ${dur.toFixed(1)} s`);
await browser.close(); server.close();
