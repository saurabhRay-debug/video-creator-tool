# Channels HQ: who does what

From 2026-12-02 the work is split across 3 Claude chats. Every chat reads this file first.

| Chat | Job | Never does |
|---|---|---|
| **HQ (management)** | Planning sheet, topic picks, daily and weekly analysis (expected vs actual views, why a video is low), growth reports for YouTube and Instagram, decisions log | Make videos |
| **LONG** | Makes the long videos for Past Unseen and Lost Itihaas, one row of the plan at a time. Start file: `LONG_START.md` | Change the plan or topics on its own |
| **SHORTS** | Makes the shorts and reels for IG-1, IG-2 and YouTube Shorts (Modern History channel). Start file: `SHORTS_START.md` | Change the plan or topics on its own |

## How the chats talk to each other (files, not memory)
- **Plan → makers:** HQ fills the sheet. LONG and SHORTS take the next row from the sheet.
- **Makers → HQ:** after every finished video, the maker adds one line to `log/made.md`:
  `date | channel | sheet row | title | final file path | length | notes`
- **HQ → makers:** HQ writes changes for the makers in `log/hq_notes.md`, newest on top. Makers read it at the start of every session.
- **Upload results:** HQ keeps them in `log/growth.md` (date, channel, video, views at 24 h / 7 d, why).

## Accounts and links
- **Plan sheet (CMS format, 47 columns):** https://docs.google.com/spreadsheets/d/1zFNo7xeo8d3tyFUmuvtS6RmmbjpWWzFix2A1_M7oe-w
  - Tabs: Past Unseen, Lost Itihaas, Shorts IG-1 · इतिहास, Shorts IG-2 · ज्ञान-रहस्य, YouTube Shorts · 2 a day.
- **Owner's model sheet (style only, never copy a video from it):** https://docs.google.com/spreadsheets/d/1SNhwtNpNX2-fbQ93_0r79DOLhYy9GM_DlkIR2Ez4fXc
- **Older plan and analysis sheets:** see the memory file `three-channel-growth.md`.

| Channel | Type | Schedule |
|---|---|---|
| Past Unseen | Long YouTube, 1/day | 6:30 PM |
| Lost Itihaas | Long YouTube, 1/day (exam history topics) | 8 PM |
| Modern History | YouTube Shorts, 2/day (best of IG-1 + IG-2) | 08:00, 18:00 |
| IG-1 · इतिहास = **Lost Itihaas** (Instagram) | Instagram, 2/day, History | 08:00, 18:00 |
| IG-2 · भूगोल + संविधान = **Mini Study** (Instagram) | Instagram, 2/day, Geography + Polity | 09:00, 19:00 |

Uploads start **4 Dec 2026** (owner, 2 Dec: 2–3 Dec = build a stock of videos + final planning on 3 Dec). Sheet dates still start 2 Dec; shift them +2 days after the 3 Dec planning.

**Studio access (2026-12-02):** currentaffairsait@gmail.com (debug Chrome, port 9333) is **Editor** on all 3 channels. Studio links:
- Modern History UPSC SSC RAILWAY: https://studio.youtube.com/channel/UCmgZOyd-qtBNckCgzpXsAwg
- Past Unseen: https://studio.youtube.com/channel/UCp3xv05tmHYcOEaKqFB2G-g
- Lost Itihaas: https://studio.youtube.com/channel/UC0eaqMRg9Bu8xrhbG9iWrMg

**Instagram (2026-12-02):** both accounts (Lost Itihaas, Mini Study) are logged in to the debug Chrome; Claude uploads ALL reels on both. Use the normal web UI only; the private Instagram API is blocked.

Who uploads: Claude uploads the Shorts and all Instagram reels; the owner uploads the long videos (Claude only if the owner asks). The HQ chat reads analytics from Studio every day.

## Files in this folder
- `data/`: sheet data (`long_final.json`, `shorts_v5.json`, `info_v5.json`), the owner's reference-sheet tabs (`ref/`), and the channel crawl (`chpop.json`).
- `tools/`: sheet paste and check tools. Run them from `data/`, e.g. `cd channels/data && node ../tools/safe_paste.mjs shorts_v5.json "<tab>"`. They need the debug Chrome on port 9333.
- `log/`: `made.md`, `hq_notes.md`, `growth.md`.
- **Reports and CSVs:** `reports/youtube-itihaas-channels-2026-11-30/`.

## Rules for all 3 chats
- Long videos are max 20 min. Shorts have no maths and no reasoning. Copy no script word for word: same structure, own words.
- Every fact is checked again while scripting.
- Reply in polite Hinglish (aap) and keep it short.

## Made-videos sheet (owner, 2026-12-04)
Every finished video goes into BOTH sheets:
1. The plan sheet (fill its row).
2. The **made-videos sheet** https://docs.google.com/spreadsheets/d/1bnlRePysigKAlZLR9LgEzixlPWaSfbg0qgZ6Dw_BHT4 (tab `Long Video` or `Short Video`; same header; one new row per made video, appended at the bottom; column A = where it went, e.g. `IG Lost Itihaas + YT Modern History`; C/D = real upload date/time; F = Made / Scheduled / Uploaded).

Only made videos go in this sheet, never planned ones. Tool: channels/tools/build_made_sheet.py + made_sheet_setup.mjs (`data` step) or row_paste.mjs. Read it back after every paste.
