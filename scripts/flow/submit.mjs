// node scripts/flow/submit.mjs "<prompt>"  — types the prompt into Flow's box and starts generation
// with whatever settings are currently chosen in the settings popover.
import { flowPage, human, sleep } from './lib.mjs';
const prompt = process.argv[2];
const { browser, page } = await flowPage();
await page.keyboard.press('Escape'); await sleep(400);
const box = await page.evaluateHandle(() => [...document.querySelectorAll('textarea,[contenteditable=true],div[role=textbox]')].find(e => e.offsetParent && /create|prompt/i.test((e.getAttribute('placeholder') || e.getAttribute('aria-label') || e.innerText || '') + (e.closest('form')?.innerText || '') )) || [...document.querySelectorAll('textarea,[contenteditable=true],div[role=textbox]')].find(e => e.offsetParent));
const el = box.asElement(); if (!el) throw new Error('prompt box not found');
const b = await el.boundingBox(); await page.mouse.click(b.x + 30, b.y + b.height / 2); await human();
// safety (owner 2026-11-19): only clear when focus is really inside the prompt box; a stray Backspace bins selected tiles
const inBox = await page.evaluate((e) => e === document.activeElement || e.contains(document.activeElement), el);
if (!inBox) { console.log('ABORT: prompt box not focused'); browser.disconnect(); process.exit(3); }
const hasText = await page.evaluate((e) => (e.value ?? e.innerText ?? '').trim().length > 0, el);
if (hasText) { await page.keyboard.down('Meta'); await page.keyboard.press('a'); await page.keyboard.up('Meta'); await page.keyboard.press('Backspace'); }
await page.evaluate((t) => document.execCommand('insertText', false, t), prompt); await human(800, 1500);
const go = await page.$('button[aria-label="Start generation"]'); const gb = await go.boundingBox();
await page.mouse.click(gb.x + gb.width / 2, gb.y + gb.height / 2);
await sleep(3000);
await page.screenshot({ path: process.argv[3] || '/tmp/flow_submit.png' });
console.log('submitted');
browser.disconnect(); process.exit(0);
