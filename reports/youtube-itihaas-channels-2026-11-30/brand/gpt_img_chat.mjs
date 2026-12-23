// usage: node gpt_img_chat.mjs <promptfile> <out.png> [chatUrl]  — ONE ChatGPT chat for all images of a job (owner 2026-12-04:
// "har baar naya chat kyun?"). With chatUrl: send into that chat; without: new chat, prints its URL — pass it next time.
import { createRequire } from 'module'; import fs from 'fs';
const puppeteer = createRequire('/Users/a1989/video-gen/package.json')('puppeteer-core');
const [,, pf, out, chat] = process.argv; const prompt = fs.readFileSync(pf, 'utf8').trim();
const sleep = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9333', defaultViewport: null, protocolTimeout: 600000 });
let pg = chat ? (await b.pages()).find(x => x.url().startsWith(chat)) : null;
if (!pg) { pg = await b.newPage(); await pg.goto(chat || 'https://chatgpt.com/', { waitUntil: 'domcontentloaded' }); await sleep(6000); }
await pg.waitForSelector('.ProseMirror[contenteditable=true]', { timeout: 30000 });
const imgs = () => pg.evaluate(() => [...document.querySelectorAll('img')].filter(i => /generated image/i.test(i.alt || '') && i.naturalWidth > 500 && i.complete).map(i => i.src));
const before = new Set(await imgs());
await pg.evaluate(t => { const el = document.querySelector('.ProseMirror[contenteditable=true]'); el.focus(); document.execCommand('insertText', false, t); }, prompt);
await sleep(1200); await pg.evaluate(() => [...document.querySelectorAll('button')].find(x => x.dataset.testid === 'send-button' || x.id === 'composer-submit-button' || x.getAttribute('aria-label') === 'Send')?.click());
console.log('sent'); const t0 = Date.now(); let src = null;
while (Date.now() - t0 < 420000) { await sleep(5000);
  const now = (await imgs()).filter(s => !before.has(s)); const busy = await pg.evaluate(() => !!document.querySelector('[data-testid=stop-button]'));
  if (now.length && !busy) { src = now[now.length - 1]; break; } }
if (!src) { await pg.screenshot({ path: out + '.fail.png' }); console.log('no image', pg.url()); process.exit(1); }
await sleep(3000);
const b64 = await pg.evaluate(async s => { const r = await fetch(s); const u = new Uint8Array(await r.arrayBuffer()); let bin = ''; for (let i = 0; i < u.length; i += 32768) bin += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(bin); }, src);
fs.writeFileSync(out, Buffer.from(b64, 'base64')); console.log('saved', out, 'chat', pg.url()); b.disconnect();
