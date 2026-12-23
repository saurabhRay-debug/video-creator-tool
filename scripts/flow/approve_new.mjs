// approve only an ENABLED, not-yet-checked Approve (never a stale one)
import { flowPage, sleep } from './lib.mjs';
const { browser, page } = await flowPage();
for (let i = 0; i < 60; i++) { await sleep(4000);
  const h = await page.evaluateHandle(() => [...document.querySelectorAll('button,[role=button],[role=radio]')].filter(e => e.offsetParent && /^(check\s*)?approve$/i.test((e.innerText||'').trim()) && e.getAttribute('aria-disabled') !== 'true' && e.getAttribute('aria-checked') !== 'true').pop());
  const el = h.asElement(); if (!el) continue;
  console.log(await page.evaluate(() => (document.body.innerText.match(/kick off these \d+[^\n]*/g) || []).pop()));
  await el.evaluate(e => e.scrollIntoView({ block: 'center' })); await sleep(800); const b = await el.boundingBox(); await page.mouse.click(b.x + b.width/2, b.y + b.height/2); console.log('clicked'); break; }
await sleep(45000); browser.disconnect(); process.exit(0);
