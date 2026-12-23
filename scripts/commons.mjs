// Searches Wikimedia Commons for pictures and downloads one with its licence.
//
// Usage:
//   node scripts/commons.mjs search "<query>" [n=8]           # print files, licence, size
//   node scripts/commons.mjs get <dir> <key> <File:Name>      # save <dir>/<key>.jpg (max 1400 px wide)
//
// `get` also appends the licence, author and source URL to <dir>/CREDITS.md,
// so every picture used on screen can be traced back.
import { spawnSync } from 'node:child_process';
import { appendFileSync, mkdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const UA = 'video-generations/0.1 (personal project; contact via github)';
const API = 'https://commons.wikimedia.org/w/api.php';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Same 429 handling as portraits.mjs: wait between calls, back off on 429.
async function api(params) {
  const url = `${API}?${new URLSearchParams({ format: 'json', ...params })}`;
  for (let attempt = 0; attempt < 4; attempt++) {
    await sleep(1200 + attempt * 4000);
    const res = await fetch(url, { headers: { 'User-Agent': UA } });
    if (res.status === 429) continue;
    if (!res.ok) throw new Error(`${res.status} for ${url}`);
    return res.json();
  }
  throw new Error(`still 429 after retries: ${url}`);
}

const strip = (html = '') => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().slice(0, 80);

const [cmd, ...rest] = process.argv.slice(2);

if (cmd === 'search') {
  const [q, n = 8] = rest;
  const j = await api({
    action: 'query', generator: 'search', gsrsearch: `${q} filetype:bitmap`, gsrnamespace: 6, gsrlimit: n,
    prop: 'imageinfo', iiprop: 'size|extmetadata',
  });
  for (const p of Object.values(j.query?.pages || {}).sort((a, b) => a.index - b.index)) {
    const ii = p.imageinfo?.[0] || {};
    const m = ii.extmetadata || {};
    console.log(`${p.title}\n   ${ii.width}x${ii.height} | ${m.LicenseShortName?.value} | ${strip(m.Artist?.value)} | ${strip(m.ImageDescription?.value)}`);
  }
} else if (cmd === 'get' && rest.length === 3) {
  const [dir, key, file] = rest;
  const j = await api({ action: 'query', titles: file, prop: 'imageinfo', iiprop: 'url|extmetadata|size', iiurlwidth: 1280 });
  const ii = Object.values(j.query.pages)[0].imageinfo?.[0];
  if (!ii) throw new Error(`not found: ${file}`);
  // A 1280 px thumbnail is enough for a 1080 px frame. Big originals get
  // 429 from upload.wikimedia.org after a few files in a row.
  const src = ii.thumburl || ii.url;
  let res;
  for (let attempt = 0; attempt < 5; attempt++) {
    res = await fetch(src, { headers: { 'User-Agent': UA } });
    if (res.status !== 429) break;
    await sleep(5000 + attempt * 8000);
  }
  if (!res.ok) throw new Error(`${res.status} downloading ${src}`);
  mkdirSync(dir, { recursive: true });
  // `ii.url` can carry query params, so take the extension from the path only.
  const raw = join(dir, `${key}.src.${new URL(src).pathname.split('.').pop().toLowerCase()}`);
  writeFileSync(raw, Buffer.from(await res.arrayBuffer()));
  const out = join(dir, `${key}.jpg`);
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', raw, '-vf', "scale='min(1400,iw)':-2", '-q:v', '3', out], { stdio: 'inherit' });
  if (r.status !== 0) process.exit(r.status);
  unlinkSync(raw);
  const m = ii.extmetadata || {};
  appendFileSync(join(dir, 'CREDITS.md'),
    `- \`${key}.jpg\`: ${file} · ${m.LicenseShortName?.value} · ${strip(m.Artist?.value)} · ${ii.descriptionurl}\n`);
  console.log(`saved ${out} (${ii.width}x${ii.height}) licence=${m.LicenseShortName?.value}`);
} else {
  console.log('usage: search "<query>" [n] | get <dir> <key> <File:Name>');
}
