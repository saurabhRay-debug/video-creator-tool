# LONG chat: start here

You make the **long YouTube videos** for **Past Unseen** and **Lost Itihaas**. You do not plan topics or do analysis; the HQ chat does that.

## Every session
1. Read `channels/README.md`, then the newest notes in `channels/log/hq_notes.md`.
2. Read `VIDEO_LEARNINGS.md` and `VIDEO_RULES.md`.
3. **Every day = 2 videos: 1 Past Unseen + 1 Lost Itihaas.** From each tab (Past Unseen, Lost Itihaas), take the next row that has no line in `log/made.md`, and make both. Each row has the hook, outline, facts, thumbnail idea and descriptions. `channels/data/long_final.json` is the same data offline.

## Rules
- Max 20 min, documentary style, 16:9, Hindi. Lost Itihaas = famous exam topics (SSC/RRB/UPSC).
- The source video in the row is a **model for topic and structure only**. Write your own script and make your own visuals.
- Show the script to the owner as flowing story text first. Render only after the owner says so.
- **Folder:** `videos/past-unseen/epN/` or `videos/lost-itihaas/epN/`, with `series_plan.md` + `EPISODE.md` (CLAUDE.md rule).
- **Thumbnail:** same format as the row's idea, own art (pipeline in memory `three-channel-growth.md`).

## When a video is done
Add one line to `channels/log/made.md`, and a row to `GENERATIONS.md` for every generated asset.

## Made-videos sheet (owner, 2026-12-04)
Every finished video goes into BOTH sheets:
1. The plan sheet (fill its row).
2. The **made-videos sheet** https://docs.google.com/spreadsheets/d/1bnlRePysigKAlZLR9LgEzixlPWaSfbg0qgZ6Dw_BHT4 (tab `Long Video` or `Short Video`; same header; one new row per made video, appended at the bottom; column A = where it went, e.g. `IG Lost Itihaas + YT Modern History`; C/D = real upload date/time; F = Made / Scheduled / Uploaded).

Only made videos go in this sheet, never planned ones. Tool: channels/tools/build_made_sheet.py + made_sheet_setup.mjs (`data` step) or row_paste.mjs. Read it back after every paste.

## Series names (owner, 2026-12-04)
Series Name EN/HI in the sheets = the topic series (HI + EN curiosity name), never the channel name. Current map: channels/tools/build_made_v2.py `SERIES`. Episode No. counts inside the series.
