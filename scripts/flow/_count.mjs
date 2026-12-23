// node scripts/flow/_count.mjs — Batch view: ids present + which [ID] rows say Failed (read only).
import { flowPage } from './lib.mjs';
const { browser, page } = await flowPage();
const t = await page.evaluate(() => document.body.innerText);
const parts = t.split(/(?=\[[A-Z]\d\d\])/); const failed = [];
for (let i = 0; i < parts.length; i++) { const m = parts[i].match(/^\[([A-Z]\d\d)\]/); if (m && /Failed/.test((parts[i - 1] || '').slice(-400) + parts[i].slice(0, 400))) failed.push(m[1]); }
const all = [...new Set(t.match(/\[[A-Z]\d\d\]/g) || [])];
console.log('rows', all.length, 'failed-near', failed.join(' ')); const i = t.indexOf('Failed'); console.log(JSON.stringify(t.slice(Math.max(0, i - 300), i + 100))); browser.disconnect();
