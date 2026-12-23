// Builds the CMS script of finished Tribal Revolts episodes and uploads only that: the script file
// (epN_script.md → scriptFile) and the "Script · line by line" rows (episode.script). Video, notes,
// texts and thumbnails on the episode are not touched.
//
// Usage: node --env-file=.env scripts/cms_tribal_script.mjs <episodeNo> [...] [--local]
//   --local   only write epN/epN_script.md and epN/cms_script.json, don't upload
//
// One row per scene (cinematic shots from cinematic.json + the motion-graphic stretches between
// them, back to back): no · voice type · dialogue · on-screen text · visual prompt · दृश्य में क्या
// दिखेगा. The Hindi scene lines of the cinematic shots are in epN/shots_hi.json. Sources: beats.json,
// words.json, lines.json, voices.json, cinematic.json, chapters.json, music_plan.json, cues.js
// (keywords). The key comes from CMS_KEY and is never stored.
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const BASE = 'https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest';
const args = process.argv.slice(2), local = args.includes('--local');
const nums = args.map(Number).filter(Boolean), key = process.env.CMS_KEY;
if (!nums.length || (!key && !local)) { console.error('usage: node --env-file=.env scripts/cms_tribal_script.mjs <episodeNo> ... [--local]'); process.exit(1); }
const S = 'videos/tribal-revolts/';
const title = JSON.parse(readFileSync(`${S}cms_content.json`, 'utf8')).show.title;
const plan = JSON.parse(readFileSync(`${S}all_episodes.json`, 'utf8'));
const planEps = Array.isArray(plan) ? plan : plan.episodes;
const ts = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const cell = (s) => String(s ?? '').replace(/\|/g, '/').replace(/\n/g, ' ');
const json = (f) => JSON.parse(readFileSync(f, 'utf8'));

async function api(method, path, body) {
  const res = await fetch(`${BASE}/${path}`, { method, headers: { 'x-cms-key': key, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const text = await res.text();
  console.log(`${method} ${path} ${res.status}: ${text.slice(0, 200)}`);
  if (!res.ok) throw new Error(`${path} failed`);
  try { return JSON.parse(text); } catch { return {}; }
}

async function build(no) {
  const D = `${S}ep${no}/`;
  const beats = json(D + 'beats.json'), words = json(D + 'words.json').words, lines = json(D + 'lines.json');
  const voices = json(D + 'voices.json'), cine = json(D + 'cinematic.json'), chapters = json(D + 'chapters.json');
  const music = json(D + 'music_plan.json'), HI = json(D + 'shots_hi.json');
  const pe = planEps.find((e) => e.no === no);
  const { makeTime, keywords } = await import(pathToFileURL(D + 'cues.js').href);
  const tm = makeTime(beats, words, 'hi'), KEYS = keywords(tm), END = tm.end + 4;
  const WHO = (sp) => { const n = voices[sp]?.name ?? sp; const r = n.includes(' - ') ? n.split(' - ').slice(1).join(' - ') : n; return r[0].toUpperCase() + r.slice(1); };
  const chapterAt = (t) => chapters.findLast((c) => t >= c.start - 0.01) ?? chapters[0];
  const keysIn = (a, b) => KEYS.filter(([t]) => t >= a && t < b).map(([, term, mh]) => `${term} (${mh})`);
  const musicAt = (t) => { const i = beats.findIndex((b) => t >= b.start && t < b.end) + 1 || beats.length; const m = music.findLast((p) => i >= p.fromBeat && i <= p.toBeat); return m ? m.cue : ''; };
  // beats spoken inside a dialogue shot belong to that shot only
  const talkTexts = new Set(cine.shots.filter((s) => s.dialogue).flatMap((s) => (s.lines ?? [s.line]).map((l) => l.hi.trim())));
  const talkBeat = new Set(lines.map((l, i) => (talkTexts.has(l.text.trim()) ? i : -1)).filter((i) => i >= 0));
  const wordBeat = (j) => beats.findIndex((b) => j >= b.w0 && j < b.w0 + b.n);
  const spokenIn = (a, b) => words.filter((w, j) => { const m = (w.start + w.end) / 2; return m >= a && m < b && !talkBeat.has(wordBeat(j)); });

  // scenes: cinematic shots + the motion-graphic stretches between them, back to back
  const scenes = [];
  let t0 = 0;
  const mg = (a, b) => scenes.push({ start: a, end: b, id: null });
  for (const s of [...cine.shots].sort((x, y) => x.hi.in - y.hi.in)) {
    if (s.hi.in - t0 >= 1) mg(t0, s.hi.in); else if (scenes.length) scenes.at(-1).end = s.hi.in;
    scenes.push({ start: s.hi.in, end: s.hi.out, id: s.id, shot: s });
    t0 = s.hi.out;
  }
  if (END - t0 > 0.3) mg(t0, END);

  const script = scenes.map((sc, i) => {
    const ch = chapterAt(sc.start), ks = keysIn(sc.start, sc.end), s = sc.shot;
    if (s?.dialogue) {
      const ls = s.lines ?? [s.line];
      return { t: +sc.start.toFixed(2), type: 'Dialogue', sp: [...new Set(ls.map((l) => WHO(l.speaker)))].join(', '), d: ls.map((l) => (ls.length > 1 ? `${WHO(l.speaker)}: ` : '') + l.hi).join(' / '), shot: ks.join(' · ') || 'name plate above the speaker', s: s.prompt, sHi: `${s.id} (${s.type}): ${HI[s.id]}` };
    }
    const ws = spokenIn(sc.start, sc.end);
    const sps = ws.map((w, j) => lines[wordBeat(words.indexOf(w))]?.speaker).filter(Boolean);
    const sp = sps.length ? sps.sort((a, b) => sps.filter((x) => x === b).length - sps.filter((x) => x === a).length)[0] : 'narrator';
    const base = { t: +sc.start.toFixed(2), type: sp === 'narrator' || sp === 'quizhost' ? 'VO' : 'Dialogue', sp: WHO(sp), d: ws.map((w) => w.word).join(' ') || '(बिना संवाद · music + SFX)' };
    if (s) return { ...base, shot: ks.join(' · ') || (s.type === 'TV' ? 'type column beside the 16:9 window' : '—'), s: s.prompt, sHi: `${s.id} (${s.type}): ${HI[s.id]}` };
    return { ...base, shot: ks.join(' · ') || ch.title, s: `Motion graphics (already in the video): ${ch.titleEn}. ${ch.summary}`, sHi: `Motion graphics: ${ch.title}${ks.length ? ` · स्क्रीन पर: ${ks.join(' · ')}` : ''}` };
  });
  const missing = cine.shots.filter((s) => !HI[s.id]).map((s) => s.id);
  if (missing.length) throw new Error(`ep ${no}: no Hindi scene line for ${missing.join(', ')}`);

  const name = `${pe.titleEn} (${pe.years})`, nameHi = `${pe.titleHi} (${pe.years})`;
  const md = `# Tribal Revolts of India · भारत के आदिवासी विद्रोह · Episode ${no}

**Title:** ${name} · ${nameHi}
**Place:** ${pe.place}
**Format:** 16:9, 1920×1080, 30 fps · **Duration:** ${ts(END)} · **Voice language:** Hindi (version v1) · one m:ss clock from 0:00 everywhere.
**Master video:** tribal-revolts-ep${no}_hi.mp4 (in the CMS as video, videoHi and masterVideo).

## 1. What the episode is about
${pe.hookEn ?? ''}

## 2. Voices
${Object.entries(voices).filter(([k]) => !k.startsWith('_')).map(([k, v]) => `- **${WHO(k)}** (\`${k}\`): ${v.name}, ElevenLabs id \`${v.id}\``).join('\n')}

Music cues: ${music.map((p) => `${p.cue} (beats ${p.fromBeat}–${p.toBeat})`).join('; ')}.

## 3. Chapters
| In | Out | Chapter | What is taught |
|---|---|---|---|
${chapters.map((c) => `| ${c.startTime} | ${c.endTime} | ${c.title} · ${c.titleEn} | ${cell(c.summary)} |`).join('\n')}

## 4. Full script · line by line (one row per scene)
| Scene | In–out | Voice type | Dialogue / script | On-screen text | Visual prompt | दृश्य में क्या दिखेगा |
|---|---|---|---|---|---|---|
${script.map((r, i) => `| ${i + 1} | ${ts(scenes[i].start)}–${ts(scenes[i].end)} | ${r.type} · ${r.sp} | ${cell(r.d)} | ${cell(r.shot)} | ${cell(r.s)} | ${cell(r.sHi)} |`).join('\n')}

### Voice lines (exact, with pauses)
| # | In | Out | Speaker | Line |
|---|---|---|---|---|
${lines.map((l, i) => `| ${i + 1} | ${ts(beats[i].start)} | ${ts(beats[i].end)} | ${WHO(l.speaker)}${l.pause ? ` (pause ${l.pause}s before)` : ''} | ${cell(l.text)} |`).join('\n')}

## 5. B-roll placement
| Scene | In | Out | Dur | Type | Music | Source / generation prompt |
|---|---|---|---|---|---|---|
${scenes.map((sc, i) => `| ${i + 1}${sc.id ? ` · ${sc.id} (${sc.shot.type})` : ' · motion graphics'} | ${ts(sc.start)} | ${ts(sc.end)} | ${(sc.end - sc.start).toFixed(1)} s | ${sc.id ? 'AI video' : 'graphic'} | ${musicAt(sc.start)} | ${cell(sc.id ? sc.shot.prompt : 'motion graphics, already in the master video')} |`).join('\n')}

## 6. Edit markup
- **Safe area:** main text inside x 384–1536, y 324–756. Thin progress bar on the top edge only.
- **Keyword callouts** pop exactly on the spoken word:
${KEYS.map(([t, term, mh]) => `  - ${ts(t)} ${term} · ${mh}`).join('\n')}
- **Dialogue face to face:** the speaker and the one spoken to stand opposite each other in one scene; the name plate sits above the speaker for his line.
- **Map zooms:** every named place gets a zoom on the official India map (India → state → place).
- **Cinematic slots:** FULL = full screen; TV = 880×495 window at x 80, y 292 with the type column beside it. Each slot fades in from black and out to black in 0.15 s inside its own time, so real footage can be laid exactly on the slot. Prompts are for MiniMax text-to-video, 16:9.
- **End:** "चार बातें" summary, teaser of the next episode, then 4 practice questions (no exam names).

## 7. Sources
engine/ember.js, engine/ember2.js, videos/tribal-revolts/ep${no} (lines.json, cues.js, video.js, cinematic.json, research.md).
`;
  writeFileSync(D + `ep${no}_script.md`, md);
  writeFileSync(D + 'cms_script.json', JSON.stringify(script, null, 1));
  console.log(`ep ${no}: ${script.length} rows (${script.filter((r) => r.type === 'VO').length} VO / ${script.filter((r) => r.type === 'Dialogue').length} dialogue), ep${no}_script.md ${md.length} chars`);
  return { md, script };
}

if (!local) await api('GET', 'ping');
for (const no of nums) {
  const { md, script } = await build(no);
  if (local) continue;
  const up = await api('POST', 'upload/inline', { name: `ep${no}_script.md`, type: 'text/plain', b64: Buffer.from(md).toString('base64'), attach: { show: { title }, episodeNo: no, field: 'scriptFile' } });
  if (!(up.file?.url ?? up.url)) throw new Error(`ep ${no}: no url for the script file`);
  await api('POST', 'episode', { show: { title }, episode: { no, script } });
}
console.log('done');
