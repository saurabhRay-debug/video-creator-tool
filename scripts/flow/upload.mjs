// node scripts/flow/upload.mjs <shot.png> <file...> — uploads local images into the open Flow project via its hidden file input.
// No key presses at all (owner rule: never Backspace/Delete in Flow).
import { flowPage, sleep } from './lib.mjs';
import path from 'path';
const [shot, ...files] = process.argv.slice(2);
const { browser, page } = await flowPage();
let inp = await page.$('input[type=file]');
if (!inp) { // open the "+" picker once, the input usually lives there
  const b = await page.$('button[aria-label="Add ingredients to the prompt box"]');
  if (b) { const q = await b.boundingBox(); await page.mouse.click(q.x + q.width / 2, q.y + q.height / 2); await sleep(1500); }
  inp = await page.$('input[type=file]');
}
const abs = files.map((f) => path.resolve(f));
if (inp) await inp.uploadFile(...abs);
else { // "Upload media" button in the picker opens a native chooser
  const r = await page.evaluate(() => { const e = [...document.querySelectorAll('button,[role=button]')].find((x) => x.offsetParent && /Upload media/i.test(x.innerText)); if (!e) return null; const q = e.getBoundingClientRect(); return { x: q.x + q.width / 2, y: q.y + q.height / 2 }; });
  if (!r) { await page.screenshot({ path: shot }); console.log('no upload button'); browser.disconnect(); process.exit(1); }
  const [fc] = await Promise.all([page.waitForFileChooser({ timeout: 10000 }), page.mouse.click(r.x, r.y)]);
  await fc.accept(abs);
}
await sleep(12000);
await page.screenshot({ path: shot });
console.log('uploaded', files.length);
browser.disconnect();
