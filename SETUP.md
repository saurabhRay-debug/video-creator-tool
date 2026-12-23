# SETUP: install this project on a new Mac or Windows PC

The steps get the project from zero to a rendered MP4. Every command runs from the project folder.
On Windows use **PowerShell** (not cmd). On macOS use Terminal.

---

## Team quick start (new member, about 30 min)

1. Install the tools: Node 22+, ffmpeg, git (section 2 for macOS, section 3 for Windows), VS Code or Cursor, and Claude Code.
2. Get the project (you need an invite to the private repo first):
   ```bash
   git clone https://github.com/rohanait/video-gen.git
   cd video-gen
   npm run setup
   ```
   `npm run setup` checks the tools, runs `npm ci` (puppeteer + its own Chrome), creates `.env` from `env.example`, and downloads the third-party skill library into `skills/` (272 repos, safe + open licence, about 7.5 GB). To skip that: `npm run setup -- --no-skills`.
3. Open `.env` and paste **your own** ElevenLabs key (section 5). Never share it.
4. Open the folder in VS Code / Cursor, run `claude`, log in with your Claude account. Claude reads `CLAUDE.md`, `VIDEO_RULES.md` and `VIDEO_LEARNINGS.md` first.
5. Every morning: `git pull` (new rules, themes and fixes from the owner). Re-run `npm run skills` when `skills/INDEX.md` changed; it only fetches what is new.

Skill library options: `npm run skills -- --list` (show only), `--kind explainer` (one category), `--all` (all 370+ repos, incl. caution grade and no licence, ~11 GB). Read `skills/INDEX.md`; never run a script from `skills/` inside this project.

---

## 0. What you need

| Tool | Needed for | Required? |
|---|---|---|
| **Node.js 22 or newer** (24 LTS recommended) | every script, `--env-file` support | Yes |
| **ffmpeg + ffprobe** (with libx264 and libmp3lame) | splice, mix, render, mux, contact sheets | Yes |
| **Chrome for Testing** | headless rendering | Yes, installed automatically by `npm ci` (puppeteer) |
| **ElevenLabs API key** | new voice, music and SFX only | Only to generate new audio |
| Claude Code | working with Claude in this project | Recommended |
| uv + Python 3.12, openai-whisper | Manim / word checks | Optional |
| Blender | 3D experiments | Optional |

About 1 GB free disk for tools, plus space for the videos. 8 GB RAM or more; `--workers 4` uses 4 Chrome tabs.

---

## 1. Copy the project

Copy the **whole project folder**. The parts that matter:

```
CLAUDE.md  GENERATIONS.md  NOTES.md  SETUP.md  prompt.md
index.html  render.mjs  package.json  package-lock.json  env.example
engine/  scripts/  fonts/  assets/
videos/          <- all episodes, voice, music, SFX, words.json (the real work)
.claude/         <- settings.json (permissions) and skills/make-video
```

- **Do not copy `node_modules/`.** It is installed per OS in step 4 (Mac binaries don't run on Windows).
- **Do not share `.env`** by chat, email or git. Create it again on the new machine (step 5).
- `videos/*/out/` (finished MP4s) and `videos/*/qa/` (stills) are optional; they can be re-made.
- `.claude/` and `videos/` start with a dot or are big, so check that they really got copied (Finder hides dot folders: press `Cmd+Shift+.`).
- Keep the path free of special characters if you can, e.g. `C:\work\video_motion_graphics` or `~/work/video_motion_graphics`. On Windows, avoid OneDrive-synced folders (Desktop / Documents often are): syncing locks files during renders.

If you move it with git, `.gitattributes` keeps LF line endings and `.gitignore` keeps `.env` and `node_modules` out.

---

## 2. Install the tools on macOS

Install Homebrew first if `brew -v` fails: see https://brew.sh

```bash
brew install node ffmpeg
# optional
brew install uv
brew install --cask blender
```

Blender note: do **not** symlink the Blender binary into `/opt/homebrew/bin`; Blender then can't find its Python. Use a wrapper script instead:

```bash
printf '#!/bin/sh\nexec /Applications/Blender.app/Contents/MacOS/Blender "$@"\n' > /opt/homebrew/bin/blender
chmod +x /opt/homebrew/bin/blender
```

---

## 3. Install the tools on Windows 10/11

Open **PowerShell** (normal user is fine) and use winget:

```powershell
winget install OpenJS.NodeJS.LTS
winget install Gyan.FFmpeg
# optional
winget install astral-sh.uv
winget install BlenderFoundation.Blender
```

Then **close and reopen PowerShell**, so the new PATH is loaded.

If `npm` says "running scripts is disabled on this system", allow local scripts once:

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

---

## 4. Check the tools and install the project

Same on both systems:

```bash
node -v          # v22 or newer
ffmpeg -version  # first lines should list --enable-libx264 and --enable-libmp3lame
ffprobe -version

cd <path to>/video_motion_graphics
npm ci           # installs puppeteer and downloads its own Chrome
```

`npm ci` uses `package-lock.json`, so every machine gets the same versions. If the Chrome download failed (proxy, offline), run it again with:

```bash
npx puppeteer browsers install chrome
```

---

## 5. Create `.env` (API keys)

macOS:

```bash
cp env.example .env
```

Windows:

```powershell
Copy-Item env.example .env
```

Open `.env` in an editor and fill in:

```
ELEVENLABS_API_KEY=<your key from elevenlabs.io → Profile → API keys>
ELEVENLABS_VOICE_ID=1Aie2uJth4C8yJFtqoIC
ELEVENLABS_MODEL_ID=eleven_v4
```

Rendering, mixing and stills **don't need the key**. Only `tts.mjs`, `music.mjs` and `sfx.mjs` call ElevenLabs (and cost credits).
On Windows, save `.env` as UTF-8 and make sure the file is not called `.env.txt` (turn on "File name extensions" in Explorer → View).

---

## 6. Test that everything works

Use an episode that already exists, e.g. `1857-ep2`:

```bash
node render.mjs 1857-ep2 --check
```

Expected: `all N beats draw without errors` and no `warning:` lines. Then:

```bash
node render.mjs 1857-ep2 --stills 5,30,60   # PNGs in videos/1857-ep2/qa/
node scripts/serve.mjs 8000                 # preview
```

Open http://localhost:8000/index.html?video=1857-ep2 in Chrome, click once, and Space plays with sound.
(Do not use `python -m http.server`: it has no Range support, so seeking audio breaks.)

---

## 7. Daily commands (both systems)

```bash
node --env-file=.env scripts/tts.mjs videos/<slug>      # voice + words.json (skips if unchanged)
node scripts/splice.mjs videos/<slug>                   # episodes: join reused voice + new lines
node scripts/beats.mjs videos/<slug>                    # beats.json
node --env-file=.env scripts/music.mjs videos/<slug>    # music cues
node --env-file=.env scripts/sfx.mjs videos/<slug>      # sound effects
node scripts/mix.mjs videos/<slug>                      # mix.m4a
node render.mjs <slug> --check
node render.mjs <slug> --stills 10,20
node scripts/sheet.mjs videos/<slug>                    # contact sheets
node render.mjs <slug> --workers 4                      # videos/<slug>/out/video_silent.mp4
```

Final mux (loudness -14 LUFS + limiter). One line, so it works in zsh and PowerShell alike; run it inside `videos/<slug>`:

```bash
ffmpeg -y -i out/video_silent.mp4 -i mix.m4a -map 0:v -map 1:a -c:v copy -af "loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.79:level=false" -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart out/<slug>.mp4
```

Check loudness (should be about -14 LUFS, true peak below -1 dBTP):

```bash
ffmpeg -i out/<slug>.mp4 -af ebur128=peak=true -f null -
```

Windows: forward slashes in paths (`videos/1857-ep2`) work fine in PowerShell. Line continuation is a backtick `` ` `` there, not `\`, so keep long commands on one line.

---

## 8. Claude Code on the new machine

1. Install Claude Code (https://claude.com/claude-code) or the VS Code extension, and sign in.
2. Open the project folder. Claude reads `CLAUDE.md` automatically, and `.claude/settings.json` gives it the same permissions (ffmpeg, node, etc. allowed; `.env` blocked).
3. The skill `/make-video <topic>` comes from `.claude/skills/make-video/`; it works only if `.claude/` was copied.
4. On Windows, Claude Code runs commands through Git Bash; install Git for Windows (`winget install Git.Git`) if it asks.

---

## 9. Optional: Python tools

```bash
uv python install 3.12
uv tool install --python 3.12 openai-whisper    # gives the `whisper` command
# Manim, inside a project folder that needs it:
uv python pin 3.12
```

---

## 10. Troubleshooting

| Problem | Fix |
|---|---|
| `'ffmpeg' is not recognized` / `command not found` | Reopen the terminal after installing. On Windows check `where.exe ffmpeg`. |
| `Could not find Chrome` (puppeteer) | `npx puppeteer browsers install chrome` |
| `node: bad option: --env-file` | Node is too old. Install Node 22+ and reopen the terminal. |
| `--check` shows `404 .../fonts/...` or boxes instead of Hindi | `fonts/` was not copied. Copy it, or run `node scripts/fonts.mjs`. |
| `beats.mjs` refuses: word-count mismatch | `narration.txt` changed after the voice was made. Run `tts.mjs` (or `splice.mjs` for episodes) again. |
| `tts.mjs` makes a new voice although the text didn't change | Make sure `.env` has the same voice ID and model as before (the hash includes both). |
| Render stalls / tabs time out | Use fewer workers: `--workers 2`. Keep the laptop plugged in. |
| Windows Defender slows the render a lot | Add the project folder to Defender exclusions. |
| Files locked / missing during a render on Windows | Move the project out of OneDrive. |
| `ffmpeg exit 1` in the mix or render | Run the same ffmpeg without `-loglevel error`, or check that `ffmpeg -version` lists libx264 / libmp3lame (the winget and brew builds do). |
