// Packs the video-remake toolkit (everything MASTER_PROMPT_VIDEO_REMAKE.md needs) into one zip
// and hosts it on the Content Studio CMS, in a draft show "Video Remake Toolkit":
//   show.notes      = the toolkit zip (the CMS signs a fresh download link every time it is shown)
//   show.skillFile  = MASTER_PROMPT_VIDEO_REMAKE.md (also claudePrompt)
// API keys can't publish or delete, so the show stays a draft and never reaches the app.
//
// Usage: node --env-file=.env scripts/cms_toolkit.mjs [--dry]   (--dry builds the zip only)
// Never packs .env, node_modules or rendered outputs.
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const BASE = process.env.CMS_BASE || 'https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest';
const SHOW = { title: 'Video Remake Toolkit' };
const dry = process.argv.includes('--dry');
const stage = 'out_toolkit/video-remake-toolkit';
const zip = 'out_toolkit/video-remake-toolkit.zip';

// What goes in: [path in the repo, keep only these file names (optional)]
const ITEMS = [
  ['MASTER_PROMPT_VIDEO_REMAKE.md'], ['VIDEO_LEARNINGS.md'], ['VIDEO_RULES.md'], ['SETUP.md'], ['env.example'],
  ['package.json'], ['package-lock.json'], ['render.mjs'], ['index.html'],
  ['engine'], ['scripts'], ['fonts'],
  ['thumbnails/space/thumbs.js'], ['thumbnails/space/index.html'], ['thumbnails/space/render.mjs'], ['thumbnails/space/fonts'],
  ['videos/space/series_plan.md'],
  ...['video.js', 'lines.json', 'voices.json', 'sfx_plan.json', 'music_plan.json', 'EPISODE.md'].map((f) => [`videos/space/ep7/${f}`]),
  ['videos/space/ep7/music'], ['videos/space/ep7/sfx'],
];

const README = `# Video Remake Toolkit

Everything the master prompt (MASTER_PROMPT_VIDEO_REMAKE.md) needs to turn raw footage into a finished video.

## Set up (once)
1. Install Node 24+, ffmpeg 8 (with libx264) and Google Chrome. SETUP.md has the details for Mac and Windows.
2. Unzip this folder, open a terminal in it and run: npm install
3. Copy env.example to .env and fill in your own keys: ELEVENLABS_API_KEY (voice, music, SFX), SMALLEST_API_KEY (transcripts), CMS_KEY (only if you push to the CMS). Never share or commit .env.
4. Open the folder in Claude Code, paste the master prompt and fill in its Job card.

## What is inside
- MASTER_PROMPT_VIDEO_REMAKE.md: the prompt (pipeline, all rules, QA, poster, job card)
- VIDEO_LEARNINGS.md, VIDEO_RULES.md: the owner's full do/don't rules
- render.mjs, index.html, engine/: the Canvas render engine (engine/space.js = the space kit with the background layers)
- scripts/: dialogue.mjs (voice), beats.mjs, mix.mjs, check_anchors.cjs, cut_windows.cjs, safe_grid.sh, and more
- fonts/: local fonts (headless Chrome can't see system fonts)
- videos/space/ep7/: the template episode (video.js, lines.json, voices.json, sfx_plan.json, music_plan.json, EPISODE.md), with the series music (music/) and sound pack (sfx/). Copy them into each new episode; don't regenerate them
- videos/space/series_plan.md: an example series recipe
- thumbnails/space/: the 2:3 poster template (thumbs.js + render.mjs + Anton font)

Built ${new Date().toISOString().slice(0, 10)}.
`;

rmSync('out_toolkit', { recursive: true, force: true });
mkdirSync(stage, { recursive: true });
for (const [p] of ITEMS) {
  if (!existsSync(p)) { console.warn(`skip (missing): ${p}`); continue; }
  mkdirSync(dirname(join(stage, p)), { recursive: true });
  cpSync(p, join(stage, p), { recursive: true, filter: (src) => !/(^|\/)(\.env|node_modules|\.DS_Store)(\/|$)/.test(src) });
}
writeFileSync(join(stage, 'README_TOOLKIT.md'), README);
execFileSync('zip', ['-qr', 'video-remake-toolkit.zip', 'video-remake-toolkit'], { cwd: 'out_toolkit' });
// Safety: the zip must not contain a key file.
const listing = execFileSync('unzip', ['-Z1', zip], { encoding: 'utf8' });
if (/(^|\/)\.env$/m.test(listing)) throw new Error('.env found in the zip, stopping');
const size = statSync(zip).size;
console.log(`built ${zip}: ${listing.trim().split('\n').length} entries, ${(size / 1e6).toFixed(1)} MB`);
if (dry) process.exit(0);

const key = process.env.CMS_KEY;
if (!key) { console.error('CMS_KEY missing: run with node --env-file=.env'); process.exit(1); }
async function api(path, body) {
  const res = await fetch(`${BASE}/${path}`, { method: body ? 'POST' : 'GET', headers: { 'x-cms-key': key, 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
  const text = await res.text();
  if (!res.ok) throw new Error(`${path} ${res.status}: ${text.slice(0, 800)}`);
  return JSON.parse(text);
}

const prompt = readFileSync('MASTER_PROMPT_VIDEO_REMAKE.md', 'utf8');
const pushed = await api('push', {
  show: {
    ...SHOW,
    titleHi: 'वीडियो रीमेक टूलकिट',
    type: 'vertical',
    desc: 'Internal toolkit, not a learning show. The notes file is the zip with the engine, scripts, fonts, music/SFX pack and templates; the skill file is the master prompt for remaking raw footage into a finished video.',
    descHi: 'अंदरूनी टूलकिट, कोई शो नहीं। Notes में पूरा zip है, skill file में master prompt।',
    videoStyle: 'See the skill file (MASTER_PROMPT_VIDEO_REMAKE.md).',
    skillFile: prompt,
    skillName: 'MASTER_PROMPT_VIDEO_REMAKE.md',
    claudePrompt: prompt,
  },
});
const showId = pushed.show?.id || pushed.id || pushed.showId;
console.log('show:', JSON.stringify(pushed).slice(0, 300));

const start = await api('upload', { name: 'video-remake-toolkit.zip', type: 'application/zip', attach: { show: SHOW, field: 'notes' } });
const put = await fetch(start.uploadUrl, { method: 'PUT', headers: { 'Content-Type': 'application/zip' }, body: readFileSync(zip) });
if (!put.ok) throw new Error(`PUT ${put.status}: ${(await put.text()).slice(0, 400)}`);
const done = await api('upload/done', { uploadId: start.uploadId });
console.log('upload:', JSON.stringify({ ok: done.ok, attached: done.attached ?? done.attach, url: done.file?.url }).slice(0, 400));

// Check: a fresh export gives a working signed link and the prompt.
const exp = await api(`export/${encodeURIComponent(showId || SHOW.title)}`);
const s = exp.show || exp;
const link = s.notes;
const head = link ? await fetch(link, { method: 'GET', headers: { Range: 'bytes=0-3' } }) : null;
console.log(`export: id ${s.id}, skillFile ${s.skillFile ? s.skillFile.length + ' chars' : 'missing'}, notes link ${head ? head.status : 'missing'}`);
