# -*- coding: utf-8 -*-
# Build the "made videos only" sheet rows (new sheet: tabs Long Video + Short Video, same header as the plan sheet)
# and the updates for the old plan sheet. Run from channels/data:  python3 ../tools/build_made_sheet.py
# Inputs: cp_<gid>.csv exports of the plan sheet (scratchpad), videos/*/sheet_row.json, log/uploads.md data below.
import csv, json, os, sys
SP = sys.argv[1] if len(sys.argv) > 1 else '.'
V = '/Users/a1989/video-gen/videos'
L = lambda s: sum((ord(c) - 64) * 26 ** i for i, c in enumerate(reversed(s))) - 1   # column letter -> index
def tab(g): return list(csv.reader(open(f'{SP}/cp_{g}.csv', encoding='utf-8')))
IG1, IG2, PU, LI = tab('1140642470'), tab('248237763'), tab('1617474772'), tab('404989367')
SHORT_HDR, LONG_HDR = IG1[:2], PU[:2]
def find(rows, title):
    for i, r in enumerate(rows):
        if r[14].strip() == title: return i, list(r)
    raise SystemExit('not found ' + title)
# What was made + where it went (4 Dec 2026). Upload cols: C date, D time, A channel.
MADE = [
  dict(rows=IG1, title='संभाजी के बाद मराठे', folder='shorts-ig1/001-sambhaji-ke-baad', sj=None,
       where='IG Lost Itihaas + YT Modern History', date='04-Dec-2026', time='IG 11:31 · YT 11:45',
       yt='https://youtube.com/shorts/VrD-oaApA3A'),
  dict(rows=IG2, title='जो PM लौटकर नहीं आए', folder='shorts-ig2/001-pm-laut-ke-nahi-aaye', sj='sheet_row.json',
       where='IG Mini Study + YT Modern History', date='04-Dec-2026', time='IG 11:35 · YT 18:00',
       yt='https://youtube.com/shorts/eU3GC8b6mG4'),
  dict(rows=IG1, title='सम्राट अशोक की कहानी', folder='shorts-ig1/003-ashoka-ki-kahani', sj='sheet_row.json',
       where='IG Lost Itihaas', date='04-Dec-2026', time='IG 18:00', yt=''),
  dict(rows=IG1, title="जिन्ना को 'इंडिया' नाम क्यों खटका?", folder='shorts-ig1/002-jinnah-india-naam', sj='sheet_row.json',
       where='IG Mini Study', date='04-Dec-2026', time='IG 19:00', yt=''),
]
new_short, old_updates = [], []
for m in MADE:
    i, r = find(m['rows'], m['title'])
    r += [''] * (48 - len(r))
    if m['sj']:
        d = json.load(open(f"{V}/{m['folder']}/{m['sj']}", encoding='utf-8'))
        cells = d.get('cells', {})
        for k, v in cells.items():
            if k != 'note' and len(k) <= 2 and k.isupper(): r[L(k)] = v
        if d.get('status'): r[5] = d['status'] if not d['status'].startswith('pending') else 'Ready to import'
        if d.get('hook'): r[16] = d['hook']
        if d.get('length'): r[19] = d['length']
        if d.get('scriptHI'): r[34] = d['scriptHI']
        if d.get('scriptEN'): r[35] = d['scriptEN']
        if d.get('learn'): r[31] = '\n'.join(d['learn'])
        if d.get('AM') or d.get('videoLink'): r[38] = d.get('AM') or d.get('videoLink')
        if d.get('AN') or d.get('videoLinkCTA'): r[39] = d.get('AN') or d.get('videoLinkCTA')
    r[5] = 'Uploaded' if m['time'].startswith('IG 11') else 'Scheduled'
    r[2], r[3] = m['date'], m['time']
    r[1] = 'Fri'
    r[40] = 'Cover: reports/youtube-itihaas-channels-2026-11-30/brand/shorts/cover_' + m['folder'].split('-', 2)[-1].split('-')[0] + '.jpg' if False else r[40]
    old_updates.append(dict(tab=('Shorts IG-1 · इतिहास' if m['rows'] is IG1 else 'Shorts IG-2 · ज्ञान-रहस्य'), row=i + 1, cells=list(r)))
    nr = list(r); nr[0] = m['where']
    if m['yt']: nr[39] = (nr[39] + '\n' if nr[39] else '') + 'YouTube: ' + m['yt']
    new_short.append(nr)
out = {'Short Video': SHORT_HDR + new_short, 'Long Video': LONG_HDR}
json.dump(out, open(f'{SP}/made_sheet.json', 'w', encoding='utf-8'), ensure_ascii=False)
json.dump(old_updates, open(f'{SP}/old_updates.json', 'w', encoding='utf-8'), ensure_ascii=False)
for r in new_short: print(r[0], '|', r[14], '|', r[5], '|', r[2], r[3], '| AM', bool(r[38]), 'AN', bool(r[39]), '| script', len(r[34]))
print('old rows:', [(u['tab'], u['row']) for u in old_updates])
