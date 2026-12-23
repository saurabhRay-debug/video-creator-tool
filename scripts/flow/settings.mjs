// node scripts/flow/settings.mjs Video "Omni 1.1 Flash" 720p 8s x1 16:9 [Ingredients|Frames]
// node scripts/flow/settings.mjs Image "Nano Banana 2" 16:9 x1
// Opens the settings popover and clicks each named option (exact or prefix text match).
import { flowPage, sleep } from './lib.mjs';
const want = process.argv.slice(2);
const { browser, page } = await flowPage();
const clickEl = async (h) => { const el = h.asElement(); if (!el) return false; const b = await el.boundingBox(); if (!b) return false; await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await sleep(900); return true; };
const tr = await page.$('button[aria-label="Settings trigger"]'); await clickEl(tr); await sleep(600);
for (const w of want) {
  let ok = await clickEl(await page.evaluateHandle((w) => [...document.querySelectorAll('button,[role=radio],[role=tab],[role=option]')].find(e => e.offsetParent && e.innerText.replace(/\s+/g, ' ').trim().replace(/^\S+ /, '') === w || (e.offsetParent && e.innerText.replace(/\s+/g, ' ').trim() === w)), w));
  if (!ok) { // model dropdown: open it, then pick the option
    await clickEl(await page.evaluateHandle(() => [...document.querySelectorAll('button,[role=combobox]')].find(e => e.offsetParent && /Omni|Veo|Banana|Imagen/i.test(e.innerText) && e.innerText.length < 40)));
    ok = await clickEl(await page.evaluateHandle((w) => [...document.querySelectorAll('[role=option],[role=menuitem],[role=menuitemradio],li')].find(e => e.offsetParent && e.innerText.replace(/volume_up|\s+/g, ' ').trim().startsWith(w)), w));
  }
  console.log(w, ok);
}
const summary = await page.evaluate(() => document.querySelector('button[aria-label="Settings trigger"]')?.innerText.replace(/\s+/g, ' '));
const credits = await page.evaluate(() => (document.body.innerText.match(/Generating will use [^\n]*/) || [''])[0]);
console.log('NOW:', summary, '|', credits);
await page.keyboard.press('Escape');
browser.disconnect(); process.exit(0);
