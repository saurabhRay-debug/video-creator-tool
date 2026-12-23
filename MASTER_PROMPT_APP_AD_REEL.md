# MASTER PROMPT: App-Ad Drama Reel (Google Flow + CTA v3)

Paste this whole file into a new Claude Code chat opened in the `video-gen` repo.
It makes the same kind of reel as these finished ones:
- **Teacher CTET** (`videos/teacher-app/ep1`, 30 Nov 2026), the latest and the reference build.
- **Railway Station** (`videos/rail-station-app/ep1`).
- **Seema Sabziwala** (`videos/seema-sabziwala`).

---

## 0. Your job

The owner sends an Instagram reel link (a viral mini-drama) and names an exam.
You make our own version of that reel:
- 9:16, Hindi, 60–75 s.
- Every scene is a realistic Google Flow video clip. There are no motion graphics.
- In the middle, a character advertises our **Crack Government Exam** app (the **CTA v3 block**).
- It ends on a "Part 2" hook.

You deliver **2 versions**:

| Version | How it ends | Folder |
|---|---|---|
| AD | ends on the CTA | `~/Downloads/Crack UPSC ad/<DD-MM-YYYY>/` |
| Channel | full, with the Part 2 teaser | `~/Downloads/Crack UPSC ad/Channel Content/` |

File names follow the number series in those folders, for example `7 - Teacher CTET (Ma'am hai ya Pari) - App Ad.mp4` and `7 - Teacher CTET (Ma'am hai ya Pari).mp4`. Check the highest number there and add 1.

**Speed is the #1 complaint.** The owner said: "5 ghante se ek kaam mein lage ho". Target about 1 hour from link to preview. Keep replies short, in polite Hinglish (aap-forms). Don't explain plumbing unless asked.

---

## 1. Before you start, on a new laptop

1. Read `CLAUDE.md`, `VIDEO_RULES.md`, `videos/teacher-app/series_plan.md` and `videos/teacher-app/ep1/EPISODE.md`.
2. Check that these exist. They come from the main Mac through `GIT_SYNC.md`. If any is missing, ask the owner to "push kar do" on the main Mac first.
   - `scripts/flow/`: lib, reel.sh, send_safe, _approve_any, upload, grab_tiles_raw, match_raw, _front.sh, _agent_on
   - `scripts/tools/cta_v3.mjs`, `scripts/tools/edl_ad_end.mjs`
   - `assets/cta_drive/` (346 MB, the CTA kit and footage)
   - `videos/teacher-app/ep1/` (template: make_ep1, compose_block, speech, edit, make_text, preview.html, render_final)
   - `videos/seema-sabziwala/ep1/music/song.mp3` (the BGM "Ishq De Fanniyar")
3. Some scripts hardcode the path `/Users/a1989/video-gen`: `scripts/flow/reel.sh`, `scripts/tools/cta_v3.mjs`, `md_after.sh`, `md_run.sh`, `flow_ep.sh`, `get_ids.sh`. If this laptop's repo path is different, replace that path in those files first.
4. Tools needed: Node, ffmpeg, Chrome, and `npm i` (puppeteer).
5. ElevenLabs is only used for **Scribe** (speech-to-text). The owner gives the key in chat.
   - Use it only inline: `ELEVENLABS_API_KEY=sk_… node …`.
   - **Never write the key into any file. Never read `.env`.**
   - If the quota is 0, ask the owner for a new key.
6. Open Flow: `node scripts/flow/open.mjs` starts Chrome with profile `~/.flow-active` and port 9333.
   - The owner logs in and gives the project URL (e.g. `https://flow.google.com/u/3/project/...`).
   - If an account has no credits, ask for another account. Don't make a new project yourself.

---

## 2. Steps

### Step 1: study the reference (≈5 min)
- Download the reel into `videos/ref-<code>/` (`scripts/tools/ig_grab.mjs` or yt-dlp): ref.mp4 and ref.m4a.
- Transcribe it with Scribe → `ref.stt.json`.
- Make a contact sheet → `sheet.jpg`.
- Note the cast, the places, the staging (who stands where) and the full dialogue.

### Step 2: write the script and get the owner's OK
- Show it as story text in chat (speaker: line), not a code file.
- **Copy the reference's structure and lines closely.** Its first and last lines stay nearly word for word. Change only names and exam details.
- Usually take only the first 1–2 scenes of the reference, and put the CTA where the story naturally asks "kaise?".
- Story shape:
  - **Opener:** the hero/heroine shown silent for 1–1.5 s (a scroll-stopper), then the dialogue starts at once.
  - Fast back-and-forth flirting, conflict or taunt lines.
  - The question "aap itni jaldi X kaise bani?" → "X bhi nikala, Y bhi, pehli baar mein" → "kaise?".
  - **CTA block**, 3 clips × 8 s. The character talks to camera, in 16:9:
    - TAD1: "मैंने Crack Government Exam app से पढ़ाई की थी। इसमें History, Polity, Geography, English और Science के AI cinematic videos मिलते हैं,"
    - TAD2: "जिससे दो घंटे का topic सिर्फ़ दो minute में समझ आ जाता था। और सबसे अच्छी बात, unlimited videos सिर्फ़ दो rupees per day में।"
    - TAD3: "पंद्रह लाख students पहले से तैयारी कर रहे हैं, तो आप लोग भी Crack Government Exam app download करो। Link नीचे है।"
    - The CTA always starts at "मैंने…". Never write "कोचिंग की ज़रूरत नहीं" and never write "जी,".
  - **Part 2 teaser:** 2 clips after the CTA, a cliffhanger line plus "अगला part चाहिए तो comment करो NEXT, और follow कर लो!" said to camera.
- Rules for the lines:
  - One line per clip, at most about 12–15 words. Female characters get female voices.
  - The exam name must be visible in **every** clip as part of the set (chalkboard "CTET", a poster, a station board "RRB NTPC"). Never as a floating chip.
  - Simple spoken Hindi. English exam words stay in English.

### Step 3: reference images with Nano Banana (≈5 min)
- Write `videos/<name>/characters/refs.txt`, one `[ID]` prompt per character and place. Copy the format of `videos/teacher-app/characters/refs.txt`.
  - Each person: "fictional, adult, age, exact outfit with colours, waist-up front view, photorealistic, premium bollywood look, no text".
  - The heroine is very beautiful. The officer or teacher look comes from the costume (black blazer, saree, ID card).
  - Places: show the exam name big and clear (chalkboard / poster / yellow station board).
- Send it through the Flow Agent and download the images to `characters/_raw/`.
- Show the owner a `cast.jpg`. After the OK, copy them as `characters/up/<name>.jpg` and upload them into the project:
  `node scripts/flow/upload.mjs /tmp/u.png characters/up/*.jpg`
- A new account shows an "I agree" image-rights dialog once. **The owner clicks it, not you.**

### Step 4: the clip batch (`ep1/make_ep1.mjs`)
- Copy `videos/teacher-app/ep1/make_ep1.mjs` and change the cast constants, places, shot setups, lines and the CTA SHOT.
- Every clip prompt has:
  - `[ID]` at the start.
  - The no-subtitles line.
  - The framing: "medium two-shot, waist-up" / "knee-up". **Never close-ups.**
  - Explicit **EYE-LINES** (who looks at whom; nobody looks at the lens, except CTA and teaser).
  - `only X speaks … "line" perfect hindi lip sync … spoken exactly once`.
  - The common suffix: photorealistic, bright natural daylight, premium web-series look, static camera, no morphing.
- Settings: Omni 1.2 Flash, 8 s, **x1**. Story clips 9:16; the TAD clips **16:9**. At most 3 reference images per clip.
- **Each batch text must stay under ~32k chars.** Split into batch1 (about 10 clips) and batch2 (the rest + TAD1–3). `batch_all.txt` = all prompts (used for matching).
- Run `node make_ep1.mjs`. It prints the char count of each file.

### Step 5: send and approve (the place where time was lost)
1. Bring the Flow tab to the front: `scripts/flow/_front.sh`. The Agent chip must be ON (`_agent_on.mjs`). `send_safe.mjs` refuses if it's off.
2. `node scripts/flow/send_safe.mjs ep1/batch1.txt`
3. Approve it: loop `node scripts/flow/_approve_any.mjs` every ~10 s until it says "approved … N video".
4. **Wait until the agent is idle** (it has finished queuing; no stop button) before sending batch2. Then send and approve batch2 the same way.
   - Sending batch2 while the agent was busy made its approval time out, and that cost about an hour.
5. One Flow script at a time. Never run a download loop while sending or approving.
6. **Never press Backspace/Delete/Meta+A in Flow.** It once moved 91 clips to the Bin; click Undo at once if a "moved to bin" toast appears. Don't use `agent_batches.mjs`.
7. `reel.sh` does steps 1–3 for one batch: `ELEVENLABS_API_KEY=… scripts/flow/reel.sh <ep dir> <batch>`. With two batches, send both by hand, then download with `SKIP_SEND=1`.

### Step 6: download and match (new Flow UI, works as of 30 Nov)
- Clicking a tile no longer opens the detail page, so `fetch_videos_detail.mjs` fails. Use these instead:
  1. `node scripts/flow/grab_tiles_raw.mjs videos/<name>/ep1/raw`. It hovers each finished tile, reads the `<video src>`, fetches it with the browser cookies and saves `raw_NN.mp4` (720x1280).
  2. `ELEVENLABS_API_KEY=… node scripts/flow/match_raw.mjs videos/<name>/ep1 videos/<name>/ep1/batch_all.txt`. It runs Scribe on each raw clip, matches it to the dialogue line and copies the match to `clips/<ID>.mp4` plus `qa/<ID>.stt.json` / `.txt`. It prints what is missing.
- Re-run grab when more clips finish. Regenerate only missing or wrong clips, and save a new take as `clips/<ID>B.mp4` (the newest take wins in edit.mjs).
- **QA every transcript:**
  - a repeated phrase;
  - a filler ("हम्म");
  - the wrong speaker;
  - a close-up;
  - someone looking at the lens.
- Fix repeats with word-timed `SEGS` in edit.mjs, not by regenerating.

### Step 7: CTA block, edit and preview
1. `node compose_block.mjs` in the ep dir. It runs `cta_v3.mjs TAD1 TAD2 TAD3` → `out/ad_part2.mp4` (~22 s) and links it as `clips/BLOCK.mp4`.
   - The look: the speaking clip at 1080x470 on top; under it, full-width AI footage that follows the words (History/Geography/Science); banners on the words:
     - app name → Install Now + Play Store card;
     - "दो घंटे" → red "2 घंटे का TOPIC";
     - "unlimited" → Rs 2/Day;
     - "लाख" → 15 LAKH+;
     - "download" → Install Now + card.
2. `node speech.mjs` → `speech.json` (the speech start and end of each clip, from Scribe).
3. `node edit.mjs` → `edl.json`. The knobs:
   - `CUTS`: the first entry is the silent opener, e.g. `['T03', 0, 1.4, {as:'OPEN'}]`. Then every clip `{dlg:1, tight:1}`, then `BLOCK`, then the teaser clips.
   - `SEGS`: word-timed keep-ranges for clips with repeats or fillers.
   - `SPEED = 1.1` (pitch kept).
   - `SONG`: `music/song.mp3` (copy of Seema's), gain 0.32, ducked to 0.25 under every line.
   - `BADGE = 'PART 1'`: top-left, yellow number, hidden during the CTA (badgeOff). **Only "PART 1", no chip under it.**
   - A big yellow "NEXT" pops at the word "next" in the last clip.
4. Preview: `node scripts/serve.mjs 8000`, then open `http://localhost:8000/videos/<name>/ep1/preview.html`. Send the owner this link. **Don't render before the owner says "render kar do".**

### Step 8: render both versions (only on the owner's OK)
1. Full version: `node render_final.mjs` → `out/<name>-ep1.mp4`. Copy it to `Channel Content/`.
2. AD version:
   - `node ../../../scripts/tools/edl_ad_end.mjs` cuts everything after BLOCK and keeps `edl_full.json`.
   - `node render_final.mjs`, then copy it to `<DD-MM-YYYY>/` as `… - App Ad.mp4`.
3. Restore the full edl: `cp edl_full.json edl.json`, or re-run edit.mjs.
4. QA both:
   - duration (ffprobe);
   - loudness ≈ -14 LUFS (ebur128);
   - zero black frames (blackdetect).
5. Report the 2 paths, the lengths, and "awaaz theek, black frame nahi".

### Step 9: notes and captions
- Write `series_plan.md` (rules + dated decision log) and `ep1/EPISODE.md` (beats, files, rebuild commands, versions). Add a row to `GENERATIONS.md`.
- When the owner uploads, give the Instagram caption:
  - a hook line;
  - 1–2 story lines with emojis;
  - "comment NEXT / LINK" CTA;
  - **max 5 hashtags**.
  - One caption for the Channel version and one for the AD version (app name + ₹2/day).
- YouTube = the full title, description and tags, and still max 5 hashtags.

---

## 3. Owner rules (all from feedback; newest wins)

- The scroll-stopper opener is the heroine or hero shown 1–1.5 s, then the dialogue at once. There is no slow intro and no narrator.
- Only "PART 1" on top. No exam chip, no captions/subtitles burned in.
- The exam name is in every clip, inside the set.
- No close-ups: full body, medium-wide or waist-up only.
- Fast cuts: SPEED 1.1, tight trims, tiny reaction pauses only.
- BGM is Seema's song "Ishq De Fanniyar", low and ducked under the dialogue.
- The CTA text is fixed (Step 2). The AD version ends ON the CTA with no clip after it.
- The teaser asks for "comment NEXT + follow"; the Railway reel asked "comment LINK".
- Preview first, render only on the owner's word. Stop every background loop at once when the owner says "ruko".
- No commit or push unless the owner asks ("push kar do" → GIT_SYNC.md).

## 4. Mistakes already made (don't repeat them)

| Mistake | Fix |
|---|---|
| Batch of 40k chars rejected | split under 32k |
| Batch2 sent while the agent was busy → approval timed out | wait for idle |
| Download loop running during a send typed into the wrong box | one script at a time |
| `fetch_videos_detail` "no wanted prompt" (new UI) | `grab_tiles_raw` + `match_raw` |
| In-page fetch of the clip URL failed (CORS) | Node fetch with cookies (already in grab_tiles_raw) |
| `_approve_last` didn't find the button | `_approve_any` |
| Flow account with 0 credits | ask the owner for another account/project URL |
| ElevenLabs quota 0 | ask for a new key, use it inline only |
| Repeated phrase in a clip (T07) / filler "हम्म" (T16) | SEGS cut |
