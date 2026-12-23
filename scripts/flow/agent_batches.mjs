// node scripts/flow/agent_batches.mjs <batch1.txt> [batch2.txt ...]
// Sends each text file to the Flow Agent (Agent mode must be on, "Confirm before generating: Always"),
// waits for the NEW "kick off these N video generations, costing X credits?" message that belongs to it,
// clicks that message's Approve, waits until the Agent says the generations are scheduled, then sends the next.
// Never sends anything else to the Agent (a stray message once made it move library items to the Bin).
// Max 24 items per Agent request; we use 14.
import { flowPage, sleep, human } from './lib.mjs';
import fs from 'fs';
const APPROVE_PENDING = process.argv.includes('--approve-pending');
const files = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const { browser, page } = await flowPage();
const body = () => page.evaluate(() => document.body.innerText);
const count = (t, re) => (t.match(re) || []).length;
const COST = /kick off these (\d+) (?:video |image )?generations?, costing (\d+) credits/g;
async function typeAndSend(text) {
  const box = await page.evaluateHandle(() => [...document.querySelectorAll('textarea,[contenteditable=true],div[role=textbox]')].filter((e) => e.offsetParent).pop());
  const el = box.asElement(); if (!el) throw new Error('agent prompt box not found');
  const b = await el.boundingBox(); await page.mouse.click(b.x + 30, b.y + b.height / 2); await human();
  await page.keyboard.down('Meta'); await page.keyboard.press('a'); await page.keyboard.up('Meta'); await page.keyboard.press('Backspace');
  await page.evaluate((t) => document.execCommand('insertText', false, t), text); await human(800, 1500);
  const go = await page.$('button[aria-label="Start generation"]'); const gb = await go.boundingBox();
  await page.mouse.click(gb.x + gb.width / 2, gb.y + gb.height / 2);
}
async function clickApprove() {
  const btn = await page.evaluateHandle(() => [...document.querySelectorAll('[role=radio][aria-label="Approve"]')].filter((e) => e.getAttribute('aria-disabled') !== 'true').pop());
  const be = btn.asElement(); if (!be) return false; const bb = await be.boundingBox(); await page.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); return true;
}
if (APPROVE_PENDING) { console.log('pending approve:', await clickApprove()); for (let i = 0; i < 40; i++) { await sleep(3000); if (!/\nStop\n/.test((await body()).slice(-1500))) break; } }
for (const f of files) {
  const text = fs.readFileSync(f, 'utf8');
  // wait until the Agent is idle (no Stop button)
  for (let i = 0; i < 120 && /\nStop\n|\nstop\n/.test(await body()); i++) await sleep(3000);
  const before = count(await body(), COST);
  await typeAndSend(text); console.log(new Date().toISOString().slice(11, 19), f, 'sent');
  let t = '', ok = false;
  for (let i = 0; i < 100; i++) {
    await sleep(3000); t = await body();
    if (/cannot process more than|reduce the request/i.test(t.slice(-1500))) { console.log(f, 'AGENT REFUSED:', t.slice(-400)); break; }
    if (count(t, COST) > before) { ok = true; break; }
  }
  if (!ok) { console.log(f, 'no new cost message, stopping'); break; }
  const last = [...t.matchAll(COST)].pop(); console.log(f, 'cost message:', last[0]);
  const btn = await page.evaluateHandle(() => [...document.querySelectorAll('[role=radio][aria-label="Approve"]')].filter((e) => e.getAttribute('aria-disabled') !== 'true').pop());
  const be = btn.asElement(); if (!be) { console.log(f, 'Approve button not found, stopping'); break; }
  await be.evaluate((e) => e.scrollIntoView({ block: 'center' })); await sleep(700);
  const bb = await be.boundingBox(); await page.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2);
  for (let i = 0; i < 60; i++) { await sleep(3000); const u = (await body()).slice(-1200); if (/scheduled|queue|generating|started/i.test(u) && !/\nStop\n/.test(u)) break; }
  console.log(new Date().toISOString().slice(11, 19), f, 'approved');
}
browser.disconnect(); process.exit(0);
