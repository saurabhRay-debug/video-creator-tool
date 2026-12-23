# -*- coding: utf-8 -*-
# 4 Dec recheck fixes for the 4 made shorts, applied to made_sheet.json (new sheet) and old_updates.json (plan sheet).
import json, sys
SP = sys.argv[1]
CREATOR = 'Sourav Ray'
FIX = {
 'संभाजी के बाद मराठे': {
   19: '1:27 (app) · 1:52 (with CTA)',
   20: 'Video frame: Maratha king close-up with the saffron flag (from the reel, 0:56). Yellow band at top: "संभाजी महाराज की मौत के बाद मराठों का क्या हुआ?" (मौत, क्या हुआ? in red)',
   36: 'What happened to the Marathas after Sambhaji Maharaj died?', 37: 'संभाजी महाराज की मौत के बाद मराठों का क्या हुआ?'},
 'जो PM लौटकर नहीं आए': {
   12: 'History', 21: 'History',
   17: 'Length: 0:58 (app) · 1:24 (with CTA)\nHook: भारत के एक ऐसे प्रधानमंत्री, जो विदेश गए… और ज़िंदा लौटकर आए ही नहीं।\nStory: 1965 का भारत-पाक युद्ध → ताशकंद (USSR) में शांति वार्ता → 10 जनवरी 1966 समझौता → उसी रात शास्त्री जी का निधन\nExam point: ताशकंद समझौता 1966; ताशकंद आज उज़्बेकिस्तान की राजधानी\nEnd: सवाल के साथ',
   20: 'Video frame: Shastri ji walking to the plane at night, his portrait in the corner. Dark-blue band at top: "भारत के जो प्रधानमंत्री ताशकंद गए / पर ज़िंदा वापस नहीं लौटे" (key words in yellow)',
   36: 'The Indian PM who went to Tashkent but never came back alive', 37: 'भारत के जो प्रधानमंत्री ताशकंद गए, पर ज़िंदा वापस नहीं लौटे'},
 'सम्राट अशोक की कहानी': {
   16: 'एक ऐसा भारतीय राजा, जो सिकंदर की तरह पूरी दुनिया जीत सकता था, लेकिन उसने युद्ध और हिंसा का मार्ग ही त्याग दिया।',
   17: 'Length: 1:11 (app) · 1:36 (with CTA)\nHook: वो राजा जो सिकंदर की तरह दुनिया जीत सकता था, पर उसने युद्ध छोड़ दिया\nStory: विशाल मौर्य साम्राज्य → अशोक चक्र (तिरंगे में, सेना का सम्मान) → चार शेरों वाला राष्ट्रीय प्रतीक\nReveal: चंद्रगुप्त मौर्य के पोते, चक्रवर्ती सम्राट अशोक',
   18: 'Ashoka = grandson of Chandragupta Maurya\nAshoka Chakra on the national flag; Ashoka Chakra = highest peacetime gallantry award\nNational Emblem = Lion Capital of Ashoka (Sarnath)\n"33% of the world" and "50 lakh sq km" are estimates (said with "कहा जाता है")',
   31: 'Ashoka was the grandson of Chandragupta Maurya\nThe Ashoka Chakra on the tricolour and the Ashoka Chakra gallantry award\nThe National Emblem comes from the Lion Capital of Ashoka at Sarnath',
   32: 'Ashoka gave up war and violence (after the Kalinga war, c. 261 BCE)\nNational Emblem = Lion Capital of Ashoka, Sarnath\nAshoka Chakra = in the national flag',
   35: "An Indian king who could have conquered the whole world like Alexander, but who gave up the path of war and violence, and that is what made him the greatest emperor in the world. It is said that he ruled over thirty-three percent of the world's people and spread his empire over about fifty lakh square kilometres. In his time no king in the world dared to even look towards India. Our Indian Army honours its heroes with the Ashoka Chakra in his name, free India carries his Ashoka Chakra on its tricolour, and his royal emblem, four roaring lions, is our national emblem. The world adds 'the Great' before his name. A warrior, a fighter, a ruler who ruled almost the whole of undivided India. Yes, I am talking about the grandson of Chandragupta Maurya, Chakravarti Samrat Ashoka.",
   20: 'Video frame: Ashoka in crown standing on the smoky battlefield. Yellow band at top: "कलिंग की एक जंग ने / सम्राट अशोक को कैसे बदल दिया?" (कलिंग, कैसे बदल दिया? in red)',
   36: 'How did one war at Kalinga change Emperor Ashoka?', 37: 'कलिंग की एक जंग ने सम्राट अशोक को कैसे बदल दिया?'},
 "जिन्ना को 'इंडिया' नाम क्यों खटका?": {
   19: '1:12 (app) · 1:37 (with CTA)',
   17: "Length: 1:12 (app) · 1:37 (with CTA)\nHook: बंटवारे के समय जिन्ना से हुई एक गलती\nStory: जिन्ना ने नाम 'पाकिस्तान' रखा, सोचा भारत 'हिंदुस्तान/भारत' नाम लेगा → सितंबर 1947, Mountbatten का art exhibition invitation: 'Dominions of India and Pakistan' → जिन्ना का letter: 'India' नाम misleading\nWhy: 'India' एक पुराना brand और legacy था\nExam point: अनुच्छेद 1 — 'India, that is Bharat'",
   18: "Pakistan became a separate dominion on 14 Aug 1947\nSept 1947: Jinnah's letter to Mountbatten calling the use of 'India' misleading (art exhibition invitation)\nArticle 1 of the Constitution: 'India, that is Bharat, shall be a Union of States'\n'Nehru spoke to Mountbatten first' = said with 'कहा जाता है'",
   31: "Why Jinnah objected to the name 'India' in 1947\nThe art-exhibition letter episode (Sept 1947)\nArticle 1: 'India, that is Bharat'",
   32: "Jinnah wanted the new India to be called 'Hindustan', not 'India'\nArticle 1: 'India, that is Bharat, shall be a Union of States'",
   35: "When the partition was happening, Jinnah made one mistake. He named his country Pakistan and assumed that Nehru would call his country Bharat. But it is said that Nehru had already spoken to Mountbatten about the name India. In September 1947, Lord Mountbatten invited Muhammad Ali Jinnah to be the honorary president of an art exhibition and sent him a fine invitation card. The card said the exhibition was of the Dominions of India and Pakistan. Jinnah was very angry that Nehru had taken the name India instead of Hindustan or Bharat. He wrote to Mountbatten at once that it was a pity that, for some mysterious reason, Hindustan had adopted the word India, which was misleading and would cause confusion. Why did the name India matter so much? India had become a brand. Jinnah did not want it to look as if Pakistan had broken away from a big country called India with such an old legacy.",
   20: 'Video frame: Jinnah reading the letter by the window. Yellow band (placed below his face): "जिन्ना को INDIA नाम से / क्या दिक़्क़त थी?" (INDIA, दिक़्क़त in red)',
   36: "What was Jinnah's problem with the name INDIA?", 37: 'जिन्ना को INDIA नाम से क्या दिक़्क़त थी?'},
}
def patch(row):
    f = FIX[row[14].strip()]
    row[22] = CREATOR
    for k, v in f.items(): row[k] = v
    if row[19] and not row[17].startswith('Length: ' + row[19].split(' ')[0]) and 17 not in f:
        lines = row[17].split('\n'); lines[0] = 'Length: ' + row[19]; row[17] = '\n'.join(lines)
    return row
D = json.load(open(f'{SP}/made_sheet.json', encoding='utf-8'))
D['Short Video'] = D['Short Video'][:2] + [patch(r) for r in D['Short Video'][2:]]
json.dump(D, open(f'{SP}/made_sheet.json', 'w', encoding='utf-8'), ensure_ascii=False)
U = json.load(open(f'{SP}/old_updates.json', encoding='utf-8'))
for u in U: u['cells'] = patch(u['cells'])
json.dump(U, open(f'{SP}/old_updates.json', 'w', encoding='utf-8'), ensure_ascii=False)
for r in D['Short Video'][2:]: print(r[14], '|', r[19], '|', r[22], '|', r[17].split('\n')[0], '| EN script', len(r[35]))
