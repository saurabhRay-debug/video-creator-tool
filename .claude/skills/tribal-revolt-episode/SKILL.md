---
name: tribal-revolt-episode
description: Make one episode of the "Tribal Revolts of India · भारत के आदिवासी विद्रोह" web series (videos/tribal-revolts/epN), end to end: a cinematic documentary script with character dialogue, multi-voice ElevenLabs voice in Hindi AND English, cues.js timing, 2D motion graphics on engine/ember2.js with FULL/TV cinematic slots, PYQs told inside the story, quiz, teaser, music and SFX, render of both versions, and the team files (cinematic.md/json, stems, TV overlays, character bible, CMS script.md). Use it when the user asks for the next tribal revolt episode, a remake (Ep 2 Halba onward), or anything in videos/tribal-revolts.
---

# Tribal revolt episode ("Tribal Revolts of India")

One episode = one revolt from `videos/tribal-revolts/series_plan.md`. It is a 16:9 **cinematic documentary** with a war-film feel (thrill, suspense, nationalism), made for exam students. Every episode ships in **two voices** (Hindi and English) with the same visuals.

**Talk to the user in short Hinglish.** The voice is Hindi (Devanagari) or English. **All on-screen text is English**; Hindi type appears in the Hindi version only where it feels right (the hook line, quotes, emotional titles).

**Reference episode:** `videos/tribal-revolts/ep1` (चुआड़ विद्रोह, v6) + `ep1en`. Its recipe is `ep1/EPISODE.md`; the series recipe is `series_plan.md` (read it first, and update it plus the episode's `EPISODE.md` whenever the user gives feedback). Copy that layout for every new episode. `ep2` (Halba) is still the old v1 style on `engine/ember.js`; remake it this way.

---

## 1. Rules (all of the user's feedback so far, newest wins)

**Story**
1. **Documentary storytelling.** A cinematic narrator speaks in the third person. No teacher tone, no "देखो / सुनो / बच्चों".
2. **Simple, free-flowing script.** One idea per episode. Keep the spoken names to about 3. Drop side stories. By the end the viewer must know what happened and why.
3. **Cold open from the episode's own revolt.** Start with a strong, true fact as a fast, intense scene, plus fight or dialogue lines. Example: "1798: in one night, 30 villages slipped out of Company hands". The fact is posed as a mystery and **answered at the end** (1805, Regulation XVIII, Jungle Mahals district). Never open on a side topic.
4. **Characters speak simple, lively Hindi.** No English dialogue in the Hindi version. A British officer speaks Hindi in a British accent (voice: George).
5. **Exam keywords in both languages.** Say both names, then explain: "दीवानी, Diwani, यानी लगान वसूलने का हक़". Name 1770 as "महा बंगाल अकाल, Great Bengal Famine".
6. **PYQs inside the story, in the narrator's voice**, never as a "PYQ ALERT": "इसी शुरुआत पर, Bihar STET दो हज़ार तेईस में सवाल पूछा गया था…"
   - Explain the PYQ **in full**: the question, all four options, the right answer and why. A half-explained question confuses.
   - Verify the exam and year before using one. With no verified PYQ, use "Practice question".
7. **No locks (ताले) at all.** Say simply "4 बातें: 1, 2, 3, 4". The recap names the 4 points.
8. **Ending:** a 20–30 s **teaser story** for the next episode, with a strong fact and suspense, ending "अगले episode में: <name>".
9. **Series thread** (series_plan.md section 3):
   - the theme is "जल, जंगल, ज़मीन";
   - the "map of fire" glows at the end of each episode;
   - a relay object (torch, drum, arrow) hands over to the next episode;
   - one "याद है? EP n से" callback per episode;
   - the red "British law file" dossier;
   - the timeline ribbon.
10. **Never name a source book.** Facts and sources go in `research.md`. Use "कहते हैं" for legends.
11. **Violence is stylised, never gore:** smoke, fire, arrows, falling flags, red brush splashes.

**Picture**

12. **Much more motion.** Whatever is being said is visible right then, behind the voice. Shots are short and fast. Places vary per shot: not the same forest every time (village square, office, plain, famine field, palace, jail, hill fort, map room, river).
13. **Camera in my motion graphics:** gentle zoom in/out, drone and aerial flyovers, lightning and storms where they fit. (The team's cinematic prompts use **no zoom**, see section 6.)
14. **Keywords pop on screen exactly on the spoken word, never late**, even over a cinematic shot.
15. **Characters are full body,** never busts. Their name plate pops up near or above them.
16. **Safe area for all main typography:** keep the top 30 %, the bottom 30 % and 20 % on each side free of main text. In `engine/ember2.js` this is `SAFE = { x0: 384, x1: 1536, y0: 324, y1: 756 }`. The player's seek bar hides the bottom, so no speaker chip goes there.
17. **Map:** use the **official India map** (`pack/india_official.json`, full J&K and Ladakh) with a warm glow.
18. **No subtitles.** The type is strong and pops:
    - Baloo 2 ExtraBold on colourful gradient plates;
    - a brush swash, sparkles and a light glint on entry.

**Sound**

19. **The narration is always on top.** Music and SFX are lower, especially thunder. Music is loud in action and soft under explanations.

---

## 2. Episode structure (about 40–45 beats, 5–6.5 min)

| Part | What | Ep 1 example |
|---|---|---|
| Cold open (beats 1–6) | Narrator fact + 3–4 dialogue lines (fight/standoff) + "पर ये आग लगी कैसे? कहानी शुरू होती है…" → title sting with lightning | 30 villages in one night; officer vs Durjan Singh; nagara; title **CHUAR UPRISING · 1767–1799** |
| "4 बातें" (beat 7) | One line naming that 4 points will come | |
| Background (8–11) | Place on the official map, the tribe, the old system, the Company law that broke it | Jungle Mahals, Bhumij, Paiks + Paikan land, Buxar → Diwani, famine |
| Spark (12–15) | A dialogue scene of the injustice, then the name of the revolt | Daroga's auction vs the old Paik → "Chuar" = robber → Chuar Uprising |
| Phase 1, phase 2 (16–29) | Leaders, battles, a PYQ told in full, the women who fought, the Company's crackdown | Jagannath Singh, guerrilla war, Bihar STET 2023 + SSC CHSL 2018, Durjan Singh 1798, Rani Shiromani |
| Answer to the hook (30–31) | Map + the result | Regulation XVIII 1805, Jungle Mahals district |
| Recap (32) | "एक: … दो: … तीन: … चार: …" | |
| Quiz (33–41) | Quiz host + 3–4 PYQs (exam + year on the card), 4 s timer | |
| Teaser (42–44) | Next revolt: one fact, one character line, its name | Bastar 1779, Ajmer Singh → Halba Revolt |

**Length:** the narrator Shivank is slow. About 3,300 Hindi characters give about 5 min (with `_track.tempo` 1.1–1.15).

---

## 3. Voices (`voices.json`, ElevenLabs `eleven_v4`)

Ep 1 cast:

| Key | Voice | ID | Role |
|---|---|---|---|
| `narrator` | Shivank S | `1Aie2uJth4C8yJFtqoIC` | narrator, stability 0.5 |
| `british` | George | `JBFqnCBsd6RMkjVDRZzb` | British officer/collector (Hindi, British accent) |
| `durjan` | Vivek | `70aoMf8thZFi1MQZjVZi` | young or strong leader |
| `lal` | Gaurav | `U7s5a12uR9Huwx3A5nqu` | young fighter |
| `paik` | Sanjay | `PboFIQ6kckfADmG3UQYF` | old villager |
| `jagannath` | Danish K | `r3CPEby3BZ6hrPxHG8h2` | elder leader |
| `rani` | Anjali | `Kfn3fYy8XcPyUvbTxn1H` | women (**always a female voice**) |
| `daroga` | Pradeep Adwani | `2aCGRVjdu1J2MQevfH1m` | daroga, Indian Company man |
| `ajmer` | Ajay | `6Z5iST9MV6ETJweKYiob` | teaser character |
| `quizhost` | Ranbir | `yRis6UiS4dtT4Aqv72DC` | quiz |
| `_track` | `{ "tempo": 1.15 }` | | speeds up the whole track |

- The **English version** (`epNen/`) uses the same voice per character, with `tempo` about 1.08.
- `lines.json` lines can carry `"cut": true` (drops the audio, keeps the text) and `"pause"` (silence after the line).
- **Cost:** about 4,300 credits for Hindi + 5,000 for English (Ep 1). Show the script and get "banado" before generating.

---

## 4. Files of an episode

```
videos/tribal-revolts/
  pack/            series music (t_*, e1_*, t2_*) + sfx + india_official.json: copy, never regenerate
  series_plan.md   episode list, series thread, colours and instruments per playlist
  epN/             Hindi version
    final_plan.md  decisions + script with shots (show to the user first)
    EPISODE.md     the episode recipe: plot with times, decisions, files, rebuild commands, status, history (keep updated)
    research.md    sources, PYQs with exam + year
    lines.json     {beat, speaker, text, pause?, cut?}
    voices.json
    cues.js        THE timing source for both languages (section 5)
    video.js       draws the film; make({…, lang})
    music_plan.json, mix.json, sfx_plan.json (generated from cues.js)
    make_script_md.mjs → epN_script.md (CMS)
    cinematic.md / cinematic.json (team)
    out/tribal-revolts-epN_hi.mp4, _en.mp4, out/stems/, out/overlays/
  epNen/           English version: lines.json (English), voices.json, voice, beats,
                   music_plan.json, mix.json and a 3-line video.js:
                     import make from '../epN/video.js';
                     export default (ctx) => make({ ...ctx, lang: 'en' });
```

---

## 5. Timing: `cues.js` (one source, two languages)

Copy `ep1/cues.js`. It exports:

| Export | What |
|---|---|
| `makeTime(beats, words, lang)` | returns `{ B, F, E, K, end }`. `K(beat, 'hindiWord', 'englishWord', nth, nthEn)` gives the start of that word in the current language. A miss prints `K: "x" not in beat n`; fix every one. |
| `shotList(tm)` | the cinematic shots `C01…C35`: `{ id, type: 'FULL'|'TV', len: 4|6|'line', beat, at, chars, place, action, side }`. A dialogue shot (`len: 'line'`) lasts its line (≤ 8 s). A shot starts at its cue or when the shot before it ends. |
| `moments(tm)` | named times (bolts, years, map, exam options, recap, teaser) |
| `keywords(tm)` | `[time, 'ENGLISH TERM', 'हिंदी मतलब', 'English meaning', gradient]`. These pop exactly on the word. |
| `sfxList(tm, shots, M)` | every SFX hit `{t, sfx, gain, shake}`. The shake and the sound land on the same frame. |
| `BIBLE` | the character bible: `key: ['Name', 'appearance only…']` |

**Cinematic shots** (the slots the team may replace with live action):
- About 35 per episode, one every 8–12 s, through the whole video.
- **4 s or 6 s long**; a dialogue shot runs as long as its line, ≤ 8 s.
- At least 25 % of the video. Every fight and every dialogue is a cinematic slot.
- **FULL** = full screen.
- **TV** = a 16:9 window on the left (`TV` in ember2.js) with English typography in the right column.
- In my version **each slot is animated**, so it ships on its own (the user A/B tests both).

---

## 6. Visuals: `video.js` on `engine/ember2.js` (+ `engine/ember.js` basics)

Copy `ep1/video.js`. Pattern:

```js
const S = [];
const sc = (at, fn, o = {}) => S.push({ at, fn, ...o });          // o.cam = [z0, z1, x0, x1, y0, y1]: zoom/pan over the scene
const full = (id, fn, cam = [1.02, 1.09]) => sc(S_[id].start, fn, { cam, cut: true, id });
const tv = (id, inner, side, o) => …                             // inner = the TV picture, side = type column (SX = 1530)
const L = (hi, en) => (lang === 'en' ? en : hi);                  // type that differs per version
```

**The kit, `engine/ember2.js`:**

| Group | Functions |
|---|---|
| Type | `GRAD` (fire, gold, teal, royal, blood, leaf, sky), `plate` (gradient plate), `headline` (big word + swash + sparkles), `keyCard` (term + meaning), `swash`, `sparkles`, `speaker` (name + role chip) |
| Exams | `examPaper` (tilted paper: exam + year on top, question typed, 4 options, tick on the answer) |
| Frame | `TV`, `tvFrame`, `SAFE`, `backdrop` |
| Weather / camera | `lightning`, `stormSky`, `aerial` (drone flyover: night, fire, river) |
| People (full body, front facing) | `villager`, `hero`, `rani`, `brit`, `daroga`, `fighters` |
| Places | `office`, `desk`, `square`, `plain`, `famineField`, `palace`, `chest`, `jail`, `council`, `hillFort`, `parchmentMap` |
| Older kit `engine/ember.js` | `sky`, `forest`, `embers`, `dust`, `smoke`, `glow`, `flame`, `arrows`, `muzzle`, `warrior`, `sepoy`, `companyFlag`, `hut`, `stockade`, `nagara`, `bars`, `cannon`, `horseman`, `torchLine`, `brushClip`, `brushBand`, `vignette`, `grain`, `mapFire` |

**Look per playlist** (series_plan.md section 4):

| Playlist | Look |
|---|---|
| 1 | red laterite, sal forest, torch orange |
| 2 | Ghats green, Khasi rain grey |
| 3 | Chotanagpur dusk violet + fire |
| 4 | Gujarat scrub, Godavari green, Jaintia mist |
| 5 | dawn gold, Bastar green, Mangarh white + saffron |
| 6 | Andhra green, Naga blue, Adilabad night |

**Map:** `indiaMap(c, t, zoom, [lon, lat])` (in ep1/video.js) draws the official outline with a glow and returns `P(lon, lat)`. Add regions with a dashed glowing border and dots with plates.

**Stills check:** labels inside SAFE; no type over faces; keywords on the word; no empty frames; characters full body; no "AI-looking" glitches.

---

## 7. Sound

- **Music:**
  - Use the series pack `pack/music`:
    - `t_open`, `t_theme` (the 4-note D-F-G-A motif sting), `t_story`, `t_rise`, `t_battle`, `t_legacy`, `t_quiz`, `t_outro`;
    - episode extras like `e1_storm`, `e1_calm`, `e1_teaser`, `t2_open`, `t2_story`.
  - New cues for an episode keep the same motif and add the region's instruments (series_plan.md section 5).
  - Generate with `scripts/music.mjs` from `music_cues.json`; this costs credits, so ask first.
- **`music_plan.json`:** `{cue, fromBeat, toBeat, offset, gain, fadeIn, fadeOut, lead?}`. `lead` starts a sting that many seconds early, so it lands in the pause before the title.
- **`mix.json`** (narration on top): `{ "musicBus": 0.30, "sfxBus": 0.28, "duck": 7, "fxDuck": 6, "voice": 1.2 }`.
- **SFX:** many small hits that follow the picture (`sfxList`).
  - Pack: thunder, torch, village_fire, quill, auction, nagara, drum, warcry, whoosh, arrows, volley, cannon, horses, sword, stamp, coins, slam, braam, boom, riser, tick, ding, paperslide, sparkle, heartbeat, warhorn, wind, crowdroar, reveal.
  - Keep thunder gains ≤ 0.45.

---

## 8. Pipeline (repo root)

```bash
E=videos/tribal-revolts/epN; EN=videos/tribal-revolts/epNen
# 0. research.md + final_plan.md (script with shots) → show the user → wait for "banado"
# 1. voices (credits)
node --env-file=.env scripts/dialogue.mjs $E
node --env-file=.env scripts/dialogue.mjs $EN
node scripts/beats.mjs $E ; node scripts/beats.mjs $EN
# 2. cues.js + video.js, then the sfx plans of both versions from cues.js
node scripts/ep_plans.mjs $E/cues.js $E:hi $EN:en
node render.mjs tribal-revolts/epN --check ; node render.mjs tribal-revolts/epNen --check   # no K:/T: warnings
node render.mjs tribal-revolts/epN --stills 2,6,10,… ; node scripts/sheet.mjs $E           # look at every sheet, fix
# 3. mix, render, mux (both)
node scripts/mix.mjs $E ; node scripts/mix.mjs $EN
node render.mjs tribal-revolts/epN --workers 4 > $E/render.log 2>&1
node render.mjs tribal-revolts/epNen --workers 4 > $EN/render.log 2>&1
ffmpeg -y -i $E/out/video_silent.mp4 -i $E/mix.m4a -map 0:v -map 1:a -c:v copy \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.79:level=false" \
  -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart $E/out/tribal-revolts-epN_hi.mp4
#    (same for $EN → $E/out/tribal-revolts-epN_en.mp4); then ebur128 + blackdetect (0)
# 4. team files
node scripts/ep_cinematic.mjs $E/cues.js $E $EN $E "<Ep title>"      # cinematic.md/json + out/stems/C##_hi|en.wav
node scripts/tv_overlays.mjs tribal-revolts/epN $E/out/overlays _hi hi # transparent .mov per TV slot (large: ~1.7 GB)
node scripts/tv_overlays.mjs tribal-revolts/epNen $E/out/overlays _en en
node $E/make_script_md.mjs                                             # epN_script.md for the CMS
```

The new map outline (only once): `node scripts/indiamap.mjs india-composite.geojson pack/india_official.json` (datameet Survey of India).

---

## 9. Team deliverables (version 2 with live action)

1. **`cinematic.md` / `cinematic.json`.** For every C-shot:
   - the in/out times in **both** versions;
   - FULL or TV, and the length;
   - the characters (names in the header only);
   - the dialogue (Hindi + English);
   - a ready Flow (Veo) prompt.

   It is written so it can also be pasted into an LLM for new prompt variants.
2. **Prompt rules:**
   - Always include "Ultra high quality Netflix-style cinematic shot, ultra rich vibrant color, 16:9".
   - Place and period.
   - Characters **by appearance only** (from `BIBLE`).
   - One action per shot.
   - **No zoom** (locked off or a short sideways track).
   - **Faces from the front, clearly lit;** no backs, no silhouettes.
   - Hand-made film look: natural light, dust, sweat, smoke, film grain; no plastic skin, no morphing.
   - No gore.
3. **Character bible** (`BIBLE` in cues.js): appearance prompts for the user's character API.
4. **Stems:** `out/stems/C##_hi.wav` / `_en.wav` for lip-sync.
5. **Overlays:** `out/overlays/overlay_C##_hi|en.mov`, the TV-slot typography with the window cut out.
6. **`epN_script.md`** for the CMS:
   - about;
   - voices and sound;
   - how the visuals are made;
   - the B-roll plan (the C-shots with timestamps, slot type, what to shoot, who, dialogue);
   - the on-screen text markup;
   - the full timed script of both versions.

   Push to the CMS **only when the user says so**. Never upload images as B-roll.

---

## 10. Final checks and report

- `--check` is clean in both versions, every still sheet has been looked at, and the problems are fixed.
- Both mp4s are about −14 LUFS with a true peak ≤ −1 dBTP, and the black-frame count is 0.
- The narration is clearly on top of the music and SFX. Listen to the cold open and the battles.
- All main type is inside SAFE; keywords land on their word; there are no locks.
- Each PYQ has the exam and year verified in `research.md` and is explained with all four options.
- The teaser names the next episode in plan order.
- A row is added in `GENERATIONS.md` (credits for both voices, lengths, loudness).
- The report to the user is short Hinglish: both paths, the lengths, the story in 3 lines, PYQs, the teaser, the cost, the team files, and what was **not** checked.
