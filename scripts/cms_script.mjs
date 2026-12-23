// Builds an episode's timed script for the CMS: [{ t, d, s, shot, type, sp }].
// Shared by scripts/cms_push.mjs and scripts/cms_scriptmd.mjs.
//   lines.json + beats.json → time, dialogue, speaker
//   video.js → scene per beat ("// ---- Beat n: … ----" comments) and on-screen text (history
//   headline/label calls; science termChip/wordSplit/introCard/nextCard calls)
//   scenes → { "a-b": "scene line" } fills beats without a comment
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export function scriptBuilder(dir, SPEAKER, VO) {
  return function buildScript(epDir, scenes = {}) {
  const p = (f) => join(dir, epDir, f);
  const lines = JSON.parse(readFileSync(p('lines.json'), 'utf8'));
  const beats = JSON.parse(readFileSync(p('beats.json'), 'utf8'));
  const code = readFileSync(p('video.js'), 'utf8');
  // scene per beat from the section comments
  const scene = {};
  for (const m of code.matchAll(/\/\/ -+ Beats? (\d+)(?:[–-](\d+))?: (.*?) -+/g)) {
    for (let b = Number(m[1]); b <= Number(m[2] || m[1]); b++) scene[b] = m[3].trim();
  }
  for (const [range, text] of Object.entries(scenes)) {
    const [a, b = a] = range.split('-').map(Number);
    for (let i = a; i <= b; i++) scene[i] ||= text;
  }
  // on-screen strings per beat from the shots
  const shots = {};
  const chunks = code.split(/\n\s*shot\(/).slice(1);
  for (const ch of chunks) {
    const head = ch.slice(0, 80);
    const bm = head.match(/^\s*(?:B|T)\((\d+)/);
    if (!bm) continue;
    const b = Number(bm[1]);
    const body = ch.split(/\n\s*(?:shot\(|\/\/ -+ Beat)/)[0];
    const strs = [...body.matchAll(/(?:headline|bigText|label|text)\(c, '([^']+)'/g)].map((m) => m[1]);
    (shots[b] ||= []).push(...strs);
  }
  // Science series cards: termChip / wordSplit / introCard calls timed with B(n) or T(n, …).
  for (const line of code.split('\n')) {
    if (!/\b(termChip|wordSplit|introCard|nextCard)\(ctx, t,/.test(line)) continue;
    const bm = line.match(/\b[BT]\((\d+)/);
    if (!bm) continue;
    const rest = line.replace(/\b[BT]\(\d+(?:, '[^']*'(?:, \d+)?)?\)/g, '');
    const strs = [...rest.matchAll(/'([^']*)'/g)].map((x) => x[1]).filter((s) => s && !/^(logy|culture|other|\?|= \?)$/.test(s) && !/^#[0-9A-Fa-f]{3,8}$/.test(s));
    if (strs.length) (shots[Number(bm[1])] ||= []).push(strs.join(' · '));
  }
  return lines.map((l, i) => ({
    t: Math.round(beats[i].start * 10) / 10,
    d: l.text,
    s: scene[l.beat] || (l.speaker === 'quizhost' ? 'Quiz: question types in, four options, countdown, right answer turns green' : ''),
    shot: [...new Set(shots[l.beat] || [])].join(' · '),
    type: VO.has(l.speaker) ? 'VO' : 'Dialogue',
    sp: SPEAKER[l.speaker] || l.speaker,
  }));
};
}
