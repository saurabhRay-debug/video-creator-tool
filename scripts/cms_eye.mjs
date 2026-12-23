// Pushes the Eye series to the Content Studio CMS: the show (with all 13 episode titles and
// descriptions, the series plan as the Claude prompt, show posters) and every built episode
// (details, script, video, thumbnails, script file).
//
// Usage: node videos/eye-ch10/cms_build.mjs && node --env-file=.env scripts/cms_eye.mjs [--dry] [--eps 1,2,5]
// Without --eps every episode with an epN/cms_episode.json is pushed.
// The key comes from CMS_KEY and is never stored.
import { existsSync, readFileSync, statSync } from 'node:fs';

const BASE = 'https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest';
const key = process.env.CMS_KEY, dry = process.argv.includes('--dry');
if (!key) { console.error('usage: node --env-file=.env scripts/cms_eye.mjs [--dry]'); process.exit(1); }
const S = 'videos/eye-ch10/', T = 'thumbnails/eye/out/';
const H = { 'x-cms-key': key, 'Content-Type': 'application/json' };
async function api(method, path, body) {
  const res = await fetch(`${BASE}/${path}`, { method, headers: H, body: body ? JSON.stringify(dry && method === 'POST' ? { ...body, dryRun: true } : body) : undefined });
  const text = await res.text();
  console.log(`${method} ${path} ${res.status}: ${text.slice(0, 500)}`);
  if (!res.ok) throw new Error(`${path} failed`);
  try { return JSON.parse(text); } catch { return {}; }
}
const content = JSON.parse(readFileSync(`${S}cms_content.json`, 'utf8'));
const title = content.show.title;
await api('GET', 'ping');
await api('POST', 'push', { show: content.show, episodes: content.episodes });
const ai = process.argv.indexOf('--eps');
const eps = ai > 0 ? process.argv[ai + 1].split(',').map(Number) : content.episodes.map((e) => e.no).filter((n) => existsSync(`${S}ep${n}/cms_episode.json`));
console.log('episodes:', eps.join(', '));
for (const n of eps) {
  const e = JSON.parse(readFileSync(`${S}ep${n}/cms_episode.json`, 'utf8'));
  const thumbTitle = JSON.parse(readFileSync(`${S}ep${n}/cms_meta.json`, 'utf8')).thumb.en.map(([t]) => t).join(' ');
  await api('POST', 'episode', { show: { title }, episode: { ...e, thumbTitle, thumbLang: 'en' } });
}
if (dry) process.exit(0);
// --meta: details + script rows were pushed above; re-send only the script files (no video or posters)
const metaOnly = process.argv.includes('--meta');

async function upload(file, name, type, attach) {
  if (statSync(file).size <= 4 * 1024 * 1024) return api('POST', 'upload/inline', { name, type, b64: readFileSync(file).toString('base64'), attach });
  const start = await api('POST', 'upload', { name, type, attach });
  const put = await fetch(start.uploadUrl, { method: 'PUT', headers: { 'Content-Type': type }, body: readFileSync(file) });
  console.log(`PUT ${name} ${put.status}`);
  if (!put.ok) throw new Error(`PUT ${name} failed`);
  return api('POST', 'upload/done', { uploadId: start.uploadId });
}
// show posters
if (!metaOnly) await upload(`${T}eye-show-en.jpg`, 'eye-show-thumb-en.jpg', 'image/jpeg', { show: { title }, field: 'thumb' });
if (!metaOnly) await upload(`${T}eye-show-hi.jpg`, 'eye-show-thumb-hi.jpg', 'image/jpeg', { show: { title }, field: 'thumbHi' });
for (const n of eps) {
  const ep = (field) => ({ show: { title }, episodeNo: n, field });
  // video: Hindi narration → videoHi, the same file as video and masterVideo
  if (!metaOnly) {
  const vid = await upload(`${S}ep${n}/out/eye-ch10-ep${n}.mp4`, `eye-ch10-ep${n}-full.mp4`, 'video/mp4', ep('videoHi'));
  const url = vid.file?.url ?? vid.url;
  if (!url) throw new Error(`ep${n}: no video url returned`);
  await api('POST', 'episode', { show: { title }, episode: { no: n, video: url, masterVideo: url } });
  await upload(`${T}eye-ep${n}-en.jpg`, `eye-ep${n}-thumb-en.jpg`, 'image/jpeg', ep('thumbUrl'));
  await upload(`${T}eye-ep${n}-hi.jpg`, `eye-ep${n}-thumb-hi.jpg`, 'image/jpeg', ep('thumbHi'));
  }
  const md = `${S}ep${n}/ep${n}_script.md`;
  try { await upload(md, `eye-ch10-ep${n}-script.md`, 'text/markdown', ep('scriptFile')); }
  catch { await upload(md, `eye-ch10-ep${n}-script.md`, 'text/plain', ep('scriptFile')); }
  console.log(`ep${n} done`);
}
console.log('done');
