// Renders a series' YouTube thumbnails (1280x720 JPEG) from videos/<series>/thumbs.js.
//
// Usage: node scripts/thumbs.mjs history-story
//
// thumbs.js exports async ({ base }) => [{ file, draw(c) }], where file is relative to the
// series folder (e.g. "ep3/thumb_hi.jpg") and draw paints a 1920x1080 canvas.
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import puppeteer from 'puppeteer';

const series = process.argv[2];
if (!series) { console.error('usage: node scripts/thumbs.mjs <series>'); process.exit(1); }
const root = resolve('.');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = createServer(async (req, res) => {
  try {
    const p = join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (!p.startsWith(root)) throw new Error('outside');
    const data = await readFile(p);
    res.writeHead(200, { 'Content-Type': TYPES[extname(p)] || 'application/octet-stream' });
    res.end(data);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const browser = await puppeteer.launch({ headless: true });
try {
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.error('page error:', e.message));
  await page.setViewport({ width: 1920, height: 1080 });
  await page.goto(`http://127.0.0.1:${server.address().port}/thumbs.html?series=${series}`);
  await page.waitForFunction('window.READY === true', { timeout: 60000 });
  const files = await page.evaluate(() => window.THUMBS);
  for (let i = 0; i < files.length; i++) {
    const b64 = await page.evaluate((i) => window.drawThumb(i), i);
    const out = join('videos', series, files[i]);
    await writeFile(out, Buffer.from(b64, 'base64'));
    console.log(`wrote ${out}`);
  }
} finally {
  await browser.close();
  server.close();
}
