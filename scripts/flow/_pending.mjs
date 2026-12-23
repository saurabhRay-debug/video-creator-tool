// node scripts/flow/_pending.mjs — prints "pending N failed M deleted K" for the open grid project (no clicks)
import { flowPage } from './lib.mjs';
const { browser, page } = await flowPage();
const r = await page.evaluate(() => { const ts = [...document.querySelectorAll('flow-grid-tile-container')].map((e) => e.innerText); const t = document.body.innerText; return `pending ${ts.filter((x) => /\d+%/.test(x)).length} failed ${(t.match(/Failed/g) || []).length} deleted ${(t.match(/Video has been deleted/g) || []).length}`; });
console.log(r); browser.disconnect(); process.exit(0);
