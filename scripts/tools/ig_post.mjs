// Post one Reel on instagram.com (web UI) in the debug Chrome, step by step.
// Usage: node scripts/tools/ig_post.mjs <step> [args]
//   open <video>          -> Create > Post, attach the video, print what is on screen
//   state                 -> print the dialog buttons/text + screenshot
//   click "<button text>" -> click a dialog button/menu item by its visible text
//   cover <image>         -> upload a cover image on the edit screen
//   caption <file.txt>    -> type the caption
// Every step saves a screenshot to $SHOT (or scratchpad default).
import puppeteer from 'puppeteer-core';
import fs from 'fs';
const [,, step, arg] = process.argv;
const SHOT = process.env.SHOT || '/private/tmp/claude-501/-Users-a1989-video-gen/3f7a0895-4640-4580-837a-83cb859b80a8/scratchpad/ig_step.png';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.connect({ browserURL: 'http://localhost:9333', defaultViewport: null });
setTimeout(() => { console.log('TIMEOUT'); b.disconnect(); process.exit(1); }, 110000);
const p = (await b.pages()).filter(x => x.url().startsWith('https://www.instagram.com')).pop();
const state = async () => {
  const s = await p.evaluate(() => {
    const d = [...document.querySelectorAll('[role=dialog]')].pop() || document.body;
    const btns = [...d.querySelectorAll('[role=button],button')].filter(e => e.offsetParent).map(e => (e.innerText || e.getAttribute('aria-label') || '').trim()).filter(Boolean);
    const svgs = [...d.querySelectorAll('svg[aria-label]')].map(e => e.getAttribute('aria-label'));
    return { head: d.innerText.trim().slice(0, 200).replace(/\n+/g, ' | '), btns: [...new Set(btns)].slice(0, 30), icons: [...new Set(svgs)].slice(0, 20), files: d.querySelectorAll('input[type=file]').length };
  });
  console.log(JSON.stringify(s));
  await p.screenshot({ path: SHOT });
};
const clickText = async t => p.evaluate(t => {
  const all = [...document.querySelectorAll('[role=dialog] [role=button], [role=dialog] button, [role=menuitem], a[role=link], div[role=button], span')].filter(e => e.offsetParent);
  const el = all.find(e => (e.innerText || '').trim() === t) || all.find(e => e.getAttribute && e.getAttribute('aria-label') === t)
    || [...document.querySelectorAll('svg[aria-label]')].find(s => s.getAttribute('aria-label') === t)?.closest('[role=button],button,a,div');
  if (!el) return 'not found';
  (el.closest('[role=button],button,a,[role=menuitem]') || el).click(); return 'clicked';
}, t);
if (step === 'open') {
  await p.goto('https://www.instagram.com/', { waitUntil: 'domcontentloaded' }).catch(() => {});
  await sleep(6000);
  console.log('create', await clickText('New post'));
  await sleep(2500);
  console.log('post', await clickText('Post'));
  await sleep(3000);
  const inp = await p.$('[role=dialog] input[type=file], input[type=file]');
  if (!inp) { console.log('no file input'); await state(); process.exit(2); }
  await inp.uploadFile(arg);
  await sleep(8000);
  await state();
} else if (step === 'state') {
  await state();
} else if (step === 'click') {
  console.log(await clickText(arg)); await sleep(3500); await state();
} else if (step === 'cover') {
  const inps = await p.$$('[role=dialog] input[type=file]');
  console.log('file inputs', inps.length);
  await inps[inps.length - 1].uploadFile(arg); await sleep(5000); await state();
} else if (step === 'caption2') {
  const lines = fs.readFileSync(arg, 'utf8').trim().split('\n');
  const h = await p.$('[role=dialog] div[contenteditable=true]'); await h.focus();
  await p.keyboard.down('Meta'); await p.keyboard.press('KeyA'); await p.keyboard.up('Meta'); await p.keyboard.press('Backspace');
  for (let i = 0; i < lines.length; i++) {
    if (lines[i]) await p.evaluate(t => document.execCommand('insertText', false, t), lines[i]);
    if (i < lines.length - 1) { await p.keyboard.down('Shift'); await p.keyboard.press('Enter'); await p.keyboard.up('Shift'); }
    await sleep(300);
  }
  await sleep(800);
  console.log('CAPTION NOW:\n' + await p.evaluate(() => document.querySelector('[role=dialog] div[contenteditable=true]').innerText));
  await p.screenshot({ path: SHOT });
} else if (step === 'caption') {
  const t = fs.readFileSync(arg, 'utf8').trim();
  const ok = await p.evaluate(t => {
    const el = document.querySelector('[role=dialog] [contenteditable=true][aria-label], [role=dialog] div[contenteditable=true]');
    if (!el) return false; el.focus(); document.execCommand('insertText', false, t); return el.innerText.length;
  }, t);
  console.log('caption chars', ok); await sleep(1500); await state();
}
await b.disconnect(); process.exit(0);
