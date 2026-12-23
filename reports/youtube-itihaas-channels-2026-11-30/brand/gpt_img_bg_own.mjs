// usage: node gpt_img.mjs <promptfile> <out.png>  — new ChatGPT chat, send prompt, wait for image, save it
import { createRequire } from 'module'; import fs from 'fs';
const puppeteer = createRequire('/Users/a1989/video-gen/package.json')('puppeteer-core');
const [,, pf, out] = process.argv; const prompt = fs.readFileSync(pf, 'utf8').trim();
const sleep = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9333', defaultViewport: null, protocolTimeout: 600000 });
const pg = await b.newPage(); // own tab: other chats use the shared ChatGPT tab

await pg.goto('https://chatgpt.com/', { waitUntil: 'domcontentloaded' }); await sleep(5000);
await pg.waitForSelector('.ProseMirror[contenteditable=true]', { timeout: 30000 });

await pg.evaluate(t => { const el = document.querySelector('.ProseMirror[contenteditable=true]'); el.focus(); document.execCommand('insertText', false, t); }, prompt);
await sleep(1200); await pg.evaluate(() => [...document.querySelectorAll('button')].find(x => x.getAttribute('aria-label') === 'Send' || x.dataset.testid === 'send-button' || x.id === 'composer-submit-button')?.click());
console.log('sent'); const t0 = Date.now();
let src = null;
while (Date.now() - t0 < 360000) {
  await sleep(5000);
  src = await pg.evaluate(() => { const ms = [...document.querySelectorAll('[data-message-author-role=assistant]')]; const imgs = [...document.querySelectorAll('img')].filter(i => /generated image|Generated image/i.test(i.alt || '') && i.naturalWidth > 500 && i.complete); return imgs.length ? imgs[imgs.length - 1].src : null; });
  const busy = await pg.evaluate(() => !!document.querySelector('[data-testid=stop-button]'));
  if (src && !busy) break;
}
if (!src) { await pg.screenshot({ path: out + '.fail.png' }); console.log('no image', pg.url()); await pg.close().catch(()=>{}); process.exit(1); }
await sleep(3000);
const b64 = await pg.evaluate(async s => { const r = await fetch(s); const buf = await r.arrayBuffer(); let bin = ''; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i += 32768) bin += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(bin); }, src);
fs.writeFileSync(out, Buffer.from(b64, 'base64')); console.log('saved', out, pg.url());
await pg.close().catch(()=>{}); b.disconnect(); process.exit(0);
