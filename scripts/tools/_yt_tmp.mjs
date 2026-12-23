import puppeteer from 'puppeteer-core';
const s = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9333', defaultViewport: null });
const p = await b.newPage(); await p.setViewport({ width: 1400, height: 900 });
await p.goto('https://www.youtube.com/watch?v=2O1GzVRdlgc', { waitUntil: 'networkidle2', timeout: 60000 }).catch(() => {});
await s(4000);
await p.evaluate(() => { const v = document.querySelector('video'); if (v) { v.muted = true; v.pause(); } });
const info = await p.evaluate(() => ({ title: document.title, dur: document.querySelector('video')?.duration, meta: document.querySelector('#info-container, #info')?.innerText?.slice(0, 300) }));
console.log(JSON.stringify(info));
await p.evaluate(() => document.querySelector('#expand')?.click()); await s(1500);
console.log('DESC:', await p.evaluate(() => document.querySelector('#description-inline-expander, #description')?.innerText?.slice(0, 1500)));
const tb = await p.evaluateHandle(() => [...document.querySelectorAll('button')].find((e) => /transcript/i.test(e.innerText || e.getAttribute('aria-label') || '')));
if (tb.asElement()) { await tb.asElement().click(); await s(4000); console.log('TRANSCRIPT:', await p.evaluate(() => [...document.querySelectorAll('ytd-transcript-segment-renderer')].map((e) => e.innerText.replace(/\n+/g, ' ')).join('\n').slice(0, 15000))); } else console.log('no transcript button');
const D = await p.evaluate(() => document.querySelector('video')?.duration || 0);
for (let i = 1; i <= 40; i++) { const t = 1.2 + (i - 1) * 2.85; await p.evaluate((t) => { document.querySelector('video').currentTime = t; }, t); await s(1800); const el = await p.$('video'); await el.screenshot({ path: `/private/tmp/claude-501/-Users-a1989-video-gen/741b8540-7306-4594-be12-d3c138d0b00e/scratchpad/yt/s${String(i).padStart(2, '0')}.png` }); }
await p.close(); b.disconnect();
