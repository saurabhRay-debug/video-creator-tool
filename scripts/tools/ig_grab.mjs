// node scripts/tools/ig_grab.mjs <reel url> <out.mp4> <shot.png> — opens the reel in a NEW tab of the 9333 Chrome, plays it,
// reads the <video> src and fetches it inside the page. Closes the tab after. Reference only (owner asked to study a reel).
import puppeteer from 'puppeteer-core';
import fs from 'fs';
const [url, out, shot] = process.argv.slice(2);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9333', defaultViewport: null });
const p = await b.newPage();
const media = [];
p.on('response', (r) => { const u = r.url(); if (/\.mp4|video/.test(r.headers()['content-type'] || '') || /\.mp4(\?|$)/.test(u)) media.push(u); });
await p.goto(url, { waitUntil: 'domcontentloaded' }); await sleep(7000); await p.evaluate(() => { const v = document.querySelector('video'); if (v) { v.muted = false; v.play().catch(() => {}); } }); await sleep(6000);
await p.screenshot({ path: shot });
const info = await p.evaluate(() => { const v = document.querySelector('video'); return { src: v && (v.currentSrc || v.src), cap: (document.querySelector('meta[property="og:description"]') || {}).content || '', title: document.title }; });
fs.writeFileSync(out + '.urls.txt', [...new Set(media)].join('\n'));
const pickV = media.filter((u) => !/audio/.test(Buffer.from((u.match(/efg=([^&]+)/) || [,''])[1].replace(/%3D/gi, '=').replace(/%2F/gi, '/').replace(/%2B/gi, '+'), 'base64').toString())); const pickA = media.filter((u) => /audio|heaac/.test(Buffer.from((u.match(/efg=([^&]+)/) || [,''])[1].replace(/%3D/gi, '=').replace(/%2F/gi, '/').replace(/%2B/gi, '+'), 'base64').toString()));
const want = process.argv[5] === 'audio' ? (media.find((u) => u.includes('/m78/')) || pickA[0]) : pickV.sort((a, b) => (+((Buffer.from((b.match(/efg=([^&]+)/) || [,''])[1].replace(/%3D/gi, '=').replace(/%2F/gi, '/').replace(/%2B/gi, '+'), 'base64').toString().match(/bitrate":(\d+)/) || [,0])[1])) - (+((Buffer.from((a.match(/efg=([^&]+)/) || [,''])[1].replace(/%3D/gi, '=').replace(/%2F/gi, '/').replace(/%2B/gi, '+'), 'base64').toString().match(/bitrate":(\d+)/) || [,0])[1])))[0];
let src = want;
if (src) {
  const clean = src.replace(/&bytestart=\d+&byteend=\d+/, '');
  const b64 = await p.evaluate(async (u) => { const r = await fetch(u); const buf = new Uint8Array(await r.arrayBuffer()); let s = ''; for (let i = 0; i < buf.length; i += 32768) s += String.fromCharCode(...buf.subarray(i, i + 32768)); return btoa(s); }, clean);
  fs.writeFileSync(out, Buffer.from(b64, 'base64')); console.log('saved', (fs.statSync(out).size / 1e6).toFixed(2), 'MB');
}
await p.close(); b.disconnect();
