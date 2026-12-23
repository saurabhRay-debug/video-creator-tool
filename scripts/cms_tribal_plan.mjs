// Pushes the planned episodes of Tribal Revolts of India (texts EN + HI from
// all_episodes.json, no video) and their thumbnails to the CMS, plus the
// all-episodes plan as the show notes. Ep 1 (already made) is left alone.
//
// Usage: node --env-file=.env scripts/cms_tribal_plan.mjs [--dry] [--from N]
import { readFileSync } from 'node:fs';

const B = process.env.CMS_BASE, H = { 'x-cms-key': process.env.CMS_KEY, 'Content-Type': 'application/json' };
const dry = process.argv.includes('--dry'), from = Number(process.argv[process.argv.indexOf('--from') + 1]) || 2;
const D = 'videos/tribal-revolts/', show = { title: 'Tribal Revolts of India' };
const E = JSON.parse(readFileSync(D + 'all_episodes.json', 'utf8')).filter((e) => e.no >= from);
const post = async (path, body) => {
  const r = await fetch(`${B}/${path}`, { method: 'POST', headers: H, body: JSON.stringify(body) });
  const t = await r.text(); console.log(`${path} ${r.status}: ${t.replace(/"viewUrl":"[^"]+"/g, '"viewUrl":"<signed>"').slice(0, 400)}`);
  if (!r.ok) throw new Error(path); return JSON.parse(t);
};
const episodes = E.map((e) => ({
  no: e.no, titleEn: `${e.titleEn} (${e.years})`, titleHi: `${e.titleHi} (${e.years})`,
  descEn: e.hookEn, descHi: e.hookHi,
  topic: `${e.titleEn} · ${e.place} · ${e.years}`, topicHi: `${e.titleHi} · ${e.years}`,
  summary: e.summaryEn, summaryHi: e.summaryHi, keyPoints: e.pointsEn, keyPointsHi: e.pointsHi,
  learn: [e.mysteryEn, e.answerEn], learnHi: [e.mysteryHi, e.answerHi],
  notes: `PLAN (not made yet). Cold open: ${e.hookEn} | Question: ${e.mysteryEn} | Answer: ${e.answerEn} | Teaser at the end${e.no < 28 ? ` (= cold open of Ep ${e.no + 1})` : ''}: ${e.teaserEn} | Key cinematic scenes: ${e.scenes.join('; ')} | Names spoken: ${e.names.join(', ')} | Recipe: series_plan.md section 7; research.md with sources needed before the script is final.`,
  notesHi: `योजना (अभी बना नहीं)। शुरुआत: ${e.hookHi} | सवाल: ${e.mysteryHi} | जवाब: ${e.answerHi} | अंत का teaser: ${e.teaserHi}`,
  thumbTitle: `${e.titleHi} · ${e.titleEn}`, thumbLang: 'hi', exams: ['UPSC CSE', 'State PSC', 'SSC'],
}));
await post('push', { show, episodes, ...(dry ? { dryRun: true } : {}) });
if (dry) process.exit(0);
const up = (file, name, type, attach) => post('upload/inline', { name, type, b64: readFileSync(file).toString('base64'), attach });
for (const e of E) {
  await up(`${D}thumbs/thumb_ep${e.no}_en.jpg`, `tribal-revolts-ep${e.no}-thumb-en.jpg`, 'image/jpeg', { show, episodeNo: e.no, field: 'thumbUrl' });
  await up(`${D}thumbs/thumb_ep${e.no}_hi.jpg`, `tribal-revolts-ep${e.no}-thumb-hi.jpg`, 'image/jpeg', { show, episodeNo: e.no, field: 'thumbHi' });
}
await up(`${D}ALL_EPISODES_PLAN.md`, 'tribal-revolts-all-episodes-plan.md', 'text/plain', { show, field: 'notes' });
await up(`${D}ALL_EPISODES_PLAN.md`, 'tribal-revolts-all-episodes-plan.md', 'text/plain', { show, field: 'notesHi' });
console.log('done');
