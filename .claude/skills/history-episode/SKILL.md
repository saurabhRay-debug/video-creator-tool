---
name: history-episode
description: Make one episode of the Hindi history study series ("प्राचीन भारत", videos/history-story/epN) from the user's book page photos, end to end: script as lines.json, multi-voice ElevenLabs voice, word-timed 2D motion graphics (engine/mgkit.js, no photos, no subtitles), a timed quiz and trick, music and SFX, render, and the two study-notes PDFs (Hindi + English). Use it when the user asks for the next history episode, a remake of one, notes for an episode, or anything in videos/history-story.
---

# History episode (प्राचीन भारत · history-story series)

One episode = one pink heading of the user's book page, told as a short cinematic motion-graphics video (16:9, 1920x1080) for Hindi-speaking exam students aged 20+, plus two revision PDFs.

**Talk to the user in short Hinglish.** Narration is Hindi in Devanagari; notes come in Hindi and English.

What each finished episode leaves in `videos/history-story/epN/`:

| File | What |
|---|---|
| `lines.json`, `voices.json` | the script (one line per beat) and the cast |
| `voice.mp3`, `words.json`, `beats.json`, `narration.txt` | the voice track and its word timings |
| `video.js` | the word-timed shot list |
| `music_plan.json`, `sfx_plan.json`, `mix.m4a` | the sound |
| `out/history-story-epN.mp4` | the final video (−14 LUFS, about −1.8 dBTP) |
| `notes.html`, `notes_en.html` → `epN_notes_hi.pdf`, `epN_notes_en.pdf` | the 2–3 page revision sheets |

Ep 1–5 are done (book page 1): Ep 1 `ep1-mg` भारत का इतिहास, Ep 2 `ep2` प्राचीन भारतीय इतिहास के स्रोत, Ep 3 `ep3` ऋग्वेद, Ep 4 `ep4` ईसा पूर्व एवं ईसवी, Ep 5 `ep5` वामन अवतार; book page 2: Ep 6 `ep6v2` सामवेद and Ep 7 `ep7v2` यजुर्वेद (memory-first remakes), Ep 8 `ep8` अथर्ववेद · भाग 1, Ep 9 `ep9` अथर्ववेद · भाग 2. **`ep6v2` / `ep7v2` / `ep8` are now the templates** (पहचान पत्र + 'बात n/5' tracker, warm themes + bokeh, `music_v` pack). Next in order: वेदों की शाखाएँ (अथर्ववेद · भाग 3), ब्राह्मण, आरण्यक तथा उपनिषद (2 parts), वेदांग एवं सूत्र, पुराण. **Ep 3 is the best template:** copy its `video.js`, `voices.json`, `music/`, `sfx/` and `land_india.json`.

---

## 1. Hard rules (never break these)

1. **Never name the source book**: not its title, publisher or page numbers, not in voice, on screen, in the notes, titles or descriptions. **Never copy its lines word for word on screen**; say the facts in our own words. The book is copyrighted. Internal files (`videos/history-ch1/book_notes.md`) may keep the source for fact-checking only.
   Avoid "किताब कहती है" / "किताब का नोट" too. Use "माना जाता है", "परंपरा के अनुसार", "इतिहासकार बताते हैं", "ज़रूरी बात".
2. **No photos, no image or video generation, no subtitles.** Everything is drawn in code.
3. **Respect.** Gods, Jesus, the Buddha and the Prophet are never drawn as faces or figures: use symbols (vajra for Indra, a flame for Agni, the sun, a star for Jesus's birth year, a Bodhi leaf for the Buddha). Avatars and sages appear as silhouettes with a rim light and no detailed face. Kings like Bali are "दानी राजा", never "राक्षस". Varna and caste topics: book facts only, neutral tone, abstract visuals, no people stereotypes.
4. **Facts.** Every fact comes from the book page or a well-known source. Use "कहते हैं" for stories and "माना जाता है" for traditions. Where sources disagree (Rigveda richas 10,462 / 10,552 / 10,600, the Buddha 563–483 BC), add a short "ध्यान दें" note, never a wrong claim. Known book slips are marked ⚠ in `book_notes.md`: do not repeat them as fact.
5. **Show the script first, then build**, unless the user says "बना दो" / "build directly". Never spend ElevenLabs credits on a whole episode before the script is fixed.
6. **Log every generation** as a row in `GENERATIONS.md` (voice chars, render, loudness, notes).

---

## 2. Episode structure (about 25–30 beats, 3:30–5:00)

One beat = one line in `lines.json`. Length follows the topic: a short heading is about 3:30, a big one about 5:00. Keep ≤ 6 min.

| Part | Beats | What |
|---|---|---|
| **Bold opening** | 1 | A bold statement or striking fact, **never a question**, with motion and sound from frame 0. |
| **Bridge** | 1–2 | What this episode is, linked to the last one (or to the previous episode's cliffhanger). |
| **Book page, line by line** | 12–16 | Every fact of the heading, in book order. Explain "why", link each line to the one before. One or two **character lines** (rishi, king, traveller, historian) for drama. A **QA card** wherever a doubt can come up ("वर्ष = साल?", "A.D. = After Death?"). |
| **Quiz** | 7 | Host: "अब परीक्षा। तीन सवाल। घड़ी चल रही है।" then 3 × (question beat + answer beat). The answer beats have `"pause": 3`, `4`, `5`: free silence for the on-screen countdown. The last answer ends with "भाई, हो गया!" |
| **Trick** | 1 | One simple, rhythmic memory trick for the whole episode ("तीन में गायत्री गाई, आठ में खिल खिलाए…"). No tricks in the middle of the video. |
| **Outro** | 1 | A hook for the **next heading in book order**, then its name: "अगले भाग में: सामवेद। फ़ॉलो कीजिए, और साथ चलिए!" |

**Language:** simple spoken Hindi ("ठीक से राज नहीं चल रहा", not "कुशासन"). Book keywords stay as they are (होतृ, अपौरुषेय, संहिता) with a "यानी…" right after. Write **numbers as words** in the voice ("दस हज़ार चार सौ बासठ") and as digits on screen. English words (B.C., Anno Domini, exam facts) are fine where students use them.

**Length and cost:** about 10 ElevenLabs credits per second of video (1 credit per character on `eleven_v4`). 2,300–2,800 characters ≈ 3:50–4:30 ≈ 2,300–2,800 credits.

**Short heading = short video.** If the book has only a few lines on a heading, make a 2–2.5 min episode (about 15–19 beats, ~1,400 characters); never pad it. (User, 2026-10-28.)

`lines.json`:

```json
[
 { "beat": 1, "speaker": "narrator", "text": "तीन कदम। पहले कदम में धरती, दूसरे में आकाश। और तीसरे कदम के लिए, जगह ही नहीं बची।" },
 { "beat": 9, "speaker": "bali", "text": "आइए ब्राह्मण देवता! आज जो माँगेंगे, बलि वही देगा।" },
 { "beat": 20, "speaker": "quizhost", "text": "पहला सवाल: विष्णु का पहला मानव रूप अवतार कौन-सा था?" },
 { "beat": 21, "speaker": "quizhost", "pause": 3, "text": "जवाब: वामन। उनसे पहले के चार अवतार, मानव नहीं थे।" }
]
```

---

## 3. Voices (`voices.json`)

| Speaker | Voice | ID | Use |
|---|---|---|---|
| `narrator` | Edward (British, dark) | `goT3UYdM9bhm0n2lmKQx` | all narration, stability 0.55 |
| `rishi` | Ajay (wise, deep) | `6Z5iST9MV6ETJweKYiob` | rishis, hotri, Vedvyas, stability 0.6 |
| `chief` / `bali` / any king | Danish K (dramatic old) | `r3CPEby3BZ6hrPxHG8h2` | kings, chiefs |
| `persian` / `traveller` / `smith` | George (British storyteller) | `JBFqnCBsd6RMkjVDRZzb` | foreigners; can speak one English line |
| `quizhost` | Ranbir (deep, magnetic) | `yRis6UiS4dtT4Aqv72DC` | the quiz only |

Female characters get a female voice. Pick it from `videos/history-story/voicetest` or ask the user before buying a whole episode.

```json
{ "narrator": { "id": "goT3UYdM9bhm0n2lmKQx", "name": "Edward", "stability": 0.55 },
  "quizhost": { "id": "yRis6UiS4dtT4Aqv72DC", "name": "Ranbir", "stability": 0.5 } }
```

Consecutive lines of one speaker are **one API call** (cached in `parts/` by hash). Editing one narrator line re-buys that whole run of narrator lines, so fix the script before generating.

---

## 4. Pipeline (commands run from the repo root)

```bash
E=videos/history-story/ep6
mkdir -p $E/{music,sfx,out,qa}
cp videos/history-story/ep3/music/*.mp3 $E/music/ && cp videos/history-story/ep3/sfx/*.mp3 $E/sfx/
cp videos/history-story/ep3/land_india.json $E/

# 1. script: write $E/lines.json and $E/voices.json, show the user, wait for ok
# 2. voice (costs credits) and beats
node --env-file=.env scripts/dialogue.mjs $E        # voice.mp3, words.json, narration.txt
node scripts/beats.mjs $E                            # beats.json
node scripts/words.mjs $E                            # every word with its time, for the shot list

# 3. visuals: write $E/video.js (section 5), $E/sfx_plan.json, $E/music_plan.json (section 6)
node render.mjs history-story/ep6 --check            # must say "all N beats draw without errors" and no "T:" warnings
node render.mjs history-story/ep6 --stills 1,5,9.5,…  # about 40–60 times, 1–2 per shot
node scripts/sheet.mjs $E                            # contact sheets in $E/qa/sheet_*.jpg; look at every one and fix

# 4. sound, render, mux, verify
node scripts/mix.mjs $E
node render.mjs history-story/ep6 --workers 4 > $E/render.log 2>&1
ffmpeg -y -i $E/out/video_silent.mp4 -i $E/mix.m4a -map 0:v -map 1:a -c:v copy \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.79:level=false" \
  -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart $E/out/history-story-ep6.mp4
ffmpeg -i $E/out/history-story-ep6.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2
ffmpeg -i $E/out/history-story-ep6.mp4 -vf blackdetect=d=0.5:pix_th=0.10 -an -f null - 2>&1 | grep -c black_start   # 0 is good (grep then exits 1: not an error)

# 5. notes (section 8)
node scripts/notes.mjs $E ep6_notes_hi notes.html
node scripts/notes.mjs $E ep6_notes_en notes_en.html
```

- **Never read or print `.env`.** Scripts load it with `--env-file=.env`.
- `zsh` does not expand globs inside quotes: quote `--include='*.json'` and similar patterns.
- To show the user a PDF or video, open it: `open -a "Google Chrome" file.pdf` (the IDE cannot preview PDFs).

---

## 5. Visuals: how to build `video.js`

### 5.1 Style

- Pure 2D motion graphics: flat vector shapes, soft gradients, warm rim light, glowing accents on dark night, dusk, dawn, teal or earth backgrounds. Cinematic, **not cartoony**.
- **A new shot every 2–4 s**, each starting **on the spoken word** it shows. Whatever is said is on screen right then: the key word slams in as a headline, and the object or symbol of the line animates.
- Something always moves: background glows drift, dust floats, figures breathe, rings pulse. The camera only drifts (±10 px). **No heavy zoom.** Shake only on the 2–4 SFX hits.
- Cuts are 0.28 s side slides with light streaks.
- Fixed frame layout: progress bar at the very top (6 px), the series tag top-left (`प्राचीन भारत · <title>`), a speaker chip top-right when a character or the quiz host speaks. Nothing else sits in those corners.

### 5.2 The shot-list pattern

Copy `videos/history-story/ep3/video.js` and replace the shots. The key helpers inside it:

| Helper | Meaning |
|---|---|
| `shot(at, (c, t, k) => {…})` | a shot that starts at time `at`. `t` = video time, `k` = seconds since the shot began |
| `B(n)` | start of beat n |
| `T(n, 'word', nth)` | start time of a word in beat n (punctuation is ignored; `nth` for a repeated word). A wrong word prints `T: "x" not in beat n` in `--check`: fix every one |
| `E(n)` | end of the last word of beat n |
| `bigText(c, text, x, y, size, col, t - T(…))` | a big word that pops in on its word |
| `headline(c, text, x, y, k, size, col)` | a slam-in title with an underline sweep |
| `label(c, text, x, y, k, size, col, bg)` | a pill label that fades up |
| `text(c, s, x, y, size, col, k)` | plain fading text |
| `map(c, alpha, fill, stroke)` | the subcontinent; returns `P(lon, lat) → [x, y]` |
| `talking(t)` | the speaker whose word is being said right now (use it for sound rings on a character) |

A typical shot:

```js
shot(T(7, 'जम्बूद्वीप'), (c, t, k) => {
  bg(c, t, 'teal', false); hills(c, t, 900, ['rgba(10,40,40,0.8)', 'rgba(6,24,26,0.95)']);
  jamunTree(c, W / 2, 1000, 1.6, t);
  bigText(c, 'जम्बूद्वीप', W / 2, 200, 150, C.gold, k);
  label(c, 'जम्बू = जामुन', W / 2, 980, t - T(7, 'जामुन'), 52, C.ink, C.gold);
});
```

The quiz block, the trick shot, the outro and the `draw()` frame compositor (cuts, shake, vignette, speaker chip, progress bar, series tag) are copied from Ep 3 unchanged. Only the quiz `QUIZ` array changes:

```js
const QUIZ = [
  { q: 20, a: 21, pause: 3, opts: ['पहले', 'तीसरे', 'नौवें', 'दसवें'], ans: 1 },
  { q: 22, a: 23, pause: 4, opts: ['उद्गाता', 'अध्वर्यु', 'होतृ', 'पुरोहित'], ans: 2 },
  { q: 24, a: 25, pause: 5, opts: ['अग्नि', 'इन्द्र', 'सोम', 'वरुण'], ans: 1 },
];
```

The question text types in, the four options slide in after the question ends, a 3/4/5 s countdown ring runs during the pause, and on the answer beat the right option bursts green with "सही जवाब!". Use a `text:` field on a quiz item when the spoken question has numbers in words (on screen: digits). Distractors must be real, plausible names, never a second correct answer (for Vamana do not offer "त्रिविक्रम").

### 5.3 The drawing kit (`engine/mgkit.js`)

Reuse first; add a new drawing to the kit (under a `// ---------- added for Ep N ----------` comment) only when nothing fits, so later episodes can use it.

| Group | Functions |
|---|---|
| Basics | `bg(c, t, theme, stars)` with themes `night dusk earth court dawn teal`; `dust`, `vignette`, `hills`, `glowAt`, `streaks` |
| Text | `headline`, `label`, `crossOut`, `counter(c, n, x, y, k, size, col, unit, year)` (**pass `year = true` for years**, or 1707 prints as "1,707"), `letterMorph` (glitch a letter into another) |
| People | `person(c, x, y, s, t, {robe, sash, turban, crown, beard, staff, bag, pose: 'stand'|'walk'|'point'|'read', flip})`, `sage(…, {talk})`, `headgear(c, x, y, s, 'greek'|'arab'|'persian'|'english'|'scholar')` |
| Objects | `chest` (treasure, opens), `scroll` (unrolls), `book`, `palmLeaves`, `quill`, `pot`, `coin`, `stoneSlab`, `brush`, `hourglass`, `newspaper`, `camera`, `brain`, `printingPress`, `bulb`, `hut`, `ship`, `camel`, `market`, `university`, `camp`, `lionPillar`, `flag`, `yajna` (fire altar), `somaCup`, `cow` |
| Nature | `peaks` (Himalaya), `river`, `waves`, `tree`, `jamunTree`, `grass`, `earthLayers`, `sunDisc` |
| Symbols | `vajra` (Indra), `flameIcon` (Agni), `bodhiLeaf` (the Buddha), `footprint` (Vamana's steps), `cosmicFigure` (an abstract figure of light) |
| Ideas | `soundRings`, `waveform`, `segmentRing`, `dotGrid`, `route` (dashed path with a moving dot), `landMap` |

Episode-local drawings (rocket, calendar, star, umbrella boy, avatar icons, pookalam, music notes) live in that episode's `video.js` (see Ep 4 and Ep 5) and can be moved into the kit when a second episode needs them.

### 5.4 Ideas that worked

- **Numbers**: count them up (`counter`) with sound rings; bar races for comparisons (Indra 250 vs Agni 200).
- **Lists**: chips or tiles popping in one per spoken word (four sources, five avatars, four mandals).
- **Names and words**: `letterMorph` (स → ह, सिन्धु → हिन्दू), equations (उप + इन्द्र = उपेन्द्र).
- **Time**: a "road of time" with a star in the middle and the two halves lighting up (Ep 4).
- **Geography**: `map()` + `soundRings` on a place, arrows across the country, a flag marching along a `route`.
- **Story**: silhouettes with a rim light, a yajna fire, a character growing past the clouds, footprints stamping.
- **QA cards**: a crossed-out wrong idea next to the right one.
- **Opening**: rays streaming in from the edges from frame 0, then the bold word slams.

### 5.5 Look at every still and fix

Problems hit before:
- Labels covering a figure or the map.
- Text overlapping text, and a label too close to the top-left tag.
- Years printed with commas.
- An empty frame before a shot's first word: give it a filler like "एक ट्रिक".
- A drawing that reads wrong. The first vajra looked like an insect, a stick figure looked childish, and a white beard looked like a mask on a dark face.
- Something drawn behind a head that reads as a halo.
- A full-frame fill that does not reach the edges: fill `-200 … W+400`.
- Map clips that show a box edge.

Fix, re-render those stills, and only then mix and render.

---

## 6. Sound

**Music pack** (copied from Ep 3, all instrumental, cost 0):

| Cue | Sec | Mood | Used for |
|---|---|---|---|
| `h_wonder` | 60 | wonder | openings |
| `h_fireside` | 120 | calm, story | explanation |
| `h_journey` | 170 | flowing | long fact sections |
| `h_mystery` | 45 | mystery | questions, the unknown |
| `h_empire` | 50 | epic | climaxes (Vamana grows) |
| `h_battle` / `h_storm` | 45 / 40 | war, storm | battles |
| `h_quiz` | 70 | ticking | the quiz |
| `h_finale` | 45 | uplifting | trick and outro |
| `h_trailer` / `h_comedy` | 35 / 30 | — | rarely |

`music_plan.json`: cover every beat; **a cue must be at least as long as its beats** (no looping):

```json
[{ "cue": "h_fireside", "fromBeat": 1, "toBeat": 9, "offset": 0, "gain": 0.55, "fadeIn": 1.0, "fadeOut": 1.0 },
 { "cue": "h_quiz", "fromBeat": 19, "toBeat": 25, "offset": 0, "gain": 0.5, "fadeIn": 1.0, "fadeOut": 1.0 },
 { "cue": "h_finale", "fromBeat": 26, "toBeat": 27, "offset": 0, "gain": 0.6, "fadeIn": 1.0, "fadeOut": 2.0 }]
```

**SFX: very few, 2–4 per episode**, on the big reveals only. Pack: braam, reveal, portal, rumble, thunderclap, drumroll, conch, chant, choir, chakra, gasp, plop, paperslide, river, seastorm, storm, market, march, horses, elephant, camelgrunt, tribal, warhorn, crowdroar, saw.

```json
[{ "beat": 2, "word": "ऋग्वेद", "sfx": "reveal", "gain": 0.5, "shake": 0.4 },
 { "beat": 16, "word": "इन्द्र", "sfx": "thunderclap", "gain": 0.4, "shake": 0.5 }]
```

`shake` makes the camera shake on the same frame as the sound. Leave it out for a soft cue.

---

## 7. Final checks before telling the user

- `--check` is clean, every still sheet has been looked at, and the problems are fixed.
- Loudness is about −14 LUFS with a peak at or below −1.5 dBTP, and the black-frame scan is 0.
- Length and credits are noted, and a row is added in `GENERATIONS.md`.
- Search the episode for the book's name: `grep -ril '<book name>' videos/history-story/epN` must find nothing.
- The report to the user is short Hinglish: the path, the length, what is covered, the quiz, the trick, the next episode, the cost, and anything that was **not** checked (for example: "stills only, not watched in full").

---

## 8. Study notes: two PDFs per episode (Hindi + English)

Chosen format "B": a **2–3 page A4 revision sheet**. A teal title band with the key numbers, then a two-column grid of short cards, one or two small video stills, a "याद रखो" card, a trick card and 6 practice questions. Clean and white, one accent colour, big Noto Sans Devanagari type. Not colourful or "funky" (a long colourful version was rejected).

`scripts/notes.mjs` holds all the styling. A notes file is only content:

```html
<div class="band">
  <div><div class="k">प्राचीन भारत · भाग 3 · रिवीज़न शीट</div><h1>ऋग्वेद</h1></div>
  <div class="nums"><div><div class="v">10</div><div class="l">मंडल</div></div>
    <div><div class="v">1028</div><div class="l">सूक्त</div></div></div>
</div>
<div class="grid">
  <div class="card"><h3><span>1</span>क्या है?</h3><ul><li><b>ऋचाओं का संग्रह</b></li></ul></div>
  <div class="card"><h3><span>2</span>होतृ</h3><ul><li>पाठकर्ता ऋषि</li></ul><img src="qa/still_41.20.png"></div>
  <div class="card wide"><h3><span>3</span>मंडलों के राज़</h3>
    <div class="row"><div class="m">3</div><div><span class="hl">गायत्री मंत्र</span>: विश्वामित्र</div></div></div>
  <div class="card wide key"><h3><span>!</span>याद रखो</h3>3 गायत्री · 8 खिल · 9 सोम · 10 पुरुषसूक्त<br>
    <span class="small">ध्यान दें: …</span></div>
  <div class="card wide trick"><h3><span>★</span>ट्रिक</h3>तीन में गायत्री गाई, …<div class="how">3 = गायत्री · …</div></div>
  <div class="card wide"><h3><span>?</span>अभ्यास प्रश्न</h3>
    <div class="quiz"><div>गायत्री मंत्र किस मंडल में? <i>तीसरे</i></div> …</div></div>
</div>
```

| Class | Use |
|---|---|
| `.band` + `.nums` | title strip with 2–3 key numbers |
| `.grid` > `.card` (`.wide` spans both columns) | one topic per card, `h3 > span` is its number |
| `.row > .m` | a numbered or labelled row (mandal number, who said which name) |
| `.hl` | the highlighted keyword |
| `.key` | the "याद रखो" / "Remember" card |
| `.trick` (+ `.how`) | the trick, and what each part stands for |
| `.quiz` with `<i>` answers | the practice questions |
| `table` | small tables (BC/AD names) |
| `.small` | a short "ध्यान दें / Note" line |

Rules:
- `notes_en.html` is the same sheet in English. Keep the Hindi term next to the English one where students need it ("Hotri", "ईसा पूर्व (ई.पू.)"), and write tricks in Roman Hinglish ("Teen mein Gayatri gaayi…").
- Images are video stills: `<img src="qa/still_157.50.png">`. Render the still first with `render.mjs --stills`. The script crops the frame header and writes a small JPEG to `notes_img/`.
- The script prints the page count: **2–3 pages**. If it says 4, cut words or an image.
- No book name, no "पेज 1", no "किताब के अनुसार".
- Check the look by opening the PDF in the browser.

---

## 9. Costs to tell the user

- **ElevenLabs:** about 10 credits per second of video (2,200–2,800 per episode). Music and SFX come from the pack for 0. If a line changes after generation, the cost is that speaker's whole run of lines.
- **Claude:** usage cannot be seen from inside a session. An episode is roughly USD 15–30 at API rates (Opus 5.5: USD 4 in / USD 20 out per million tokens). `/cost` shows the session's spend; on Pro/Max it counts against plan limits.
- **Rendering and notes** are local, so they cost 0. A render takes about 1–1.5 min at 4 workers.

---

## 10. Where things live

| Path | What |
|---|---|
| `videos/history-ch1/book_notes.md` | facts of every book heading (⚠ = book error). Internal only. |
| `videos/history-ch1/series_plan.md` | the heading order (episode list and playlists) |
| `videos/history-story/plan_ep3-5.md` | an example episode plan with costs |
| `videos/history-story/epN/` | the episodes; Ep 3 is the template |
| `engine/mgkit.js` | the drawing kit |
| `scripts/dialogue.mjs`, `beats.mjs`, `words.mjs`, `mix.mjs`, `sheet.mjs`, `notes.mjs` | the pipeline |
| `GENERATIONS.md` | the log of every generation |

The 3D diorama series (`videos/history-ch1/epN`, `engine/diorama.js`, `engine/history.js`) is the older style, which the user replaced with this one. Do not use it for new episodes.

---

## 11. Thumbnails and the CMS

- **Thumbnails are YouTube format: 1280x720 (16:9), Hindi and English.** Add the episode to `EPS` in `videos/history-story/thumbs.js` (a 2–4 word hook in each language, a short title, one drawn visual on the right), then `node scripts/thumbs.mjs history-story`. They land in `epN/thumb_hi.jpg` and `epN/thumb_en.jpg`. Check them in a grid: text must not touch the visual, numbers must not run together, and no figure may sit under a footprint or label.
- **CMS (Content Studio):** push only what the user calls final. Add the episode to `videos/history-story/cms_content.json` (EN + HI fields), then:
  `CMS_KEY=… node scripts/cms_push.mjs videos/history-story --episode N` (the data and the timed script; add `--dry` first),
  `CMS_KEY=… node scripts/cms_upload.mjs videos/history-story --episode N` (the video goes to videoHi and video, the PDFs to notesHi and notes),
  then upload the two thumbnails to `thumbUrl` / `thumbHi` with `/ingest/upload/inline`. Report the CMS reply (created or updated, ids). Show id: `s17931266236960841`. Never put PYQs there unless the exam and year are verified.

---

## 12. Memory-first episodes (user, 28 Oct): the current way

- **Only what the book says** on that heading. No extra facts (the user rejected sa-re-ga-ma, hotri comparisons, shakhas from another paragraph). A one-line "यानी …" explanation or a tiny story/analogy is fine; new facts are not.
- **One thread** for the whole episode, said in the opening and repeated at the end ("बोला तो ऋग्, गाया तो साम", "यज्ञ की रूलबुक", "ज़िंदगी का वेद").
- **पहचान पत्र (ID card, `idCard` in mgkit)** on the right, one row per fact on the spoken word, with the **"बात n/5" tracker** on top; story moments go full-frame. Beat "तो पहचान पत्र तैयार: …" lights the rows one by one and stamps "याद! ✓", then the quiz.
- **Feel-good look:** `warm(c, t, 'morning' | 'golden' | 'sky')` = bg + `bokeh` + light dust; big titles at y ≥ 260 so they clear the tracker.
- **Music:** `videos/history-story/music_v/music/` (v_open, v_study, v_quiz, v_outro) with 2–2.5 s crossfades, gains 0.45–0.55. A cue must cover its beats (v_study is 150 s; use `offset`).
- **Big topics split** into भाग 1 / भाग 2 / भाग 3 of about 2.5–3 min each.
