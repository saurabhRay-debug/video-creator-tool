// Reasoning (R) and Maths (M) question generator. Every answer is computed by code.
// export: makeR(rng, level), makeM(rng, level) -> array of [sec, topic, question, [4 opts], ansIndex, explanation]
// level: 0 easy, 1 medium, 2 hard

export const rngFrom = seed => { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
const shuffle = (r, a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const IN = n => (Number.isInteger(n) ? n.toLocaleString('en-IN') : String(Math.round(n * 100) / 100));
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const lcm = (a, b) => (a / gcd(a, b)) * b;

// build a question with numeric or string answer; distractors list may include junk, we clean it
function Q(r, sec, topic, q, ans, cands, expl, fmt = x => String(x)) {
  const A = fmt(ans);
  const out = [];
  for (const c of cands) { const s = fmt(c); if (s !== A && !out.includes(s) && s !== 'NaN' && !/^-/.test(s)) out.push(s); if (out.length === 3) break; }
  let k = 1;
  while (out.length < 3 && typeof ans === 'number') { for (const c of [ans + k, ans - k, ans + 2 * k]) { const s = fmt(c); if (c > 0 && s !== A && !out.includes(s) && out.length < 3) out.push(s); } k++; }
  const opts = shuffle(r, [A, ...out.slice(0, 3)]);
  return [sec, topic, q, opts, opts.indexOf(A), expl];
}
const near = (r, a, spread) => { const s = new Set(); spread = Math.max(spread, 6); for (let t = 0; t < 200 && s.size < 8; t++) { const d = ri(r, 1, spread) * (r() < .5 ? -1 : 1); if (a + d > 0) s.add(a + d); } return [...s]; };

// ------------------------------- MATHS -------------------------------
export const M = {
  pct(r, L) { const p = pick(r, [[5, 20], [10, 10], [12, 25], [15, 20], [20, 5], [25, 4], [30, 10], [35, 20], [40, 5], [45, 20], [60, 5], [75, 4], [12.5, 8], [37.5, 8]]); const n = p[1] * ri(r, 3, L ? 60 : 25) * (L === 2 ? 10 : 1); const a = p[0] * n / 100;
    return Q(r, 'M', 'प्रतिशत', `${IN(n)} का ${p[0]}% कितना है?`, a, [a + p[1], a * 2, a / 2, n * p[0] / 1000, a + 10, a - 5], `${IN(n)} × ${p[0]}/100 = ${IN(a)}।`, IN); },
  pctchg(r, L) { const a = pick(r, [10, 20, 25, 30, 40, 50]), b = pick(r, [10, 20, 25, 30, 40]); const net = a - b - a * b / 100;
    const word = net >= 0 ? 'वृद्धि' : 'कमी'; const v = Math.abs(net);
    return Q(r, 'M', 'प्रतिशत', `किसी वस्तु का मूल्य पहले ${a}% बढ़ाया गया, फिर ${b}% घटाया गया। कुल मिलाकर मूल्य में कितने प्रतिशत ${word} हुई?`, v, [Math.abs(a - b), a * b / 100, Math.abs(a - b) + a * b / 100, v + 2, v + 5], `शुद्ध बदलाव = ${a} − ${b} − (${a}×${b})/100 = ${net}%, यानी ${v}% ${word}।`, x => IN(x) + '%'); },
  profit(r, L) { const p = pick(r, [5, 8, 10, 12, 15, 20, 25, 30, 40]); const cp = ri(r, 4, L ? 90 : 30) * 25 * (L === 2 ? 4 : 1); const sp = cp * (100 + p) / 100; if (!Number.isInteger(sp)) return M.profit(r, L);
    return Q(r, 'M', 'लाभ-हानि', `एक वस्तु ₹${IN(cp)} में ख़रीदकर ₹${IN(sp)} में बेची गई। लाभ प्रतिशत कितना है?`, p, [p + 2, p - 2, p + 5, Math.round((sp - cp) / sp * 100), p * 2], `लाभ = ${IN(sp - cp)}। लाभ% = ${IN(sp - cp)}/${IN(cp)} × 100 = ${p}%।`, x => x + '%'); },
  loss(r, L) { const p = pick(r, [5, 10, 12, 15, 20, 25]); const cp = ri(r, 4, 60) * 20 * (L === 2 ? 5 : 1); const sp = cp * (100 - p) / 100; if (!Number.isInteger(sp)) return M.loss(r, L);
    return Q(r, 'M', 'लाभ-हानि', `₹${IN(cp)} में ख़रीदी गई वस्तु ${p}% हानि पर बेची गई। विक्रय मूल्य कितना है?`, sp, [cp + cp * p / 100, cp - p, sp - 20, sp + 50], `विक्रय मूल्य = ${IN(cp)} × ${100 - p}/100 = ₹${IN(sp)}।`, x => '₹' + IN(x)); },
  discount(r, L) { const d = pick(r, [5, 10, 15, 20, 25, 30, 40]); const mp = ri(r, 3, 40) * 100 * (L === 2 ? 3 : 1); const sp = mp * (100 - d) / 100;
    return Q(r, 'M', 'छूट', `₹${IN(mp)} अंकित मूल्य वाली वस्तु पर ${d}% छूट दी जाती है। विक्रय मूल्य कितना है?`, sp, [mp * d / 100, sp - 100, sp + 100, mp - d], `छूट = ${IN(mp * d / 100)}। विक्रय मूल्य = ${IN(mp)} − ${IN(mp * d / 100)} = ₹${IN(sp)}।`, x => '₹' + IN(x)); },
  sdisc(r, L) { const a = pick(r, [10, 20, 25, 30]), b = pick(r, [10, 20, 25, 40]); const e = a + b - a * b / 100;
    return Q(r, 'M', 'छूट', `${a}% और ${b}% की दो क्रमागत छूटें किस एक छूट के बराबर हैं?`, e, [a + b, a + b - 10, e + 2, Math.abs(a - b) + 10], `एकल छूट = ${a} + ${b} − (${a}×${b})/100 = ${e}%।`, x => IN(x) + '%'); },
  si(r, L) { const P = ri(r, 2, L ? 50 : 20) * 500, R = pick(r, [4, 5, 6, 8, 10, 12]), T = ri(r, 2, L === 2 ? 6 : 4); const si = P * R * T / 100;
    return Q(r, 'M', 'साधारण ब्याज', `₹${IN(P)} पर ${R}% वार्षिक दर से ${T} वर्ष का साधारण ब्याज कितना होगा?`, si, [P * R / 100, si + P * R / 100, P * T / 100, si * 2], `SI = ${IN(P)} × ${R} × ${T} / 100 = ₹${IN(si)}।`, x => '₹' + IN(x)); },
  sirate(r, L) { const P = ri(r, 2, 30) * 1000, R = pick(r, [4, 5, 6, 8, 10, 12, 15]), T = ri(r, 2, 5); const si = P * R * T / 100;
    return Q(r, 'M', 'साधारण ब्याज', `₹${IN(P)} पर ${T} वर्ष में ₹${IN(si)} साधारण ब्याज मिलता है। वार्षिक ब्याज दर क्या है?`, R, [R + 2, R - 2, R * 2, R + 1], `R = SI × 100 / (P × T) = ${IN(si)} × 100 / (${IN(P)} × ${T}) = ${R}%।`, x => x + '%'); },
  ci(r, L) { const R = pick(r, [5, 10, 20]); const unit = R === 5 ? 400 : R === 10 ? 100 : 25; const P = ri(r, 5, 60) * unit * (R === 20 ? 4 : 1); const n = L === 2 && R !== 5 ? 3 : 2; const A = P * Math.pow(1 + R / 100, n); const ci = Math.round(A - P);
    return Q(r, 'M', 'चक्रवृद्धि ब्याज', `₹${IN(P)} पर ${R}% वार्षिक दर से ${n} वर्ष का चक्रवृद्धि ब्याज (वार्षिक संयोजन) कितना होगा?`, ci, [P * R * n / 100, ci + P * R / 100, Math.round(ci * 0.9), Math.round(A)], `मिश्रधन = ${IN(P)} × (1 + ${R}/100)^${n} = ${IN(Math.round(A))}। CI = ${IN(Math.round(A))} − ${IN(P)} = ₹${IN(ci)}।`, x => '₹' + IN(x)); },
  ratio(r, L) { let a = ri(r, 2, 9), b = ri(r, 2, 11); if (a === b || gcd(a, b) > 1) return M.ratio(r, L); const k = ri(r, 4, L ? 60 : 20); const T = (a + b) * k; const big = Math.max(a, b) * k;
    return Q(r, 'M', 'अनुपात', `₹${IN(T)} को ${a} : ${b} के अनुपात में बाँटा गया। बड़ा भाग कितना है?`, big, [Math.min(a, b) * k, big + k, big - k, T / 2], `कुल भाग ${a + b}। बड़ा भाग = ${IN(T)} × ${Math.max(a, b)}/${a + b} = ₹${IN(big)}।`, x => '₹' + IN(x)); },
  ageratio(r, L) { let a = ri(r, 2, 7), b = ri(r, 3, 9); if (a >= b || gcd(a, b) > 1) return M.ageratio(r, L); const k = ri(r, 3, 8); const S = (a + b) * k;
    return Q(r, 'M', 'आयु', `दो भाइयों की वर्तमान आयु का अनुपात ${a} : ${b} है और उनकी आयु का योग ${S} वर्ष है। बड़े भाई की आयु कितनी है?`, b * k, [a * k, b * k + k, S - a, b * k - 2], `एक भाग = ${S}/${a + b} = ${k}। बड़ा = ${b} × ${k} = ${b * k} वर्ष।`, x => x + ' वर्ष'); },
  age(r, L) { const y = ri(r, 2, 10), x = y + ri(r, 4, 25); const B = x - y; const A = B + x;
    return Q(r, 'M', 'आयु', `A की आयु B से ${x} वर्ष अधिक है। ${y} वर्ष बाद A की आयु B की आयु की दोगुनी हो जाएगी। B की वर्तमान आयु कितनी है?`, B, [A, B + y, x + y, B + 2], `A = B + ${x}; (B + ${x} + ${y}) = 2(B + ${y}) ⇒ B = ${x} − ${y} = ${B} वर्ष।`, v => v + ' वर्ष'); },
  avg(r, L) { const n = L ? ri(r, 6, 8) : 5; const base = ri(r, 10, 80); const arr = Array.from({ length: n }, () => base + ri(r, -9, 20)); const s = arr.reduce((a, b) => a + b, 0); const fix = n - (s % n); arr[n - 1] += fix % n; const S = arr.reduce((a, b) => a + b, 0); const A = S / n;
    return Q(r, 'M', 'औसत', `${arr.join(', ')} का औसत क्या है?`, A, [A + 1, A - 1, A + 2, Math.round(S / (n - 1))], `योग = ${S}, संख्याएँ = ${n}, औसत = ${S}/${n} = ${A}।`); },
  avgrep(r, L) { const n = ri(r, 5, 12), A = ri(r, 20, 60), B = A + ri(r, -5, 5); if (A === B) return M.avgrep(r, L); const x = n * A - (n - 1) * B; if (x <= 0) return M.avgrep(r, L);
    return Q(r, 'M', 'औसत', `${n} संख्याओं का औसत ${A} है। इनमें से एक संख्या हटाने पर बाक़ी का औसत ${B} हो जाता है। हटाई गई संख्या क्या है?`, x, [A, B, x + n, Math.abs(A - B) * n], `हटाई गई = ${n}×${A} − ${n - 1}×${B} = ${n * A} − ${(n - 1) * B} = ${x}।`); },
  lcmhcf(r, L) { const g = ri(r, 2, 12); let a = g * ri(r, 2, 9), b = g * ri(r, 2, 11); if (a === b) return M.lcmhcf(r, L); const H = gcd(a, b), Lc = lcm(a, b);
    if (r() < .5) return Q(r, 'M', 'LCM-HCF', `${a} और ${b} का LCM कितना है?`, Lc, [a * b, H, Lc * 2, Lc / 2], `${a} और ${b} का HCF ${H} है। LCM = ${a}×${b}/${H} = ${Lc}।`);
    return Q(r, 'M', 'LCM-HCF', `${a} और ${b} का HCF कितना है?`, H, [H * 2, Lc, H + 1, g === H ? H * 3 : g], `दोनों को पूरा बाँटने वाली सबसे बड़ी संख्या ${H} है।`); },
  work(r, L) { const p = pick(r, [[12, 24], [10, 15], [20, 30], [6, 12], [18, 36], [15, 30], [12, 36], [24, 40], [20, 60], [30, 60], [21, 28], [30, 45], [10, 40], [14, 35]]); const t = p[0] * p[1] / (p[0] + p[1]);
    return Q(r, 'M', 'समय और कार्य', `A किसी काम को ${p[0]} दिन में और B उसी काम को ${p[1]} दिन में कर सकता है। दोनों मिलकर कितने दिन में करेंगे?`, t, [(p[0] + p[1]) / 2, p[1] - p[0], t + 2, t - 1], `1/${p[0]} + 1/${p[1]} = 1/${t}, यानी ${t} दिन।`, x => IN(x) + ' दिन'); },
  pipes(r, L) { const p = pick(r, [[10, 15], [12, 20], [6, 10], [8, 12], [20, 30], [15, 20], [9, 18], [4, 12], [6, 15], [12, 18]]); const t = p[0] * p[1] / (p[1] - p[0]);
    return Q(r, 'M', 'पाइप और टंकी', `पाइप A एक टंकी को ${p[0]} घंटे में भरता है और पाइप B उसे ${p[1]} घंटे में ख़ाली करता है। दोनों साथ खोलने पर टंकी कितने घंटे में भरेगी?`, t, [p[0] * p[1] / (p[0] + p[1]), p[1] - p[0], t + 5, t / 2], `1/${p[0]} − 1/${p[1]} = 1/${t}, यानी ${t} घंटे।`, x => IN(x) + ' घंटे'); },
  conv(r, L) { const v = 18 * ri(r, 2, 8); return Q(r, 'M', 'चाल-दूरी', `${v} km/h कितने m/s के बराबर है?`, v * 5 / 18, [v * 18 / 5, v / 3, v * 5 / 18 + 5, v / 2], `${v} × 5/18 = ${v * 5 / 18} m/s।`, x => IN(x) + ' m/s'); },
  train(r, L) { const v = 18 * ri(r, 2, 6), ms = v * 5 / 18; const t = ri(r, 6, 20); const len = ms * t;
    if (L && r() < .6) { const pl = ms * ri(r, 5, 20); const T2 = (len + pl) / ms;
      return Q(r, 'M', 'चाल-दूरी', `${len} m लंबी ट्रेन ${v} km/h की चाल से ${pl} m लंबे प्लेटफ़ॉर्म को कितने सेकंड में पार करेगी?`, T2, [t, pl / ms, T2 + 5, T2 - 3], `चाल = ${ms} m/s। दूरी = ${len} + ${pl} = ${len + pl} m। समय = ${len + pl}/${ms} = ${T2} s।`, x => IN(x) + ' सेकंड'); }
    return Q(r, 'M', 'चाल-दूरी', `${len} m लंबी ट्रेन ${v} km/h की चाल से एक खंभे को कितने सेकंड में पार करेगी?`, t, [t + 2, t * 2, Math.round(len / v), t + 5], `${v} km/h = ${ms} m/s। समय = ${len}/${ms} = ${t} सेकंड।`, x => IN(x) + ' सेकंड'); },
  avgspeed(r, L) { const p = pick(r, [[40, 60], [30, 60], [60, 90], [20, 30], [45, 90], [36, 45], [30, 45], [60, 40], [12, 24]]); const a = 2 * p[0] * p[1] / (p[0] + p[1]);
    return Q(r, 'M', 'चाल-दूरी', `एक व्यक्ति A से B तक ${p[0]} km/h और लौटते समय ${p[1]} km/h की चाल से चलता है। पूरी यात्रा की औसत चाल क्या है?`, a, [(p[0] + p[1]) / 2, a + 2, a - 4, Math.max(...p) - 5], `समान दूरी के लिए औसत चाल = 2xy/(x+y) = 2×${p[0]}×${p[1]}/${p[0] + p[1]} = ${a} km/h।`, x => IN(x) + ' km/h'); },
  rect(r, L) { const l = ri(r, 6, 40), b = ri(r, 3, l - 1); if (r() < .5) return Q(r, 'M', 'क्षेत्रमिति', `एक आयत की लंबाई ${l} cm और चौड़ाई ${b} cm है। उसका परिमाप कितना है?`, 2 * (l + b), [l * b, l + b, 2 * l + b, 2 * (l + b) + 4], `परिमाप = 2(${l} + ${b}) = ${2 * (l + b)} cm।`, x => x + ' cm');
    return Q(r, 'M', 'क्षेत्रमिति', `एक आयत की लंबाई ${l} m और चौड़ाई ${b} m है। उसका क्षेत्रफल कितना है?`, l * b, [2 * (l + b), l * b + l, l * b - b, (l + b) * 2 + 10], `क्षेत्रफल = ${l} × ${b} = ${l * b} m²।`, x => x + ' m²'); },
  circle(r, L) { const rad = 7 * ri(r, 1, 6); const A = 22 / 7 * rad * rad, C = 2 * 22 / 7 * rad;
    if (r() < .5) return Q(r, 'M', 'क्षेत्रमिति', `${rad} cm त्रिज्या वाले वृत्त का क्षेत्रफल कितना है? (π = 22/7)`, A, [C, A * 2, A / 2, 22 * rad], `πr² = 22/7 × ${rad} × ${rad} = ${IN(A)} cm²।`, x => IN(x) + ' cm²');
    return Q(r, 'M', 'क्षेत्रमिति', `${rad} cm त्रिज्या वाले वृत्त की परिधि कितनी है? (π = 22/7)`, C, [A, C / 2, C + 22, C * 2], `2πr = 2 × 22/7 × ${rad} = ${IN(C)} cm।`, x => IN(x) + ' cm'); },
  cube(r, L) { const a = ri(r, 3, 15); if (r() < .5) return Q(r, 'M', 'क्षेत्रमिति', `${a} cm भुजा वाले घन का आयतन कितना है?`, a ** 3, [6 * a * a, a * a, a ** 3 + a, 4 * a * a], `आयतन = a³ = ${a}³ = ${a ** 3} cm³।`, x => IN(x) + ' cm³');
    return Q(r, 'M', 'क्षेत्रमिति', `${a} cm भुजा वाले घन का कुल पृष्ठीय क्षेत्रफल कितना है?`, 6 * a * a, [a ** 3, 4 * a * a, 6 * a, 6 * a * a + a], `कुल पृष्ठीय क्षेत्रफल = 6a² = 6 × ${a * a} = ${6 * a * a} cm²।`, x => IN(x) + ' cm²'); },
  cyl(r, L) { const rad = 7 * ri(r, 1, 3), h = ri(r, 3, 20); if (L && r() < .5) { const h3 = 3 * ri(r, 2, 8); const V = 22 / 7 * rad * rad * h3 / 3;
      return Q(r, 'M', 'क्षेत्रमिति', `एक शंकु की त्रिज्या ${rad} cm और ऊँचाई ${h3} cm है। उसका आयतन कितना है? (π = 22/7)`, V, [V * 3, V / 2, V + 22, 22 / 7 * rad * h3], `V = ⅓πr²h = ⅓ × 22/7 × ${rad * rad} × ${h3} = ${IN(V)} cm³।`, x => IN(x) + ' cm³'); }
    const V = 22 / 7 * rad * rad * h; return Q(r, 'M', 'क्षेत्रमिति', `एक बेलन की त्रिज्या ${rad} cm और ऊँचाई ${h} cm है। उसका आयतन कितना है? (π = 22/7)`, V, [V / 3, 2 * 22 / 7 * rad * h, V * 2, V + 44], `V = πr²h = 22/7 × ${rad * rad} × ${h} = ${IN(V)} cm³।`, x => IN(x) + ' cm³'); },
  tri(r, L) { if (r() < .5) { const a = ri(r, 30, 80), b = ri(r, 30, 140 - a); const c = 180 - a - b;
      return Q(r, 'M', 'ज्यामिति', `किसी त्रिभुज के दो कोण ${a}° और ${b}° हैं। तीसरा कोण कितना है?`, c, [360 - a - b, c + 10, 90 - a > 0 ? 90 - a : c + 5, c - 10], `तीनों कोणों का योग 180° होता है। 180 − ${a} − ${b} = ${c}°।`, x => x + '°'); }
    const t = pick(r, [[1, 2, 3], [2, 3, 4], [1, 3, 5], [2, 3, 7], [3, 4, 5], [1, 4, 5], [2, 5, 8], [4, 5, 9]]); const s = t[0] + t[1] + t[2]; const big = 180 * t[2] / s;
    return Q(r, 'M', 'ज्यामिति', `एक त्रिभुज के कोणों का अनुपात ${t.join(' : ')} है। सबसे बड़ा कोण कितना है?`, big, [180 * t[0] / s, 180 * t[1] / s, big + 10, 90], `एक भाग = 180/${s} = ${IN(180 / s)}°। सबसे बड़ा = ${t[2]} × ${IN(180 / s)} = ${IN(big)}°।`, x => IN(x) + '°'); },
  alg(r, L) { const k = r(); if (k < .35) { const a = ri(r, 2, 9), x = ri(r, 2, 15), b = ri(r, 1, 30); const c = a * x + b;
      return Q(r, 'M', 'बीजगणित', `यदि ${a}x + ${b} = ${c} है, तो x का मान क्या है?`, x, [x + 1, x - 1, c / a, x + 2], `${a}x = ${c} − ${b} = ${c - b}, x = ${c - b}/${a} = ${x}।`); }
    if (k < .7) { const t = ri(r, 3, 9); return Q(r, 'M', 'बीजगणित', `यदि x + 1/x = ${t} है, तो x² + 1/x² का मान क्या है?`, t * t - 2, [t * t, t * t + 2, t * t - 1, 2 * t], `(x + 1/x)² = x² + 1/x² + 2 ⇒ x² + 1/x² = ${t * t} − 2 = ${t * t - 2}।`); }
    const s = ri(r, 5, 15), p = ri(r, 2, Math.floor(s * s / 4)); return Q(r, 'M', 'बीजगणित', `यदि a + b = ${s} और ab = ${p} है, तो a² + b² का मान क्या है?`, s * s - 2 * p, [s * s, s * s + 2 * p, s * s - p, 2 * p], `a² + b² = (a + b)² − 2ab = ${s * s} − ${2 * p} = ${s * s - 2 * p}।`); },
  trig(r, L) { const T = [['sin 30° × cos 60°', '¼'], ['tan 45° + cos 0°', '2'], ['sin 90° − cos 90°', '1'], ['2 sin 30°', '1'], ['sin² 60° + cos² 60°', '1'], ['tan² 60°', '3'], ['sec 60°', '2'], ['cosec 30°', '2'], ['cos 60° + sin 30°', '1'], ['tan 30° × tan 60°', '1'], ['sin 0° + cos 0°', '1'], ['4 cos² 60°', '1'], ['sin² 45° + cos² 45°', '1'], ['tan² 45° + sec² 0°', '2'], ['cos² 30°', '¾'], ['sin² 30°', '¼'], ['2 tan 45° + cot 45°', '3'], ['sec² 45°', '2'], ['cot 45° − tan 45°', '0'], ['3 tan² 30°', '1']];
    const [e, a] = pick(r, T); return Q(r, 'M', 'त्रिकोणमिति', `${e} का मान क्या है?`, a, shuffle(r, ['0', '1', '2', '3', '½', '¼', '¾', '√3', '4']), `मानक मान रखकर हल करने पर ${e} = ${a}।`); },
  simp(r, L) { const c = ri(r, 2, 9), d = ri(r, 2, 6), b = c * ri(r, 2, 12), a = ri(r, 5, 99), e = ri(r, 1, 30); const v = a + b / c * d - e;
    return Q(r, 'M', 'सरलीकरण', `${a} + ${b} ÷ ${c} × ${d} − ${e} = ?`, v, [(a + b) / c * d - e, a + b / (c * d) - e, v + d, v - c], `BODMAS: ${b} ÷ ${c} = ${b / c}, × ${d} = ${b / c * d}; फिर ${a} + ${b / c * d} − ${e} = ${v}।`, x => IN(Math.round(x * 100) / 100)); },
  root(r, L) { if (r() < .6) { const n = ri(r, 21, 99); return Q(r, 'M', 'वर्गमूल', `√${IN(n * n)} = ?`, n, [n + 1, n - 1, n + 2, n + 3], `${n} × ${n} = ${IN(n * n)}।`); }
    const n = ri(r, 4, 25); return Q(r, 'M', 'घनमूल', `∛${IN(n ** 3)} = ?`, n, [n + 1, n - 1, n + 2, n * 2], `${n} × ${n} × ${n} = ${IN(n ** 3)}।`); },
  rem(r, L) { if (r() < .5) { const d = pick(r, [3, 9]); const N = ri(r, 1000, 99999); const ds = String(N).split('').reduce((a, b) => a + +b, 0);
      return Q(r, 'M', 'संख्या पद्धति', `${IN(N)} को ${d} से भाग देने पर शेषफल क्या होगा?`, N % d, [0, 1, 2, 4, 5, 6, 7, 8], `अंकों का योग ${ds} है; ${ds} को ${d} से भाग देने पर शेष ${ds % d}, यही ${IN(N)} का शेष है।`); }
    const b = ri(r, 2, 9), e = ri(r, 11, 99); const u = Number(BigInt(b) ** BigInt(e) % 10n); const cyc = [...new Set(Array.from({ length: 4 }, (_, i) => Number(BigInt(b) ** BigInt(i + 1) % 10n)))];
    return Q(r, 'M', 'संख्या पद्धति', `${b}^${e} का इकाई अंक क्या है?`, u, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(x => x !== u), `${b} की घातों का इकाई अंक ${cyc.join(', ')} के चक्र में दोहराता है; ${e} के लिए यह ${u} आता है।`); },
  stats(r, L) { const n = 2 * ri(r, 2, 4) + 1; const arr = Array.from({ length: n }, () => ri(r, 2, 60)); if (new Set(arr).size !== n) return M.stats(r, L); const s = [...arr].sort((a, b) => a - b); const med = s[(n - 1) / 2];
    if (r() < .6) return Q(r, 'M', 'सांख्यिकी', `${arr.join(', ')} की माध्यिका (median) क्या है?`, med, [arr[(n - 1) / 2], s[(n - 1) / 2 + 1], s[(n - 1) / 2 - 1], Math.round(arr.reduce((a, b) => a + b, 0) / n)], `बढ़ते क्रम में: ${s.join(', ')}। बीच का पद = ${med}।`);
    return Q(r, 'M', 'सांख्यिकी', `${arr.join(', ')} का परिसर (range) क्या है?`, s[n - 1] - s[0], [s[n - 1], s[n - 1] + s[0], med, s[n - 1] - s[1]], `परिसर = सबसे बड़ा − सबसे छोटा = ${s[n - 1]} − ${s[0]} = ${s[n - 1] - s[0]}।`); },
  sumn(r, L) { const n = ri(r, 10, 60); const s = n * (n + 1) / 2; return Q(r, 'M', 'संख्या पद्धति', `1 से ${n} तक की सभी प्राकृत संख्याओं का योग क्या है?`, s, [n * n, s + n, s - n, n * (n - 1) / 2], `n(n+1)/2 = ${n} × ${n + 1}/2 = ${IN(s)}।`, IN); },
  mix(r, L) { const a = ri(r, 2, 9) * 10, b = a + ri(r, 2, 8) * 10; const m1 = ri(r, 1, 5), m2 = ri(r, 1, 5); if (m1 === m2) return M.mix(r, L); const avg = (a * m1 + b * m2) / (m1 + m2); if (!Number.isInteger(avg)) return M.mix(r, L);
    return Q(r, 'M', 'मिश्रण', `₹${a} प्रति kg वाले ${m1} kg चावल को ₹${b} प्रति kg वाले ${m2} kg चावल में मिलाया गया। मिश्रण का मूल्य प्रति kg क्या है?`, avg, [(a + b) / 2, avg + 5, avg - 5, b - 5], `कुल मूल्य = ${a * m1} + ${b * m2} = ${a * m1 + b * m2}; कुल ${m1 + m2} kg; प्रति kg = ₹${avg}।`, x => '₹' + IN(x)); },
};
const M_SLOTS = [['pct', 'pctchg'], ['profit', 'loss'], ['discount', 'sdisc'], ['si', 'sirate'], ['ci'], ['ratio', 'mix'], ['ageratio', 'age'], ['avg', 'avgrep'], ['lcmhcf'], ['work'], ['pipes'], ['conv', 'avgspeed'], ['train'], ['rect', 'circle'], ['cube'], ['cyl'], ['tri'], ['alg'], ['alg'], ['trig'], ['simp'], ['root'], ['rem', 'sumn'], ['stats'], ['pct', 'profit', 'si', 'work', 'circle']];
export function makeM(r, L) { return M_SLOTS.map(s => M[pick(r, s)](r, L)); }

// ------------------------------- REASONING -------------------------------
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const NAMES = ['राम', 'सीता', 'मोहन', 'गीता', 'अमित', 'रीना', 'सुरेश', 'नेहा', 'विकास', 'पूजा', 'राहुल', 'कविता', 'अजय', 'सुनीता', 'दीपक', 'मीना', 'रवि', 'आरती', 'विनोद', 'सोनिया'];
const MALE = NAMES.filter((_, i) => i % 2 === 0), FEMALE = NAMES.filter((_, i) => i % 2 === 1);
const WORDS = ['TABLE', 'CHAIR', 'PLANT', 'MOUSE', 'BRAIN', 'CLOUD', 'DREAM', 'FLAME', 'GRAPE', 'HOUSE', 'LIGHT', 'MONEY', 'NIGHT', 'OCEAN', 'PAPER', 'QUEEN', 'RIVER', 'SMILE', 'TRAIN', 'WATER', 'BOARD', 'CREAM', 'DRINK', 'FRUIT', 'GLOBE', 'HEART', 'LEMON', 'MUSIC', 'NURSE', 'POWER', 'SCALE', 'STONE', 'TIGER', 'MANGO', 'BREAD', 'CHALK', 'EARTH', 'FIELD', 'GREEN', 'KNIFE'];
export const R = {
  numseries(r, L) { const t = ri(r, 0, L ? 7 : 4); let s = [], nx, how;
    if (t === 0) { const a = ri(r, 2, 30), d = ri(r, 3, 15); s = [0, 1, 2, 3, 4].map(i => a + i * d); nx = a + 5 * d; how = `हर बार ${d} जोड़ा गया है।`; }
    else if (t === 1) { const a = ri(r, 1, 5), m = ri(r, 2, 4); s = [0, 1, 2, 3, 4].map(i => a * m ** i); nx = a * m ** 5; how = `हर बार ${m} से गुणा किया गया है।`; }
    else if (t === 2) { const a = ri(r, 2, 10), d = ri(r, 1, 4), k = ri(r, 1, 3); s = [a]; let inc = d; for (let i = 0; i < 4; i++) { s.push(s[i] + inc); inc += k; } nx = s[4] + inc; how = `अंतर ${d}, ${d + k}, ${d + 2 * k}… हर बार ${k} बढ़ता है।`; }
    else if (t === 3) { const o = ri(r, 1, 6), k = pick(r, [1, -1, 2]); s = [0, 1, 2, 3, 4].map(i => (o + i) ** 2 + k); nx = (o + 5) ** 2 + k; how = `पद n² ${k > 0 ? '+ ' + k : '− ' + -k} के रूप में हैं (n = ${o}, ${o + 1}, …)।`; }
    else if (t === 4) { const a = ri(r, 2, 6), m = 2, k = ri(r, 1, 3); s = [a]; for (let i = 0; i < 4; i++) s.push(s[i] * m + k); nx = s[4] * m + k; how = `हर पद = पिछला × 2 + ${k}।`; }
    else if (t === 5) { const o = ri(r, 1, 4); s = [0, 1, 2, 3, 4].map(i => (o + i) ** 3); nx = (o + 5) ** 3; how = `ये क्रमागत संख्याओं के घन हैं।`; }
    else if (t === 6) { const a = ri(r, 1, 5), b = ri(r, 2, 6); s = [a, b]; for (let i = 0; i < 3; i++) s.push(s[i] + s[i + 1]); nx = s[3] + s[4]; how = `हर पद पिछले दो पदों का योग है।`; }
    else { const a = ri(r, 2, 9); s = [a]; for (let i = 1; i < 5; i++) s.push(s[i - 1] * (i + 1)); nx = s[4] * 6; how = `गुणा ×2, ×3, ×4, ×5, फिर ×6।`; }
    return Q(r, 'R', 'सीरीज़', `श्रृंखला का अगला पद क्या होगा?\n${s.map(IN).join(', ')}, ?`, nx, near(r, nx, Math.max(3, Math.round(nx * 0.08))), how + ` अगला पद ${IN(nx)}।`, IN); },
  letseries(r, L) { const st = ri(r, 0, 6), d = ri(r, 1, 2), k = ri(r, 0, 1); let p = st, inc = d; const s = []; for (let i = 0; i < 5; i++) { s.push(p); p += inc; inc += k; } if (p > 23) return R.letseries(r, L);
    const ans = ABC[p]; return Q(r, 'R', 'अक्षर श्रृंखला', `श्रृंखला का अगला अक्षर क्या होगा?\n${s.map(i => ABC[i]).join(', ')}, ?`, ans, shuffle(r, [ABC[p - 1], ABC[Math.min(25, p + 1)], ABC[Math.max(0, p - 2)], ABC[Math.min(25, p + 2)]]), `स्थान ${s.map(i => i + 1).join(', ')} — अंतर ${k ? 'हर बार 1 बढ़ता है' : 'हर बार ' + d}। अगला स्थान ${p + 1} = ${ans}।`); },
  codeshift(r, L) { const k = pick(r, [1, 2, 3, -1, -2]); const ok = w => [...w].every(c => { const i = ABC.indexOf(c) + k; return i >= 0 && i < 26; }); const ws = shuffle(r, WORDS).filter(ok); const [w1, w2] = ws; const enc = w => [...w].map(c => ABC[ABC.indexOf(c) + k]).join('');
    const wrong = [[...w2].map(c => ABC[Math.min(25, Math.max(0, ABC.indexOf(c) - k))]).join(''), enc(w2).split('').reverse().join(''), [...w2].map((c, i) => ABC[Math.min(25, Math.max(0, ABC.indexOf(c) + (i % 2 ? k : k + 1)))]).join('')];
    return Q(r, 'R', 'कोडिंग-डिकोडिंग', `किसी कूट भाषा में ${w1} को ${enc(w1)} लिखा जाता है। उसी भाषा में ${w2} को कैसे लिखा जाएगा?`, enc(w2), wrong, `हर अक्षर को वर्णमाला में ${Math.abs(k)} स्थान ${k > 0 ? 'आगे' : 'पीछे'} लिखा गया है। ${w2} → ${enc(w2)}।`); },
  codesum(r, L) { const [w1, w2] = shuffle(r, WORDS); const sum = w => [...w].reduce((a, c) => a + ABC.indexOf(c) + 1, 0);
    return Q(r, 'R', 'कोडिंग-डिकोडिंग', `यदि ${w1} = ${sum(w1)} (अक्षरों के वर्णमाला क्रमांकों का योग) हो, तो ${w2} = ?`, sum(w2), near(r, sum(w2), 6), `${[...w2].map(c => ABC.indexOf(c) + 1).join(' + ')} = ${sum(w2)}।`); },
  coderev(r, L) { const [w1, w2] = shuffle(r, WORDS); const enc = w => [...w].map(c => ABC[25 - ABC.indexOf(c)]).join('');
    return Q(r, 'R', 'कोडिंग-डिकोडिंग', `यदि ${w1} को ${enc(w1)} लिखा जाता है, तो ${w2} को कैसे लिखा जाएगा?`, enc(w2), [enc(w2).split('').reverse().join(''), [...w2].map(c => ABC[Math.min(25, 26 - ABC.indexOf(c))]).join(''), [...enc(w2)].map((c, i) => i === 1 ? ABC[(ABC.indexOf(c) + 1) % 26] : c).join('')], `हर अक्षर को उसके उलटे अक्षर से बदला गया है (A↔Z, B↔Y…)। ${w2} → ${enc(w2)}।`); },
  numanalogy(r, L) { const t = ri(r, 0, 3); const f = [x => x * x, x => x ** 3, x => x * x + 1, x => x * (x + 1)][t]; const nm = ['वर्ग', 'घन', 'वर्ग + 1', 'n × (n+1)'][t]; const a = ri(r, 3, t === 1 ? 9 : 15); let b = ri(r, 3, t === 1 ? 9 : 15); if (a === b) b++;
    return Q(r, 'R', 'सादृश्यता', `${a} : ${f(a)} :: ${b} : ?`, f(b), [f(b) + 1, f(b) - 1, f(b) + b, f(b - 1)], `नियम: दूसरा पद = पहले का ${nm}। ${b} → ${f(b)}।`); },
  letanalogy(r, L) { const d = ri(r, 1, 3); const pair = s => ABC[s] + ABC[s + d]; const a = ri(r, 0, 10), k = ri(r, 2, 5), b = ri(r, 0, 25 - 2 * d - k - 1); if (b + k + d > 25) return R.letanalogy(r, L);
    const x = ABC[b + k] + ABC[b + k + d]; return Q(r, 'R', 'सादृश्यता', `${pair(a)} : ${ABC[a + k] + ABC[a + k + d]} :: ${pair(b)} : ?`, x, [ABC[b + k + 1] + ABC[Math.min(25, b + k + d + 1)], ABC[b + k - 1] + ABC[b + k + d - 1], ABC[b + k] + ABC[Math.min(25, b + k + d + 1)]], `दोनों अक्षर ${k} स्थान आगे खिसकते हैं: ${pair(b)} → ${x}।`); },
  oddnum(r, L) { const t = ri(r, 0, 3); let good, bad, rule;
    const P = [11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];
    if (t === 0) { good = shuffle(r, P).slice(0, 3); bad = pick(r, [21, 27, 33, 39, 49, 51, 57, 63, 69, 77, 81, 87, 91, 93]); rule = 'बाक़ी सब अभाज्य संख्याएँ हैं'; }
    else if (t === 1) { good = shuffle(r, [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]).slice(0, 3).map(x => x * x); bad = pick(r, [50, 65, 80, 90, 110, 120, 130, 150, 170, 180]); rule = 'बाक़ी सब पूर्ण वर्ग हैं'; }
    else if (t === 2) { const m = pick(r, [6, 7, 8, 9, 11, 13]); good = shuffle(r, [3, 4, 5, 6, 7, 8, 9, 11, 12]).slice(0, 3).map(x => x * m); bad = m * ri(r, 3, 12) + ri(r, 1, m - 1); rule = `बाक़ी सब ${m} के गुणज हैं`; }
    else { good = shuffle(r, [2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 3).map(x => x ** 3); bad = pick(r, [100, 150, 200, 250, 300, 400]); rule = 'बाक़ी सब पूर्ण घन हैं'; }
    const opts = shuffle(r, [...good.map(String), String(bad)]); return ['R', 'विषम चुनें', 'विषम संख्या चुनिए।', opts, opts.indexOf(String(bad)), `${rule}, ${bad} नहीं।`]; },
  oddlet(r, L) { const d = ri(r, 1, 3); const grp = s => ABC[s] + ABC[s + d] + ABC[s + 2 * d]; const starts = shuffle(r, Array.from({ length: 26 - 2 * d - 1 }, (_, i) => i)).slice(0, 4); const bi = ri(r, 0, 3);
    const items = starts.map((s, i) => i === bi ? ABC[s] + ABC[s + d] + ABC[Math.min(25, s + 2 * d + 1)] : grp(s)); if (new Set(items).size < 4) return R.oddlet(r, L); const bad = items[bi];
    return ['R', 'विषम चुनें', 'विषम अक्षर-समूह चुनिए।', items, bi, `बाक़ी समूहों में अक्षरों के बीच बराबर अंतर (${d}) है, ${bad} में नहीं।`]; },
  blood(r, L) { const G = ['mfx', 'mfx', 'fmx', 'mfm', 'mfx', 'fmx', 'mfx', 'mfx', 'mfm', 'mxmf']; const gi = Math.floor(r() * G.length); const ms = shuffle(r, MALE), fs = shuffle(r, FEMALE), al = shuffle(r, NAMES), us = new Set(); const nm = g => { const n = (g === 'm' ? ms : g === 'f' ? fs : al).find(x => !us.has(x)); us.add(n); return n; }; const [A, B, C, D] = [...G[gi].padEnd(4, 'x')].map(nm); const T = [
      [`${A}, ${B} के पिता हैं। ${B}, ${C} की बहन है। ${A}, ${C} के क्या लगते हैं?`, 'पिता', ['चाचा', 'दादा', 'भाई'], `${B} और ${C} भाई-बहन हैं, तो ${B} के पिता ${C} के भी पिता हैं।`],
      [`${A}, ${B} का भाई है। ${B}, ${C} की माँ है। ${A}, ${C} का क्या लगता है?`, 'मामा', ['चाचा', 'पिता', 'नाना'], `माँ का भाई = मामा।`],
      [`${A}, ${B} की बहन है। ${B}, ${C} के पिता हैं। ${A}, ${C} की क्या लगती है?`, 'बुआ', ['मौसी', 'माँ', 'चाची'], `पिता की बहन = बुआ।`],
      [`${A}, ${B} का पुत्र है। ${B}, ${C} की पत्नी है। ${C}, ${A} के क्या लगते हैं?`, 'पिता', ['दादा', 'चाचा', 'भाई'], `${B} माँ है और ${C} उसका पति, यानी ${A} के पिता।`],
      [`${A} के पिता, ${B} के पिता के इकलौते पुत्र हैं। ${B} एक लड़की है। ${A}, ${B} का क्या लगता है? (${A} पुरुष है)`, 'भाई', ['पिता', 'चाचा', 'पुत्र'], `दोनों के पिता एक ही व्यक्ति हैं, इसलिए ${A}, ${B} का भाई है।`],
      [`${A}, ${B} की माँ है। ${B}, ${C} का पिता है। ${A}, ${C} की क्या लगती है?`, 'दादी', ['नानी', 'माँ', 'बुआ'], `पिता की माँ = दादी।`],
      [`${A}, ${B} का पिता है। ${B}, ${C} की माँ है। ${A}, ${C} का क्या लगता है?`, 'नाना', ['दादा', 'मामा', 'पिता'], `माँ के पिता = नाना।`],
      [`${A}, ${B} का पति है। ${B}, ${C} की बहन है। ${A}, ${C} का क्या लगता है?`, 'जीजा', ['भाई', 'साला', 'पति'], `बहन का पति = जीजा।`],
      [`${A} की इकलौती बेटी ${B} है। ${B} का पुत्र ${C} है। ${A}, ${C} के क्या लगते हैं? (${A} पुरुष है)`, 'नाना', ['दादा', 'मामा', 'पिता'], `माँ के पिता = नाना।`],
      [`${A}, ${B} का पुत्र है। ${C}, ${B} का पिता है। ${D}, ${C} की पत्नी है। ${D}, ${A} की क्या लगती है?`, 'दादी', ['माँ', 'नानी', 'बुआ'], `${C} दादा हैं, उनकी पत्नी ${D} दादी।`]];
    const [q, a, w, e] = T[gi]; return Q(r, 'R', 'रक्त संबंध', q, a, w, e); },
  direction(r, L) { const DIR = ['उत्तर', 'पूर्व', 'दक्षिण', 'पश्चिम']; const trip = pick(r, [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20], [7, 24, 25]]); const sc = ri(r, 1, 3);
    let h = ri(r, 0, 3); const legs = []; let x = 0, y = 0; const mv = (d, n) => { const v = [[0, 1], [1, 0], [0, -1], [-1, 0]][d]; x += v[0] * n; y += v[1] * n; };
    const a = trip[0] * sc, b = trip[1] * sc, extra = ri(r, 2, 9);
    legs.push([h, a + extra]); mv(h, a + extra); const t1 = r() < .5 ? 1 : 3; h = (h + t1) % 4; legs.push([h, b, t1]); mv(h, b); const t2 = t1 === 1 ? 1 : 3; h = (h + t2) % 4; legs.push([h, extra, t2]); mv(h, extra);
    const dist = Math.round(Math.hypot(x, y)); const txt = `${pick(r, MALE)} ${DIR[legs[0][0]]} की ओर ${legs[0][1]} m चलता है, फिर ${legs[1][2] === 1 ? 'दाएँ' : 'बाएँ'} मुड़कर ${legs[1][1]} m चलता है, फिर ${legs[2][2] === 1 ? 'दाएँ' : 'बाएँ'} मुड़कर ${legs[2][1]} m चलता है। अब वह आरंभिक बिंदु से कितनी दूरी पर है?`;
    return Q(r, 'R', 'दिशा', txt, dist, [a + b, a + b + extra, Math.abs(a - b), dist + sc], `तीसरा चरण पहले चरण के ${extra} m को काटता है। बचे ${a} m और ${b} m लंब हैं: √(${a}² + ${b}²) = ${dist} m।`, v => v + ' m'); },
  dirface(r, L) { const DIR = ['उत्तर', 'उत्तर-पूर्व', 'पूर्व', 'दक्षिण-पूर्व', 'दक्षिण', 'दक्षिण-पश्चिम', 'पश्चिम', 'उत्तर-पश्चिम']; const s = ri(r, 0, 7); const turns = [[90, 'दक्षिणावर्त'], [135, 'दक्षिणावर्त'], [45, 'वामावर्त'], [180, 'दक्षिणावर्त'], [90, 'वामावर्त'], [225, 'दक्षिणावर्त']]; const t1 = pick(r, turns), t2 = pick(r, turns);
    const step = (d, t) => (d + (t[1] === 'दक्षिणावर्त' ? 1 : -1) * t[0] / 45 + 80) % 8; const e = step(step(s, t1), t2);
    return Q(r, 'R', 'दिशा', `एक व्यक्ति ${DIR[s]} की ओर मुँह करके खड़ा है। वह ${t1[0]}° ${t1[1]} घूमता है, फिर ${t2[0]}° ${t2[1]} घूमता है। अब उसका मुँह किस दिशा में है?`, DIR[e], shuffle(r, DIR), `हर 45° = एक दिशा। ${DIR[s]} → ${DIR[step(s, t1)]} → ${DIR[e]}।`); },
  rank(r, L) { const f = ri(r, 5, 30), b = ri(r, 5, 30); if (r() < .5) return Q(r, 'R', 'क्रम-रैंकिंग', `एक कतार में ${pick(r, NAMES)} आगे से ${f}वें और पीछे से ${b}वें स्थान पर है। कतार में कुल कितने व्यक्ति हैं?`, f + b - 1, [f + b, f + b + 1, f + b - 2], `कुल = ${f} + ${b} − 1 = ${f + b - 1}।`);
    const T = f + b - 1; return Q(r, 'R', 'क्रम-रैंकिंग', `${T} विद्यार्थियों की कक्षा में ${pick(r, NAMES)} का रैंक ऊपर से ${f}वाँ है। नीचे से उसका रैंक क्या है?`, b, [b + 1, b - 1, T - f - 1 > 0 ? T - f - 1 : b + 2], `नीचे से रैंक = ${T} − ${f} + 1 = ${b}।`); },
  calendar(r, L) { const D = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार']; const d0 = ri(r, 0, 6), a = ri(r, 1, 12), b = a + ri(r, 5, 18);
    const e = (d0 + (b - a)) % 7; return Q(r, 'R', 'कैलेंडर', `किसी महीने की ${a} तारीख़ को ${D[d0]} है। उसी महीने की ${b} तारीख़ को कौन-सा दिन होगा?`, D[e], shuffle(r, D), `${b} − ${a} = ${b - a} दिन = ${Math.floor((b - a) / 7)} सप्ताह + ${(b - a) % 7} दिन। ${D[d0]} + ${(b - a) % 7} = ${D[e]}।`); },
  clock(r, L) { const h = ri(r, 1, 11), m = pick(r, [0, 10, 20, 30, 40, 50, 15, 45]); let a = Math.abs(30 * h - 5.5 * m); if (a > 180) a = 360 - a;
    return Q(r, 'R', 'घड़ी', `${h}:${String(m).padStart(2, '0')} बजे घंटे और मिनट की सुई के बीच कितना कोण (छोटा कोण) होगा?`, a, [Math.abs(30 * h - 6 * m) % 360, a + 15, 360 - a, a + 30], `कोण = |30 × ${h} − 5.5 × ${m}| = ${a}°${a !== Math.abs(30 * h - 5.5 * m) ? ' (360 में से घटाकर)' : ''}।`, v => IN(v) + '°'); },
  symbols(r, L) { const ops = ['+', '−', '×', '÷']; const perm = shuffle(r, ops); if (perm.every((p, i) => p === ops[i])) return R.symbols(r, L);
    const meaning = Object.fromEntries(ops.map((o, i) => [o, perm[i]])); const c = ri(r, 2, 9), b = c * ri(r, 2, 9), a = ri(r, 5, 40), d = ri(r, 2, 9), e = ri(r, 2, 9);
    // expression in real ops: a + (b ÷ c) × d − e  -> written with symbols that MEAN those ops
    const inv = Object.fromEntries(Object.entries(meaning).map(([k, v]) => [v, k])); const expr = `${a} ${inv['+']} ${b} ${inv['÷']} ${c} ${inv['×']} ${d} ${inv['−']} ${e}`; const v = a + b / c * d - e;
    return Q(r, 'R', 'गणितीय संक्रियाएँ', `यदि ${ops.map(o => `'${o}' का अर्थ '${meaning[o]}'`).join(', ')} हो, तो\n${expr} = ?`, v, [a + b + c + d - e, v + d, v - c, (a + b) / c * d - e], `चिह्न बदलने पर: ${a} + ${b} ÷ ${c} × ${d} − ${e} = ${a} + ${b / c * d} − ${e} = ${v}।`, x => IN(Math.round(x * 100) / 100)); },
  venn(r, L) { const both = ri(r, 3, 20), a = both + ri(r, 5, 30), b = both + ri(r, 5, 30), none = r() < .4 ? ri(r, 2, 10) : 0; const T = a + b - both + none; const sub = pick(r, [['हिंदी', 'अंग्रेज़ी'], ['क्रिकेट', 'फ़ुटबॉल'], ['चाय', 'कॉफ़ी'], ['गणित', 'विज्ञान']]);
    return Q(r, 'R', 'वेन आरेख', `${T} छात्रों में से ${a} को ${sub[0]} और ${b} को ${sub[1]} पसंद है${none ? `, जबकि ${none} छात्रों को दोनों में से कोई पसंद नहीं` : '; हर छात्र को कम से कम एक पसंद है'}। कितने छात्रों को दोनों पसंद हैं?`, both, [both + 5, a + b - T, both - 2 > 0 ? both - 2 : both + 3, both + none + 1], `दोनों = ${a} + ${b} − (${T} − ${none}) = ${both}।`); },
  syllo(r, L) { const N = shuffle(r, ['पेन', 'किताबें', 'कुर्सियाँ', 'मेज़ें', 'फूल', 'पेड़', 'बादल', 'पत्थर', 'शिक्षक', 'डॉक्टर', 'घोड़े', 'पक्षी', 'नदियाँ', 'पहाड़', 'बसें', 'कारें']); const [A, B, C] = N;
    const T = [[`सभी ${A} ${B} हैं। सभी ${B} ${C} हैं।`, `सभी ${A} ${C} हैं।`, `कुछ ${C} ${A} हैं।`, 2],
      [`सभी ${A} ${B} हैं। कुछ ${B} ${C} हैं।`, `कुछ ${A} ${C} हैं।`, `कुछ ${C} ${B} हैं।`, 1],
      [`कोई ${A} ${B} नहीं है। सभी ${C} ${A} हैं।`, `कोई ${C} ${B} नहीं है।`, `कुछ ${A} ${C} हैं।`, 2],
      [`कुछ ${A} ${B} हैं। कोई ${B} ${C} नहीं है।`, `कुछ ${A} ${C} नहीं हैं।`, `सभी ${C} ${A} हैं।`, 0],
      [`सभी ${A} ${B} हैं। कोई ${B} ${C} नहीं है।`, `कोई ${A} ${C} नहीं है।`, `कुछ ${C} ${A} हैं।`, 0],
      [`कुछ ${A} ${B} हैं। कुछ ${B} ${C} हैं।`, `कुछ ${A} ${C} हैं।`, `सभी ${C} ${B} हैं।`, 3],
      [`सभी ${A} ${B} हैं। कुछ ${C} ${A} हैं।`, `कुछ ${C} ${B} हैं।`, `सभी ${B} ${A} हैं।`, 0],
      [`कोई ${A} ${B} नहीं है। कोई ${B} ${C} नहीं है।`, `कोई ${A} ${C} नहीं है।`, `कुछ ${A} ${C} हैं।`, 3]];
    const [s, c1, c2, k] = pick(r, T); const opts = ['केवल निष्कर्ष I सही है', 'केवल निष्कर्ष II सही है', 'I और II दोनों सही हैं', 'न I न II सही है'];
    const why = ['पहला निष्कर्ष कथनों से निकलता है, दूसरा पक्का नहीं है।', 'पहला पक्का नहीं है; दूसरा कथन से सीधे निकलता है।', 'दोनों निष्कर्ष कथनों से पक्के तौर पर निकलते हैं।', 'कथनों से कोई भी निष्कर्ष पक्के तौर पर नहीं निकलता।'][k];
    return ['R', 'न्याय-निगमन', `कथन: ${s}\nनिष्कर्ष I: ${c1}\nनिष्कर्ष II: ${c2}`, opts, k, why]; },
  dict(r, L) { const ws = shuffle(r, WORDS).slice(0, 4); const s = [...ws].sort(); const pos = ri(r, 1, 4); const nm = ['पहला', 'दूसरा', 'तीसरा', 'चौथा'][pos - 1];
    return ['R', 'शब्दकोश क्रम', `शब्दकोश क्रम में ${nm} शब्द कौन-सा होगा?\n${ws.join(', ')}`, ws, ws.indexOf(s[pos - 1]), `क्रम: ${s.join(', ')}। ${nm} = ${s[pos - 1]}।`]; },
  alphapos(r, L) { const n = ri(r, 5, 20), m = ri(r, 2, 6); const fromLeft = r() < .5; let p = fromLeft ? n - 1 : 26 - n; const right = r() < .5; const q = right ? p + m : p - m; if (q < 0 || q > 25) return R.alphapos(r, L);
    return Q(r, 'R', 'वर्णमाला', `अंग्रेज़ी वर्णमाला में ${fromLeft ? 'बाएँ' : 'दाएँ'} से ${n}वें अक्षर के ${right ? 'दाएँ' : 'बाएँ'} ${m}वाँ अक्षर कौन-सा है?`, ABC[q], shuffle(r, [ABC[Math.min(25, q + 1)], ABC[Math.max(0, q - 1)], ABC[p], ABC[Math.min(25, q + 2)]]), `${fromLeft ? 'बाएँ' : 'दाएँ'} से ${n}वाँ = ${ABC[p]}; उसके ${right ? 'दाएँ' : 'बाएँ'} ${m}वाँ = ${ABC[q]}।`); },
  digits(r, L) { const x = ri(r, 1, 9); let y = ri(r, 1, 9); if (x === y) y = (y % 9) + 1; const s = Array.from({ length: 22 }, () => pick(r, [x, y, x, y, ri(r, 1, 9)])); let c = 0; for (let i = 0; i + 1 < s.length; i++) if (s[i] === x && s[i + 1] === y) c++;
    return Q(r, 'R', 'संख्या गणना', `नीचे दी गई श्रृंखला में ऐसे कितने ${x} हैं जिनके ठीक बाद ${y} आता है?\n${s.join(' ')}`, c, [c + 1, c - 1 >= 0 ? c - 1 : c + 3, c + 2], `श्रृंखला में "${x} ${y}" जोड़ी ${c} बार आती है।`); },
};
const R_SLOTS = [['numseries'], ['numseries'], ['numseries'], ['letseries'], ['letseries'], ['codeshift'], ['codeshift', 'coderev'], ['codesum'], ['numanalogy'], ['numanalogy'], ['letanalogy'], ['oddnum'], ['oddnum'], ['oddlet'], ['blood'], ['blood'], ['direction'], ['dirface'], ['syllo'], ['syllo'], ['symbols'], ['symbols'], ['venn'], ['rank'], ['rank'], ['calendar'], ['clock'], ['dict'], ['alphapos'], ['digits']];
export function makeR(r, L) { return R_SLOTS.map(s => R[pick(r, s)](r, L)); }
export const oneR = (r, L) => R[pick(r, pick(r, R_SLOTS))](r, L);
export const oneM = (r, L) => M[pick(r, pick(r, M_SLOTS))](r, L);
