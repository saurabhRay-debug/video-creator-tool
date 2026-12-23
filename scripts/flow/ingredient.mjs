// node scripts/flow/ingredient.mjs "<asset name start>" [...]  — adds project media as ingredients of the
// next generation: opens the "+" picker, searches the asset, selects its row, clicks "Add to prompt".
import { flowPage, sleep, human } from './lib.mjs';
const { browser, page } = await flowPage();
const SHOT = process.env.ING_SHOT || '/tmp/flow_ing.png';
const clickBox = async (el) => { const b = await el.boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); };
const pickerOpen = () => page.evaluate(() => [...document.querySelectorAll('button')].some((e) => e.offsetParent && e.innerText.trim() === 'Add to prompt'));

for (const want of process.argv.slice(2)) {
  if (!(await pickerOpen())) { await clickBox(await page.$('button[aria-label="Add ingredients to the prompt box"]')); await sleep(1500); }
  const search = await page.$('input[placeholder="Search assets"]');
  await clickBox(search); await page.evaluate((e) => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(e, ''); e.dispatchEvent(new Event('input', { bubbles: true })); }, search); await sleep(500); // clear without keys (Cmd+A fails, Backspace can bin tiles)
  await page.keyboard.type(want, { delay: 40 }); await sleep(1500);
  const row = (await page.evaluateHandle((w) => {
    const all = [...document.querySelectorAll('*')].filter((e) => e.offsetParent && e.children.length && (e.innerText || '').trim().startsWith(w.slice(0, 18)) && /\n(Image|Video)$/.test((e.innerText || '').trim()));
    return all.sort((a, b) => a.innerText.length - b.innerText.length)[0];
  }, want)).asElement();
  if (!row) { console.log('not found', want); continue; }
  await clickBox(row); await human(800, 1200);
  const add = (await page.evaluateHandle(() => [...document.querySelectorAll('button')].find((e) => e.offsetParent && e.innerText.trim() === 'Add to prompt'))).asElement();
  await clickBox(add); await human(1200, 1800);
  console.log('added', want);
}
await page.screenshot({ path: SHOT });
browser.disconnect(); process.exit(0);
