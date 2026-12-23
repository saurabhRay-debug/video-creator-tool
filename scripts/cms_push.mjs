// Pushes a series to the Content Studio CMS ingest API.
//
// Usage: CMS_KEY=… node scripts/cms_push.mjs videos/history-story [--dry] [--show] [--episode N]…
//   --show        push the show (from cms_content.json, with the skill file attached)
//   --episode N   push episode N (repeatable); with neither flag, pushes the show and every episode
//   --dry         send dryRun: true (validate only, nothing saved)
//
// Reads <dir>/cms_content.json: { show: {...}, episodes: [{ no, dir, scenes?, ...fields }], and optional
// series settings: skill (path of the skill file attached to the show), speakers (id → name),
// vo (speaker ids that are voice-over), exams }. `scenes` maps "a-b" beat ranges to a scene line.
// Each episode's script is built from <dir>/<ep dir>/lines.json + beats.json (time, dialogue,
// speaker) and its video.js (the "// ---- Beat n: … ----" section comment as the scene, and the
// headline / label strings of the shots in that beat as the on-screen text).
// The key is never stored: pass it in CMS_KEY.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { scriptBuilder } from './cms_script.mjs';

const BASE = 'https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest';
const args = process.argv.slice(2);
const dir = args[0];
const key = process.env.CMS_KEY;
if (!dir || !key) { console.error('usage: CMS_KEY=… node scripts/cms_push.mjs videos/<series> [--dry] [--show] [--episode N]'); process.exit(1); }
const dry = args.includes('--dry');
const onlyShow = args.includes('--show');
const eps = args.flatMap((a, i) => (a === '--episode' ? [Number(args[i + 1])] : []));
const all = !onlyShow && !eps.length;

const content = JSON.parse(readFileSync(join(dir, 'cms_content.json'), 'utf8'));
const SPEAKER = { narrator: 'Narrator', rishi: 'Rishi', chief: 'Tribal chief', persian: 'Persian trader', traveller: 'Foreign traveller', quizhost: 'Quiz host', smith: 'V. A. Smith', bali: 'King Bali', ...content.speakers };
const VO = new Set(content.vo || ['narrator', 'quizhost']);
const SKILL = content.skill || '.claude/skills/history-episode/SKILL.md';
const EXAMS = content.exams || ['UPSC CSE', 'State PSC', 'SSC'];
const buildScript = scriptBuilder(dir, SPEAKER, VO);


async function post(path, body) {
  const res = await fetch(`${BASE}/${path}`, { method: 'POST', headers: { 'x-cms-key': key, 'Content-Type': 'application/json' }, body: JSON.stringify(dry ? { ...body, dryRun: true } : body) });
  const text = await res.text();
  console.log(`${path} ${res.status}: ${text.slice(0, 1500)}`);
  if (!res.ok) process.exitCode = 1;
}

if (all || onlyShow) {
  const show = { ...content.show, skillFile: readFileSync(SKILL, 'utf8'), skillName: SKILL.split('/skills/')[1] };
  await post('push', { show });
}
for (const ep of content.episodes) {
  if (!all && !eps.includes(ep.no)) continue;
  const { dir: epDir, scenes, make, ...fields } = ep;
  const episode = { ...fields, exams: EXAMS, script: buildScript(epDir, scenes) };
  await post('episode', { show: { title: content.show.title }, episode });
}
