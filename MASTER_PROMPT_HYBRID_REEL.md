# MASTER PROMPT: topic or notes → crazy Hindi history/study reel (2D motion graphics + 3D Flow clips)

Paste this whole file into a new Claude Code chat opened in the `video-gen` repo, attach the notes/PDF (or just name the topic), and say what to make. It holds everything the owner taught on the Mughal Decline trial (30 Oct 2026, 6 versions). The reference build is `videos/mughal-decline/trial/` (final = v6): copy it, don't start from zero.

Version 2026-10-30.

---

## BRIEF (the owner fills in; empty = default)

```
TOPIC / SOURCE : attached PDF / notes / topic name
FORMAT         : 9:16 1080x1920 reel, 1:20–1:40   (or 16:9 1920x1080 episode, 6–7 min)
SERIES FOLDER  : videos/<series>/<epN or trial>
NEXT EPISODE   : what the next-episode hook teases (default: the next topic in the plan)
APP NAME / CTA : none unless given
3D CLIPS       : yes: after the 2D render, propose Flow clip slots + prompts
```

---

## 0. How to work with the owner

- Reply in **short Hinglish**. The owner does not code and does not use git.
- **Make it fast.** When the owner says "bana do", go straight through script → voice → visuals → render → report. Do not ask questions that have a sensible default; name the default in the report.
- **Save Claude credits:** grep instead of reading whole files; read a PDF once into `book_notes.md`; look at stills as one contact sheet; short replies; on feedback, change only what was asked (patch, don't remake).
- **Save ElevenLabs credits:** never re-voice the whole script for a small change. Reorder or cut lines in the existing `voice.mp3` with ffmpeg (section 7). Only changed lines cost money.
- Read first: `CLAUDE.md`, `VIDEO_LEARNINGS.md`, the series' `series_plan.md`. Update `series_plan.md` (rules + dated decision log), the episode's `EPISODE.md` and `GENERATIONS.md` (a row for every voice/render) in the same session, before reporting.
- Never name the source book. Never copy its sentences.

## 1. Machine setup (this Mac: Intel, no Homebrew)

- Node 24 and ffmpeg/ffprobe live in `~/.local/bin`. **Start every shell command with `export PATH=~/.local/bin:$PATH`.**
- If a tool is missing on a new machine: the owner runs `brew install node ffmpeg` (or the `~/.local` install) themselves in the VS Code terminal (Ctrl+`). The permission guard blocks Claude from downloading binaries; don't fight it, ask the owner.
- `.env` holds `ELEVENLABS_API_KEY`; never read it. Scripts load it with `node --env-file=.env`.
- Use absolute `cd` paths in commands; parallel shell calls can reset the working directory. `rm` with globs is blocked: move old files into a `vN/` folder instead.

## 2. The script (what the owner approved)

**Structure of a reel (~200 words, ~1:35 at tempo 1.12):**

| Part | Time | What |
|---|---|---|
| Fact hook | 0–8 s | A **true, surprising fact with a number that teaches something**, e.g. "एक ज़माना था, जब दुनिया की लगभग एक चौथाई दौलत, सिर्फ़ एक जगह बनती थी… मुग़ल हिंदुस्तान में।" Use "लगभग" for estimates and put the source in `research.md`. |
| Twist + question | 8–17 s | The shocking contrast + one open question that is answered at the end: "पर सत्तर साल से भी कम में, इसी सल्तनत का बादशाह, अंग्रेज़ों से पेंशन लेने लगा। ऐसा हुआ कैसे?" |
| Story start | 17–24 s | "कहानी शुरू होती है…": the first event, with a date. |
| **Dialogue** | **20–30 s** | Two ordinary people of the time (soldiers, villagers), **face to face in one frame**, 2–3 short lines, two different voices, reacting to the event. |
| Story | to ~75 s | One clear chain: cause → effect → next cause. One idea per line, every line connects to the last. Each key term in English + a simple Hindi meaning ("लगान, यानी टैक्स वसूलने का हक़"). One everyday analogy (termites eating wood = Gradual Erosion). |
| Payoff | ~75 s | Answer the hook's question in one sentence + the key term. |
| Next-episode hook | ~10 s | A question + one fact from the next topic + its name: "राज़ छुपा है, पच्चीस साल की एक जंग में… Deccan Ulcer।" |
| **Quiz (last)** | ~8 s | **Always the very end, after the next-episode hook**: "एक सवाल: …?", a 3 s timer, then the answer. |

**Language:** simple spoken Hindi, the way people talk ("राज चलाने से ही बेख़बर", "बड़े-बड़े राज्य ही अलग होने लगे"). Never bookish (not "राजकाज", "सूबे", "कुशासन"). Numbers as words in the voice text, digits on screen. Never read lists out loud. Facts only from the notes or `research.md`; mark doubtful notes ⚠ and use safe wording.

**What the owner rejected:** a staccato list of facts and nicknames ("बहुत बकवास, कुछ समझ नहीं आ रहा"). Tell one story the viewer can follow.

## 3. Visual rules (final state after 6 versions; newest wins)

**Pace (the most important lesson):**
- **~3 s per shot (2–4 s).** v1 at 2.5 s with lots of type was "fat-fat-fat, padhne ka time nahi"; v2 at 4–8 s was "bahut slow, boring". 3 s with constant motion is the sweet spot.
- **Every shot acts out the spoken line** ("jo bol raha hai wo dikhna chahiye"): a coin tossed into the emperor's palm on "पेंशन", a lamp dying on "मौत", swords drawn on "भिड़ गए", a puppet on "कठपुतली", the map breaking on "Hyderabad गया".
- **Slide transitions** (0.3 s, alternating left/right, with speed lines), never a slow fade.
- **Never slide between two framings of the same scene.** One scene = one continuous shot; it looked like a glitch in the dialogue.
- **Nothing is ever still:** rotating light rays behind the subject, a light streak sweeping across, a slow sideways drift of the whole frame (±30 px, never a zoom), particles/embers/coins, characters walking, gesturing and breathing.

**Type:**
- Only real key terms and dates: 1707, SHAHI FARMAN, FREE TRADE, RANGEELA, BRITISH PENSIONER, GRADUAL EROSION, DECCAN ULCER. The English term goes big (Anton, white→gold gradient, thick dark outline, glow, pop + sparks), and the Hindi meaning goes under it (Baloo 2 ExtraBold).
- Every term stays on screen **≥ 2.5 s**. No filler type ("1 EMPIRE", "FROM INSIDE", "EMPTY TREASURY", "NO SINGLE ENEMY").
- Never over a face (check the stills, also on 3D clips).
- No subtitles.

**Layout:** 9:16 safe band x 108–972, y 384–1536 for type, people and props (16:9: x 384–1536, y 216–864). The background always fills the whole frame.

**Look of the 2D parts:**
- Semi-realistic painted 2D, never chibi. People are **rim-lit silhouettes** with coloured turbans and sashes, crowns, bicornes for British officers, full body with feet. They have name tags only while speaking.
- Layered Mughal skylines, tents, forts and arches.
- Real portraits (Wikipedia page images) in gilded arch frames.
- India map (`india_official.json`) for every named place.
- Rich grade: soft-light teal-to-orange tint, vignette, light leak, grain.

**Good 2D motion-graphics moments** (keep these in 2D even when 3D clips come in): spinning globe/pie for a share of the world, a year counter on a timeline (1700 → 1765 with a crown that turns into a coin), a "?" suspense shot, a map breaking apart, a puppet king on strings, a termite cross-section, cracks spreading over the map, the quiz card.

## 4. Sound

- Narrator: **Shivank S** `1Aie2uJth4C8yJFtqoIC`, `eleven_v4`, `"_track": {"tempo": 1.12}`, stability 0.33 (more expressive). Dialogue voices: Karim = Sanjay `PboFIQ6kckfADmG3UQYF`, Bhola = Ranbir `yRis6UiS4dtT4Aqv72DC` (more in `videos/historical-background/pack/voice_library.json`). Female characters get female voices. Never Anjali.
- Music: low and suspenseful, audible from frame 0, reused from `videos/historical-background/pack/music` (`e1_teaser` hook, `e1_storm` offset 8, `p_tension` offset 5, `t_story`, `t_quiz`). Measure a cue's quiet intro with `volumedetect` and skip it with `offset`.
- `mix.json`: `{ "musicBus": 0.16, "sfxBus": 0.34, "duck": 10, "fxDuck": 6, "voice": 1.2 }`.
- SFX: about 55 per reel from `pack/sfx`, each on a visible action of the same word (coins, stamp, crack, sword, scroll, tick ×3 + ding for the quiz, boom on the final term). No SFX on cuts or slides.
- Mux: `apad,loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.79:level=false` → about −14.9 LUFS, ≤ −1.5 dBTP.

## 5. 3D clips from Google Flow (owner makes them, Claude cuts them in)

1. After the 2D reel is approved in principle, propose **up to ~9 slots (~25–30 % of the runtime)** where people and drama carry the line (a city flyover, a dramatic object such as a coin toss, a storm camp, a battle, ships, a celebration, a treaty signing, a throne crumbling, a time-lapse). Keep 2D where it explains better (section 3 list). Write `FLOW_SCENES.md`: a table (file, time, length, line spoken, what it replaces) + prompts.
2. **Prompt recipe (the owner wants this exact style):** `STYLE: premium 3D animated feature-film look, stylised cartoon characters with expressive big eyes and soft rounded faces, subsurface skin, hand-crafted detail, ultra-rich vibrant saturated colours, cinematic lighting, volumetric light, soft bloom, shallow depth of field, buttery smooth 24 fps motion, 9:16 vertical.` + CHARACTERS (+ "keep exactly the same look as the reference image") + SCENE + ONE ACTION + ONE CAMERA MOVE + LIGHT + "Keep the main action in the centre of the frame, leave the top and bottom 20 % calm." + `AVOID: text, letters, logos, watermarks, subtitles, extra fingers, deformed hands, melting faces, flicker, low detail, blurry, photoreal humans, modern objects.`
3. **Character bible first:** each recurring character as a full-body image (detailed costume and jewellery: jewelled turban, sarpech, **kalgi plume**, pearl necklaces, rings), then every clip with "Ingredients to video" plus that image, for consistent faces. Quality mode, 2–4 versions per clip.
4. The owner sends **one Drive link per file** (shared as "Anyone with the link"). Download them with:
   `curl -sL -o flow_N.mp4 "https://drive.usercontent.google.com/download?id=<ID>&export=download&confirm=t"`
   Or the owner copies the files into `<episode>/flow/`. Check the order with a 1-frame-per-second grid.
5. Edit the slot table in `<episode>/flow/prep.mjs` (`[i, start, end, srcFrom, srcTo]`, anchored to words like video.js), then run `node <episode>/flow/prep.mjs`. It writes 30 fps JPEG frames + `clips.json` with the **real** frame count. Speeding a clip up 1.3–2.5x so its whole action fits the slot works well. In `video.js`: `S.push(flow(i, overlay))` replaces the 2D shot; the overlay draws the key term on top.
6. The owner may ask to stretch a clip over a neighbouring 2D shot (flow_1 over the globe). Widen the slot in prep.mjs, drop that shot, and move the term clear of faces.

## 6. Build pipeline (repo root, `export PATH=~/.local/bin:$PATH`)

```bash
E=videos/<series>/<ep>
# copy the template: video.js, flow/prep.mjs, voices.json, music/, sfx/, mix.json, india_official.json, img/
cp -R videos/mughal-decline/trial/{video.js,voices.json,mix.json,india_official.json,music,sfx} $E/
# lines.json: [{beat, speaker, text, pause?}]  (quiz answer line gets "pause": 3)
node --env-file=.env scripts/dialogue.mjs $E && node scripts/beats.mjs $E
node -e '…print each beat with word@time…'          # anchor shots and SFX to words
# video.js: scene functions + schedule of shot(at, fn) on word anchors A(beat, 'word')
node render.mjs <series>/<ep> --check                 # "all N beats draw without errors"
node render.mjs <series>/<ep> --stills t1,t2,…        # one per shot
node scripts/sheet.mjs $E 13 230                      # look at the sheets, fix, then:
node scripts/mix.mjs $E
node render.mjs <series>/<ep> --workers 4 > $E/render.log 2>&1   # check the exit code and the log
ffmpeg -y -i $E/out/video_silent.mp4 -i $E/mix.m4a -map 0:v -map 1:a -c:v copy \
  -af "apad,loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.79:level=false" \
  -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart $E/out/<name>.mp4
# QA: ffprobe duration, ebur128 (I and Peak), blackdetect = 0
```

Portraits: Wikipedia page images through the API (`prop=pageimages&pithumbsize=900`, 1.5 s between calls), saved in `$E/img/`, with crop fractions per face in `CROP`, and logged in `CREDITS.md`. Never show a later painting as contemporary.

## 7. Gotchas already hit

- **Reorder lines without new TTS:** cut `voice.mp3` at beat boundaries with ffmpeg `atrim` + `concat`, shift `words.json`/`beats.json` times, renumber the beats (see the trial's `v2/` and the reorder note in `series_plan.md`). Used to move the quiz after the next-episode hook for 0 credits.
- `dialogue.mjs` voices consecutive lines of one speaker as one run: changing one narrator line re-buys that whole run (~700 chars). Keep changes together and few.
- Word anchors match by substring (`includes`). Pick a word that appears only once before the target in its beat.
- A Flow clip sped up past its 10 s source gives fewer frames. `clips.json` must store the real count, or the page fails with "source image cannot be decoded".
- A failed render still leaves the old `video_silent.mp4`, so check `exit 0` before you mux.
- The two-pass slide draws two scenes at once; full-frame backgrounds must reach past the edges (−60 … W+60).

## 8. QA and report

Check: `--check` clean; contact sheet (no still or empty shot, no type on faces, everything inside the band, no same-scene slide, terms readable); audio (voice on top, BGM low, SFX on actions); render (length, −14 to −15 LUFS, peak ≤ −1.5, 0 black frames); `series_plan.md` + `EPISODE.md` + `GENERATIONS.md` updated.

Report in short Hinglish:
```
<title> → <path>.mp4 (<length>, <WxH>, <LUFS>, 0 black frames)
Voices: …   ElevenLabs chars this run: …
Hook: …   Next-ep hook: …   Quiz: …
Defaults I chose: …
Not checked: (honest, e.g. "audio not listened to")
```
