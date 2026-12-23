import puppeteer from 'puppeteer';
import http from 'http'; import fs from 'fs'; import path from 'path';
const root = '/Users/a1989/video-gen/presentations/rrb-group-d-mock';
const srv = http.createServer((q, s) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); fs.readFile(f, (e, b) => { if (e) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': f.endsWith('.json') ? 'application/json' : 'text/html; charset=utf-8' }); s.end(b); }); }).listen(8765);
const br = await puppeteer.launch({ headless: 'new' }); const p = await br.newPage(); const errs = [];
p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
await p.goto('http://localhost:8765/'); await new Promise(r => setTimeout(r, 800));
const cs = await p.$$('#cards > *'); console.log('cards', cs.length);
for (const i of [49, 99]) {
  await p.goto('http://localhost:8765/'); await new Promise(r => setTimeout(r, 600));
  const c = await p.$$('#cards > *'); await c[i].click(); await new Promise(r => setTimeout(r, 1200));
  await p.evaluate(() => [...document.querySelectorAll('button')].find(b => b.innerText.includes('शुरू करें') && b.offsetParent).click()); await new Promise(r => setTimeout(r, 800));
  const txt = await p.evaluate(() => document.body.innerText);
  console.log('test', i + 1, txt.slice(0, 220).replace(/\n+/g, ' / '));
}
console.log('errors', errs.length ? errs : 'none'); await br.close(); srv.close();
