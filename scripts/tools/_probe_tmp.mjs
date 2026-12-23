import puppeteer from 'puppeteer';
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { join, extname, normalize } from 'node:path';
const [slug, step = 0.5] = process.argv.slice(2);
const root = process.cwd();
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.jpg': 'image/jpeg', '.png': 'image/png' };
const server = createServer((req, res) => { const p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)); const f = join(root, p === '/' ? 'index.html' : p); if (!f.startsWith(root) || !existsSync(f) || statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' }); createReadStream(f).pipe(res); });
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const browser = await puppeteer.launch({ headless: true, protocolTimeout: 900000, args: ['--disable-background-timer-throttling', '--disable-renderer-backgrounding'] });
const page = await browser.newPage();
await page.setViewport({ width: 1920, height: 1080 });
await page.goto(`http://127.0.0.1:${server.address().port}/index.html?video=${slug}&render`);
await page.waitForFunction('window.READY === true || window.BOOT_ERROR', { timeout: 120000 });
const dur = await page.evaluate(() => window.DURATION);
let worst = [];
for (let t = 0; t < dur; t += Number(step)) {
  const ms = await Promise.race([page.evaluate(async (t) => { const a = performance.now(); await window.renderFrame(t); return performance.now() - a; }, t), new Promise((r) => setTimeout(() => r(99999), 8000))]);
  if (ms > 150) { console.log(`SLOW t=${t.toFixed(2)} ${ms.toFixed(0)} ms`); }
  if (ms === 99999) { console.log('HANG at', t.toFixed(2)); break; }
}
console.log('done'); await browser.close(); server.close(); process.exit(0);
