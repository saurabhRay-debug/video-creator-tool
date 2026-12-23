// Uploads an episode's B-roll to the Content Studio CMS: every scene still in <ep dir>/qa/
// (still_<t>.png, turned into a JPEG) and every contact sheet (g*.jpg / sheet_*.jpg).
// Each file is ADDED to the episode's B-roll list with attach { field: 'broll', t, scene, note }.
//
// Usage: CMS_KEY=… node scripts/cms_broll.mjs videos/<series> [--episode N]…
//
// The scene line comes from the episode's `scenes` map in <dir>/cms_content.json (beat ranges),
// matched through the episode's beats.json. The key is never stored: pass it in CMS_KEY.
import { mkdtempSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const BASE = 'https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest';
const args = process.argv.slice(2);
const dir = args[0];
const key = process.env.CMS_KEY;
if (!dir || !key) { console.error('usage: CMS_KEY=… node scripts/cms_broll.mjs videos/<series> [--episode N]'); process.exit(1); }
const only = args.flatMap((a, i) => (a === '--episode' ? [Number(args[i + 1])] : []));
const content = JSON.parse(readFileSync(join(dir, 'cms_content.json'), 'utf8'));
const show = { title: content.show.title };
const tmp = mkdtempSync(join(tmpdir(), 'broll-'));

async function api(path, body) {
  const res = await fetch(`${BASE}/${path}`, { method: 'POST', headers: { 'x-cms-key': key, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const text = await res.text();
  if (!res.ok) throw new Error(`${path} ${res.status}: ${text.slice(0, 600)}`);
  return JSON.parse(text);
}

for (const ep of content.episodes) {
  if (only.length && !only.includes(ep.no)) continue;
  const qa = join(dir, ep.dir, 'qa');
  const beats = JSON.parse(readFileSync(join(dir, ep.dir, 'beats.json'), 'utf8'));
  const sceneAt = (t) => {
    const b = beats.findLast((x) => t >= x.start)?.i ?? 1;
    for (const [range, text] of Object.entries(ep.scenes || {})) {
      const [a, z = a] = range.split('-').map(Number);
      if (b >= a && b <= z) return { beat: b, text };
    }
    return { beat: b, text: '' };
  };
  const files = readdirSync(qa);
  const stills = files.filter((f) => /^still_[\d.]+\.png$/.test(f)).sort((a, b) => parseFloat(a.slice(6)) - parseFloat(b.slice(6)));
  const sheets = files.filter((f) => /^(g\d+|sheet_\d+)\.jpg$/.test(f)).sort();
  let n = 0;
  for (const f of stills) {
    const t = parseFloat(f.slice(6));
    const jpg = join(tmp, `ep${ep.no}_${f.replace('.png', '.jpg')}`);
    const ff = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', join(qa, f), '-q:v', '3', jpg]);
    if (ff.status !== 0) throw new Error(`ffmpeg ${f}`);
    const { beat, text } = sceneAt(t);
    const name = `ep${ep.no}_scene_${String(t.toFixed(1)).padStart(5, '0')}s.jpg`;
    const r = await api('upload/inline', { name, type: 'image/jpeg', b64: readFileSync(jpg).toString('base64'), attach: { show, episodeNo: ep.no, field: 'broll', t, scene: `Beat ${beat}`, note: `Scene still at ${t.toFixed(1)} s. ${text}`.trim() } });
    n++;
    if (!r.ok) console.log(`Ep ${ep.no} ${name}: ${JSON.stringify(r).slice(0, 300)}`);
  }
  for (const f of sheets) {
    const file = join(qa, f);
    if (statSync(file).size > 4 * 1024 * 1024) continue;
    const r = await api('upload/inline', { name: `ep${ep.no}_broll_sheet_${f}`, type: 'image/jpeg', b64: readFileSync(file).toString('base64'), attach: { show, episodeNo: ep.no, field: 'broll', note: 'B-roll sheet: contact sheet of scene stills, in time order' } });
    n++;
    if (!r.ok) console.log(`Ep ${ep.no} ${f}: ${JSON.stringify(r).slice(0, 300)}`);
  }
  console.log(`Ep ${ep.no}: ${stills.length} scene stills + ${sheets.length} sheets uploaded as B-roll (${n} files)`);
}
