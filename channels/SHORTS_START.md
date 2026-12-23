# SHORTS chat: start here

You make the **shorts and reels**: IG-1 इतिहास, IG-2 भूगोल + संविधान, and YouTube Shorts on the Modern History channel. You do not plan topics or do analysis; the HQ chat does that.

## Every session
1. Read `channels/README.md`, then the newest notes in `channels/log/hq_notes.md`.
2. Read `VIDEO_LEARNINGS.md` and `VIDEO_RULES.md`.
3. Take the next row from the sheet tab "Shorts IG-1 · इतिहास" or "Shorts IG-2 · ज्ञान-रहस्य" that has no line in `log/made.md`. Each row has the Hindi title, hook, exam points and outline. `channels/data/shorts_v5.json` is the same data offline.

## Rules
- 9:16, 45–55 s, Hindi, exam-useful (SSC, UPSC, Railway). No maths, no reasoning, no dialogue (narrator only).
- Text stays between y 384 and y 1344.
- The source short is a **model only**. Write your own script, check every fact, and make your own visuals.
- YouTube Shorts = the same file as the day's best IG reel (the "YouTube Shorts · 2 a day" tab says which). Do not make a separate video.
- Show the script first. Render only after the owner says so.
- **Folder:** `videos/shorts-ig1/NNN-slug/` or `videos/shorts-ig2/NNN-slug/`.

## When a short is done
Add one line to `channels/log/made.md`, and a row to `GENERATIONS.md`.

## Delivery (owner, 2026-12-02)
- Two files per short: **app** = no CTA, **channel** = short + app CTA (micro-drama v3 layout, narrator; template `videos/shorts-ig1/001-sambhaji-ke-baad/cta/compose.mjs`).
- Drive + `~/Downloads`, same tree: `Viral Short Video/{Instagram 1 · Lost Itihaas | Instagram 2 · Mini Study}/<NNN · title>/{app,channel}/`; `YouTube · Modern History/` gets ONLY the CTA file (`<NNN · title> (CTA).mp4`), no app copy. Fill the sheet row too: script (HI + EN, video script only, never the CTA text), hook, outline, learn points, length, status. Drive folder: https://drive.google.com/drive/folders/1ztGV42_8_lqDA1FBIXU3XDd15ML9ynbc
- Sheet: app link → "Video link" (AM), channel link → "Video link (with CTA)" (AN). The 3 shorts tabs now have 48 columns (AN inserted); `safe_paste` rows for those tabs need an empty AN cell.

## Made-videos sheet (owner, 2026-12-04)
Every finished video goes into BOTH sheets:
1. The plan sheet (fill its row).
2. The **made-videos sheet** https://docs.google.com/spreadsheets/d/1bnlRePysigKAlZLR9LgEzixlPWaSfbg0qgZ6Dw_BHT4 (tab `Long Video` or `Short Video`; same header; one new row per made video, appended at the bottom; column A = where it went, e.g. `IG Lost Itihaas + YT Modern History`; C/D = real upload date/time; F = Made / Scheduled / Uploaded).

Only made videos go in this sheet, never planned ones. Tool: channels/tools/build_made_sheet.py + made_sheet_setup.mjs (`data` step) or row_paste.mjs. Read it back after every paste.

## Series names (owner, 2026-12-04)
Series Name EN/HI in the sheets = the topic series (HI + EN curiosity name), never the channel name. Current map: channels/tools/build_made_v2.py `SERIES`. Episode No. counts inside the series.
