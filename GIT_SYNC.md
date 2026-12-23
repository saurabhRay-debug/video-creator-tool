# GIT_SYNC.md: how to sync this project with GitHub

The user does not use Git or GitHub themselves. When they say any of these, Claude runs the steps below:

- "push kar do", "server pe push kar do", "changes server pe daal do"
- "GitHub se sync kar do", "sync kar do", "save to GitHub", "upload kar do"

The repo is `https://github.com/rohanait/video-gen.git` (remote `origin`), branch `main`.

---

## The steps

### 1. Look at what changed

```bash
git status --short
```

- Nothing changed and nothing to pull → tell the user "sab already synced hai" and stop.
- Check that no file from the "never commit" list below shows up. If one does, fix `.gitignore` first.
- Check sizes: GitHub refuses any file over **100 MB** and warns over 50 MB.
  ```bash
  git status --porcelain -uall | awk '{print $NF}' | xargs -I{} find {} -type f -size +50M 2>/dev/null
  ```
  If something is listed, don't commit it. Add it to `.gitignore` and tell the user.

### 2. Save local work in a commit first

Pull only after the local changes are committed, so nothing gets lost.

```bash
git add -A
git commit -m "<message>"
```

Message rules: one short English line that says what changed, e.g. `Polity Ep 4 script and voice`, `Tribal Revolts Ep 2 render files and notes`, `CMS_PROMPT: new changes section`. Look at `git diff --cached --stat` to write it. End the message with the attribution line Claude Code asks for.

### 3. Pull the new changes from GitHub

```bash
git pull --no-rebase origin main
```

- **"Already up to date"** or a clean merge → go to step 4.
- **Merge conflict** (`CONFLICT` in the output, or `git status` shows "both modified"):
  1. **Stop. Do not push.** Do not pick a side on your own.
  2. List the files: `git diff --name-only --diff-filter=U`.
  3. Tell the user in simple Hinglish: which files clash and what each side changed (show the two versions briefly).
  4. Ask what to keep. Only after their answer: fix the files, `git add <file>`, `git commit --no-edit`, then continue with step 4.
  5. If the user wants to cancel instead: `git merge --abort` (their local commit stays safe).

### 4. Push

```bash
git push origin main
```

- If the push is rejected because GitHub got newer changes in the meantime, go back to step 3 once.
- If it fails for login/auth reasons, tell the user. Never ask for their password or token in chat.

### 5. Report back

Tell the user in one or two lines: commit message, how many files, and "GitHub pe push ho gaya". Mention it if the pull brought in someone else's changes.

---

## Never do

- `git push --force`, `git reset --hard`, `git rebase`, or deleting branches, unless the user asks for it clearly.
- Commit without pulling, or push while a conflict is open.
- Commit secrets: `.env` must never be staged. If it ever shows in `git status`, stop and tell the user.

---

## What goes on GitHub and what doesn't

**Commit (keep):**
- All code: `engine/`, `scripts/`, `render.mjs`, `index.html`, `package.json`, `package-lock.json`
- All docs: `CLAUDE.md`, `GENERATIONS.md`, `NOTES.md`, `SETUP.md`, `CMS_PROMPT.md`, this file, every `series_plan.md`, `EPISODE.md`, `HANDOFF.md`, `research.md`, `book_notes.md`
- Episode sources: `lines.json`, `voices.json`, `narration.txt`, `beats.json`, `words.json`, `video.js`, `cues.js`, `*_plan.json`, `*_cues.json`, `episode.json`
- Generated audio (voice, music, SFX `.mp3`, `mix.m4a`): they cost ElevenLabs credits to make again, so they are kept. They are under 15 MB each.
- `fonts/`, `assets/` (portraits etc.), `.claude/skills/`
- Notes PDFs, if the user wants them on GitHub

**Never commit** (already in `.gitignore`):
- `.env` (API keys)
- `node_modules/`
- `**/out/` (renders) and every `*.mp4`: too big, and they can be rendered again from the sources
- `**/qa/` and `still_*.png` (stills and contact sheets)
- `.DS_Store`

If a new kind of big or temporary file appears (frame dumps, `.wav` stems, temp folders), add it to `.gitignore` before committing and tell the user.
