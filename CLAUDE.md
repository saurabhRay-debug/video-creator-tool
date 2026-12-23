# CLAUDE.md: video_generations

Code-made Hindi videos for Instagram Reels and YouTube Shorts (9:16). Every frame is drawn in code on a Canvas, rendered with headless Chrome, and encoded with ffmpeg. The voice, music and sound effects come from ElevenLabs. No image or video generation models are used.

Read this file first in every session. **Before making or changing any video, read `VIDEO_LEARNINGS.md`**: the owner's do/don't rules (type safe zones, bright type on dark, terms-only headings, source-footage checks, no empty seconds, suspense teaser endings). Add new feedback there too. `VIDEO_RULES.md` is the one-file do/don't summary of all feedback from all series (plus the mistakes log); keep it in step. `GENERATIONS.md` logs every generated asset (voice, music, SFX, images, renders) with its settings and what is planned next. **Add a row there every time you generate something.** `MASTER_PROMPT_VIDEO_REMAKE.md` is the one prompt for "here is our raw footage → make the best video" jobs (all improvements so far, pipeline, QA, poster, job card). `NOTES.md` has the command reference. `SETUP.md` installs the project on a new Mac or Windows PC. `prompt.md` is the original manual this project started from: routes, render contract and quality checks.

**GitHub sync:** when the user says "push kar do", "server pe push kar do" or "GitHub se sync kar do", follow `GIT_SYNC.md` exactly: commit, pull, stop and ask on a merge conflict, otherwise push. The user does not use Git themselves.

**Third-party style library (`skills/`, 2026-10-29):** 378 downloaded GitHub video-skill repos (all 370 of the awesome-claude-video-skills list that fit under 500 MB, plus 8 picked by hand), ~11 GB, for borrowing style recipes into our own theme packs. Reference only. Only `skills/INDEX.md` and `skills/_manifest.json` are in git; each laptop downloads the repos with `npm run skills` (part of `npm run setup`, see SETUP.md "Team quick start"). Read `skills/INDEX.md` first: never run their scripts in this project, never copy code from repos with no licence.

**History story series (`videos/history-story`, current):** use the project skill `.claude/skills/history-episode/SKILL.md` (`/history-episode`). It has the full pipeline, rules (never name the source book), visuals kit, quiz, sound and the Hindi + English notes PDFs.

**Rule for every series (user, 2026-10-28): the recipe lives in the folder.**
- Every series folder (`videos/<series>/`) **must** have a `series_plan.md`: the episode list, the rules and all user feedback (newest wins), the style, sound, voices with IDs, the episode template, the file layout, the build commands, the cost, and a dated decision log. Create it with the first episode; never generate a series without it.
- Every episode folder (`videos/<series>/epN/`) **must** have an `EPISODE.md`: the plot beat by beat with times, the decisions for that episode, the files, the exact rebuild commands, the status and a version history.
- **Keep both up to date.** Whenever the user gives feedback or something changes on a series you are working on, update `series_plan.md` (the section it belongs to + the decision log) and the episode's `EPISODE.md` in the same session, before you report back. Read `series_plan.md` first when you continue a series.
- Example: `videos/tribal-revolts/series_plan.md` and `videos/tribal-revolts/ep1/EPISODE.md`.

**Tribal Revolts of India (`videos/tribal-revolts`, current; handed over to Aakash, start with `videos/tribal-revolts/HANDOFF.md`):** use the project skill `.claude/skills/tribal-revolt-episode/SKILL.md` and the recipe in `videos/tribal-revolts/series_plan.md`. Ep 1 (Chuar) v6 is the reference episode: `ep1/EPISODE.md`.

**Current Affairs reels (`videos/current-affairs`, current, 2026-10-29):** 9:16, 40–60 s, light theme (`engine/ca.js`), big fact type, no subtitles, FOOTAGE windows (V2 = `--lang v2` green). Read `videos/current-affairs/series_plan.md` first.

**Light · Class 10 Science ch 9 (`videos/light-ch9`, current, 2026-10-29):** 18 episodes, 9:16, 2–2.5 min, fully motion graphics, no zoom. Read `videos/light-ch9/series_plan.md` first.

**Human Eye · Class 10 Science ch 10 (`videos/eye-ch10`, planned, 2026-10-29):** continues the Light series, same rules and style. 13 episodes, 9:16, 2–2.5 min. Facts are in `book_notes.md`, because the PDF came in chat only. Read `videos/eye-ch10/series_plan.md` first.

**Early Humans remake (`videos/early-humans`, current, 2026-10-29):** remake of the published NCERT Class 11 Theme 1 CMS videos. Keep the source footage and its dialogue scenes, write a new VO, add motion-graphics type and strong SFX, never mention exams. Read `videos/early-humans/series_plan.md` first.

**Historical Background · polity show 1 (`videos/historical-background`, current, 2026-10-29):** pulled from the CMS (show `s1793257407181c411`, 18 episodes; Ep 1–3 scripts approved there). 16:9, Hindi multi-voice, Tribal 2D kit with the world drawn at 0.8 so nothing sits in the top/bottom 20 %, era ribbon, no subtitles, ~200 SFX per episode. Ep 1 v1 rendered (12:20); Ep 2–3 voiced. The old `videos/polity-ch1` is a separate older project. Read `videos/historical-background/series_plan.md` first.

**English Grammar · 120 Rules (`videos/english-grammar`, current, 2026-10-29):** error-spotting rules from the user's PDF, 30 vertical 9:16 reels (≤ 3:00, 3–4 rules each), Hinglish voice + English type, every rule acted out as an animated scene, Aman + Riya dialogue (two voices), positive colours, ending = revise → revise questions → next-video suspense. Ep 1 v1 rendered (`ep1/out/english-grammar-ep1.mp4`), kit `engine/grammar.js`. Never name the book or copy its sentences. Read `videos/english-grammar/series_plan.md` first.

**Decline of the Mughal Empire (`videos/mughal-decline`, current, 2026-10-30):** from the user's 2-page key-points PDF (`book_notes.md`). 3 episodes × 6–7 min, 16:9, 3 s shots with direct cuts, semi-realistic 2D, no zoom, dialogue at 20–30 s. Ep 1 script v1 waits for OK. Read `videos/mughal-decline/series_plan.md` first. The 9:16 trial reel (v6, 2D + 9 Google Flow 3D clips) is the reference for **`MASTER_PROMPT_HYBRID_REEL.md`**, the one prompt for "make a crazy reel like the Mughal one".

**Modern History Overview (`videos/modern-history-overview`, current, 2026-11-07):** one Hindi + English 16:9 video per book chapter (Ch 1–10). Use the project skill `.claude/skills/overview-chapter/SKILL.md` (`/overview-chapter`); Ch 8 (`ch8/`) is the reference build. The owner's paste-in prompt is `MASTER_PROMPT_OVERVIEW_CHAPTER.md`. Read `videos/modern-history-overview/series_plan.md` first.

**App-ad drama reels (Flow + CTA v3: `videos/teacher-app`, `rail-station-app`, `seema-sabziwala`):** the one prompt for "is reel jaisa app ad banao" is **`MASTER_PROMPT_APP_AD_REEL.md`**; Teacher CTET ep1 is the reference build.

**History series (प्राचीन भारत, Lucent book):** read `videos/history-ch1/HANDOFF.md` first. It has the full rules, pipeline, voices, status and next steps, and it overrides this file for that series.

---

## 0. Current work (2026-10-27): Indian Polity series

**Indian Polity · Chapter 1 · Historical Background**, a study series for UPSC/exam students, from the user's book (10 page photos). Plan: `videos/polity-ch1/series_plan.md` (21 episodes, length follows the topic, 3–6 min). Ep 1 is rendered: `videos/polity-ch1/ep1/out/polity-ch1-ep1.mp4` (Hindi text) and `polity-ch1-ep1_en.mp4` (English text), **v3 (retention cut: promise opening, 4 memory tricks with a counter, roadmap, 5-question quiz) rendered 27 Oct, 6:24**, waiting for review; v2 kept as `*_v2.mp4`. **Ep 2 (Regulating Act 1773) rendered** with retention features (hook montage + "5 सवाल" promise, roadmap bar, mid-teaser, 5-question quiz with timer/score at the end): `videos/polity-ch1/ep2/out/`. Use `ep2/video.js` as the template from now on. **Ep 3 (Amending Act 1781) rendered** too: `videos/polity-ch1/ep3/out/`. Next: Ep 4 Pitt’s India Act 1784 (+ Act of 1786 goes in Ep 5 per the plan).

Different from the 1857 series:
- **Landscape 1920x1080**, pastel cinematic style `engine/pastel.js`, font Baloo 2. `video.js` returns `width/height`; `render.mjs --lang en` renders the English on-screen text version.
- **Easy Hinglish** narration; book keywords stay in English. Never "GoI Act", always "Government of India Act".
- **Multi-voice**: `lines.json` ({beat, speaker, text, pause?}) + `voices.json` → `scripts/dialogue.mjs` (replaces tts.mjs here). Student character **Lakshmi** (female voice). Female characters always female voices.
- Music pack `p_*` in `ep1/music` is for the whole series: copy, don't regenerate. Keep ElevenLabs cost low.
- PYQs: the user will send a list; verify exam + year before showing one. Until then the quiz is a "Practice Question".
- Whisper is **not** installed on this machine (section 3 is wrong about that).

## 0a. Next series (2026-10-27): प्राचीन भारत · इतिहास (3D)

From the user's Lucent GK book, pages 1–16 (photos). Facts: `videos/history-ch1/book_notes.md` (⚠ = book errors, never shown as fact). Plan: `videos/history-ch1/series_plan.md`: **one pink book heading = one episode, title word for word from the book**, about 5 min each (max 6–7), grouped into **12 playlists of 4–5 episodes** (52 episodes).
- Style: **real 3D pop-up diorama** with Three.js (`engine/diorama.js`): the book opens and the page's world pops up; geometric cutout puppets (Indian shadow-puppet look), golden rim-glow (OutlinePass), sunset multiplane, bloom, boxless subtitles. 16:9 landscape. The user's style brief is "Format 15" (cutout puppet mythology + rim-glow + multiplane sunset), made 3D and "crazy".
- Style test: `videos/history-style/` (14.5 s). **User said "don't stop, keep making all the videos"** (2026-10-27), so episodes are built one after another without waiting for review.
- Done (27 Oct): Ep 1 भारत का इतिहास (6:27), Ep 2 प्राचीन भारतीय इतिहास के स्रोत (5:38), Ep 3 ऋग्वेद (6:02), Ep 4 ईसा पूर्व एवं ईसवी (6:33), Ep 5 वामन अवतार, all in `videos/history-ch1/epN/out/history-ch1-epN.mp4`. Next: Playlist 2 (Ep 6 सामवेद …).
- Build an episode: copy `ep5/` layout. `lines.json` → `scripts/dialogue.mjs` → `beats.mjs` → `video.js` on `engine/episode.js` + `engine/history.js` kit → `sfx_plan.json`/`music_plan.json` (series pack `videos/history-ch1/music`, `sfx`) → `--check` → stills → `mix.mjs` → render → mux → black-frame scan. Each episode's outro must name the **next episode in plan order**.
- Gotcha: shapes with collinear points made NaN normals → huge black blocks via bloom; `cut()` now fixes normals. Keep smoothstep(edge0 < edge1). Don't draw Jesus, the Buddha or the Prophet; use symbols.
- Need: pages 17+ for अशोक; voices for this series.

## 1. Where we stopped on the 1857 series (2026-10-26, evening)

**Current work:** a 4-episode Reels series on the Revolt of 1857, "1857 · आज़ादी की पहली लड़ाई".

| Ep | Folder | Beats of the old long video | Status |
|---|---|---|---|
| 1 · चिंगारी | `videos/1857-ep1` | 1–9 | **Done.** Rendered as `out/1857-ep1.mp4` (2:41, 1080x1920, 30 fps, -14.6 LUFS). **Waiting for the user's feedback.** |
| 2 · आग | `videos/1857-ep2` | new intro + new beat (replaces old 10) + 11–17 | **Done.** `videos/1857-ep2/out/1857-ep2.mp4` (2:29, -14.7 LUFS, -1.6 dBTP). First episode in the new style (natural colours, real photos, layout grid). **Waiting for the user's feedback.** |
| 3 · तूफ़ान | not created yet | 18–26 (Kanpur, Hazrat Mahal, Lakshmibai, Kunwar Singh, Bareilly, the British strike back, Delhi falls, Zafar, Lucknow falls) | Cliffhanger: "Rani ab kya karegi?" |
| 4 · अंत और शुरुआत | not created yet | 27–36 (Rani's end, Kunwar Singh, Tatya, Nana Saheb, why it failed, 1858, 1947, CTA) | Series finale |

**Next steps**
1. Ask the user for feedback on Ep 2 and apply it.
2. Build Ep 3 and Ep 4 in the Ep 2 style (section 7). Use `videos/1857-ep2/video.js` and `engine/nature.js` as the template, not Ep 1.
3. Optional: Ep 1 is still in the old purple style with the progress bar at y=206. Re-render it only if the user asks.

**Older work:** `videos/revolt-1857` is the single 8-minute version (parchment style). It is the **source of the voice, beats and research for all episodes**. Do not delete it. Its last good export is `out/revolt-1857_v2.mp4`. The v3 render (with the new Mangal Pandey and Kunwar Singh portraits) was stopped by the user, and the series replaces it.

---

## 2. The user and how to work with them

- **Reply language:** Hinglish (Hindi in Latin letters, mixed with English), short and direct. The user writes in Hinglish or Hindi.
- **Narration language:** Hindi in Devanagari, **simple spoken Hindi**. Avoid bookish words: "ठीक से राज नहीं चल रहा" not "कुशासन", "शहीद हो गईं" not "वीरगति को प्राप्त हुईं", "नेता बनिए" not "नेतृत्व कीजिए", "गंगा में बहा दी" not "अर्पित कर दी". A needed term (like "हड़प नीति") can stay if the next sentence explains it.
- **Scripts must explain, not list.** Every event says why it happened or why it mattered, and links to the line before it. The user rejected a staccato, "AI-generated" first draft.
- **Motion is the top priority.** The user rejected a slow version: "kam motion ke saath log zyada der tak nahi dekh payenge". Something must move on screen at every moment, synced to the voice. See section 5. In their words, visuals and SFX should be "ekdum crazy, kuch bhi dull aur boring nahi".
- **Review gates:** show the script first, then stills, then render. The user explicitly asks for a review before development starts.
- **Images:** the user wants real portraits from verified sources (Wikimedia/Wikipedia) and handles copyright themselves (internal use). Still, never present a later artwork as a contemporary picture. Say so in CREDITS and use "चित्र प्रतीकात्मक" where it applies.
- **Facts:** every on-screen or spoken fact needs a source in `research.md`. When sources disagree, use the safer wording ("जून 1858", not a contested exact date) and use "कहते हैं" for traditional stories.
- **Sub-agents:** allowed if useful. So far one agent did all the work, because the visual consistency of one style is easier that way.

---

## 3. Setup, keys and permissions

- **Tools installed:** Node 24, ffmpeg 8.1 (has libx264 and drawtext), uv, Python 3.15 (use `uv python pin 3.12` for Manim), openai-whisper (installed via `uv tool`, Python 3.12), Blender 5.2.
  - Blender is launched by a **wrapper script** at `/opt/homebrew/bin/blender`. A symlink breaks Blender: it cannot find its own Python.
- **`.env`** (gitignored) holds `ELEVENLABS_API_KEY`, `ELEVENLABS_VOICE_ID=1Aie2uJth4C8yJFtqoIC` and `ELEVENLABS_MODEL_ID=eleven_v4`.
  - **Never read, print or cat `.env`.** Claude is denied from reading it. Scripts load it with `node --env-file=.env …`.
  - The template is `env.example`. Its name has no dot, because a deny rule blocks `.env.*`.
- **Permissions** are in `.claude/settings.json`: acceptEdits mode, with node/npm/ffmpeg/uv/blender/WebSearch/WebFetch allowed. `sudo`, `git push`, `rm -rf /` and reading `.env` or `~/.ssh` are denied. `rm`, `brew install`, `uvx` and edits to `.claude/**` ask first.
- **Project skill:** `.claude/skills/make-video/SKILL.md` (`/make-video <topic>`). It holds the research → script → voice → engine → stills → render steps and the language and motion rules.

---

## 4. Voice (ElevenLabs)

- **Voice:** "Shivank S", ID `1Aie2uJth4C8yJFtqoIC`. A Hindi male voice tagged as a psychological-horror voice. The user approved it.
- **Model:** `eleven_v4`. The voice is verified for Hindi on v4, and v4 takes up to **10,000 characters per call**. (`eleven_v3` caps at 5,000.)
- **Speed:** about **2.04 words/s** on v4 (2.36 on v3). Use this to estimate length: 1,075 words came out at 7:58.
- `scripts/tts.mjs <dir>` turns `narration.txt` into `voice.mp3` + `words.json` (word timings from the `/with-timestamps` alignment). It skips the call if the text, voice and model have not changed (a hash check). Use `--force` only when asked.
- **Write numbers as words** in `narration.txt` ("अठारह सौ सत्तावन"). On-screen text uses digits.
- **Episodes reuse the old voice.** `scripts/splice.mjs` cuts a beat range from `videos/revolt-1857/voice.mp3` and joins it with newly generated intro and outro lines (`parts/intro`, `parts/outro`) and silence gaps, all listed in `episode.json`. Only the new lines cost credits.

---

## 5. Motion style (the rules the user cares most about)

**The rule:** nothing holds still for more than about 1 second, and the picture reacts to the voice.

Every video gets these:
1. **Camera:** a constant slow drift and zoom per beat (even beats push in, odd beats pull out), plus a quick **punch-in on key words**. The key words are listed per beat in `KEY` in `video.js`.
2. **Shake + sound effect on impacts:** shots, stamps, gates, swords, booms. Both come from one file, `sfx_plan.json`, through `engine/timing.js`, so the shake and the sound land on the same frame.
3. **Fast transitions** instead of slow fades: a whip (slide + blur) that alternates with a circle reveal (a growing circle with a glowing ring).
4. **Captions in viral style:** each group of words pops in, the spoken word grows and turns yellow, and key words turn orange.
5. **Particles:** dust always, and embers in fire or war beats (`EMBER` per beat).
6. **Pop-ins** for everything that appears: `pop()` is a clamped outBack. **Slam** for big titles. **Rings and bursts** on reveals.
7. **Characters are alive:** they blink, breathe, walk and change mood (eyebrows).
8. **A progress bar** at the top, and chapter or episode labels.
9. **Hook in the first second:** something moves and sounds from frame 0, and the title slams with a boom.
10. **Each episode ends on a cliffhanger:** a question, a teaser card for the next episode, and a "+ फ़ॉलो करें" button.

**Visual style of the series:** inspired by Kurzgesagt ("hybrid", chosen by the user).
- Dark night palette (navy → purple) with bright orange, pink, cyan and yellow accents, and glows.
- Twinkling sky and parallax hills.
- Flat round characters made with `dude()`.
- Real portraits in round glowing frames with a turning dashed orbit, via `portrait()`.
- Flat fire, waves and props. Bold Noto Sans Devanagari titles with glow.

**Update for Ep 2 onward (user feedback, 2026-10-26).** Ep 1 used the purple night palette everywhere and labels collided. From Ep 2:
- **Natural colours per scene.** Day = blue sky and green land. Water is blue. Night is dark only in real night scenes. Fire is orange. Palettes: `day`, `dusk`, `night`, `fort`, `map`, `studio` (see `videos/1857-ep2/script.md`).
- **Real pictures of people** wherever a named person appears, plus contemporary engravings or photos of places as archive cards. History needs faces, or viewers don't connect.
- **Fixed layout grid:** progress bar at the very top edge (not at y=206), one header tag, a stage, an info row for name plates, then captions. Labels go into slots, never over a portrait.

**Old style (revolt-1857):** parchment, ink and sepia, with arch-framed portraits and a map of the Ganga–Yamuna plain (cities and rivers only, no borders). It is not used for the series.

---

## 6. Music and sound effects

- **Music:** the ElevenLabs Music API via `scripts/music.mjs <dir>`. It reads `music_cues.json` (`{id, seconds, prompt}`) and writes `music/<id>.mp3`. Files that exist are skipped.
  - Always ask for instrumental music (`force_instrumental`).
  - Prompts that worked: an Indian epic feel (dhol, shehnai, sarangi, bansuri, tanpura) mixed with modern cinematic or electronic sounds.
- **Placement:** `music_plan.json` sets `{cue, fromBeat, toBeat, offset, gain, fadeIn, fadeOut}`. Music follows the drama:
  - tension under hooks and build-ups;
  - war or heroic music for rising action;
  - sad music for deaths and massacres;
  - a hopeful swell at the end;
  - a riser before turning points, then a boom on the reveal.
  - Full silence is used only briefly and on purpose. The user asked for "BGM jahan zarurat hai, more dramatic and cinematic", then for more music overall.
- **Sound effects:** `scripts/sfx.mjs <dir>` reads `sfx_cues.json`. 17 effects exist in `videos/revolt-1857/sfx/` and are copied into each episode: boom, whoosh, volley, stamp, sword, chains, fire, gallop, heartbeat, riser, drum, gate, crowd, bell, creak, tear, paper.
- **Mix:** `scripts/mix.mjs <dir>` mixes voice + music + SFX into `mix.m4a`.
  - Music and SFX duck under the voice by sidechain compression. SFX duck less.
  - The music bus is at 0.40 and the SFX bus at 0.55.
- **Final mux:** loudness to about -14 LUFS, then a limiter, because loudnorm alone does not hold the true peak (v2 came out at +2 dBTP):

```bash
ffmpeg -y -i out/video_silent.mp4 -i mix.m4a -map 0:v -map 1:a -c:v copy \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.79:level=false" \
  -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart out/<name>.mp4
```

`limit=0.84` gave -0.7 dBTP on Ep 1. `limit=0.79` gave -1.6 dBTP on Ep 2, so use 0.79.

---

## 7. How to build an episode (repeat for Ep 2–4)

1. `mkdir -p videos/1857-epN/{parts/intro,parts/outro,music,sfx}`.
2. **First read the previous episode's whole `narration.txt`.** The new intro must pick up exactly where the last episode ended (its cliffhanger question), and the first reused beat must not repeat what the last episode already said. If an old beat repeats it, write a new line for it (Ep 2 replaced old beat 10 with `parts/b10`). The user rejected an Ep 2 draft for not connecting to Ep 1.
   Then write the intro: a 1-line cold-open hook in simple Hindi. Example from Ep 1: "एक कारतूस। एक अफ़वाह। और सौ साल पुराना अंग्रेज़ी राज, हिल गया।"
3. Write the outro as 2 lines (2 beats): a cliffhanger question, then "ये जानेंगे अगले भाग में। फ़ॉलो कर लीजिए…".
4. Recap if needed: the episode must feel connected. A short "पिछले भाग में…" line is fine.
5. Generate the new lines: `node --env-file=.env scripts/tts.mjs videos/1857-epN/parts/intro`, and the same for `parts/outro`. To make the outro 2 beats, split its narration.txt into 2 lines after the TTS run. The word count does not change.
6. Write `episode.json`: `parts: [{from: "parts/intro"}, {gap: 2.8}, {from: "../revolt-1857", beats: [a, b]}, {gap: 0.3}, {from: "parts/outro"}]`. The 2.8 s gap is for the title sting.
7. Run `node scripts/splice.mjs videos/1857-epN`, then `node scripts/beats.mjs videos/1857-epN`.
8. `cp videos/revolt-1857/music/*.mp3 videos/revolt-1857/sfx/*.mp3` into the episode. Write `music_cues.json` for a new theme sting, a story score and a cliffhanger cue, then run `scripts/music.mjs`.
9. Write `video.js`, using `videos/1857-ep1/video.js` as the template: the same imports, the `at()`/`KEY`/`EMBER` setup, the frame composition and the transitions. Write one scene function per beat. Reuse Ep 1's helpers (cartridge, crown, companyFlag with a Union Jack, ship, waves, barrel).
10. Write `sfx_plan.json` (`{beat, word?, offset?, sfx, gain, shake?}`) and `music_plan.json`.
11. Run `node render.mjs 1857-epN --check`. It must say "all beats draw without errors" with **no word warnings**. A warning means a key word or sfx word is not in that beat's text.
12. Make stills: `node render.mjs 1857-epN --stills <times>`, then `node scripts/sheet.mjs videos/1857-epN`. Look at every sheet and fix what you see, **then** show the user.
13. `node scripts/mix.mjs videos/1857-epN`.
14. Render with `node render.mjs 1857-epN --workers 4` (about 30 s for 2.5 min), mux (section 6), ffprobe, and check loudness.

**Portraits available** in `assets/portraits/` (see `CREDITS.md`): zafar, dalhousie, nana, hazrat, rani, tatya (April 1859 sketch, needs high contrast), mangal (later sketch, not from his time), kunwar (c. 1858 engraving). **Bakht Khan and Khan Bahadur Khan have no verified picture**: use flat characters or silhouettes. The Commons "General_Bakht_Khan.jpg" is a photo of a modern statue with no verified identity, so it was rejected.

---

## 8. Engine and scripts

| File | What it does |
|---|---|
| `index.html` + `engine/main.js` | Loads `videos/<slug>/video.js`, `beats.json`, `words.json`. Exposes `renderFrame(t)`, `DURATION`, `FPS`, `READY`. Without `&render` it shows a preview with a seek bar, beat ticks, Space/arrows (Shift+arrow = next/previous beat), `?t=` start, and plays `mix.m4a`. |
| `engine/core.js` | easing, `win`, `hash`/`noise1` (deterministic, no Math.random or clock), image and JSON loading |
| `engine/timing.js` | `indexBeats`, `wordIndex`, `cueTime`. Shared by the page and `mix.mjs`. |
| `engine/fx.js` | `camera` (drift, punch, shake), `applyCamera`, `dust`, `embers`, `progress`, `chapter`, `slam` |
| `engine/kz.js` | series style kit (section 5) |
| `engine/ui.js` | captions (pop and key colours), parchment-style card, date stamp |
| `engine/text.js` | Devanagari-safe text. Never split a word into letters, or conjuncts break. |
| `engine/map.js`, `icons.js`, `paper.js` | parchment-style map, line-art icons, paper texture (revolt-1857) |
| `render.mjs` | `--check`, `--stills t1,t2`, full render with `--workers N`. Frames are piped as JPEG into ffmpeg per worker, then the segments are joined. Disk PNGs would need about 20 GB. |
| `scripts/` | `tts`, `splice`, `beats`, `music`, `sfx`, `mix`, `fonts`, `portraits` (Wikipedia lookup + download, `list` / `get`), `sheet` (contact sheets), `serve` (preview server with Range support) |

Fonts are local in `fonts/` (Rozha One, Noto Sans Devanagari 500/700/800). Headless Chrome does not see system fonts reliably.

---

## 9. Gotchas already hit (don't repeat them)

- **Preview server:** use `node scripts/serve.mjs 8000`, **not** `python -m http.server`. Python has no HTTP Range support, so the audio cannot seek and the seek bar jumps back to 0:00.
- **Render workers:** open the pages one at a time, and launch Chrome with `--disable-background-timer-throttling --disable-renderer-backgrounding --disable-backgrounding-occluded-windows`. Opening them all at once made background tabs time out. With the fix, the render runs at about 150 fps.
- **Piping to `tail`** hides a failed exit code. Check the log file for errors.
- **outBack below 0:** an unclamped outBack used as a scale mirrors drawings for a few frames (an upside-down crown, mirrored "फ़ॉलो" text). `kz.pop()` is clamped. Keep it that way.
- **Company flag:** red and white stripes alone look like the US flag. Always draw the Union Jack in the corner.
- **Readability:** don't put red text on a red tile. Keep text readable on its background.
- **Camera bleed:** camera drift and shake expose the frame edges. Full-frame fills must reach past them (`-150 … W+300`), and the base zoom stays at 1.06 or more.
- **Captions:** the active word grows by 12%, so the gap between words is `space * 1.6`.
- **zsh** does not split words in `set -- $var` loops. Use a Node script instead (see `scripts/sheet.mjs`).
- **Wikipedia API** returns 429 when called too fast. `portraits.mjs` waits 1.5 s between calls and retries. Image URLs carry query strings, so take the file extension from the path.
- **beats.json** must match `narration.txt`. `beats.mjs` refuses to run on a word-count mismatch, which means the voice is stale.
- **Reels length:** over 3 minutes gets less reach in the Reels tab (third-party sources; no official Instagram page found). That is why the series uses about 2–2.5 min episodes.

---

## 10. Content: what the story uses

- **Research:** `videos/revolt-1857/research.md`, with 27 sourced facts (F1–F27) and a "Not sure / left out" list.
- **Script:** `videos/revolt-1857/script.md` (beats, visuals, characters) and `narration.txt` (36 lines = 36 beats, simple Hindi, approved by the user).
- **Deliberately left out or softened:**
  - "मैं अपनी झाँसी नहीं दूँगी": no solid source.
  - The Rani's exact death date (17 or 18 June): the script says only "जून 1858".
  - Kunwar Singh's arm: a traditional story, so it is told with "कहते हैं".
  - Mangal Pandey: he wounded two officers and killed nobody.
  - Wajid Ali Shah: "हटा दिया गया", because "exiled" is disputed.
  - Savarkar "first named it": not confirmed, so the line was removed.
- **Violence** (Kanpur's Satichaura and Bibighar, British reprisals): one balanced line, abstract visuals, nothing graphic. The user is fine with it as long as it is not too sensitive.
- **Characters not used** (for time): Maulvi Ahmadullah Shah, Azimullah Khan, Uda Devi, Jhalkari Bai, Amar Singh. They are candidates for extra Reels.
