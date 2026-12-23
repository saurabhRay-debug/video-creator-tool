# How this repo connects to the Content Studio CMS

The API key is **never** in Git. It lives only in `.env` (gitignored):

```
CMS_KEY=<your cmsk_… key>
CMS_BASE=https://l1kg3p0a0f.execute-api.ap-south-1.amazonaws.com/ingest
```

Scripts load it with `node --env-file=.env …`. The full API guide (no key needed) is `GET $CMS_BASE/docs` and `GET $CMS_BASE/schema`; the paste-ready prompt for a Claude chat is `CMS_PROMPT.md` (key as a placeholder).

## Tribal Revolts of India (first show pushed this way, 2026-10-28)

| Step | Command | What it does |
|---|---|---|
| 1. Notes | `node scripts/notes.mjs videos/tribal-revolts/ep1 ep1_notes_hi notes.html` (and `ep1_notes_en notes_en.html`) | handwritten-style revision PDFs (Hindi + English) |
| 2. Chapters | `node scripts/ep_chapters.mjs videos/tribal-revolts/ep1` | `chapters.json` + YouTube list |
| 3. Build | `node videos/tribal-revolts/ep1/cms_build.mjs` | `cms_episode.json` (all EN + HI fields, PYQs, script, scenes), `ep1_script.md`, `ep1_scenes.md` |
| 4. Dry run | `node --env-file=.env scripts/cms_tribal.mjs 1 --dry` | validates show + episode |
| 5. Push | `node --env-file=.env scripts/cms_tribal.mjs 1` | creates/updates the show (with the skill file and `series_plan.md` as the Claude prompt), the episode, and uploads the video (videoHi + video + masterVideo), notes PDFs, script file, scenes file |

Thumbnails: `videos/tribal-revolts/thumbs/` (a small video.js drawn with the series kit; `node render.mjs tribal-revolts/thumbs --stills 0,1,2,3`, scaled to 1280×720 JPEG) → show `thumb` / `thumbHi`, episode `thumbUrl` / `thumbHi` (upload/inline with attach).

Videos per language (API v5.9): `POST $CMS_BASE/video { show, episodeNo, lang: "en" | "hi", name, type }` → PUT to uploadUrl → `POST upload/done`. `lang: en` fills `video` (alias `videoEn`), `lang: hi` fills `videoHi`. Ep 1 today: Hindi only (the English v7 is not made yet; `video` currently holds the Hindi file).

CMS ids: show **Tribal Revolts of India** `s1793182207263a6b6`, Ep 1 `s1793182207263a6b6e1` (status draft).

### Field mapping

| Our file | CMS field |
|---|---|
| `out/tribal-revolts-epN_hi.mp4` | `videoHi`, `video`, `masterVideo` |
| `epN_notes_en.pdf` / `epN_notes_hi.pdf` | `notes` / `notesHi` |
| `epN_script.md` | `scriptFile` (type text/plain) |
| `epN_scenes.md` | `scenesFile` |
| `cms_episode.json` `script` | episode `script`: **one row per scene** = the CMS "Script · line by line" table (Scene no · Voice type · Dialogue · On-screen text · Visual prompt · दृश्य में क्या दिखेगा) |
| `cms_episode.json` `scenes` | episode `scenes` (back to back from 0:00, with videoPrompt) |
| `cinematic.json` prompts | episode `prompts` |

### New in the API (docs of 2026-10-29, full text in `CMS_PROMPT.md`)

| Our file / data | CMS field or endpoint |
|---|---|
| `ep1/moodboard/moodboard.pdf` (+ palette frames if wanted) | upload attach `field: "moodboard"`, `note` = colour theme + hex codes (adds, never replaces); read back with `GET episodes/{id}/moodboard` |
| cinematic slots (C01…) as B-roll slots | `episode.brollBrief` [{ id "B01", scene, in, out, duration, what, type, prompt, transition, mood }] (20–30 per video; replaces the list). The team uploads clips with attach `field: "broll", slot: "B01"` |
| fetch the team's clips | `GET episodes/{id}/kit` → save `downloadSh` as kit.sh, run it (files land in `<show>/epNN/broll` and `/moodboard`), save `scriptMd` to `scriptMdPath`, report `missing` slots |
| script / scenes files | type `text/markdown` (we sent `text/plain` so far; both are accepted) |
| any shared file (fonts, music packs) | file manager: `files/upload` or `files/inline` with `folder`, `GET files?folder=&q=`, `GET files/download?key=` |
| whole episode as text | `GET episodes/{id}/markdown` |

Still true: never upload frames or screenshots as `scriptFile` or `broll` unless the user asks; only finished clips go in `broll`. The mood board is the one place for look references.

### Not in the CMS API yet (needs a new field or upload type)

1. **Cinematic slot plan** (`cinematic.md` / `.json`): for every shot whether it is a **FULL** scene, a **TV / half** scene (16:9 window 880×495 at x 80, y 292 with type beside it) or **motion graphics**, with in/out time, length, characters and the prompt. Suggested: upload field `cinematicFile`, plus `slotType` (FULL | TV | MG) and `slotRect` on each `scenes[]` item.
2. **Hindi "दृश्य में क्या दिखेगा"** on script rows: a Hindi field on `script[]` (we send `sHi`; it is dropped today).
3. **Chapters**: `chapters: [{ start, end, title, titleHi, summary }]`.
4. **TV overlays** (`out/overlays/overlay_C##_hi.mov`, transparent, ~2 GB per episode) and **dialogue stems** (`out/stems/C##_hi.wav`, for lip-sync): per-scene asset fields, e.g. `overlays[]` and `stems[]` with `{ scene, url }` (B-roll is only for finished clips).
5. **Character bible**: `characters: [{ name, prompt }]` (appearance prompts used in every shot).

## Light – Reflection and Refraction (videos/light-ch9, 2026-10-29)

| Step | Command | What it does |
|---|---|---|
| 1. Posters | `node thumbnails/light/render.mjs` | 1000×1500 posters (Space poster style, frames from the video): show EN/HI + Ep 1 EN/HI in `thumbnails/light/out/` |
| 2. Build | `node videos/light-ch9/cms_build.mjs` | `cms_content.json` (show + all 18 episode titles/descriptions EN+HI), `ep1/cms_episode.json` (full Ep 1 with script rows), `ep1/ep1_script.md` (scriptFile) |
| 3. Dry run | `node --env-file=.env scripts/cms_light.mjs --dry` | validates |
| 4. Push | `node --env-file=.env scripts/cms_light.mjs` | show + 18 episodes, Ep 1 details, show thumb/thumbHi, Ep 1 videoHi + video + masterVideo, thumbUrl/thumbHi, scriptFile |

CMS ids: show **Light – Reflection and Refraction** `s17932202386201bf1`, Ep 1 `s17932202386201bf1e1` (status review). The script file still has to go as `text/plain`: `text/markdown` is refused ("This file type cannot be uploaded"), although the schema text says text/markdown.

## Rules of Grammar (videos/english-grammar, 2026-10-29)

| Step | Command | What it does |
|---|---|---|
| 1. Posters | `node thumbnails/grammar/render.mjs` | 1000×1500 posters (Light poster kit, frames from the reels): show EN/HI + Ep N EN/HI in `thumbnails/grammar/out/` |
| 2. Build | `node videos/english-grammar/cms_build.mjs` | `cms_content.json` (show + 30 titles/descriptions EN+HI), `epN/cms_episode.json` (details + one script row per beat), `epN/epN_script.md` (scriptFile, with the SRT inside), `epN/out/english-grammar-epN.srt` |
| 3. Dry run | `node --env-file=.env scripts/cms_grammar.mjs --dry` | validates |
| 4. Push | `node --env-file=.env scripts/cms_grammar.mjs [--eps 3]` | show + 30 episodes, episode details, show/episode posters, videoHi + video + masterVideo, scriptFile, and a subtitle request to `shorts/video-uploads` (generateSubtitle) |

CMS ids: show **Rules of Grammar** `s1793255028533925b` (category "English", accepted although it is not in the schema list), Ep 1 `…25be1`, Ep 2 `…25be2` (status review).
- The spot-the-error questions are our own practice set, so they are **not** sent as `pyqs` (that field means previous-year questions).
- **Subtitles:** the episode has no subtitle field. `shorts/video-uploads` with `generateSubtitle` returned 403 "Not a registered dashboard user": the API account `api-bot@ait.com` must be added once in App Content Management → Dashboard users. Until then the SRT lives inside each scriptFile (section 5) and in `epN/out/`.

## Video Remake Toolkit (2026-10-29)

The dependencies of `MASTER_PROMPT_VIDEO_REMAKE.md` are hosted in a **draft** show, **Video Remake Toolkit** `s179327884544031bd`:
- `notes` = `video-remake-toolkit.zip` (engine, render, scripts, fonts, the Space music/SFX pack, the template episode, the poster template, the rules files, the prompt, `README_TOOLKIT.md`);
- `skillFile` / `claudePrompt` = the master prompt.

Rebuild and re-upload after any change: `node --env-file=.env scripts/cms_toolkit.mjs` (`--dry` only builds `out_toolkit/`). It never packs `.env` and stops if one is found.

Storage links are private: `file.url` gives 403 without signing, and `viewUrl` lasts 6 days. So people download through the dashboard, or with `GET /export/s179327884544031bd`, which returns a fresh signed `notes` link (the command is in the master prompt). Export by title returns 404 for this show, so use the id. Two 30-byte probe files (`toolkit-probe.txt` and `.zip`) from the first test sit unattached in storage; keys can't delete them.
