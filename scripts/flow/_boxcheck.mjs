// node scripts/flow/_boxcheck.mjs — prints length, first 120 chars and the [IDs] currently typed in the Flow agent prompt box (read only).
import { flowPage } from './lib.mjs';
const { browser, page } = await flowPage();
const t = await page.evaluate(() => { const e = [...document.querySelectorAll('textarea,[contenteditable=true]')].filter((x) => x.offsetParent).pop(); return e ? (e.value ?? e.innerText) : ''; });
console.log(t.length, JSON.stringify(t.slice(0, 120)), (t.match(/\[[A-Z]\d\d[A-Z]?\]/g) || []).join(' ')); browser.disconnect();
