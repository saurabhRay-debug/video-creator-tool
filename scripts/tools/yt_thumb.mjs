// Set a custom thumbnail on an uploaded video in Studio (debug Chrome).
// Usage: node scripts/tools/yt_thumb.mjs <videoId> <image.jpg> <shot.png> [--save]
import puppeteer from 'puppeteer-core';
const [,, vid, img, shot] = process.argv; const SAVE = process.argv.includes('--save');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.connect({ browserURL: 'http://localhost:9333', defaultViewport: null });
setTimeout(() => { console.log('TIMEOUT'); b.disconnect(); process.exit(1); }, 110000);
const p = await b.newPage();
await p.goto(`https://studio.youtube.com/video/${vid}/edit`, { waitUntil: 'domcontentloaded' }).catch(() => {});
await sleep(10000);
const info = await p.evaluate(() => {
  const s = document.querySelector('ytcp-thumbnails-compact-editor, ytcp-video-custom-still-editor, #still-picker');
  return { editor: !!s, text: (s?.innerText || '').replace(/\n+/g, ' | ').slice(0, 200), files: document.querySelectorAll('input[type=file]').length };
});
console.log(JSON.stringify(info));
const inp = await p.$('#file-loader, ytcp-thumbnails-compact-editor input[type=file], input#file-loader');
if (inp) { await inp.uploadFile(img); await sleep(5000); console.log('uploaded'); } else console.log('no thumbnail input');
await p.screenshot({ path: shot });
if (SAVE && inp) {
  await p.evaluate(() => document.querySelector('#save')?.click());
  await sleep(5000); console.log('saved'); await p.screenshot({ path: shot.replace('.png', '_saved.png') });
}
await p.close(); await b.disconnect(); process.exit(0);
