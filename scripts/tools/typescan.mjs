// Finds on-screen type outside the safe band. Usage: node scripts/tools/typescan.mjs <slug> [step=0.25] [ymax=756] [ymin=0]
// Patches fillText/strokeText, renders every `step` s, prints time, text and its bottom y.
import puppeteer from 'puppeteer';
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { join, extname, normalize } from 'node:path';
const [slug, step = 0.25, ymax = 756, ymin = 0] = process.argv.slice(2);
const root = process.cwd();
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.jpg': 'image/jpeg', '.png': 'image/png' };
const server = createServer((req, res) => { const p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)); const f = join(root, p === '/' ? 'index.html' : p); if (!f.startsWith(root) || !existsSync(f) || statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' }); createReadStream(f).pipe(res); });
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const browser = await puppeteer.launch({ headless: true, protocolTimeout: 900000, args: ['--disable-background-timer-throttling', '--disable-renderer-backgrounding'] });
const page = await browser.newPage();
await page.evaluateOnNewDocument((ymax, ymin) => {
  window.__bad = [];
  const P = CanvasRenderingContext2D.prototype;
  for (const fn of ['fillText', 'strokeText']) { const o = P[fn]; P[fn] = function (s, x, y, ...r) { try { if (this.globalAlpha > 0.05 && String(s).trim()) { const m = this.measureText(s), M = this.getTransform(); const pts = [[x - m.actualBoundingBoxLeft, y - m.actualBoundingBoxAscent], [x + m.actualBoundingBoxRight, y + m.actualBoundingBoxDescent]].map(([a, b]) => [M.a * a + M.c * b + M.e, M.b * a + M.d * b + M.f]); const ys = pts.map((p) => p[1]), xs = pts.map((p) => p[0]); const bot = Math.max(...ys), top = Math.min(...ys); if ((bot > ymax || top < ymin) && Math.max(...xs) > 0 && Math.min(...xs) < 1920 && top < 1080 && bot > 0) window.__bad.push([String(s).slice(0, 40), Math.round(top), Math.round(bot)]); } } catch {} return o.call(this, s, x, y, ...r); }; }
}, Number(ymax), Number(ymin));
await page.setViewport({ width: 1920, height: 1080 });
await page.goto(`http://127.0.0.1:${server.address().port}/index.html?video=${slug}&render`);
await page.waitForFunction('window.READY === true || window.BOOT_ERROR', { timeout: 120000 });
const dur = await page.evaluate(() => window.DURATION);
const seen = new Map();
for (let t = 0; t < dur; t += Number(step)) {
  const bad = await page.evaluate(async (t) => { window.__bad = []; await window.renderFrame(t); return window.__bad; }, t);
  for (const [s, a, b] of bad) { const k = s; if (!seen.has(k)) seen.set(k, { t: t.toFixed(2), s, a, b, n: 0 }); seen.get(k).n++; }
}
for (const v of seen.values()) console.log(`${v.t}s  y ${v.a}-${v.b}  x${v.n}  ${v.s}`);
console.log(`done ${seen.size} texts outside, ${dur.toFixed(1)} s`);
await browser.close(); server.close();
