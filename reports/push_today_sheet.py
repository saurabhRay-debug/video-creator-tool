# Daily report -> old master sheet, tab "Today Report" (created by the webhook), via videos/modern-history/sheet webhook.
# Layout = owner's reference (2026-11-23): title, delivered / rendering / total, Date|Project|Work done|Videos, delay note.
# python3 reports/push_weekly_sheet.py [--push]
import json, os, sys, subprocess, textwrap
d = os.path.dirname(os.path.abspath(__file__))
WEEK = "25 Nov 2026"
RUNTIME = "7 min 9 s"  # sum of the 6 delivered files (ffprobe)
DONE = [  # (time, project, work done, videos)
 ("Morning to afternoon", "Bengal Partition (new series)", "Research, 5 scripts, voice and code motion-graphics map reels: Bengal Broken (1905), Fire of Swadeshi, The Nation Wakes, Bengal Reunited (1911), Broken Again (1947/1971). Built with 5 parallel builders, every episode checked still by still", "-"),
 ("Evening", "Bengal Partition (render)", "All 5 episodes rendered on the owner's OK and delivered to Drive and Studio; series complete", 5),
 ("Evening", "Top Posts (Studio + sheet)", "Top Posts reel added to Studio as a draft and to the team sheet with Drive and CMS links", "-"),
 ("Night", "Muslim Population (new reel)", "Reference reel studied frame by frame; script, voice, map reel (top 10 states, Census 2011) with our own characters; owner changes done (no intro clouds, man with topi); rendered and delivered to Drive and Studio", 1),
 ("Night", "Team sheet", "Mini Study tab updated: Top Posts, Bengal Partition and Muslim Population blocks with scripts, Drive and CMS links", "-"),
]
WIP = []
NOTES = [
 "1. Bengal Ep 2 had a fact error in the first voice (the song sung on 16 Oct 1905); the voice was made again before render.",
 "2. The Muslim Population reference reel had two wrong facts (J&K '70% plus', Bangladeshi immigrants 'one third of Assam'); the script was corrected before the voice.",
 "3. The owner asked for changes after the first preview (no opening clouds, a different male character), so the reel was rebuilt once before render.",
]
delivered = sum(v for *_, v in DONE if isinstance(v, int)); rendering = sum(v for *_, v in WIP if isinstance(v, int))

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

row([f"Today Report · {WEEK}"], NAVY, W, 1, 16, "center", 36, "A{n}:D{n}")
row([f"Video production team · daily report · {WEEK}"], BLUE, W, 0, 9, "center", 20, "A{n}:D{n}")
row([""], h=12)
n = row(["VIDEOS DELIVERED", "", "", delivered], GREEN_BG, TXT, 1, 10, h=24, merge="A{n}:C{n}"); FC[n-1][3] = GREEN; AL[n-1][3] = "center"; SZ[n-1][3] = 12
n = row(["VIDEOS RENDERING (IN PROGRESS)", "", "", rendering], YEL_BG, TXT, 1, 10, h=24, merge="A{n}:C{n}"); FC[n-1][3] = ORANGE; AL[n-1][3] = "center"; SZ[n-1][3] = 12
n = row(["TOTAL VIDEOS TODAY", "", "", delivered + rendering], "#C9E7D3", TXT, 1, 12, h=28, merge="A{n}:C{n}"); FC[n-1][3] = GREEN; AL[n-1][3] = "center"; SZ[n-1][3] = 14
n = row(["TOTAL PRODUCTION TODAY (MINUTES OF FINAL VIDEO)", "", "", RUNTIME], "#DCE7F7", TXT, 1, 11, h=28, merge="A{n}:C{n}"); FC[n-1][3] = NAVY; AL[n-1][3] = "center"; SZ[n-1][3] = 13
row([""], h=12)
row(["Time", "Project", "Work done", "Videos"], NAVY, W, 1, 10, "center", 24)
for i, (dt, pr, wk, v) in enumerate(DONE + WIP):
    wip = i >= len(DONE)
    bg = YEL_BG if wip else (W if i % 2 == 0 else ALT)
    txt = wrap(wk, 68); lines = txt.count("\n") + 1
    n = row([dt, wrap(pr, 24), txt, v if not (wip and v == "-") else "-"], bg, TXT, 0, 9, "left", max(24, 15 * lines + 8))
    AL[n-1][0] = AL[n-1][3] = "center"
    BO[n-1][0] = BO[n-1][1] = BO[n-1][3] = "bold"
    FC[n-1][1] = NAVY; FC[n-1][3] = ORANGE if wip else NAVY; FC[n-1][0] = "#475569"
row([""], h=12)
row(["⚠ IMPORTANT NOTE: WHY SOME WORK WAS DELAYED"], "#E07B00", W, 1, 12, "center", 28, "A{n}:D{n}")
for t in NOTES:
    tt = wrap(t, 105); row([tt], YEL_BG, TXT, 1, 10, "left", 15 * (tt.count("\n") + 1) + 10, "A{n}:D{n}")

N = len(R)
payload = {"token": "mh-7f3k9q2x8w4p", "sheet": "Today Report · " + WEEK.replace(" 2026", ""), "rows": R, "bg": BG, "fc": FC, "bold": BO, "size": SZ, "align": AL,
           "border": f"A9:D{9 + len(DONE) + len(WIP)}", "merges": merges, "widths": {1: 110, 2: 175, 3: 430, 4: 85},
           "heights": heights, "freeze": [0, 0], "cf": []}
print("rows", N, "delivered", delivered, "rendering", rendering)
if '--push' in sys.argv:
    url = open(os.path.join(d, '..', 'videos', 'modern-history', 'sheet', 'webapp_url.txt')).read().strip()
    out = subprocess.run(["curl", "-sL", "-H", "Content-Type: application/json", "--data-binary", "@-", url],
                         input=json.dumps(payload, ensure_ascii=False).encode(), capture_output=True).stdout.decode()
    print(out[:300])
