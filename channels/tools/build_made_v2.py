# -*- coding: utf-8 -*-
# 4 Dec 2026 (evening): made-videos sheet, round 2. Adds the 4 videos made after the first fill
# (Jallianwala short, all-PMs short, Kohinoor long, 1920 winter long), fixes the real upload times,
# and writes 4–5 verified PYQs (2021–2025, from pyq_A.json / pyq_B.json) into column AH for all 8 videos.
# Usage: python3 channels/tools/build_made_v2.py <scratchpad>   (needs made_sheet.json, old_updates.json, mk/cp_*.csv, mk/*.txt, pyq_*.json)
import csv, json, sys
SP = sys.argv[1]; MK = SP + '/mk'
def tab(g): return list(csv.reader(open(f'{MK}/cp_{g}.csv', encoding='utf-8')))
IG1, IG2, PU, LI = tab('1140642470'), tab('248237763'), tab('1617474772'), tab('404989367')
txt = lambda n: open(f'{MK}/{n}', encoding='utf-8').read().strip()
PYQ = {}
for f in ('pyq_A.json', 'pyq_B.json'):
    try: PYQ.update(json.load(open(f'{SP}/{f}', encoding='utf-8')))
    except FileNotFoundError: pass
def pyq_cell(key):
    qs = PYQ.get(key) or []
    out = []
    for n, q in enumerate(qs, 1):
        L = 'abcd'; a = str(q['ans']).lower(); ai = L.index(a) if a in L else int(a)
        opts = '  '.join(f'({L[i]}) {o}' for i, o in enumerate(q['opts']))
        s = f"{n}. {q['q']}  [{', '.join(q['exams'])}]\n{opts}\nAnswer: ({L[ai]}) {q['opts'][ai]}"
        if q.get('qHi'):
            s += f"\n{q['qHi']}\n" + '  '.join(f'({L[i]}) {o}' for i, o in enumerate(q.get('optsHi') or []))
        out.append(s)
    return '\n\n'.join(out)
CREATOR = 'Sourav Ray'
# ---------- existing 4 shorts: real upload times + PYQs ----------
import os, shutil
for n in ('made_sheet', 'old_updates'):   # always rebuild from the round-1 copy, so the script can be re-run
    if not os.path.exists(f'{SP}/{n}_r1.json'): shutil.copy(f'{SP}/{n}.json', f'{SP}/{n}_r1.json')
D = json.load(open(f'{SP}/made_sheet_r1.json', encoding='utf-8'))
U = json.load(open(f'{SP}/old_updates_r1.json', encoding='utf-8'))
FIX = {'संभाजी के बाद मराठे': ('IG 11:31 · YT 11:45', 'Uploaded', 'A1'),
       'जो PM लौटकर नहीं आए': ('IG 11:35 · YT 18:00', 'Uploaded', 'A2'),
       'सम्राट अशोक की कहानी': ('IG 17:57', 'Uploaded', 'A3'),
       "जिन्ना को 'इंडिया' नाम क्यों खटका?": ('IG 18:55', 'Uploaded', 'A4')}
def fix(r):
    t, st, k = FIX[r[14].strip()]; r[3], r[5], r[2], r[22] = t, st, '04-Dec-2026', CREATOR
    if PYQ.get(k): r[33] = pyq_cell(k)
    return r
D['Short Video'] = D['Short Video'][:2] + [fix(r) for r in D['Short Video'][2:]]
for u in U: u['cells'] = fix(u['cells'])
# ---------- new short 1: Jallianwala (plan IG-1 row 6) ----------
j = list(IG1[5]) + [''] * 48; j = j[:48]
j[0] = 'IG-1 · इतिहास (Instagram)'; j[1] = ''; j[2] = ''; j[3] = ''; j[5] = 'Made (not uploaded yet)'
j[16] = 'तेरह अप्रैल, उन्नीस सौ उन्नीस। अमृतसर का जलियांवाला बाग। अंदर हज़ारों लोग, बाहर निकलने का बस एक तंग रास्ता, और उसी रास्ते पर खड़ा था जनरल डायर।'
j[17] = ('Length: 1:29 (app) · 1:54 (with CTA)\nHook: 13 अप्रैल 1919, जलियांवाला बाग, एक तंग रास्ता, जनरल डायर\n'
         'Story: बैसाखी, रॉलेट एक्ट के खिलाफ शांत सभा → डायर ने रास्ता बंद कर बिना चेतावनी "फायर" → 10 मिनट, 1650 राउंड → कुआँ, 120 लाशें; सरकारी गिनती 379\n'
         'Aftermath: टैगोर ने "सर" की उपाधि लौटाई → हंटर कमेटी, डायर को सज़ा नहीं → 21 साल बाद लंदन में उधम सिंह ने माइकल ओ डायर को गोली मारी\nEnd: दीवारों पर आज भी गोलियों के निशान')
j[18] = '13 April 1919 (Baisakhi), Amritsar\nRowlatt Act 1919 = arrest without trial\n1,650 rounds in about 10 minutes (Hunter Committee)\nOfficial toll 379 (Hunter Committee); real toll higher\n120 bodies from the well (memorial plaque)\nTagore renounced knighthood (May 1919)\nUdham Singh shot Michael O\'Dwyer in London, 13 March 1940'
j[19] = '1:29 (app) · 1:54 (with CTA)'; j[20] = 'On hold: owner will give the ratio/spec'
j[22] = CREATOR
j[29] = 'On 13 April 1919, General Dyer blocked the only exit of Jallianwala Bagh in Amritsar and opened fire on a peaceful crowd protesting the Rowlatt Act. 1,650 rounds in 10 minutes, the well, Tagore giving up his knighthood, the Hunter Committee and Udham Singh\'s revenge 21 years later.'
j[30] = '13 अप्रैल 1919 को जनरल डायर ने अमृतसर के जलियांवाला बाग का इकलौता रास्ता बंद करके रॉलेट एक्ट के खिलाफ शांत सभा पर गोलियाँ चलवाईं। 10 मिनट में 1650 राउंड, कुआँ, टैगोर का "सर" की उपाधि लौटाना, हंटर कमेटी और 21 साल बाद उधम सिंह का बदला।'
j[31] = 'What happened at Jallianwala Bagh on 13 April 1919\nWhy people had gathered: the Rowlatt Act\nWhat the Hunter Committee found\nHow Tagore and Udham Singh answered the massacre'
j[32] = 'Date: 13 April 1919 (Baisakhi), Amritsar\nOfficer: Brigadier-General Reginald Dyer\nCause of the meeting: Rowlatt Act 1919\nInquiry: Hunter Committee (1919)\nTagore returned his knighthood\nUdham Singh killed Michael O\'Dwyer, London, 1940'
j[33] = pyq_cell('B1'); j[34] = open('/Users/a1989/video-gen/videos/shorts-ig1/004-jallianwala-bagh/narration.txt', encoding='utf-8').read().strip()
j[35] = txt('en_jallianwala.txt'); j[36] = j[37] = ''
j[38] = 'Drive: Viral Short Video/Instagram 1 · Lost Itihaas/004 · जलियांवाला बाग का दिन/app'
j[39] = 'Drive: …/004 · जलियांवाला बाग का दिन/channel  ·  YT copy: Viral Short Video/YouTube · Modern History/004 · जलियांवाला बाग का दिन (CTA).mp4'
# ---------- new short 2: all PMs (no plan row; appended to IG-2) ----------
p = [''] * 48
p[0] = 'IG-2 · भूगोल + संविधान (Instagram)'; p[4] = 'P1'; p[5] = 'Made (not uploaded yet)'
p[6] = 'Instagram Reels'; p[7] = 'https://www.instagram.com/reel/DWNvmXPkjwZ/'
p[8] = 'https://www.instagram.com/bharat_animatrix/'; p[9] = '151K likes · 480 comments · 38.9K shares (IG hides the view count)'; p[10] = '9'; p[23] = '4'
p[11] = 'Owner-picked viral reel format (all PMs with dates on the India map); study: videos/ref-DWNvmXPkjwZ/REFERENCE.md'
p[12] = 'Polity'; p[13] = 'PM, राष्ट्रपति और संसद'
p[14] = 'भारत के सारे प्रधानमंत्री'; p[15] = 'All Prime Ministers of India'
p[16] = 'भारत में अब तक कितने प्रधानमंत्री बने हैं?'
p[17] = ('Length: 2:03 (app) · 2:29 (with CTA)\nHook: भारत में अब तक कितने प्रधानमंत्री बने?\n'
         'Story: 1947 नेहरू → नंदा (कार्यवाहक) → शास्त्री → नंदा दोबारा → इंदिरा (पहली महिला PM) → मोरारजी (पहली गैर-कांग्रेसी सरकार) → चरण सिंह → इंदिरा दोबारा → राजीव (सबसे युवा) → वी.पी. सिंह → चंद्रशेखर → नरसिम्हा राव → वाजपेयी (13 दिन) → देवगौड़ा → गुजराल → वाजपेयी (तीसरी बार) → मनमोहन सिंह → मोदी (तीसरी बार)\n'
         'Answer: 14 प्रधानमंत्री, गुलज़ारीलाल नंदा दो बार कार्यवाहक')
p[18] = 'Every swearing-in date checked (script.md): Nehru 15-08-1947; Nanda 27-05-1964 and 11-01-1966; Shastri 09-06-1964; Indira 24-01-1966 and 14-01-1980; Morarji 24-03-1977; Charan Singh 28-07-1979; Rajiv 31-10-1984; V.P. Singh 02-12-1989; Chandra Shekhar 10-11-1990; Narasimha Rao 21-06-1991; Vajpayee 16-05-1996, 19-03-1998, 13-10-1999; Deve Gowda 01-06-1996; Gujral 21-04-1997; Manmohan Singh 22-05-2004; Modi 26-05-2014'
p[19] = '2:03 (app) · 2:29 (with CTA)'; p[20] = 'On hold: owner will give the ratio/spec'
p[21] = 'Polity'; p[22] = CREATOR; p[24] = 'Geography and Polity Reels'; p[25] = 'भूगोल और संविधान रील्स'; p[26] = '2'
p[27] = 'All Prime Ministers of India'; p[28] = 'भारत के सारे प्रधानमंत्री'
p[29] = 'Every Prime Minister of India from Nehru in 1947 to Modi today, with the date each one took office: the first woman PM, the first non-Congress government, the youngest PM, the 13-day government, and Gulzarilal Nanda, who was acting PM twice.'
p[30] = 'नेहरू (1947) से मोदी तक भारत के सारे प्रधानमंत्री, हर एक के शपथ की तारीख के साथ: पहली महिला PM, पहली गैर-कांग्रेसी सरकार, सबसे युवा PM, 13 दिन की सरकार, और दो बार कार्यवाहक बने गुलज़ारीलाल नंदा।'
p[31] = 'All 14 Prime Ministers of India in order, with dates\nWho was acting PM twice\nFirst woman PM, first non-Congress PM, youngest PM\nThe 13-day government and the government that fell by one vote'
p[32] = 'First PM: Jawaharlal Nehru (15 Aug 1947, 17 years)\nActing PM twice: Gulzarilal Nanda (1964, 1966)\nFirst woman PM: Indira Gandhi (1966)\nFirst non-Congress government: Morarji Desai (1977)\nYoungest PM: Rajiv Gandhi (40)\n14 PMs so far; Narendra Modi in his third term'
p[33] = pyq_cell('B2'); p[34] = open('/Users/a1989/video-gen/videos/shorts-ig2/002-bharat-ke-pradhanmantri/narration.txt', encoding='utf-8').read().strip()
p[35] = ("How many Prime Ministers has India had so far? On 15 August 1947 Jawaharlal Nehru became India's first Prime Minister and ran the country for 17 years without a break. "
         "On 27 May 1964, after his death, Gulzarilal Nanda became acting Prime Minister for a few days. Then on 9 June 1964 Lal Bahadur Shastri became Prime Minister. "
         "On 11 January 1966 Shastri ji died in Tashkent, and Gulzarilal Nanda became acting Prime Minister a second time. On 24 January 1966 Indira Gandhi became the country's first woman Prime Minister. "
         "On 24 March 1977 Morarji Desai became Prime Minister of the first non-Congress government. On 28 July 1979 Chaudhary Charan Singh became Prime Minister, but he could not face Parliament even once. "
         "On 14 January 1980 Indira Gandhi came back. On 31 October 1984, after her assassination, Rajiv Gandhi, only 40 years old, became the country's youngest Prime Minister. "
         "On 2 December 1989 V. P. Singh, on 10 November 1990 Chandra Shekhar, and on 21 June 1991 P. V. Narasimha Rao became Prime Minister. "
         "On 16 May 1996 Atal Bihari Vajpayee became Prime Minister for the first time, but his government lasted only 13 days. On 1 June 1996 H. D. Deve Gowda, and on 21 April 1997 Inder Kumar Gujral became Prime Minister. "
         "On 19 March 1998 Vajpayee returned. His government fell by just one vote, yet on 13 October 1999 he became Prime Minister a third time and ran the country until 2004. "
         "On 22 May 2004 Dr Manmohan Singh became Prime Minister and ran the country for 10 years. And since 26 May 2014 Narendra Modi has been India's Prime Minister, and today he leads the country for a third time. "
         "So the answer is 14 Prime Ministers, and Gulzarilal Nanda was acting Prime Minister twice. Bharat Mata ki Jai! Vande Mataram!")
p[38] = 'Drive: Viral Short Video/Instagram 2 · Mini Study/002 · भारत के सारे प्रधानमंत्री/app'
p[39] = 'Drive: …/002 · भारत के सारे प्रधानमंत्री/channel'
D['Short Video'] += [j, p]
# ---------- long 1: Kohinoor (plan Lost Itihaas row 3) ----------
k = list(LI[2]) + [''] * 47; k = k[:47]
k[0] = 'Long 2 · Lost Itihaas (YouTube, owner uploads)'; k[2] = ''; k[3] = ''; k[5] = 'Made (owner uploading)'
k[14] = 'कोहिनूर अंग्रेज़ों तक कैसे पहुँचा? | Kohinoor Diamond का खूनी इतिहास'
k[15] = 'How did the Kohinoor reach the British? | The Bloody History of the Kohinoor Diamond'
k[16] = 'सन अठारह सौ चौवन। पंजाब का एक पंद्रह साल का लड़का एक जहाज़ पर बैठा है, जो उसे हमेशा के लिए इंग्लैंड ले जा रहा है। उसे भेजने का हुक्म दिया है लॉर्ड डलहौज़ी ने… ये दुनिया का सबसे बदनाम हीरा है। आज, इसी की पूरी कहानी।'
k[17] = ('Length: 14:10 (app) · 16:03 (with CTA ×3)\n1. Hook: 1854, 15 साल के दलीप सिंह को इंग्लैंड भेजा जाना, "शापित हीरा"\n'
         '2. आज कोहिनूर टावर ऑफ़ लंदन में → गोलकुंडा की खदानें → बाबरनामा का बड़ा हीरा → शाहजहाँ का मयूर सिंहासन\n'
         '3. औरंगज़ेब के बाद मुग़लों का पतन → 1739 नादिर शाह की लूट, नाम "कोह-ए-नूर" → अफ़ग़ान दुर्रानी → शाह शुजा → महाराजा रणजीत सिंह का बाज़ूबंद\n'
         '4. 1839 रणजीत सिंह की मौत → लाहौर दरबार की उथल-पुथल → एंग्लो-सिख युद्ध → 1849 लाहौर की संधि, हीरा अंग्रेज़ों के पास → दलीप सिंह इंग्लैंड → महारानी विक्टोरिया, हीरा काटा गया → आज ताज में\n'
         '5. भारत, पाकिस्तान, अफ़ग़ानिस्तान, ईरान के दावे → 2016 सरकार का कोर्ट में बयान → "शाप" सच या कहानी → अगला वीडियो: बँटवारा')
k[19] = '14:10 (app) · 16:03 (with CTA)'; k[20] = 'YouTube thumbnail (owner-final): Duleep Singh + Queen Victoria with the glowing diamond, red box "कोहिनूर" + white "का शाप", yellow strip "जिसके पास गया, बर्बाद हुआ" → ~/Downloads/Long Video/Lost Itihaas/Ep 01 · कोहिनूर का शाप/thumbnail.jpg. App thumbnail: on hold.'
k[22] = CREATOR; k[27] = 'Curse of Kohinoor Diamond'; k[28] = 'कोहिनूर हीरे का श्राप'
k[33] = pyq_cell('B3'); k[34] = txt('hi_kohinoor.txt'); k[35] = txt('en_kohinoor.txt'); k[36] = "KOHINOOR'S CURSE"; k[37] = 'कोहिनूर का शाप · जिसके पास गया, बर्बाद हुआ'
k[38] = 'Drive: Long Video/Lost Itihaas/Ep 01 · कोहिनूर का शाप/{app, channel, instagram}'
# ---------- long 2: 1920 winter (plan Past Unseen row 3) ----------
w = list(PU[2]) + [''] * 47; w = w[:47]
w[0] = 'Long 1 · Past Unseen (YouTube, owner uploads)'; w[2] = ''; w[3] = ''; w[5] = 'Made (owner uploading)'
w[14] = '1920 की सर्दी: बिना रजाई कैसे सोते थे?'; w[15] = 'Winter of 1920: How Did People Sleep Without Quilts?'
w[16] = 'दिसंबर उन्नीस सौ बीस। उत्तर भारत का एक छोटा सा गाँव। रात के दस बजे हैं और पारा दो डिग्री तक गिर चुका है। पूरे गाँव में एक भी बिजली का बल्ब नहीं जल रहा। न हीटर है, न मोटे गद्दे, और ज़्यादातर घरों में ढंग की रजाई तक नहीं है।'
w[17] = ('Length: 6:53 (app) · 8:47 (with CTA ×3)\n1. Hook: दिसंबर 1920, उत्तर भारत का गाँव, 2 डिग्री, न बिजली न रजाई → गाँव की सर्दी की तैयारी\n'
         '2. रजाई कितनी महँगी थी: रुई, धुनिया, भराई → गुदड़ी/कथरी → पुआल का बिस्तर → अलाव और अंगीठी, बंद कमरे में धुएँ (कार्बन मोनोऑक्साइड) का ख़तरा\n'
         '3. मिट्टी का मोटा घर = असली हीटर → पहाड़ों में काँगड़ी → जानवरों के पास सोना, पूरा परिवार साथ → सर्दी का खाना → सवाल: आपके दादा-दादी क्या करते थे?')
w[19] = '6:53 (app) · 8:47 (with CTA)'; w[20] = 'YouTube thumbnail (owner-final v6): family in a row under a straw quilt on a charpai, buffalo + cow asleep behind; "100 साल पहले की ठंड / रज़ाई नहीं थी / तो क्या करते थे?" + red arrow → ~/Downloads/Long Video/Past Unseen/Ep 01 · 1920 की सर्दी/thumbnail/. App thumbnail: on hold.'
w[22] = CREATOR; w[27] = 'Winter of 1920'; w[28] = '1920 की सर्दी'
w[33] = pyq_cell('B4'); w[34] = txt('hi_sardi.txt'); w[35] = txt('en_sardi.txt'); w[36] = 'Winter 100 years ago: no quilt, so what did they do?'; w[37] = '100 साल पहले की ठंड · रज़ाई नहीं थी · तो क्या करते थे?'
w[38] = 'Drive: Long Video/Past Unseen/Ep 01 · 1920 की सर्दी/{app, channel, instagram}'
D['Long Video'] = D['Long Video'][:2] + [k, w]
json.dump(D, open(f'{SP}/made_sheet.json', 'w', encoding='utf-8'), ensure_ascii=False)
# old plan sheet: same cells (col A back to the plan channel name)
U = [u for u in U]
jo = list(j); jo[0] = IG1[5][0]
U.append(dict(tab='Shorts IG-1 · इतिहास', row=6, cells=jo))
U.append(dict(tab='Shorts IG-2 · ज्ञान-रहस्य', row=len(IG2) + 1, cells=p))
ko = list(k); ko[0] = LI[2][0]; U.append(dict(tab='Long Channel 2 · Lost Itihaas', row=3, cells=ko))
wo = list(w); wo[0] = PU[2][0]; U.append(dict(tab='Long Channel 1 · Past Unseen', row=3, cells=wo))
json.dump(U, open(f'{SP}/old_updates.json', 'w', encoding='utf-8'), ensure_ascii=False)

# ---------- series names (owner 2026-12-04: never the channel name; name the topic series, HI + EN) ----------
SERIES = {'संभाजी के बाद मराठे': ('Maratha: The Story of Swaraj', 'मराठा: स्वराज की गाथा', '1'),
  'जो PM लौटकर नहीं आए': ('PM, President and Parliament', 'PM, राष्ट्रपति और संसद', '1'),
  'भारत के सारे प्रधानमंत्री': ('PM, President and Parliament', 'PM, राष्ट्रपति और संसद', '2'),
  'सम्राट अशोक की कहानी': ('Untold Secrets of Ancient India', 'प्राचीन भारत के अनसुने राज़', '1'),
  "जिन्ना को 'इंडिया' नाम क्यों खटका?": ('How Free India Was Born', 'आज़ाद भारत कैसे बना', '1'),
  'जलियांवाला बाग का दिन': ('Gandhi, Bhagat Singh and Freedom', 'गांधी, भगत सिंह और आज़ादी', '1'),
  'कोहिनूर अंग्रेज़ों तक कैसे पहुँचा? | Kohinoor Diamond का खूनी इतिहास': ('Looted Treasures of India', 'भारत के लूटे गए ख़ज़ाने', '1'),
  '1920 की सर्दी: बिना रजाई कैसे सोते थे?': ('Life 100 Years Ago', '100 साल पहले की ज़िंदगी', '1')}
def ser(r):
    en, hi, ep = SERIES[r[14].strip()]; r[24], r[25], r[26] = en, hi, ep; r[13] = hi
    return r
for t in ('Short Video', 'Long Video'): D[t] = D[t][:2] + [ser(r) for r in D[t][2:]]
json.dump(U, open(f'{SP}/old_updates.json', 'w', encoding='utf-8'), ensure_ascii=False)

# ---------- short titles = thumbnail text, max 4 words (owner 2026-12-04) ----------
TITLES = {'संभाजी के बाद मराठे': ('संभाजी के बाद मराठे?', 'Marathas After Sambhaji'),
  'जो PM लौटकर नहीं आए': ('ताशकंद में लाल बहादुर शास्त्री की मौत', "Lal Bahadur Shastri's Death in Tashkent"),
  'सम्राट अशोक की कहानी': ('अशोक ने युद्ध छोड़ा?', 'Why Ashoka Stopped War'),
  "जिन्ना को 'इंडिया' नाम क्यों खटका?": ('INDIA नाम पर जिन्ना की ज़िद', 'Jinnah and the Name INDIA'),
  'जलियांवाला बाग का दिन': ('जलियांवाला बाग हत्याकांड', 'Jallianwala Bagh Firing'),
  'भारत के सारे प्रधानमंत्री': ('भारत के सारे प्रधानमंत्री', 'All Prime Ministers of India')}
THUMB_IDEA = 'App thumbnail 3:4 (owner reference: Gingee card): bright ChatGPT painting with a big emotional face on top, torn parchment banner at the bottom, title in 2 lines (dark-red serif + yellow on a red brush). File in Drive: App Thumbnails 3x4/'
def ttl(r):
    t = TITLES.get(r[14].strip())
    if t:
        r[14], r[15] = t; r[28], r[27] = t; r[37], r[36] = t; r[20] = THUMB_IDEA
    return r
D['Short Video'] = D['Short Video'][:2] + [ttl(r) for r in D['Short Video'][2:]]
for u in U:
    if u['tab'].startswith('Shorts'): u['cells'] = ttl(u['cells'])

# ---------- round 3 (5 Dec 2026): uploads, Drive links (read live from DriveFS xattr), views 24h ----------
import subprocess
DR = os.path.expanduser('~/Library/CloudStorage/GoogleDrive-sray86735@gmail.com/My Drive/')
def gid(rel):
    try: return subprocess.run(['xattr', '-p', 'com.google.drivefs.item-id#S', DR + rel], capture_output=True, text=True).stdout.strip()
    except Exception: return ''
def link(rel, label=''):
    i = gid(rel); return (label + ': ' if label else '') + (f'https://drive.google.com/file/d/{i}/view' if i else 'Drive (syncing): ' + rel)
VS, AT = 'Viral Short Video/', 'App Thumbnails/'
SH = {  # hindi title -> (date, time, status, app file, cta file, thumb n, yt link, views24h)
 'संभाजी के बाद मराठे?': (None, None, None, 'Instagram 1 · Lost Itihaas/001 · संभाजी के बाद मराठे/app/001 · संभाजी के बाद मराठे.mp4', 'Instagram 1 · Lost Itihaas/001 · संभाजी के बाद मराठे/channel/001 · संभाजी के बाद मराठे (CTA).mp4', '001 · संभाजी के बाद मराठे', 'https://youtube.com/shorts/VrD-oaApA3A', 'IG 1,472 · YT 433'),
 'ताशकंद की रहस्यमयी रात': (None, None, None, 'Instagram 2 · Mini Study/001 · जो PM लौटकर नहीं आए/app/001 · जो PM लौटकर नहीं आए.mp4', 'Instagram 2 · Mini Study/001 · जो PM लौटकर नहीं आए/channel/001 · जो PM लौटकर नहीं आए (CTA).mp4', '002 · ताशकंद में लाल बहादुर शास्त्री की मौत', 'https://youtube.com/shorts/eU3GC8b6mG4', 'IG 1,625 · YT 1,644'),
 'अशोक ने युद्ध छोड़ा?': (None, 'IG 17:57 (4 Dec) · YT 6 Dec (planned)', None, 'Instagram 1 · Lost Itihaas/003 · सम्राट अशोक की कहानी/app/003 · सम्राट अशोक की कहानी.mp4', 'Instagram 1 · Lost Itihaas/003 · सम्राट अशोक की कहानी/channel/003 · सम्राट अशोक की कहानी (CTA).mp4', '003 · अशोक ने युद्ध छोड़ा', '', 'IG 208'),
 'जिन्ना vs INDIA नाम': (None, 'IG 18:55 (4 Dec) · YT 6 Dec (planned)', None, "Instagram 1 · Lost Itihaas/002 · जिन्ना को 'इंडिया' नाम क्यों खटका/app/002 · जिन्ना को 'इंडिया' नाम क्यों खटका.mp4", "Instagram 1 · Lost Itihaas/002 · जिन्ना को 'इंडिया' नाम क्यों खटका/channel/002 · जिन्ना को 'इंडिया' नाम क्यों खटका (CTA).mp4", '004 · INDIA नाम पर जिन्ना की ज़िद', '', 'IG 3,098'),
 'जलियांवाला बाग हत्याकांड': ('05-Dec-2026', 'IG 11:21 · YT 11:30', 'Uploaded', 'Instagram 1 · Lost Itihaas/004 · जलियांवाला बाग का दिन/app/004 · जलियांवाला बाग का दिन.mp4', 'Instagram 1 · Lost Itihaas/004 · जलियांवाला बाग का दिन/channel/004 · जलियांवाला बाग का दिन (CTA).mp4', '005 · जलियांवाला बाग हत्याकांड', 'https://youtube.com/shorts/AMByrHDl24w', ''),
 'भारत के सारे प्रधानमंत्री': ('05-Dec-2026', 'IG 11:15 · YT 18:00', 'Uploaded', 'Instagram 2 · Mini Study/002 · भारत के सारे प्रधानमंत्री/app/002 · भारत के सारे प्रधानमंत्री.mp4', 'Instagram 2 · Mini Study/002 · भारत के सारे प्रधानमंत्री/channel/002 · भारत के सारे प्रधानमंत्री (CTA).mp4', '006 · भारत के सारे प्रधानमंत्री', 'https://youtube.com/shorts/6wqzAqzmBMY', ''),
}
def r3_short(r):
    v = SH.get(r[14].strip())
    if not v: return r
    if v[0]: r[2] = v[0]
    if v[1]: r[3] = v[1]
    if v[2]: r[5] = v[2]
    if r[14].strip() == 'जलियांवाला बाग हत्याकांड': r[0] = 'IG Lost Itihaas + YT Modern History'
    if r[14].strip() == 'भारत के सारे प्रधानमंत्री': r[0] = 'IG Mini Study + YT Modern History'
    r[38] = link(VS + v[3], 'App (no CTA)')
    r[39] = link(VS + v[4], 'Channel (CTA)') + (f'\nYouTube: {v[6]}' if v[6] else '')
    X = 'png'  # 5 Dec: owner's new PNG thumbs for 001–005
    r[40] = link(AT + f'Short 3x4/{v[5]} · EN.{X}', 'EN') + '\n' + link(AT + f'Short 3x4/{v[5]} · HI.{X}', 'HI')
    if v[7]: r[41] = v[7]
    return r
D['Short Video'] = D['Short Video'][:2] + [r3_short(r) for r in D['Short Video'][2:]]
for u in U:
    if u['tab'].startswith('Shorts'): u['cells'] = r3_short(u['cells'])
LG = {'Past Unseen': ('Long Video/Past Unseen/Ep 01 · 1920 की सर्दी/', 'Ep 01 · 1920 की सर्दी', ('Past Unseen Ep 01 · 1920 की सर्दी · HI.png', 'Past Unseen Ep 01 · Winter of 1920 · EN.png'), '05-Dec-2026', '09:00', 'https://youtu.be/2__b2FllVEs', '0 (first 2.5 h)'),
      'Lost Itihaas': ('Long Video/Lost Itihaas/Ep 01 · कोहिनूर का शाप/', 'Ep 01 · कोहिनूर का शाप', ('Lost Itihaas Ep 01 · कोहिनूर हीरे का श्राप · HI.png', 'Lost Itihaas Ep 01 · Curse of Kohinoor Diamond · EN.png'), '04-Dec-2026', '19:30', 'https://youtu.be/8ZQgEHMg7gk', '22 (16 h) · CTR 2.7 % · AVD 6:16')}
def r3_long(r):
    k = 'Past Unseen' if 'Past Unseen' in r[0] else 'Lost Itihaas'
    f, n, th, dt, tm, yt, vw = LG[k]
    r[2], r[3], r[5] = dt, tm, 'Uploaded (owner)'
    r[38] = link(f + f'app/{n}.mp4', 'App (no CTA)') + '\n' + link(f + f'channel/{n} (CTA).mp4', 'Channel (CTA)') + '\n' + link(f + f'instagram/{n} (Instagram).mp4', 'Instagram 9:16') + f'\nYouTube: {yt}'
    r[39] = link(AT + 'Long 16x9/' + th[1], 'EN') + '\n' + link(AT + 'Long 16x9/' + th[0], 'HI')
    r[40] = vw
    return r
D['Long Video'] = D['Long Video'][:2] + [r3_long(r) for r in D['Long Video'][2:]]
for u in U:
    if u['tab'].startswith('Long'): u['cells'] = r3_long(u['cells'])
json.dump(D, open(f'{SP}/made_sheet.json', 'w', encoding='utf-8'), ensure_ascii=False)
json.dump(U, open(f'{SP}/old_updates.json', 'w', encoding='utf-8'), ensure_ascii=False)
for t in ('Short Video', 'Long Video'):
    for r in D[t][2:]: print(t, '|', r[14][:30], '|', r[24], '/', r[25], r[26], '|', r[5], '|', r[3], '| PYQ chars', len(r[33]), '| HI', len(r[34]), 'EN', len(r[35]))
print('old:', [(u['tab'], u['row']) for u in U])
print('PYQ keys:', sorted(PYQ))
