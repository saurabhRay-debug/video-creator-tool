// node scripts/flow/send_safe.mjs <file.txt> — sends a prompt to the Flow Agent panel WITHOUT Meta+A / Backspace / Delete
// (agent_batches' select-all+Backspace once trashed 27 library items when focus was not in the box). Types only if the
// focused element is the agent textbox and it is empty; then clicks the send arrow.
import { flowPage, sleep } from './lib.mjs';
import fs from 'fs';
const text = fs.readFileSync(process.argv[2], 'utf8').trim();
const { browser, page } = await flowPage();
// refuse when the Flow Agent toggle is off: a batch sent in direct mode becomes ONE x2 video (wasted, 2026-11-24)
const agent = await page.evaluate(() => [...document.querySelectorAll('button')].filter((b) => b.offsetParent && /flow agent/i.test(b.getAttribute('aria-label') || '')).map((b) => b.getAttribute('aria-pressed')));
const sidePanel = await page.evaluate(() => [...document.querySelectorAll('button')].some((b) => b.offsetParent && /^Agent settings$/.test(b.getAttribute('aria-label') || '')));   // side-panel agent: no toggle
if (!agent.includes('true') && !sidePanel) { console.log('Flow Agent is OFF (', JSON.stringify(agent), '), not sending'); process.exit(1); }
const h = await page.evaluateHandle(() => [...document.querySelectorAll('textarea,[contenteditable=true],div[role=textbox]')].filter((e) => e.offsetParent).pop());
const el = h.asElement(); if (!el) { console.log('no agent box'); process.exit(1); }
const focused = await page.evaluate((box) => { const a = document.activeElement; return !!a && (a === box || box.contains(a)); }, el);
if (!focused) { await el.focus(); await sleep(400); }   // focus via DOM (a mouse click could land on a tooltip/chip)
if (!(await page.evaluate((box) => { const a = document.activeElement; return !!a && (a === box || box.contains(a)); }, el))) { const b = await el.boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await sleep(600); }
const ok = await page.evaluate((box) => { const a = document.activeElement; return !!a && (a === box || box.contains(a)) && ((box.value ?? box.innerText) || '').trim() === ''; }, el);
if (!ok) { console.log('focus not in an EMPTY agent box, not typing'); process.exit(1); }
await page.evaluate((t) => document.execCommand('insertText', false, t), text); await sleep(1200);
const got = await page.evaluate((box) => ((box.value ?? box.innerText) || '').length, el);
if (got < text.length * 0.9) { console.log('text did not land in the box', got); process.exit(1); }
// 2026-12-04: the agent may still be busy with the previous batch (stop button instead of the arrow) → wait ≤10 min for an enabled arrow
let se = null; for (let w = 0; w < 120 && !se; w++) { const s = await page.evaluateHandle((box) => { let p = box; for (let i = 0; i < 8 && p; i++) { const bs = [...p.querySelectorAll('button')].filter((x) => x.offsetParent && !x.disabled && /arrow_forward/.test(x.innerText || '')); if (bs.length) return bs.pop(); p = p.parentElement; } return null; }, el); se = s.asElement(); if (!se) await sleep(5000); }
if (!se) { console.log('send button not found (agent busy 10 min) — text left in the box, click send by hand or _send_click.mjs'); process.exit(1); }
const sb = await se.boundingBox(); await page.mouse.click(sb.x + sb.width / 2, sb.y + sb.height / 2);
console.log('sent', text.length, 'chars'); browser.disconnect(); process.exit(0);
