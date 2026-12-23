// Pushes "Rules of Grammar" (videos/english-grammar) to the Content Studio CMS: the show (30
// episode titles and descriptions, series plan as the Claude prompt, posters) and every built
// episode (details, script rows, video as videoHi + video + masterVideo, posters, scriptFile,
// subtitles through the video-uploads service with generateSubtitle).
//
// Usage: node videos/english-grammar/cms_build.mjs && node --env-file=.env scripts/cms_grammar.mjs [--dry] [--eps 1,2]
// The key comes from CMS_KEY and is never stored.
import { existsSync, readFileSync, statSync } from 'node:fs';

const BASE = 'https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest';
const key = process.env.CMS_KEY, dry = process.argv.includes('--dry');
if (!key) { console.error('usage: node --env-file=.env scripts/cms_grammar.mjs [--dry]'); process.exit(1); }
const S = 'videos/english-grammar/', T = 'thumbnails/grammar/out/';
const H = { 'x-cms-key': key, 'Content-Type': 'application/json' };
async function api(method, path, body, soft = false) {
  const res = await fetch(`${BASE}/${path}`, { method, headers: H, body: body ? JSON.stringify(dry && method === 'POST' ? { ...body, dryRun: true } : body) : undefined });
  const text = await res.text();
  console.log(`${method} ${path} ${res.status}: ${text.slice(0, 400)}`);
  if (!res.ok && !soft) throw new Error(`${path} failed`);
  try { return { ok: res.ok, ...JSON.parse(text) }; } catch { return { ok: res.ok }; }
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
  await api('POST', 'episode', { show: { title }, episode: e });
}
if (dry) process.exit(0);

async function upload(file, name, type, attach) {
  if (attach && statSync(file).size <= 4 * 1024 * 1024) return api('POST', 'upload/inline', { name, type, b64: readFileSync(file).toString('base64'), attach });
  const start = await api('POST', 'upload', attach ? { name, type, attach } : { name, type });
  const put = await fetch(start.uploadUrl, { method: 'PUT', headers: { 'Content-Type': type }, body: readFileSync(file) });
  console.log(`PUT ${name} ${put.status}`);
  if (!put.ok) throw new Error(`PUT ${name} failed`);
  return { ...(await api('POST', 'upload/done', { uploadId: start.uploadId })), uploadId: start.uploadId };
}
await upload(`${T}grammar-show-en.jpg`, 'grammar-show-thumb-en.jpg', 'image/jpeg', { show: { title }, field: 'thumb' });
await upload(`${T}grammar-show-hi.jpg`, 'grammar-show-thumb-hi.jpg', 'image/jpeg', { show: { title }, field: 'thumbHi' });
for (const n of eps) {
  const ep = (field) => ({ show: { title }, episodeNo: n, field });
  const mp4 = `${S}ep${n}/out/english-grammar-ep${n}.mp4`;
  const vid = await upload(mp4, `english-grammar-ep${n}-full.mp4`, 'video/mp4', ep('videoHi'));
  const url = vid.file?.url ?? vid.url;
  if (!url) throw new Error(`ep${n}: no video url returned`);
  await api('POST', 'episode', { show: { title }, episode: { no: n, video: url, masterVideo: url } });
  await upload(`${T}grammar-ep${n}-en.jpg`, `grammar-ep${n}-thumb-en.jpg`, 'image/jpeg', ep('thumbUrl'));
  await upload(`${T}grammar-ep${n}-hi.jpg`, `grammar-ep${n}-thumb-hi.jpg`, 'image/jpeg', ep('thumbHi'));
  await upload(`${S}ep${n}/ep${n}_script.md`, `english-grammar-ep${n}-script.md`, 'text/plain', ep('scriptFile'));
  // subtitles: the CMS video-uploads service makes Hindi + English subtitles (Admin/Ops keys only)
  const raw = await upload(mp4, `english-grammar-ep${n}-subs.mp4`, 'video/mp4', null);
  await api('POST', 'shorts/video-uploads', { uploadId: raw.uploadId, label: `Rules of Grammar · Ep ${n} · ${content.episodes[n - 1].titleEn}`, options: { quality: 'high', generateThumbnails: true, generatePreview: true, generateSubtitle: true } }, true);
  console.log(`ep${n} done`);
}
console.log('done');
