// node scripts/flow/_tail.mjs [marker] [n] — prints n chars of the page text after the last marker (or the page end)
import { flowPage } from './lib.mjs';
const { browser, page } = await flowPage();
const t = await page.evaluate(() => document.body.innerText); const m = process.argv[2]; const n = +(process.argv[3] || 1200);
const i = m ? t.lastIndexOf(m) : -1; console.log(i < 0 ? t.slice(-n) : t.slice(i, i + n)); browser.disconnect(); process.exit(0);
