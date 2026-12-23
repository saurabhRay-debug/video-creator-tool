// node scripts/flow/_click_xy.mjs <x> <y> <shot.png> — click CSS-pixel point in the Flow tab, then screenshot.
import { flowPage, sleep } from './lib.mjs';
const [x, y, shot] = process.argv.slice(2); const { browser, page } = await flowPage();
await page.mouse.click(+x, +y); await sleep(2500); await page.screenshot({ path: shot }); browser.disconnect();
