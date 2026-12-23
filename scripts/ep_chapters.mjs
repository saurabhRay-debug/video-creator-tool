// Chapters of an episode for YouTube and the CMS.
//
// Usage: node scripts/ep_chapters.mjs videos/<series>/<ep> [chapters_src.json]
// Reads chapters_src.json [{ from (first beat), title, en, summary }] and beats.json,
// writes chapters.json [{ start, end, startTime, endTime, title, titleEn, summary }]
// and chapters_youtube.txt (the "0:00 Title" list for the description).
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [dir, src = 'chapters_src.json'] = process.argv.slice(2);
const beats = JSON.parse(readFileSync(join(dir, 'beats.json'), 'utf8'));
const defs = JSON.parse(readFileSync(join(dir, src), 'utf8'));
const tail = 4; // the end card holds 4 s after the voice
const end = beats.at(-1).end + tail;
const ts = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const ch = defs.map((d, i) => {
  const start = i === 0 ? 0 : beats[d.from - 1].start;
  const stop = i + 1 < defs.length ? beats[defs[i + 1].from - 1].start : end;
  return { start: +start.toFixed(2), end: +stop.toFixed(2), startTime: ts(start), endTime: ts(stop), title: d.title, titleEn: d.en, summary: d.summary };
});
writeFileSync(join(dir, 'chapters.json'), JSON.stringify(ch, null, 1));
writeFileSync(join(dir, 'chapters_youtube.txt'), ch.map((c) => `${c.startTime} ${c.title}`).join('\n') + '\n');
console.log(ch.map((c) => `${c.startTime}–${c.endTime} ${c.title}`).join('\n'));
