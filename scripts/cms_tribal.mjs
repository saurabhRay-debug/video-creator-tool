// Pushes the Tribal Revolts show and one episode to the Content Studio CMS, with its files.
//
// Usage: CMS_KEY=… node scripts/cms_tribal.mjs <episodeNo> [--dry]
// Reads videos/tribal-revolts/cms_content.json (show), epN/cms_episode.json (episode, built by
// epN/cms_build.mjs), and uploads: out/tribal-revolts-epN_hi.mp4 (videoHi + video + masterVideo),
// epN_notes_en.pdf (notes), epN_notes_hi.pdf (notesHi), epN_script.md (scriptFile), epN_scenes.md
// (scenesFile), thumbs/thumb_epN_en|hi.jpg (thumbUrl, thumbHi). The skill file and the series master file (series_plan.md) go on the show.
// The key is never stored: pass it in CMS_KEY.
import { existsSync, readFileSync, statSync } from 'node:fs';

const BASE = 'https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest';
const key = process.env.CMS_KEY, no = Number(process.argv[2]), dry = process.argv.includes('--dry');
if (!key || !no) { console.error('usage: CMS_KEY=… node scripts/cms_tribal.mjs <episodeNo> [--dry]'); process.exit(1); }
const S = 'videos/tribal-revolts/', E = `${S}ep${no}/`;
const H = { 'x-cms-key': key, 'Content-Type': 'application/json' };
async function api(method, path, body) {
  const res = await fetch(`${BASE}/${path}`, { method, headers: H, body: body ? JSON.stringify(dry && method === 'POST' && !path.startsWith('upload') ? { ...body, dryRun: true } : body) : undefined });
  const text = await res.text();
  console.log(`${method} ${path} ${res.status}: ${text.slice(0, 600)}`);
  if (!res.ok) throw new Error(`${path} failed`);
  try { return JSON.parse(text); } catch { return {}; }
}
const content = JSON.parse(readFileSync(`${S}cms_content.json`, 'utf8'));
const title = content.show.title;
await api('GET', 'ping');
const show = { ...content.show, skillFile: readFileSync('.claude/skills/tribal-revolt-episode/SKILL.md', 'utf8'), skillName: 'tribal-revolt-episode/SKILL.md', claudePrompt: readFileSync(`${S}series_plan.md`, 'utf8') };
await api('POST', 'push', { show });
const episode = JSON.parse(readFileSync(`${E}cms_episode.json`, 'utf8'));
await api('POST', 'episode', { show: { title }, episode });
if (dry) process.exit(0);

async function upload(file, name, type, field) {
  const attach = field ? { show: { title }, episodeNo: no, field } : undefined;
  if (statSync(file).size <= 4 * 1024 * 1024) return api('POST', 'upload/inline', { name, type, b64: readFileSync(file).toString('base64'), attach });
  const start = await api('POST', 'upload', { name, type, attach });
  const put = await fetch(start.uploadUrl, { method: 'PUT', headers: { 'Content-Type': type }, body: readFileSync(file) });
  console.log(`PUT ${name} ${put.status}`);
  if (!put.ok) throw new Error(`PUT ${name} failed`);
  return api('POST', 'upload/done', { uploadId: start.uploadId });
}
const vid = await upload(`${E}out/tribal-revolts-ep${no}_hi.mp4`, `tribal-revolts-ep${no}-full.mp4`, 'video/mp4', 'videoHi');
const url = vid.file?.url ?? vid.url;
if (url) await api('POST', 'episode', { show: { title }, episode: { no, video: url, masterVideo: url } });
await upload(`${E}ep${no}_notes_en.pdf`, `ep${no}_notes_en.pdf`, 'application/pdf', 'notes');
await upload(`${E}ep${no}_notes_hi.pdf`, `ep${no}_notes_hi.pdf`, 'application/pdf', 'notesHi');
await upload(`${E}ep${no}_script.md`, `ep${no}_script.md`, 'text/plain', 'scriptFile');
await upload(`${E}ep${no}_scenes.md`, `tribal-revolts-ep${no}-scenes.md`, 'text/plain', 'scenesFile');
// thumbnails (videos/tribal-revolts/thumbs, 1280×720) on the episode
for (const [lang, field] of [['en', 'thumbUrl'], ['hi', 'thumbHi']]) {
  const f = `${S}thumbs/thumb_ep${no}_${lang}.jpg`;
  if (existsSync(f)) await upload(f, `tribal-revolts-ep${no}-thumb-${lang}.jpg`, 'image/jpeg', field);
}
console.log('done');
