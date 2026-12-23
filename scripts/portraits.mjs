// Looks up the main image of Wikipedia articles and reports its licence.
//
// Usage:
//   node scripts/portraits.mjs list                     # print candidates and licences
//   node scripts/portraits.mjs get <key> <File:Name>    # download one file to assets/portraits/<key>.<ext>
//
// Only files whose licence is public domain should be used. The `list` output
// shows the licence, artist and date so a person can check before `get`.
import { mkdirSync, writeFileSync } from 'node:fs';

const UA = 'video-generations/0.1 (personal project; contact via github)';
const API = 'https://en.wikipedia.org/w/api.php';

const PEOPLE = {
  tatya: 'Tatya Tope',
  hazrat: 'Begum Hazrat Mahal',
  rani: 'Rani of Jhansi',
  kunwar: 'Kunwar Singh',
  khanbahadur: 'Khan Bahadur Khan',
  rose: 'Hugh Rose, 1st Baron Strathnairn',
  hodson: 'William Stephen Raikes Hodson',
  canning: 'Charles Canning, 1st Earl Canning',
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Wikipedia answers 429 when calls come too fast. We wait 1.5 s between
// calls and retry a 429 a few times with a longer wait.
async function api(params) {
  const url = `${API}?${new URLSearchParams({ format: 'json', ...params })}`;
  for (let attempt = 0; attempt < 4; attempt++) {
    await sleep(1500 + attempt * 4000);
    const res = await fetch(url, { headers: { 'User-Agent': UA } });
    if (res.status === 429) continue;
    if (!res.ok) throw new Error(`${res.status} for ${url}`);
    return res.json();
  }
  throw new Error(`still 429 after retries: ${url}`);
}

function strip(html = '') {
  return html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().slice(0, 90);
}

async function info(file) {
  const j = await api({ action: 'query', titles: file, prop: 'imageinfo', iiprop: 'url|extmetadata|size' });
  const page = Object.values(j.query.pages)[0];
  return page.imageinfo?.[0];
}

const [cmd, key, file] = process.argv.slice(2);

if (cmd === 'list') {
  for (const [k, title] of Object.entries(PEOPLE)) {
    const j = await api({ action: 'query', titles: title, prop: 'pageimages', piprop: 'name', redirects: 1 });
    const name = Object.values(j.query.pages)[0].pageimage;
    if (!name) {
      console.log(`${k.padEnd(12)} (no image)`);
      continue;
    }
    const ii = await info(`File:${name}`);
    const m = ii?.extmetadata || {};
    console.log(
      `${k.padEnd(12)} File:${name}\n` +
        `${''.padEnd(12)} licence=${m.LicenseShortName?.value} | date=${strip(m.DateTimeOriginal?.value)} | artist=${strip(m.Artist?.value)} | ${ii?.width}x${ii?.height}`,
    );
  }
} else if (cmd === 'get' && key && file) {
  const ii = await info(file);
  if (!ii) throw new Error(`not found: ${file}`);
  // `ii.url` can carry tracking query params, so take the extension from the path only.
  const ext = new URL(ii.url).pathname.split('.').pop().toLowerCase();
  const res = await fetch(ii.url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`${res.status} downloading ${ii.url}`);
  mkdirSync('assets/portraits', { recursive: true });
  const out = `assets/portraits/${key}.${ext}`;
  writeFileSync(out, Buffer.from(await res.arrayBuffer()));
  console.log(`saved ${out} (${ii.width}x${ii.height}) licence=${ii.extmetadata?.LicenseShortName?.value}`);
} else {
  console.log('usage: list | get <key> <File:Name>');
}
