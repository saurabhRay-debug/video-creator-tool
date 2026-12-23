// node scripts/flow/_goto.mjs <url> <shot.png> — navigate the Flow tab to a URL and screenshot.
import { flowPage, sleep } from './lib.mjs';
const [u, shot] = process.argv.slice(2); const { browser, page } = await flowPage();
await page.goto(u, { waitUntil: 'domcontentloaded' }); await sleep(8000);
await page.screenshot({ path: shot }); console.log(page.url()); browser.disconnect();
