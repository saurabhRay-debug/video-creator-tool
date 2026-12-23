# Weekly work report -> old master sheet, tab "Sheet2" (gid 474467764), via videos/modern-history/sheet webhook.
# Layout = owner's reference (2026-11-23): title, delivered / rendering / total, Date|Project|Work done|Videos, delay note.
# python3 reports/push_weekly_sheet.py [--push]
import json, os, sys, subprocess, textwrap
d = os.path.dirname(os.path.abspath(__file__))
WEEK = "16 to 22 Nov 2026"
DONE = [  # (date, project, work done, videos)
 ("16 Nov", "Modern History", "Chapter 4 (Episodes 1 to 7) made and delivered: people's resistance, peasant and tribal revolts, sepoy mutinies; about 9:50 each", 7),
 ("16 to 17 Nov", "Modern History", "Chapter 5 (Episodes 1 to 5) made and delivered: the Revolt of 1857, from its causes to why it failed", 5),
 ("17 Nov", "Modern History", "Chapter 6 (Episodes 1 to 3) made and delivered: social reform; Sati scene fixed on feedback", 3),
 ("17 to 18 Nov", "Modern History", "Chapter 7 (Episodes 1 to 9) made and delivered: Brahmo Samaj to Sikh reform; a new map colour in every episode", 9),
 ("18 Nov", "Modern History", "Chapter 8 (Episodes 1 and 2) and Chapter 9 (Episodes 1 and 2): book pages to final video in one day", 4),
 ("19 Nov", "Modern History", "Chapter 10 (Episodes 1 to 4) made and delivered: militant nationalism. On Drive, Studio and the sheet", 4),
 ("16 to 19 Nov", "Modern History Reels", "7 reels: Dutch, English Company, French, Dupleix, Lally, Kohinoor, Aurangzeb ki chaal", 7),
 ("19 Nov", "Faster work", "New fast reel system: reels are cut from the finished episode, no new scenes; music and SFX reused from the library", "-"),
 ("19 to 21 Nov", "Chaiwale Ki Beti (new series)", "Micro-drama, 100% Google Flow: Episodes 1 to 3; Episodes 1 and 2 redone for the app name 'Crack Government Exam'", 3),
 ("22 Nov", "Chaiwale Ki Beti", "Episode 4 (Rank One) and Episode 5 (finale) made and delivered; the series is now complete", 2),
 ("18 to 20 Nov", "Sati Pratha (new series)", "5-episode plan; Episode 1 made with 10 Flow clips and a new voice", 1),
 ("22 Nov", "State Flower (new series)", "27 state flowers in 4 short episodes, all delivered", 4),
 ("21 Nov", "Jay-Vijay (new series)", "Scripts and voice for both parts done; paused by the owner", "-"),
]
WIP = []
NOTES = [
 "1. ElevenLabs voice credits ran out many times (0 credits on 18 Nov), so voice work had to stop until new keys came.",
 "2. Google Flow showed an 'unusual activity' error and deleted some clips on policy grounds, which held up the footage.",
 "3. Claude credits were not available for one full day (21 Nov), so all work stopped that day until the credits came back.",
]
delivered = sum(v for *_, v in DONE if isinstance(v, int)); rendering = sum(v for *_, v in WIP)

C = 4
R, BG, FC, BO, SZ, AL, merges, heights = [], [], [], [], [], [], [], {}
NAVY, BLUE, ALT, TXT, W = "#1F2A5C", "#3C5AA6", "#EEF3FA", "#1F2937", "#FFFFFF"
GREEN_BG, GREEN, YEL_BG, ORANGE = "#E2F0E6", "#2E7D32", "#FFF2CC", "#B7791F"
def wrap(t, n): return "\n".join(textwrap.wrap(t, n)) if t else t
def row(vals, bg=W, fc=TXT, bold=0, size=10, align="left", h=24, merge=None):
    vals = (list(vals) + [""] * C)[:C]
    R.append(vals); BG.append([bg] * C); FC.append([fc] * C)
    BO.append(["bold" if bold else "normal"] * C); SZ.append([size] * C); AL.append([align] * C)
    n = len(R); heights[n] = h
    if merge: merges.append(merge.format(n=n))
    return n

row([f"Weekly Work Report · {WEEK.replace(' 2026','')} 2026"], NAVY, W, 1, 16, "center", 36, "A{n}:D{n}")
row([f"Video production team · {WEEK}"], BLUE, W, 0, 9, "center", 20, "A{n}:D{n}")
row([""], h=12)
n = row(["VIDEOS DELIVERED", "", "", delivered], GREEN_BG, TXT, 1, 10, h=24, merge="A{n}:C{n}"); FC[n-1][3] = GREEN; AL[n-1][3] = "center"; SZ[n-1][3] = 12
n = row(["VIDEOS RENDERING (IN PROGRESS)", "", "", rendering], YEL_BG, TXT, 1, 10, h=24, merge="A{n}:C{n}"); FC[n-1][3] = ORANGE; AL[n-1][3] = "center"; SZ[n-1][3] = 12
n = row(["TOTAL VIDEOS THIS WEEK", "", "", delivered + rendering], "#C9E7D3", TXT, 1, 12, h=28, merge="A{n}:C{n}"); FC[n-1][3] = GREEN; AL[n-1][3] = "center"; SZ[n-1][3] = 14
row([""], h=12)
row(["Date", "Project", "Work done", "Videos"], NAVY, W, 1, 10, "center", 24)
for i, (dt, pr, wk, v) in enumerate(DONE + WIP):
    wip = i >= len(DONE)
    bg = YEL_BG if wip else (W if i % 2 == 0 else ALT)
    txt = wrap(wk, 68); lines = txt.count("\n") + 1
    n = row([dt, wrap(pr, 24), txt, v], bg, TXT, 0, 9, "left", max(24, 15 * lines + 8))
    AL[n-1][0] = AL[n-1][3] = "center"
    BO[n-1][0] = BO[n-1][1] = BO[n-1][3] = "bold"
    FC[n-1][1] = NAVY; FC[n-1][3] = ORANGE if wip else NAVY; FC[n-1][0] = "#475569"
row([""], h=12)
row(["⚠ IMPORTANT NOTE: WHY SOME WORK WAS DELAYED"], "#E07B00", W, 1, 12, "center", 28, "A{n}:D{n}")
for t in NOTES:
    tt = wrap(t, 105); row([tt], YEL_BG, TXT, 1, 10, "left", 15 * (tt.count("\n") + 1) + 10, "A{n}:D{n}")

N = len(R)
payload = {"token": "mh-7f3k9q2x8w4p", "sheet": "Sheet2", "rows": R, "bg": BG, "fc": FC, "bold": BO, "size": SZ, "align": AL,
           "border": f"A8:D{8 + len(DONE) + len(WIP)}", "merges": merges, "widths": {1: 110, 2: 175, 3: 430, 4: 85},
           "heights": heights, "freeze": [0, 0], "cf": []}
print("rows", N, "delivered", delivered, "rendering", rendering)
if '--push' in sys.argv:
    url = open(os.path.join(d, '..', 'videos', 'modern-history', 'sheet', 'webapp_url.txt')).read().strip()
    out = subprocess.run(["curl", "-sL", "-H", "Content-Type: application/json", "--data-binary", "@-", url],
                         input=json.dumps(payload, ensure_ascii=False).encode(), capture_output=True).stdout.decode()
    print(out[:300])
