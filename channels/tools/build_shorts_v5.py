# -*- coding: utf-8 -*-
# Shorts v5: education-channel style (owner's reference sheet), zero overlap with that sheet.
import json, datetime, collections, csv
from v5_data import H, G, P, HP, GP
info = json.load(open('info_v5.json', encoding='utf-8'))
ref = {r[7].split('/')[-1] for r in list(csv.reader(open('ref/shorts.csv', encoding='utf-8')))[1:]}
def items(L, sub, PL):
    out = []
    for vid, pk, hi, en, hook, pts in L:
        assert vid in info, vid; assert vid not in ref, vid
        a = dict(info[vid]); a.update(sub=sub, pl=PL[pk], hi=hi, en=en, hook=hook, pts=pts); out.append(a)
    return out
ig1 = items(H, 'History', HP); ig2 = items(G, 'Geography', GP) + items(P, 'Polity', GP)
ids = [a['id'] for a in ig1 + ig2]; assert len(ids) == len(set(ids)) == 120, len(ids)
def fmt(n): return f"{n/1e7:.1f} करोड़" if n >= 1e7 else f"{n/1e5:.1f} लाख"
def order(lst):
    lst = sorted(lst, key=lambda a: -a['views']); seq = []
    while lst:
        j = next((k for k, x in enumerate(lst) if not seq or x['pl'] != seq[-1]['pl']), 0); seq.append(lst.pop(j))
    return seq
CAT = {'History': 'History', 'Geography': 'Geography', 'Polity': 'Polity'}
start = datetime.date(2026, 12, 2)
def row(a, lab, d, time, chn, sen, shi, ep, pl):
    dt = start + datetime.timedelta(days=d)
    sc = 10 if a['views'] >= 3e7 else 9 if a['views'] >= 1e7 else 8 if a['views'] >= 3e6 else 7
    pts = a['pts']; pj = '; '.join(pts)
    outline = '\n'.join(['Length: 45–55 sec', '0:00 Hook: ' + a['hook'], '0:04 मुख्य कहानी / तथ्य (source video का क्रम देखें)',
                         '0:35 Exam point: ' + pj, '0:48 Follow CTA'])
    why = f"Source: \"{a['title']}\" · {fmt(a['views'])} views · {a['ch']} · {a['date'][:10]} · {a['sub']} exam topic"
    thumb = f"Scene: {a['hi']} | Text: \"{a['hi']}\"\nSource frame: https://i.ytimg.com/vi/{a['id']}/hqdefault.jpg"
    r = [lab, dt.strftime('%a'), dt.strftime('%d-%b-%Y'), time, 'P1' if d < 7 else ('P2' if d < 14 else 'P3'), 'Idea', 'YouTube Shorts',
         'https://youtube.com/shorts/' + a['id'], a['chUrl'], a['views'], sc, why, CAT[a['sub']], pl, a['hi'], a['en'], a['hook'],
         outline, '\n'.join(pts), 'Short (<60 sec)', thumb, CAT[a['sub']], lab.split(' (')[0], chn, sen, shi, ep, a['en'], a['hi'],
         f"{a['en']}. {pj}.", f"{a['hi']}: {a['hook']}", '\n'.join(pts), '\n'.join(pts), '', '', '', a['en'], a['hi']]
    return r + [''] * (47 - len(r))
out = {}; days = {}
for tab, lab, chn, sen, shi, times, lst, key in [
        ('Shorts IG-1 · इतिहास', 'IG-1 · इतिहास (Instagram)', 3, 'History Reels', 'इतिहास रील्स', ['08:00', '18:00'], ig1, 'IG-1'),
        ('Shorts IG-2 · ज्ञान-रहस्य', 'IG-2 · भूगोल + संविधान (Instagram)', 4, 'Geography and Polity Reels', 'भूगोल और संविधान रील्स', ['09:00', '19:00'], ig2, 'IG-2')]:
    rows = []
    for i, a in enumerate(order(lst)):
        rows.append(row(a, lab, i // 2, times[i % 2], chn, sen, shi, i + 1, a['pl'])); days.setdefault(i // 2, []).append((a, key))
    out[tab] = rows
YTPL = {'History': '60 सेकंड में इतिहास', 'Geography': '60 सेकंड में भूगोल', 'Polity': '60 सेकंड में संविधान'}
yt = []
for d in range(30):
    for j, kk in enumerate(('IG-1', 'IG-2')):
        a = max([a for a, k in days[d] if k == kk], key=lambda a: a['views'])
        r = row(a, 'YouTube Shorts · Modern History', d, ['08:00', '18:00'][j], 5, 'YouTube Shorts', 'यूट्यूब शॉर्ट्स', len(yt) + 1, YTPL[a['sub']])
        r[11] += ' · From ' + kk; yt.append(r)
out['YouTube Shorts · 2 a day'] = yt
for t, rows in out.items():
    assert all(len(r) == 47 for r in rows) and len(rows) == 60
    c = collections.Counter(r[13] for r in rows); print(t, dict(c))
    if not t.startswith('YouTube'): assert min(c.values()) >= 4, c
print('missing channel url:', sum(1 for rows in out.values() for r in rows if not r[8]))
json.dump(out, open('shorts_v5.json', 'w', encoding='utf-8'), ensure_ascii=False)
with open('/Users/a1989/video-gen/reports/youtube-itihaas-channels-2026-11-30/shorts_120_v5_education.csv', 'w', encoding='utf-8', newline='') as f:
    w = csv.writer(f); w.writerow(['Account', 'Date', 'Time', 'Playlist', 'Title (Hindi)', 'English title', 'Hook', 'Exam points', 'Source link', 'Source channel', 'Views'])
    for t in ('Shorts IG-1 · इतिहास', 'Shorts IG-2 · ज्ञान-रहस्य'):
        for r in out[t]: w.writerow([r[0], r[2], r[3], r[13], r[14], r[15], r[16], r[18].replace('\n', '; '), r[7], r[8], r[9]])
