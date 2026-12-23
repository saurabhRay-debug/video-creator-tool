// node scripts/flow/_esc.mjs — press Escape in the Flow tab.
import { flowPage, sleep } from './lib.mjs';
const { browser, page } = await flowPage(); await page.keyboard.press('Escape'); await sleep(800); browser.disconnect();
