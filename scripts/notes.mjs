// Study notes as a PDF: a 2–3 page A4 revision sheet (two columns of cards, big type).
//
// Usage: node scripts/notes.mjs videos/<slug> [out-name] [in-file]
//
// Reads  <dir>/<in-file>    the body of the notes (plain HTML using the classes below),
//                           default notes.html
// Writes <dir>/<out-name>.pdf (default notes.pdf)
// Each episode gets two: notes.html -> epN_notes_hi.pdf, notes_en.html -> epN_notes_en.pdf.
// Never name the source book in the notes (copyright).
//
// Classes: .band (title strip with .nums), .grid of .card (h3 > span number), .card.wide,
// .row > .m (a numbered row), .hl (highlight), .card.key, .card.trick, .quiz.
//
// Illustrations are video stills: <img src="qa/still_24.00.png">. Each one is cropped
// (the header bar and progress bar of the frame are cut off), turned into a JPEG under
// <dir>/notes_img/ so the PDF stays small, and the src is rewritten to it.
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer';

const dir = process.argv[2];
const name = process.argv[3] || 'notes';
const input = process.argv[4] || 'notes.html';
const lang = /_en\.html$/.test(input) ? 'en' : 'hi';
if (!dir) { console.error('usage: node scripts/notes.mjs videos/<slug> [out-name] [in-file]'); process.exit(1); }
const root = resolve('.');

let body = readFileSync(join(dir, input), 'utf8');
mkdirSync(join(dir, 'notes_img'), { recursive: true });
body = body.replace(/src="qa\/(still_[\d.]+)\.png"/g, (m, still) => {
  const out = join(dir, 'notes_img', `${still}.jpg`);
  if (!existsSync(out)) {
    const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', join(dir, 'qa', `${still}.png`), '-vf', 'crop=iw:ih-110:0:110,scale=1400:-1', '-q:v', '3', out]);
    if (r.status) { console.error(r.stderr.toString()); process.exit(1); }
  }
  return `src="notes_img/${still}.jpg"`;
});

const CSS = `
@page { size: A4; margin: 12mm 12mm 15mm; }
* { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; font-family: 'Noto Sans Devanagari', sans-serif; font-weight: 500; font-size: 20px; line-height: 1.5; color: #1E2A2A; background: #fff; }
b { font-weight: 800; }
.band { background: #0F5E5A; color: #fff; border-radius: 16px; padding: 16px 22px; display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 14px; }
.band h1 { margin: 0; font-size: 46px; font-weight: 800; line-height: 1.1; }
.band .k { font-size: 17px; opacity: 0.85; }
.band .nums { display: flex; gap: 10px; flex: none; }
.band .nums div { background: rgba(255,255,255,0.14); border-radius: 12px; padding: 4px 12px; text-align: center; }
.band .nums .v { font-size: 28px; font-weight: 800; line-height: 1.15; color: #FFE08A; }
.band .nums .l { font-size: 14px; }
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.card { border: 2px solid #CFE3E1; border-radius: 14px; padding: 10px 16px 12px; break-inside: avoid; }
.card h3 { margin: 0 0 6px; font-size: 23px; font-weight: 800; color: #0F5E5A; display: flex; align-items: center; gap: 8px; line-height: 1.25; }
.card h3 span { background: #0F5E5A; color: #fff; border-radius: 50%; width: 30px; height: 30px; font-size: 17px; display: inline-grid; place-items: center; flex: none; }
.card ul { margin: 0; padding-left: 22px; } .card li { margin: 3px 0; }
.card.wide { grid-column: span 2; }
.card img { width: 100%; border-radius: 10px; display: block; margin-top: 8px; }
.row { display: flex; gap: 8px; margin: 4px 0; align-items: baseline; }
.row .m { flex: none; min-width: 46px; padding: 0 6px; height: 34px; border-radius: 9px; background: #E6F2F1; color: #0F5E5A; font-weight: 800; font-size: 20px; display: grid; place-items: center; }
.hl { background: #FFF1B8; padding: 0 4px; border-radius: 4px; font-weight: 800; }
.key { background: #FFF6D6; border: 2px solid #F2C94C; }
.key h3 { color: #8A6100; } .key h3 span { background: #8A6100; }
.small { font-size: 17px; }
.trick { background: #0F5E5A; color: #fff; border-color: #0F5E5A; font-size: 23px; font-weight: 700; }
.trick h3 { color: #FFE08A; } .trick h3 span { background: #FFE08A; color: #0F5E5A; }
.trick .how { font-size: 17px; font-weight: 500; opacity: 0.9; margin-top: 4px; }
.quiz { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 20px; font-size: 19px; }
.quiz i { font-style: normal; font-weight: 800; color: #0F5E5A; }
table { width: 100%; border-collapse: collapse; font-size: 19px; }
td, th { border-bottom: 1.5px solid #E1EEEC; padding: 4px 6px; text-align: left; }
th { color: #0F5E5A; }
`;

const html = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8">
<base href="${pathToFileURL(resolve(dir)).href}/">
<link rel="stylesheet" href="${pathToFileURL(join(root, 'fonts', 'fonts.css')).href}">
<style>${CSS}</style></head><body>${body}</body></html>`;
const tmp = join(dir, `notes_render_${lang}.html`);
writeFileSync(tmp, html);

const browser = await puppeteer.launch({ headless: true, args: ['--allow-file-access-from-files'] });
try {
  const page = await browser.newPage();
  await page.goto(pathToFileURL(resolve(tmp)).href, { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);
  const out = join(dir, `${name}.pdf`);
  await page.pdf({
    path: out, format: 'A4', printBackground: true, preferCSSPageSize: true,
    displayHeaderFooter: true, headerTemplate: '<span></span>',
    footerTemplate: '<div style="width:100%;font-size:10px;color:#8A9896;text-align:center;font-family:sans-serif"><span class="pageNumber"></span> / <span class="totalPages"></span></div>',
  });
  const pages = (readFileSync(out, 'latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
  console.log(`wrote ${out} (${pages} pages)`);
} finally {
  await browser.close();
  unlinkSync(tmp);
}
