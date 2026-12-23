// connect to the logged-in Chrome (:9333), open the reel in a new tab, collect media URLs, close the tab
import puppeteer from 'puppeteer'; import fs from 'fs';
const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9333', defaultViewport: null });
const p = await b.newPage(); const urls = new Set();
p.on('request', (r) => { const u = r.url(); if (/\.mp4|bytestart|efg=/.test(u)) urls.add(u); });
await p.goto('https://www.instagram.com/reel/DgOcSKoMwe2/', { waitUntil: 'networkidle2', timeout: 60000 }).catch(() => {});
await new Promise((r) => setTimeout(r, 6000));
await p.evaluate(() => { const v = document.querySelector('video'); if (v) { v.muted = true; v.play(); } }).catch(() => {});
await new Promise((r) => setTimeout(r, 8000));
const cap = await p.evaluate(() => { const m = document.querySelector('meta[property="og:description"]') || document.querySelector('meta[name="description"]'); return (m && m.content) || document.title; }).catch(() => '');
fs.writeFileSync('junk.mp4.urls.txt', [...urls].join('\n')); fs.writeFileSync('caption.txt', cap || '');
console.log(urls.size, 'urls;', (cap || '').slice(0, 300)); await p.close(); b.disconnect();
