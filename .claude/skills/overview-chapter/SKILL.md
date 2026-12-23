---
name: overview-chapter
description: Make one chapter video of the "Modern History Overview" series (videos/modern-history-overview/chN), end to end, exactly like the approved Ch 7/Ch 8 — Hindi + English 16:9, ONE-story suspense hook with a twist, realistic Google Flow footage (Netflix-level, locked characters) mixed with acting 2D motion graphics, roadmap image cards, quiz, next-chapter teaser + card, new epic music, rich SFX, render, then Studio only on the owner's word. Use it when the owner says "chapter N banao", "next chapter", "aise hi video", or anything in videos/modern-history-overview.
---

# Overview chapter · the locked recipe (owner-approved Ch 7 + Ch 8, 2026-11-07)

**Reference build = `videos/modern-history-overview/ch8/`** (copy its files; Ch 7 is the older twin).
Before anything: read `videos/modern-history-overview/series_plan.md` (chapter table, rules, decision log — newest wins), `FLOW_STYLE.md`, `characters/CHARACTERS.md` + `characters/looks.json`, and the previous chapter's `EPISODE.md`. Also `VIDEO_LEARNINGS.md` / `VIDEO_RULES.md` (repo root). Reply to the owner in polite Hinglish (aap), short.

## 0. Source
- PDF: `~/Downloads/trial for claude video /video for reels /3 nov /Spectrum_Modern_India_Smart_Notes_English.pdf` — PDF page numbers are in the chapter table. Never name the book/brand anywhere.
- Extract ONLY the chapter pages (macOS PDFKit, no pdftotext):
  `osascript -l JavaScript <scratch>/ext.js "<pdf>" <first> <last> > chN/source_pdfA-B.txt` (ext.js: `ObjC.import('PDFKit')`, loop `pageAtIndex(p-1).string`).

## 1. Script (show to owner, wait for OK; show it IN CHAT when asked)
File `chN/script_hi_v1.md` → owner notes → `script_hi_final.md`. Format = `ch8/script_hi_final.md`.
- **Hook ≤ 35 s spoken (≈ 75 Hindi words max at tempo 1.32 — cut BEFORE voicing).** ONE story that builds with suspense (scene → shock → fight → turn/TWIST → teaser), real name inside, every line a concrete visible scene (who did what), short punchy lines, ends "… चलिए, जानते हैं।". Never open with a number/date. Not a fact list, not riddles. Picks up the previous chapter's teaser question.
- Structure: hook → intro card (text only: "अध्याय N" + name, 150 BPM title music, no voice) → roadmap (one NEW Nano Banana image card per point) → story sections (each opens with a hook line) → quiz 5 Q (4 options, 5 s timer, one image each, answer + one line, no score card) → spoken next-chapter teaser (a question) → "Next Chapter" card (chapter name bigger than the top line).
- Language: VERY easy spoken Hindi, one flowing story, understood in one listen; hard terms only on screen; drop small points into voiceless screen pills; no "kahani" framing, no made-up analogies, no memory tricks, no PYQ, no dialogue (narrator only).
- Numbers: every number/year SPOKEN in English words, lowercase Roman inside the Hindi text ("eighteen seventy-six", "one hundred sixty-nine", no "and"); on screen digits.
- Length 7–9 min (short chapter → ~7:30). Add fact notes at the end (what is "कहते हैं", what was softened).
- English script = same lines translated (all English, no Hindi words).

## 2. Voice (ElevenLabs) — `chN/_mk_lines.cjs` (copy ch8)
- HOOK_HI/HOOK_EN arrays + body L = [speaker n1/n2, HI, EN, pauseAfter]. Alternate n1/n2 per section (runs ≤ ~5,100 chars). Hook: pause 0.75 s before the twist line.
- `node _mk_lines.cjs`, copy voices.json from ch8 (HI Shivank `1Aie2uJth4C8yJFtqoIC` stability 0.33 language "en", tempo hook 1.32 / body 1.25; EN Aaditya `0QDPl8K58QPS8hcIGchN` stability 0.4).
- `node --env-file=.env scripts/dialogue.mjs videos/modern-history-overview/chN/{hook/hi,hook/en,hi,en}` then `node scripts/beats.mjs <same dirs>`. Never read `.env`.

## 3. Characters (locked looks — one real person = one face forever)
- New person in a Flow shot → add a look line to `characters/looks.json` written from the real Wikipedia portrait (`characters/_fetch_ch8.mjs` pattern → `characters/<key>/portrait.jpg`). Real names never in Flow prompts (Flow rejects them).
- On footage: a person gets only a small NAME label (name · years/fact). Real portrait circles only in 2D scenes. No verified picture → silhouette/symbol.

## 4. Flow clips (Google Flow Ultra via Chrome on port 9333)
- `node scripts/flow/open.mjs` (owner logs in; if credits are out the owner logs in a new Ultra account — give the tab). New project → `_agent_on.mjs` → Agent settings: confirm Always, image x1, video Omni 1.1 Flash 16:9 x1.
- `chN/_mk_flow.cjs` (copy ch8): [ID] + scene + ONE strong camera move + `{P}` locked look + the LOCKED suffix from `FLOW_STYLE.md` (lowercase). IDs `C<N>H01..` hook, `C<N>F..` body, `C<N>G..` extra angles. Every scene: morning/evening/blue hour/night only, blue sky, sharp subject, blurred bg, ultra-rich colour, never midday, no golden/yellow wash.
- Plan ~14 hook + ~50 body + ~10 extra angles (≈ 72 × 12 credits). Story-part footage ≥ 45–55 %.
- Send: `node scripts/flow/agent_batches.mjs chN/agent_batch1.txt …` (10 per batch, run_in_background, sandbox off). Images: `chN/agent_images.txt` (R1–R5 roadmap, Q1–Q5 quiz, I0x cards; suffix from ch8 images.json).
- Download: `node scripts/flow/fetch_list_id2.mjs videos/modern-history-overview/chN/flow C<N>` (Batch view; handles `?authuser=N`). Move `C<N>[RQI]*.jpg` → `chN/img/`. A tile that never renders → softer prompt with a new ID (…B), copy over.
- **QC every clip**: 3 frames (15/90/180) per clip in 3×1 rows → look at all sheets. Burned text/logos/IDs, morphing, wrong look → crop (`CROP` in build.mjs), use a later `s0`, or regenerate.

## 5. Music + SFX
- NEW cues every chapter (ElevenLabs Music, `force_instrumental`): `chN/music_new/music_cues.json` (one epic cue per section, ~60–100 s, "mixed under narration") + `chN/hook/music_cues.json` (h<N>_hook 60 s: trailer from frame 0, a drop, ~1 s silence at the twist, heartbeat, huge build, 3 giant hits). `node --env-file=.env scripts/music.mjs <dir>`; loudnorm to -16 LUFS into `music_norm/`; reuse h6_intro (title), c6_quiz, c6_card.
- SFX: copy the ch8 pack (`ch8/hi/sfx`, 128 files) + generate a few new chapter-specific ones (`scripts/sfx.mjs chN/sfx_new`). Copy music/sfx into hi, en, hook/hi, hook/en.
- Levels (owner): body BGM gain 0.3 (MG), SFX ×0.6, hook music ~0.55–0.6, hook SFX ×0.55; VO always clearly on top; BGM never stops; intro card loud with hits (MIX_TAIL=8 on the hook mix).
- **EN = HI balance (owner 2026-11-07):** the EN voice comes out quieter (Ch 9: -28.2 vs -21.4 LUFS). Measure both `voice.mp3` with loudnorm and write `en/mix.json` + `hook/en/mix.json` `{ "voice": 10^(diff/20) }` before the mix, so EN has exactly the HI BGM/SFX balance.
- **EN must sound exactly like HI (owner 2026-11-07, Ch 8 EN v2).** The Aaditya EN voice comes out ~6.5 dB quieter than Shivank HI, so with the same plans EN gets far too much BGM/SFX. Before mixing: measure `voice.mp3` LUFS of hi, en, hook/hi, hook/en and write `en/mix.json` / `hook/en/mix.json` `{ "voice": 10^((HI−EN)/20) }` (Ch 8: 2.09 / 2.32). Check EN mix.m4a LUFS within 0.5 of HI.

## 6. Build (copy ch8: kit8.js, common.js, build.mjs, hook/build_hook.mjs, hook/hook.js, render_all.sh, */video.js)
- `build.mjs` S list = word anchors (`'W12:शब्द-0.2'`, `[beat,0]`, `'E21-0.3'`, `'W20#2:…'`), kinds F (footage, s0 = best part, `alt` angles, `o` labels: y year / l label / p person name) and M (2D scene with its own `env`). Hindi anchors only (EN is mapped automatically). Rules it enforces: shots ≥ ~2.5 s, footage auto-split at ≤ 4.6 s, every 2D env used once, Vision face check drops labels that would touch a face.
- **Owner 2026-11-07: every chapter gets NEW 2D backgrounds and NEW 2D animations** (own `kitN.js` palette of worlds, new scene designs: never reuse the previous chapter's worlds or scene functions). Only helpers (plate, figure, mapView, quiz/card format) carry over.
- `common.js` scenes must ACT the line (characters move, maps animate, items appear on the spoken word). Reusable patterns in ch8: roadmap cards, causes, map scenes (mapView: world/India, own sea colour each), language/thinkers/scholars medallions, ageGate number flip, lawSplit X/✓, timeline, mergeHalls, bridge, duo, examSplit, conference arrows, issues banners, quiz, Next Chapter card on footage.
- Hook: `hook/build_hook.mjs` shot list on words (cut on every turn), name plate `n` on the hero shot, year `y`, `?` before the end, dham-dham `dh` + HIT → intro card over sharp footage.
- Run: `node videos/modern-history-overview/chN/hook/build_hook.mjs hi|en --frames`, `node videos/modern-history-overview/chN/build.mjs hi|en --frames` (background, slow).

## 7. QA before render (fix, then show)
- `node render.mjs modern-history-overview/chN/hi --stills t1,t2,…` (every 2D scene + labelled footage + card), make 3×2 grids, LOOK at all. Check: no text in top/bottom 20 % (y < 216 / > 864), no text on faces/flags/main subject, nothing overlapping, no rings/shockwaves/extra white flashes, no dark side panels, maps readable (not over-zoomed), no empty first seconds in a 2D scene.
- `render.mjs --check` needs every img to exist (any 404 fails).

## 8. Render + master
- `WORKERS=3 bash videos/modern-history-overview/chN/render_all.sh hi en` (background; 4 workers crashed Chrome once). It mixes, renders hook+body, joins, loudnorms to -14 LUFS and copies to `chN/versions/<name>_vN.mp4` (never overwrite/delete versions).
- Check: duration, LUFS ≈ -14, TP ≤ -0.8, blackdetect = 0, intro-card audio loud. Give the owner the two local file links. NO Downloads/Finder copies.

## 9. Studio — ONLY when the owner says so ("ab yeh daal do" / "studio mein daal do")
- Preview player: `studio/chN-<lang>/` = `studio/video.js` + `preview.mp4` (720p, crf 24, `-g 15`, no audio) + `mix.m4a` (audio of the final) + beats.json/words.json (hook + body shifted by the hook length).
- `create_video` (series `modern-history-overview`, position N, slug `mho-chN-<short-name>-hi|en`) → `request_uploads` → curl PUT (script in scratchpad) → `commit_revision` (parent null) → `list_files` sizes match. "review mein daal do" = also `publish_video`. Give `get_preview_url` links.

## 10. Keep the recipe in the folder (every session)
Update `chN/EPISODE.md` (plan, status, versions, build notes, rebuild commands) and `series_plan.md` (chapter row + dated decision log with every owner note, newest wins) before reporting back. Add every generation to `GENERATIONS.md`. New owner feedback that applies to all chapters → also add it to this skill.
