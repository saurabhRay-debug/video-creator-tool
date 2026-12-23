# Daily report -> old master sheet, tab "Today Report" (created by the webhook), via videos/modern-history/sheet webhook.
# Layout = owner's reference (2026-11-23): title, delivered / rendering / total, Date|Project|Work done|Videos, delay note.
# python3 reports/push_weekly_sheet.py [--push]
import json, os, sys, subprocess, textwrap
d = os.path.dirname(os.path.abspath(__file__))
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

def block(WEEK, DONE, WIP, NOTES, RUNTIME):
    global R
    delivered = sum(v for *_, v in DONE if isinstance(v, int)); rendering = sum(v for *_, v in WIP if isinstance(v, int))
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

DAYS = [
 dict(WEEK="24 Nov 2026", RUNTIME="18 min 26 s", WIP=[], DONE=[
  ("Morning", "State Birds", "Episodes 2 to 4 made and delivered. Series complete: 4 episodes, 28 states", 3),
  ("Morning to afternoon", "Ghar Se Nikali Beti (micro drama)", "Parts 2 to 5 made and delivered (finale with the Play Store app card). Series complete: all 5 parts on Drive and Studio", 4),
  ("Evening", "Railway Rank & Salary (new reel)", "13 railway ranks from Trackman to Chairman with salary; cream and gold look; delivered to Drive and Studio", 1),
  ("Evening to night", "PoK (new series)", "Episodes 1 to 5 made and delivered: 1947 accession, how PoK was formed, Gilgit-Baltistan, wars and LoC, PoK today. Series complete", 5),
  ("Night", "Studio and team sheet", "Studio drafts made for State Animals, State Birds, PoK and Railway; new 'Mini Study' tab in the team sheet with Drive and CMS links", "-")],
  NOTES=["1. Google Flow credits ran out on the micro drama account; work started again only after a new Flow account was given.",
   "2. Flow deleted or refused many clips on policy grounds (hospital hook, Part 5 shots), and one clip had a wrong burned-in subtitle; all were made again.",
   "3. All ElevenLabs keys were out of credits in the morning, so the Railway voice waited until a new key came."]),
 dict(WEEK="25 Nov 2026", RUNTIME="9 min 00 s", DONE=[
  ("Afternoon", "Top Posts of India (new 3D reel)", "3D pyramid of India's top posts, made after the reference reel; first version redone on feedback; delivered to Drive and Studio", 1),
  ("Evening", "Bengal Partition (new series)", "Episodes 1 to 5 made and delivered: 1905 partition, Swadeshi, national awakening, 1911 reunion, 1947. Series complete, on Drive and Studio", 5),
  ("Night", "Seema Madam aur Sabziwala (new micro drama)", "Episode 1 (romance-comedy, 100% Google Flow) made and delivered to Drive", 1),
  ("Night", "Seema Madam aur Sabziwala", "Ad version of Episode 1 for the Crack Government Exam app made", 1)],
  WIP=[
  ("Evening", "Agniveer (new 3D reel)", "Script corrected (3 wrong facts fixed), voice and 3D preview done; render after the owner's OK", 1),
  ("Night", "Muslim Population (new reel)", "Script, voice and map preview done; fix round done; render after the owner's OK", 1)],
  NOTES=["1. ElevenLabs keys ran out of credits again, so the Top Posts voice waited until a new key came.",
   "2. Top Posts version 1 was rejected, so the reel was studied again frame by frame and rebuilt."]),
]
for i, dd in enumerate(DAYS):
    if i: row([""], h=30)
    block(**dd)
N = len(R)
payload = {"token": "mh-7f3k9q2x8w4p", "sheet": "Today Report · 24 Nov", "rows": R, "bg": BG, "fc": FC, "bold": BO, "size": SZ, "align": AL,
           "border": f"A1:D{N}", "merges": merges, "widths": {1: 110, 2: 175, 3: 430, 4: 85},
           "heights": heights, "freeze": [0, 0], "cf": []}
print("rows", N)
if '--push' in sys.argv:
    url = open(os.path.join(d, '..', 'videos', 'modern-history', 'sheet', 'webapp_url.txt')).read().strip()
    out = subprocess.run(["curl", "-sL", "-H", "Content-Type: application/json", "--data-binary", "@-", url],
                         input=json.dumps(payload, ensure_ascii=False).encode(), capture_output=True).stdout.decode()
    print(out[:300])
