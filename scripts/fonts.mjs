// Downloads Google Fonts as local .woff2 files and writes fonts/fonts.css.
//
// Usage: node scripts/fonts.mjs
// Headless Chrome does not see system fonts reliably, so every font the
// video uses must be served from fonts/ (see prompt.md rule 7).
import { mkdirSync, writeFileSync } from 'node:fs';

const FAMILIES = ['Rozha One', 'Noto Sans Devanagari:wght@500;700;800', 'Baloo 2:wght@500;600;700;800', 'Kalam:wght@400;700'];
// Google only sends woff2 to browsers it knows, so we send a Chrome user agent.
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';

mkdirSync('fonts', { recursive: true });
const q = FAMILIES.map((f) => `family=${encodeURIComponent(f).replace(/%20/g, '+')}`).join('&');
const css = await (await fetch(`https://fonts.googleapis.com/css2?${q}&display=block`, { headers: { 'User-Agent': UA } })).text();

// Each @font-face points at a remote file. We download every file and point
// the rule at the local copy instead.
let n = 0;
const urls = [...new Set(css.match(/https:\/\/fonts\.gstatic\.com\/[^)]+\.woff2/g) || [])];
let local = css;
for (const url of urls) {
  const name = `f${String(n++).padStart(2, '0')}_${url.split('/').pop()}`;
  const buf = Buffer.from(await (await fetch(url)).arrayBuffer());
  writeFileSync(`fonts/${name}`, buf);
  local = local.split(url).join(`./${name}`);
}
writeFileSync('fonts/fonts.css', local);
console.log(`wrote fonts/fonts.css with ${urls.length} files`);
