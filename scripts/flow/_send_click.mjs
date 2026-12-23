// node scripts/flow/_send_click.mjs — waits (≤10 min) until the agent is idle (send arrow visible), then clicks it once. No keys.
import { flowPage, sleep } from './lib.mjs';
const { browser, page } = await flowPage();
for (let i = 0; i < 120; i++) {
  const b = await page.evaluateHandle(() => [...document.querySelectorAll('button')].filter((x) => x.offsetParent && /arrow_forward/.test(x.innerText || '') && !x.disabled).pop());
  const el = b.asElement();
  if (el) { const len = await page.evaluate(() => { const bx = [...document.querySelectorAll('textarea,[contenteditable=true],div[role=textbox]')].filter((e) => e.offsetParent).pop(); return ((bx?.value ?? bx?.innerText) || '').trim().length; });
    if (len < 50) { console.log('box empty, nothing to send'); break; }
    const r = await el.boundingBox(); await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2); console.log('sent after', i * 5, 's'); break; }
  await sleep(5000);
}
browser.disconnect();
