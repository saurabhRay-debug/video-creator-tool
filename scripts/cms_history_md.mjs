// History series: builds one Markdown "script + B-roll" file per episode and uploads it to the
// Content Studio CMS as the episode's scriptFile. Each file has: what the episode is about, voices
// and sound, how its visuals are made (style guide + this episode's backgrounds and pictures), and
// every scene with time, speaker, dialogue, on-screen text, the visual elements and a visual prompt.
// (The science series has its own scripts/cms_scriptmd.mjs.)
//
// Scenes come from <ep dir>/lines.json + beats.json and the "// ---- Beat n: … ----" sections of
// <ep dir>/video.js (drawing calls, background themes and the Hindi text literals in each section).
//
// Usage: CMS_KEY=… node scripts/cms_history_md.mjs videos/history-story [--episode N]… [--dry]
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BASE = 'https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest';
const args = process.argv.slice(2);
const dir = args[0];
const key = process.env.CMS_KEY;
const dry = args.includes('--dry');
if (!dir || (!key && !dry)) { console.error('usage: CMS_KEY=… node scripts/cms_history_md.mjs videos/<series> [--episode N] [--dry]'); process.exit(1); }
const only = args.flatMap((a, i) => (a === '--episode' ? [Number(args[i + 1])] : []));
const content = JSON.parse(readFileSync(join(dir, 'cms_content.json'), 'utf8'));
const read = (p) => JSON.parse(readFileSync(p, 'utf8'));

const THEME = {
  night: 'deep navy-to-purple night sky with stars', dusk: 'plum-to-rose dusk', earth: 'warm brown earth tones',
  court: 'deep red royal court glow', dawn: 'indigo-to-terracotta dawn', teal: 'dark teal with aqua glow',
  morning: 'indigo-to-peach morning sky', golden: 'plum-to-amber golden hour', sky: 'deep blue-to-aqua sky',
  bsky: 'bright sky blue', peach: 'coral-to-peach', mint: 'fresh teal-to-mint', lilac: 'violet-to-pink lilac', sunny: 'orange-to-butter sunny',
};
// Drawing calls → what the viewer sees. Plumbing calls (label, rr, text…) are skipped.
const SKIP = new Set(['label', 'rr', 'bigText', 'headline', 'text', 'glowAt', 'dust', 'chip', 'fn', 'draw', 'bg', 'warm', 'day', 'vignette', 'streaks', 'bokeh', 'hills', 'atmosphere', 'chrome', 'caption', 'typed', 'title', 'fx', 'drawScene', 'tracker', 'icon', 'names', 'speakerSide', 'speakerAside', 'factChip', 'tile', 'arrow', 'sparkle']);
const DESC = {
  person: 'standing figure silhouettes with a warm rim light', sage: 'seated rishi in lotus pose (silhouette, rim light, no detailed face)', rishi: 'seated rishi silhouette',
  scroll: 'unrolling palm-leaf scroll', book: 'a book that pops open', palmLeaves: 'bundle of palm-leaf manuscripts', quill: 'quill pen writing',
  card: 'the episode ID card (पहचान पत्र) filling row by row', idCard: 'the episode ID card (पहचान पत्र) filling row by row',
  map: 'map of the Indian subcontinent', landMap: 'map of the Indian subcontinent', drawMap: 'map', mapBand: 'map strip', route: 'dashed route with a moving dot',
  soundRings: 'sound rings pulsing from the speaker', waveform: 'voice waveform', segmentRing: 'spinning segmented rings', counter: 'number counting up',
  yajna: 'yajna fire altar with flames', vedi: 'yajna altar (vedi)', ladle: 'ritual ladle', somaCup: 'soma cup', sunDisc: 'glowing sun disc', vajra: 'vajra (symbol of Indra)', flameIcon: 'flame symbol (Agni)',
  bodhiLeaf: 'Bodhi leaf (symbol of the Buddha)', footprint: 'giant glowing footprints', cosmicFigure: 'abstract figure made of light', vamana: 'Vamana as a small rim-lit silhouette', king: 'king silhouette with crown', chief: 'tribal chief silhouette',
  chest: 'treasure chest that opens', bigChest: 'big treasure chest', chestRow: 'row of treasure chests', coin: 'coins', pot: 'clay pot', stoneSlab: 'inscribed stone slab', brush: 'archaeologist brush', earthLayers: 'cut-away earth layers',
  hourglass: 'hourglass', newspaper: 'newspaper', camera: 'old camera', brain: 'glowing brain', printingPress: 'printing press', bulb: 'light bulb idea', hut: 'village hut', market: 'market stalls', university: 'ancient university building',
  ship: 'sailing ship', waves: 'sea waves', camel: 'camel caravan', camp: 'camp with tents', lionPillar: 'Ashoka lion pillar', flag: 'waving flag', letterMorph: 'letters morphing into one another',
  peaks: 'Himalaya peaks', mountainsBack: 'mountain range', river: 'flowing river', tree: 'tree', jamunTree: 'jamun tree', grass: 'grass', clouds: 'clouds', wheat: 'wheat field', herbs: 'medicinal herbs', garland: 'flower garland', pookalam: 'pookalam flower carpet', umbrella: 'umbrella',
  cow: 'cow', crown: 'crown', shield: 'shield', star: 'star', rocket: 'rocket', calendar: 'calendar', cricket: 'cricket', road: 'road of time', crossOut: 'red cross over a wrong idea',
  photo: 'real picture in a frame', photoCard: 'real picture (Wikimedia Commons) in a tilted white photo frame with caption', crow: 'cartoon crow (wears a crown and sings)', cloth: 'hanging white / black cloth banners',
  singer: 'seated singers with tanpuras', family: 'guru with two pupils (one family per colour)', melody: 'glowing melody lines', notes: 'floating music notes', sargam: 'sargam notes', firstSyl: 'words whose first syllable glows (memory trick)',
  fan: 'branch diagram: a root chip with twigs fanning out to leaf chips', leaf: 'leaf chips (green = survives, amber = partial, grey = lost)', fullTree: 'the full tree of the four Vedas', trunk: 'tree trunk', branches: 'branches',
  woman: 'woman silhouette', mother: 'mother figure', scholar: 'scholar figure', trader: 'trader figure', smithBook: 'historian with a book', brahminBoy: 'young student', prajapati: 'Prajapati as a light figure',
  rulebook: 'big rulebook', verseCard: 'verse card', proseCard: 'prose card', plate: 'plate', mandal: 'mandala of hymns', dotGrid: 'grid of dots', topCards: 'top cards', bubble: 'speech bubble', headgear: 'headgear of foreign travellers',
};
const words = (s) => s.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();
const fmt = (t) => `${Math.floor(t / 60)}:${String(Math.round(t % 60)).padStart(2, '0')}`;
const SPK = { narrator: 'Narrator', quizhost: 'Quiz host', rishi: 'Rishi', chief: 'Chief', bali: 'King Bali', smith: 'Historian', persian: 'Traveller', traveller: 'Traveller' };
const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function sections(src) {
  const out = [];
  const re = /^\s*\/\/ (?:-+ )?Beats? (\d+)(?:\s*[–-]\s*(\d+))?[:.]?\s*(.*?)(?:\s*-+)?$/;
  let cur = null;
  for (const l of src.split('\n')) {
    const m = l.match(re);
    if (m) { cur = { from: +m[1], to: +(m[2] || m[1]), title: m[3], body: [] }; out.push(cur); continue; }
    if (/S\.sort|^\s*return \{/.test(l)) cur = null;
    if (cur) cur.body.push(l);
  }
  for (const s of out) {
    const b = s.body.join('\n');
    const count = (re2) => (b.match(re2) || []).length;
    s.themes = [...new Set([...b.matchAll(/\b(?:bg|warm|day)\(c, t[^,]*, '(\w+)'/g)].map((m) => m[1]))];
    s.calls = [...new Set([...b.matchAll(/\b([a-zA-Z]\w*)\(c,/g)].map((m) => m[1]))].filter((f) => !SKIP.has(f));
    // Hindi literals shown on screen; words used only as timing keys in T(beat, 'word') are left out.
    s.texts = [...new Set([...b.matchAll(/'([^'\n]*[ऀ-ॿ][^'\n]*)'/g)].map((m) => m[1]))]
      .filter((x) => x.length > 1 && count(new RegExp(`'${esc(x)}'`, 'g')) > count(new RegExp(`\\b[TB]\\(\\d+, '${esc(x)}'`, 'g')))
      .slice(0, 14);
    s.shots = count(/\bshot\(/g);
    // Markup: every text drawn by a text helper, with its style, position, size, colour and cue word.
    s.markup = [];
    for (const l of s.body) {
      for (const m of l.matchAll(/\b(headline|bigText|label|chip|text|leaf|firstSyl)\(c, '([^']+)'(?:, '([^']+)')?, ([^,]+), ([^,]+),([^;]*)/g)) {
        const [, kind, a, b2, xs, ys, rest] = m;
        if (!/[ऀ-ॿ]/.test(a + (b2 || ''))) continue;
        const cue = rest.match(/\b[TB]\((\d+)(?:, '([^']+)')?/);
        const size = (rest.match(/\b(\d{2,3})\b/) || [])[1];
        const col = (rest.match(/C\.(\w+)|'(#[0-9A-Fa-f]{3,8})'|COL\.(\w+)/) || []).slice(1).find(Boolean);
        s.markup.push({ kind, text: b2 ? a + b2 : a, x: num(xs), y: num(ys), size, col, cue: cue ? (cue[2] ? `on the word "${cue[2]}"` : `at the start of scene ${cue[1]}`) : 'when the shot opens' });
      }
    }
  }
  return out;
}

// A position expression like "W / 2" or "560" → number; anything else → null.
function num(e) {
  const s = e.trim().replace(/\bW\b/g, '1920').replace(/\bH\b/g, '1080');
  if (!/^[\d\s.+\-*/()]+$/.test(s)) return null;
  try { return Math.round(Function(`return (${s})`)()); } catch { return null; }
}
const STYLE = {
  headline: 'title that slams in, dark outline, underline sweep',
  bigText: 'big outlined word that pops in',
  label: 'rounded pill label that fades up',
  chip: 'coloured pill chip that pops in',
  text: 'plain text that fades in',
  leaf: 'leaf chip on the branch diagram',
  firstSyl: 'word whose first syllable lights up gold (memory trick)',
};
const COLOUR = { ink: 'dark ink #120A1E', gold: 'gold #FFD23F', cream: 'cream #FFF3DC', saffron: 'saffron #FF8A3D', teal: 'teal #3FC1B0', sky: 'sky blue #7FC8FF', rose: 'rose #FF5C8A', amber: 'amber #FFB547', rig: 'amber #FFB547', shukla: 'white #FFFFFF', krishna: 'deep violet #2A2440', sama: 'lilac #C8B4FF', atharva: 'mint #7FE0A8' };
const where = (x, y) => (x === null || y === null ? 'position varies'
  : `${y < 360 ? 'top' : y < 720 ? 'middle' : 'bottom'}-${x < 640 ? 'left' : x < 1280 ? 'centre' : 'right'} (x ${x}, y ${y})`);

function guide(epDir, secs, pics) {
  const themes = [...new Set(secs.flatMap((s) => s.themes))];
  const hasCard = secs.some((x) => x.calls.includes('card') || x.calls.includes('idCard'));
  return [
    '## How the visuals are made',
    '',
    'Every frame is drawn in code on an HTML canvas (1920×1080, 30 fps), rendered in headless Chrome and encoded with ffmpeg. No AI images or AI video.',
    '',
    '**Look**',
    '- Flat 2D vector motion graphics: soft gradients, warm rim light, glows, drifting bokeh and dust. Cinematic, not cartoony.',
    `- Backgrounds in this episode: ${themes.map((t) => `${t} (${THEME[t] || t})`).join(', ') || 'see the scenes'}.`,
    '- Type: bold Noto Sans Devanagari; key words slam in with a dark outline and an underline sweep; small facts sit in rounded pills.',
    `- Fixed layout: thin yellow progress bar at the very top, series tag top-left ("प्राचीन भारत · <title>"), a speaker chip top-right when the quiz host or a character talks${hasCard ? ', a progress tracker next to the tag, the ID card on the right third' : ''}.`,
    '',
    '**Motion**',
    '- A new shot every 2–4 s, starting on the exact spoken word it shows (word-timed from the voice alignment).',
    '- Something always moves: background glows drift, figures breathe, rings pulse. Camera only drifts ±10 px; shake only on the 2–4 sound hits.',
    '- Cuts are 0.28 s side slides with light streaks. Everything pops in with a soft overshoot.',
    '',
    '**Memory devices**',
    hasCard
      ? '- One ID card (पहचान पत्र) that fills one row per fact, a recap where it is stamped "याद! ✓", a timed 3-question quiz (3/4/5 s countdown ring, the right option bursts green) and the trick at the end.'
      : '- The topic is told line by line with doubt-clearing cards (a crossed-out wrong idea next to the right one), then a timed 3-question quiz (3/4/5 s countdown ring, the right option bursts green) and one trick at the end.',
    '',
    '**Respect and facts**',
    '- Gods and religious figures appear only as symbols (vajra, flame, sun, Bodhi leaf) or as rim-lit silhouettes without detailed faces. Neutral tone on caste/varna topics.',
    '- No book name or page numbers anywhere. Real pictures are labelled as later copies where they are.',
    '',
    pics.length ? '**Real pictures used in this episode** (source references; not uploaded as files)' : '**Real pictures:** none; this episode is pure motion graphics.',
    ...pics.map((p) => `- ${fmt(p.t)} · ${p.scene} · \`${p.file.split('/').pop()}\` · ${p.note}`),
    '',
    '**To recreate or extend a scene**',
    `- Code: \`videos/history-story/${epDir}/video.js\` (shot list), drawings from \`engine/mgkit.js\`. Preview: \`node scripts/serve.mjs 8000\`, then \`index.html?v=history-story/${epDir}\`. Stills: \`node render.mjs history-story/${epDir} --stills <seconds>\`.`,
    '- With another tool: use the "Visual prompt" of each scene below, keep the layout, the colours and the Hindi text exactly, and time each element to its word in the dialogue.',
    '',
  ].join('\n');
}

for (const ep of content.episodes) {
  if (only.length && !only.includes(ep.no)) continue;
  const d = join(dir, ep.dir);
  const lines = read(join(d, 'lines.json'));
  const beats = read(join(d, 'beats.json'));
  const voices = existsSync(join(d, 'voices.json')) ? read(join(d, 'voices.json')) : {};
  const music = existsSync(join(d, 'music_plan.json')) ? read(join(d, 'music_plan.json')) : [];
  const sfx = existsSync(join(d, 'sfx_plan.json')) ? read(join(d, 'sfx_plan.json')) : [];
  const pics = existsSync(join(d, 'broll.json')) ? read(join(d, 'broll.json')) : [];
  const secs = sections(readFileSync(join(d, 'video.js'), 'utf8'));
  const dur = beats.at(-1).end;
  const out = [];
  out.push(`# History of India · Episode ${ep.no}: ${ep.titleEn}`, '', `**${ep.titleHi}** · landscape 16:9 · ${fmt(dur)} · ${lines.length} scenes`, '');
  out.push('## What this episode is about', '', ep.descEn, '', ep.descHi, '');
  if (ep.summary) out.push(`**Summary:** ${ep.summary}`, '', `**सार:** ${ep.summaryHi}`, '');
  if (ep.keyPoints) out.push('**Key points**', '', ...ep.keyPoints.map((k, i) => `- ${k} · ${ep.keyPointsHi?.[i] || ''}`), '');
  if (ep.learn) out.push('**What viewers learn:** ' + ep.learn.join('; '), '');
  out.push('## Voices and sound', '');
  const used = new Set(lines.map((x) => x.speaker));
  for (const [k, v] of Object.entries(voices).filter(([k]) => used.has(k))) out.push(`- ${SPK[k] || k}: ElevenLabs "${v.name}" (eleven_v4)`);
  out.push(`- Music (instrumental, soft, ducked under the voice): ${music.map((m) => `${m.cue} for scenes ${m.fromBeat}–${m.toBeat}`).join(', ')}`);
  out.push(`- Sound effects (few, on reveals only): ${sfx.map((s) => `${s.sfx} on "${s.word}" (scene ${s.beat})`).join(', ') || 'none'}`);
  out.push('- Final mix: about −14 LUFS, true peak under −1.5 dBTP.', '');
  out.push(guide(ep.dir, secs, pics));

  out.push('## Full script', '', '| # | Time | Speaker | Dialogue |', '|---|---|---|---|');
  lines.forEach((L, i) => out.push(`| ${L.beat} | ${fmt(beats[i].start)}–${fmt(beats[i].end)} | ${SPK[L.speaker] || L.speaker} | ${L.text.replace(/\|/g, '/')}${L.pause ? ` *(then ${L.pause} s silence for the countdown)*` : ''} |`));
  out.push('');

  out.push('## B-roll plan (where each B-roll goes)', '');
  out.push('B-roll here means the picture under the voice. In this series it is drawn in code, so each row says what to show and how; rows with a real picture name its source (a reference to fetch, not an uploaded file).', '');
  out.push('| In | Out | Scene | B-roll to show | Kind | Source / how |', '|---|---|---|---|---|---|');
  lines.forEach((L, i) => {
    const b = beats[i];
    const s = secs.find((x) => L.beat >= x.from && L.beat <= x.to);
    const pic = pics.filter((p) => p.t >= b.start && p.t < b.end);
    const els = s ? s.calls.map((f) => DESC[f] || words(f)).slice(0, 4).join(', ') : 'quiz panel with four options and a countdown ring';
    const bgd = s?.themes.length ? ` (background: ${THEME[s.themes[0]] || s.themes[0]})` : '';
    out.push(`| ${fmt(b.start)} | ${fmt(b.end)} | ${L.beat}${s ? ` · ${s.title.replace(/\|/g, '/')}` : ''} | ${els}${bgd} | motion graphic | \`video.js\` scene ${L.beat}, \`engine/mgkit.js\` |`);
    for (const p of pic) out.push(`| ${fmt(p.t)} | ${fmt(Math.min(b.end, p.t + 6))} | ${L.beat} | ${p.scene.replace(/^Beat \d+: /, '')}: real picture in a tilted photo frame over the graphic | real picture | ${p.note.replace(/\|/g, '/')} |`);
  });
  out.push('');

  out.push('## Scene by scene', '');
  lines.forEach((L, i) => {
    const b = beats[i];
    const s = secs.find((x) => L.beat >= x.from && L.beat <= x.to);
    const pic = pics.filter((p) => p.t >= b.start && p.t < b.end);
    const els = s ? s.calls.map((f) => DESC[f] || words(f)) : [];
    out.push(`### Scene ${L.beat} · ${fmt(b.start)}–${fmt(b.end)} · ${SPK[L.speaker] || L.speaker}${s ? ` · ${s.title}` : ''}`, '');
    out.push(`**Dialogue:** ${L.text}`, '');
    if (L.pause) out.push(`**Pause:** ${L.pause} s of silence before the answer (countdown ring on screen).`, '');
    if (s) {
      if (s.from !== s.to) out.push(`*(One visual section covers scenes ${s.from}–${s.to}; ${s.shots} shot${s.shots === 1 ? '' : 's'} in it.)*`, '');
      if (s.themes.length) out.push(`**Background:** ${s.themes.map((t) => THEME[t] || t).join(' → ')}`, '');
      if (els.length) out.push(`**Elements:** ${els.join('; ')}`, '');
      if (s.texts.length) out.push(`**On-screen text:** ${s.texts.map((x) => `"${x}"`).join(' · ')}`, '');
      if (s.markup.length) {
        out.push('**Markup (every on-screen text, in order):**', '');
        for (const m of s.markup) out.push(`- "${m.text}" · ${STYLE[m.kind]} · ${where(m.x, m.y)}${m.size ? ` · ${m.size} px` : ''}${m.col ? ` · colour ${COLOUR[m.col] || m.col}` : ''} · appears ${m.cue}`);
        out.push('');
      }
    }
    for (const p of pic) out.push(`**Picture at ${fmt(p.t)}:** \`${p.file.split('/').pop()}\` (${p.note})`, '');
    const prompt = [
      '16:9 flat 2D motion-graphics frame',
      s?.themes.length ? `${THEME[s.themes[0]] || s.themes[0]} background with soft bokeh` : 'warm gradient background with soft bokeh',
      els.slice(0, 5).join(', '),
      s?.texts.length ? `bold Hindi text ${s.texts.slice(0, 3).map((x) => `"${x}"`).join(', ')}` : '',
      'warm rim light, clean vector shapes, no detailed faces of holy figures',
    ].filter(Boolean).join('; ');
    out.push(`**Visual prompt:** ${prompt}`, '');
  });
  const md = out.join('\n');
  const file = join(d, `ep${ep.no}_script_broll.md`);
  writeFileSync(file, md);
  if (dry) { console.log(`Ep ${ep.no}: wrote ${file} (${(md.length / 1e3).toFixed(1)} KB, ${lines.length} scenes, ${secs.length} sections)`); continue; }
  const res = await fetch(`${BASE}/upload/inline`, {
    method: 'POST', headers: { 'x-cms-key': key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: `ep${ep.no}_script_broll.md`, type: process.env.MD_TYPE || 'text/plain', b64: Buffer.from(md).toString('base64'), attach: { show: { title: content.show.title }, episodeNo: ep.no, field: 'scriptFile' } }),
  });
  const text = await res.text();
  console.log(`Ep ${ep.no} scriptFile ${res.status}: ${text.slice(0, 300)}`);
  if (!res.ok) process.exitCode = 1;
}
