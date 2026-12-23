import puppeteer from 'puppeteer';
const out = process.argv[2];
const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9333', defaultViewport: null });
const p = await b.newPage();
await p.setViewport({ width: 1400, height: 1000 });
await p.goto('https://docs.google.com/document/d/1kiK7NXacuZN5tbKigGAPM7VD4SihTWMr0gKIG8Mlytw/edit?tab=t.0', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4000));
const sc = await p.evaluate(() => { const e = document.querySelector('.kix-appview-editor'); return e ? e.scrollHeight : 0; });
console.log('height', sc);
for (let i = 0, y = 0; i < 40 && y < sc; i++, y += 850) {
  await p.evaluate((y) => { const e = document.querySelector('.kix-appview-editor'); if (e) e.scrollTop = y; }, y);
  await new Promise(r => setTimeout(r, 1500));
  await p.screenshot({ path: `${out}/p${String(i).padStart(2, '0')}.png` });
}
await p.close(); b.disconnect();
