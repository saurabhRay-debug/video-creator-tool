// History v2 episode frame: 3D toon cast, paper curiosity questions with four
// options + "चलो, जानते हैं!", answer notes, a paper final quiz, 5 s text-free
// slots for realistic clips (prompt.md), and the 2D fact/trick layer.
//
//   const V = await v2(args, { keys, chip, tricks: [[beat, 'Trick:'], …] });
//   … build sets with V.set / V.place, shots with V.shots …
//   V.questions([{ beat, next, q, options, words, answer, note }, …]);
//   V.finals([{ beat, q, options, answer, last }, …]);
//   V.slots([t0, t0, …]);
//   return V.video(animate, overlay2D);
import { clamp, win } from './core.js';
import { W, H } from './diorama.js';
import { nextCard } from './history.js';
import { paperQuestion, answerNote } from './history2.js';
import { episode } from './episode.js';

export async function v2(args, o = {}) {
  let trickTimes = [];
  const ep = await episode(args, { keys: o.keys, chip: o.chip, tricks: (o.tricks || []).length, trickTimes: () => trickTimes, bloomThreshold: 0.93 });
  const { T, B, E } = ep;
  trickTimes = (o.tricks || []).map(([b, w]) => T(b, w));
  let QS = [], FQ = [], SL = [];
  const placeT = (set, p, x, y, z, s = 1, ry = 0) => { p.position.set(x, y, z); p.scale.setScalar(s); p.rotation.y = ry; set.add(p); return p; };
  const pose = (p, t, extra = {}) => p.userData.update(t, extra);
  const inSlot = (t) => SL.find(([a, b]) => t >= a && t < b);
  const portalK = (t, at, dur = 1.2) => win(t, at, at + 0.4) * (1 - win(t, at + dur, at + dur + 0.4));

  const api = {
    ...ep, placeT, pose, portalK,
    nar: (t) => ep.talks('narrator', t), lak: (t) => ep.talks('lakshmi', t),
    questions(list) { QS = list; },
    finals(list) { FQ = list; },
    slots(starts) { SL = starts.map((a) => [a, a + 5]); window.__SLOTS = SL; },
    get SL() { return SL; },
    inSlot,
    video(animate, overlay) {
      const vid = ep.video(animate, (ctx, t, shot) => {
        const s = inSlot(t);
        if (s) {
          const k = win(t, s[0], s[0] + 0.3) * (1 - win(t, s[1] - 0.3, s[1]));
          ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, 90 * k); ctx.fillRect(0, H - 90 * k, W, 90 * k);
          return;
        }
        overlay(ctx, t, shot);
        QS.forEach((q, i) => paperQuestion(ctx, t, { at: B(q.beat), out: T(q.next, 'चलो,', 1, 1.1), q: q.q, options: q.options, label: `सोचिए! सवाल ${i + 1}`, optAt: q.words.map((w) => T(q.beat, w)), go: T(q.next, 'चलो,'), seed: i + 2 }));
        QS.forEach((q) => { if (q.note) answerNote(ctx, t, q.noteAt ?? T(q.next, 'चलो,', 1, 1.2), (q.noteAt ?? T(q.next, 'चलो,', 1, 1.2)) + 3.2, q.note); });
        FQ.forEach((q, i) => paperQuestion(ctx, t, { at: B(q.beat), out: E(q.beat + 1), reveal: B(q.beat + 1), timerFrom: T(q.beat, q.last, 1, 0.3), q: q.q, options: q.options, answer: q.answer, label: `FINAL QUIZ ${i + 1}/${FQ.length}`, seed: 20 + i }));
        if (o.next) { const [b, w1, w2, title, sub] = o.next; if (t > T(b, w1) - 0.2) nextCard(ctx, t, T(b, w1), T(b, w2), title, sub); }
      });
      const d0 = vid.draw;
      vid.draw = (ctx, t) => { window.__NOCAP = !!inSlot(t); d0(ctx, t); };
      return vid;
    },
  };
  return api;
}

// Print the slot table (In, Out, words spoken) for prompt.md.
export function slotTable(beats, words, slots) {
  const f = (s) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
  return slots.map(([a, b], i) => `${i + 1}\t${f(a)}\t${f(b)}\t${words.filter((w) => w.start >= a && w.start < b).map((w) => w.word).join(' ')}`).join('\n');
}
