// Real text-to-video clips for the cinematic slots of an episode (MiniMax H3).
//
// Usage: node --env-file=.env scripts/minimax_t2v.mjs <epDir> [--only C01,C04] [--retake C05] [--cap 15]
//
// Reads  <epDir>/cinematic.json (scripts/ep_cinematic.mjs): one prompt per shot.
// Writes <epDir>/clips/<id>.mp4 and <epDir>/clips/log.json (task, seconds, cost).
// A clip that exists is skipped; --retake <ids> makes a new take (the old one is
// kept as <id>_take<n>.mp4). Stops before the total cost would pass --cap (USD).
// The clip's own audio is never used: every voice comes from ElevenLabs.
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const API = 'https://api.minimax.io';
const MODEL = 'MiniMax-H3-Highspeed', PER_SECOND = 0.06;
const key = process.env.MINIMAX_API_KEY;
const dir = process.argv[2];
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
if (!key || !dir) fail('usage: node --env-file=.env scripts/minimax_t2v.mjs <epDir> [--only ids] [--retake ids] [--cap usd]');
const only = arg('--only')?.split(','), retake = arg('--retake')?.split(',') ?? [], cap = Number(arg('--cap') ?? 15);

const { shots } = JSON.parse(readFileSync(join(dir, 'cinematic.json'), 'utf8'));
const out = join(dir, 'clips'); mkdirSync(out, { recursive: true });
const logF = join(out, 'log.json');
const log = existsSync(logF) ? JSON.parse(readFileSync(logF, 'utf8')) : { model: MODEL, clips: [] };
const spent = () => log.clips.reduce((a, c) => a + (c.cost ?? 0), 0);
const save = () => writeFileSync(logF, JSON.stringify(log, null, 1));

// The team prompt quotes the Hindi line; the clip only needs the face talking (no captions).
const prompt = (s) => s.prompt
  .replace(/ The [^.]*? looks into the scene, face to camera, and says[^"]*"[^"]*"(\s*\(English version line: "[^"]*"\))?/,
    ' The speaker talks, with natural mouth movement, face turned to the camera and clearly lit.')
  .replace(/ Length: [^.]*\.$/, '')
  + ' No on-screen text, no subtitles, no captions, no logos, no watermark.';

const todo = shots.filter((s) => (!only || only.includes(s.id)) && (retake.includes(s.id) || !existsSync(join(out, `${s.id}.mp4`))));
const head = { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
const tasks = [];
for (const s of todo) {
  const duration = Math.min(15, Math.max(4, Math.ceil(s.hi.dur)));
  if (spent() + tasks.reduce((a, t) => a + t.duration * PER_SECOND, 0) + duration * PER_SECOND > cap) { console.log(`cap $${cap} reached, ${s.id} and later not sent`); break; }
  const body = { model: MODEL, content: [{ type: 'text', text: prompt(s) }], resolution: '768P', duration, ratio: '16:9' };
  const res = await fetch(`${API}/v2/video_generation`, { method: 'POST', headers: head, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.task_id) { console.log(`${s.id}: create failed ${res.status} ${JSON.stringify(data).slice(0, 300)}`); continue; }
  tasks.push({ id: s.id, task: data.task_id, duration, t0: Date.now() });
  console.log(`${s.id}: queued ${duration} s (task ${data.task_id})`);
  await new Promise((r) => setTimeout(r, 400));
}

while (tasks.some((t) => !t.done)) {
  await new Promise((r) => setTimeout(r, 20000));
  for (const t of tasks.filter((x) => !x.done)) {
    const res = await fetch(`${API}/v2/query/video_generation/${t.task}`, { headers: head }).catch(() => null);
    const task = res?.ok ? (await res.json()).task : null;
    if (!task || task.status === 'queued' || task.status === 'running') continue;
    t.done = true;
    if (task.status !== 'succeeded') { console.log(`${t.id}: ${task.status} ${JSON.stringify(task.error ?? {})}`); log.clips.push({ id: t.id, task: t.task, status: task.status, error: task.error, cost: 0 }); save(); continue; }
    const f = join(out, `${t.id}.mp4`);
    if (existsSync(f)) { let n = 1; while (existsSync(join(out, `${t.id}_take${n}.mp4`))) n++; renameSync(f, join(out, `${t.id}_take${n}.mp4`)); }
    const vid = await fetch(task.content.url);
    writeFileSync(f, Buffer.from(await vid.arrayBuffer()));
    const sec = task.usage?.output_seconds ?? t.duration;
    log.clips.push({ id: t.id, task: t.task, status: 'succeeded', seconds: sec, cost: +(sec * PER_SECOND).toFixed(3), minutes: +((Date.now() - t.t0) / 60000).toFixed(1), usage: task.usage });
    save();
    console.log(`${t.id}: done in ${((Date.now() - t.t0) / 60000).toFixed(1)} min, ${sec} s, total spent $${spent().toFixed(2)}`);
  }
}
console.log(`all done: ${tasks.length} clips this run, total spent $${spent().toFixed(2)}`);

function fail(msg) { console.error(msg); process.exit(1); }
