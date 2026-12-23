// Uploads each episode's final video and notes PDFs to the Content Studio CMS and
// attaches them to the episode (video → videoHi, Hindi PDF → notesHi, English PDF → notes).
//
// Usage: CMS_KEY=… node scripts/cms_upload.mjs videos/history-story [--episode N]…
//
// Reads <dir>/cms_content.json for the show title and each episode's folder. Files:
//   <ep dir>/out/history-story-epN.mp4, <ep dir>/epN_notes_hi.pdf, <ep dir>/epN_notes_en.pdf
// Files of 4 MB or less go through /upload/inline; bigger ones through /upload, a PUT to the
// signed uploadUrl, then /upload/done. The key is never stored: pass it in CMS_KEY.
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const BASE = 'https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest';
const args = process.argv.slice(2);
const dir = args[0];
const key = process.env.CMS_KEY;
if (!dir || !key) { console.error('usage: CMS_KEY=… node scripts/cms_upload.mjs videos/<series> [--episode N]'); process.exit(1); }
const only = args.flatMap((a, i) => (a === '--episode' ? [Number(args[i + 1])] : []));
const content = JSON.parse(readFileSync(join(dir, 'cms_content.json'), 'utf8'));
const show = { title: content.show.title };
// File name of an episode's final video; `{n}` is the episode number.
const videoName = content.videoFile || 'history-story-ep{n}.mp4';

async function api(path, body) {
  const res = await fetch(`${BASE}/${path}`, { method: 'POST', headers: { 'x-cms-key': key, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const text = await res.text();
  if (!res.ok) throw new Error(`${path} ${res.status}: ${text.slice(0, 800)}`);
  return JSON.parse(text);
}

async function upload(file, type, episodeNo, field) {
  const name = file.split('/').pop();
  const size = statSync(file).size;
  const attach = { show, episodeNo, field };
  if (size <= 4 * 1024 * 1024) {
    const r = await api('upload/inline', { name, type, b64: readFileSync(file).toString('base64'), attach });
    return { name, size, field, reply: r };
  }
  const start = await api('upload', { name, type, attach });
  const put = await fetch(start.uploadUrl, { method: 'PUT', headers: { 'Content-Type': type }, body: readFileSync(file) });
  if (!put.ok) throw new Error(`PUT ${name} ${put.status}: ${(await put.text()).slice(0, 400)}`);
  const done = await api('upload/done', { uploadId: start.uploadId });
  return { name, size, field, reply: done };
}

for (const ep of content.episodes) {
  if (only.length && !only.includes(ep.no)) continue;
  const n = `ep${ep.no}`;
  const files = [
    [join(dir, ep.dir, 'out', videoName.replace('{n}', ep.no)), 'video/mp4', 'videoHi'],
    [join(dir, ep.dir, `${n}_notes_hi.pdf`), 'application/pdf', 'notesHi'],
    [join(dir, ep.dir, `${n}_notes_en.pdf`), 'application/pdf', 'notes'],
  ];
  for (const [file, type, field] of files) {
    const r = await upload(file, type, ep.no, field);
    const f = r.reply.file || {};
    console.log(`Ep ${ep.no} ${field.padEnd(7)} ${r.name} (${(r.size / 1e6).toFixed(1)} MB): ${JSON.stringify({ ok: r.reply.ok, attached: r.reply.attached ?? r.reply.attach, url: f.url, id: f.id ?? r.reply.uploadId }).slice(0, 400)}`);
    // The CMS episode list looks at `video`: point it at the same (Hindi) file.
    if (field === 'videoHi' && f.url) {
      await api('episode', { show, episode: { no: ep.no, video: f.url } });
      console.log(`Ep ${ep.no} video   → same file`);
    }
  }
}
