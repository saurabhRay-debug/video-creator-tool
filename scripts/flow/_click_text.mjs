// node scripts/flow/_click_text.mjs "<exact leaf text>" — clicks the LAST visible button whose leaf text equals it. No keys.
import { flowPage } from './lib.mjs';
const want = process.argv[2]; const { browser, page } = await flowPage();
const ok = await page.evaluate((w) => { const L = [...document.querySelectorAll('*')].filter((e) => !e.children.length && e.textContent.trim() === w && e.offsetParent); const b = L.length ? (L[L.length - 1].closest('button') || L[L.length - 1]) : null; if (b) b.click(); return !!b; }, want);
console.log(want, ok ? 'clicked' : 'NOT FOUND'); browser.disconnect(); process.exit(0);
