// Early Humans kit (videos/early-humans, Ep 2 on): the source footage under
// our voiceover, poster type on top, and the source's dialogue clips kept
// untouched. Portrait 1080x1920. Rules (user, 2026-10-29): all on-screen text
// English; type never covers a face (sky or ground only), no dark pads; poster
// type = Anton, white/yellow, thick black outline, hard drop shadow.
//
// An episode's video.js calls episode({ beats, words, base }) to get the
// timing helpers, then run({ shots, scenes, ... }) to get the video object.
import { clamp, fetchJson, hash, lerp, loadImage, outCubic, outExpo, win } from './core.js';
import { cueTime, indexBeats, wordIndex } from './timing.js';
import * as S from './space.js';

export const { W, H, C, life, pop } = S;
export { S };
const FPS = 30;
export const UP = 450, LOW = 1330, YEL = '#FFD400';
const ANTON = 'Anton, "Baloo 2", sans-serif';
const isDev = (s) => /[ऀ-ॿ]/.test(s);

// ---------------------------------------------------------------------- type

// One line of poster type. p = entry (slam, or pop with o.pop), a = alpha.
export function line(ctx, s, x, y, size, p, a = 1, o = {}) {
  if (p <= 0 || a <= 0) return;
  const k = o.pop ? pop(p) : lerp(o.from ?? 1.6, 1, outExpo(clamp(p)));
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(o.rot || 0);
  ctx.scale(k, k);
  ctx.globalAlpha *= a * clamp(p * 3);
  const dev = isDev(s);
  ctx.font = dev ? `800 ${size}px ${S.FONT}` : `${size}px ${ANTON}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const w = ctx.measureText(s).width, maxW = o.maxW || 980;
  if (w > maxW) ctx.scale(maxW / w, maxW / w);
  const yo = dev ? size * 0.06 : 0, d = Math.max(4, size * 0.06);
  ctx.lineJoin = 'round';
  ctx.lineWidth = size * (dev ? 0.2 : 0.15);
  ctx.strokeStyle = '#000';
  ctx.fillStyle = 'rgba(0,0,0,0.85)';
  ctx.strokeText(s, d, yo + d); ctx.fillText(s, d, yo + d);
  ctx.strokeText(s, 0, yo);
  ctx.fillStyle = o.color || '#FFFFFF';
  ctx.fillText(s, 0, yo);
  ctx.restore();
}

// Solid tag box (EPISODE 2, NEXT EPISODE, dates, MYTH).
export function tag(ctx, s, x, y, size, p, a = 1, o = {}) {
  if (p <= 0 || a <= 0) return;
  const k = pop(p);
  ctx.save();
  ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(k, k);
  ctx.globalAlpha *= a;
  ctx.font = isDev(s) ? `800 ${size}px ${S.FONT}` : `${size}px ${ANTON}`;
  const w = ctx.measureText(s).width + size * 0.9, h = size * 1.4;
  ctx.fillStyle = 'rgba(0,0,0,0.85)'; S.rrect(ctx, -w / 2 + 8, -h / 2 + 10, w, h, 10); ctx.fill();
  ctx.fillStyle = o.bg || YEL; S.rrect(ctx, -w / 2, -h / 2, w, h, 10); ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = '#000'; ctx.stroke();
  ctx.fillStyle = o.fg || '#111';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(s, 0, size * 0.03);
  ctx.restore();
}

// A term in yellow with an optional short English meaning in white under it.
export function term(ctx, t, en, sub, a, b, o = {}) {
  const L = life(t, a, b, 0.35, 0.25);
  if (L.a <= 0) return;
  const y = o.y ?? UP, size = o.size || 130;
  line(ctx, en, o.x ?? W / 2, y, size, L.in, L.a, { color: o.color || YEL, maxW: o.maxW });
  if (sub) line(ctx, sub, o.x ?? W / 2, y + size * 0.8, o.sub || 50, win(t, a + 0.12, a + 0.45), L.a, { pop: true, maxW: o.maxW });
}

// Rounded label chip (Baloo; used for small lists).
export function chip(ctx, t, s, x, y, a, b, col, o = {}) {
  const L = life(t, a, b, 0.3, 0.25);
  if (L.a <= 0) return;
  S.chip(ctx, s, x, y, L.in, col, { size: o.size || 54, alpha: L.a, mark: o.mark });
}

// A rolling number, e.g. 0 → 1,800,000.
export const num = (n) => Math.round(n).toLocaleString('en-US');

// Episode title: yellow tag, one white line, one yellow line, in the sky (y)
// or on the ground. at = [tag, line 1, line 2] entry times, a = alpha.
export function titleCard(ctx, t, tagText, l1, l2, at, a = 1, o = {}) {
  const y = o.y ?? 430, s1 = o.s1 || 130, s2 = o.s2 || 120;
  tag(ctx, tagText, W / 2, y, 60, win(t, at[0] - 0.05, at[0] + 0.35), a);
  line(ctx, l1, W / 2, y + 40 + s1 * 0.75, s1, win(t, at[1] - 0.1, at[1] + 0.35), a);
  line(ctx, l2, W / 2, y + 40 + s1 * 0.75 + s2 * 1.05, s2, win(t, at[2] - 0.1, at[2] + 0.35), a, { color: YEL });
}

// NEXT EPISODE card over a darkened frame. k = 0..1 visibility.
export function nextCard(ctx, t, k, l1, l2, at1, at2, o = {}) {
  if (k <= 0) return;
  ctx.save(); ctx.fillStyle = `rgba(0,0,0,${0.5 * k})`; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore();
  const s = o.size || 130;
  tag(ctx, 'NEXT EPISODE', W / 2, 640, 60, k);
  line(ctx, l1, W / 2, 790, s, win(t, at1 - 0.1, at1 + 0.35));
  line(ctx, l2, W / 2, 790 + s * 1.05, s, win(t, at2 - 0.1, at2 + 0.35), 1, { color: YEL });
}

// Red stamped tags appearing one by one: list = [[text, time], …], stacked from y0.
export function stamps(ctx, t, list, x, y0, dy, end, o = {}) {
  list.forEach(([s, at], i) => {
    const L = life(t, at - 0.05, end, 0.25, 0.25);
    tag(ctx, s, x, y0 + i * dy, o.size || 58, L.in, L.a, { bg: o.bg || '#FF3B3B', fg: o.fg || '#FFFFFF', rot: (i % 2 ? 1 : -1) * 0.03 });
  });
}

// Soft dark patch that hides a small burned-in text in the source.
export function cover(ctx, x, y, r, a, flat = 0.45) {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, 'rgba(20,14,8,0.95)'); g.addColorStop(0.6, 'rgba(20,14,8,0.8)'); g.addColorStop(1, 'rgba(20,14,8,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(x, y, r, r * flat, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// ------------------------------------------------------------------ drawings

// Glowing arrow from (x0,y0) to (x1,y1), drawn up to progress p.
export function arrow(ctx, x0, y0, x1, y1, p, col = YEL, w = 12, a = 1) {
  if (p <= 0 || a <= 0) return;
  const e = outCubic(clamp(p)), x = lerp(x0, x1, e), y = lerp(y0, y1, e), ang = Math.atan2(y1 - y0, x1 - x0);
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.strokeStyle = ctx.fillStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.shadowColor = '#000'; ctx.shadowBlur = 8;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke();
  ctx.translate(x, y); ctx.rotate(ang);
  ctx.beginPath(); ctx.moveTo(w * 2.4, 0); ctx.lineTo(-w * 1.2, -w * 2); ctx.lineTo(-w * 1.2, w * 2); ctx.closePath(); ctx.fill();
  ctx.restore();
}

// Glowing ring outline around a subject (no fill: the subject stays visible).
export function halo(ctx, t, x, y, r, a, col = YEL) {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.strokeStyle = col; ctx.lineWidth = 8; ctx.shadowColor = col; ctx.shadowBlur = 26;
  ctx.setLineDash([26, 16]); ctx.lineDashOffset = -t * 60;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

// Horizontal timeline with labelled ticks. items: [{ x (0..1), top, bot, p, col? }].
export function timeline(ctx, y, x0, x1, p, items, a = 1) {
  if (p <= 0 || a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.shadowColor = '#000'; ctx.shadowBlur = 10;
  ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(lerp(x0, x1, outCubic(clamp(p))), y); ctx.stroke();
  ctx.restore();
  for (const it of items) {
    if (it.p <= 0) continue;
    const x = lerp(x0, x1, it.x), col = it.col || YEL;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.fillStyle = col; ctx.strokeStyle = '#000'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(x, y, 20 * pop(it.p), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
    if (it.top) line(ctx, it.top, x, y - 70, it.size || 52, it.p, a, { pop: true, color: col, maxW: it.maxW || 300 });
    if (it.bot) line(ctx, it.bot, x, y + 66, (it.size || 52) * 0.8, it.p, a, { pop: true, maxW: it.maxW || 300 });
  }
}

// Two bars compared (e.g. brain size). bars: [{ label, v (0..1), col }].
export function bars(ctx, x0, yBase, h, p, list, a = 1, gap = 300) {
  if (p <= 0 || a <= 0) return;
  list.forEach((b, i) => {
    const x = x0 + i * gap, hh = h * b.v * outCubic(clamp(p * 1.3 - i * 0.3));
    ctx.save(); ctx.globalAlpha *= a;
    ctx.fillStyle = b.col; ctx.strokeStyle = '#000'; ctx.lineWidth = 6; ctx.shadowColor = '#000'; ctx.shadowBlur = 12;
    S.rrect(ctx, x - 70, yBase - hh, 140, hh, 14); ctx.fill(); ctx.stroke();
    ctx.restore();
    line(ctx, b.label, x, yBase + 50, 46, clamp(p * 2), a, { pop: true, maxW: 260 });
    if (b.top && hh > 0) line(ctx, b.top, x, yBase - hh - 44, 50, clamp(p * 1.3 - i * 0.3), a, { pop: true, color: b.col, maxW: 260 });
  });
}

// A footprint (oval sole + toes).
export function footprint(ctx, x, y, s, rot, p, col = '#FFB43A') {
  if (p <= 0) return;
  const k = lerp(1.8, 1, outExpo(clamp(p)));
  ctx.save();
  ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * k, s * k);
  ctx.globalAlpha *= clamp(p * 4);
  ctx.fillStyle = col; ctx.shadowColor = '#FF6A1A'; ctx.shadowBlur = 26;
  ctx.beginPath(); ctx.ellipse(0, 20, 34, 52, 0, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(-30 + i * 15, -44 - (i === 0 ? -14 : Math.sin(i) * 6), i === 0 ? 13 : 9, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}

// Rough outline of Africa in a unit box (x right, y down).
const AFRICA = [[0.22, 0], [0.45, 0], [0.62, 0.07], [0.75, 0.06], [0.82, 0.2], [0.92, 0.33], [1, 0.36], [0.88, 0.48], [0.82, 0.62],
  [0.8, 0.72], [0.72, 0.85], [0.6, 0.97], [0.5, 1], [0.42, 0.92], [0.38, 0.75], [0.36, 0.6], [0.4, 0.5], [0.3, 0.45], [0.15, 0.45],
  [0.05, 0.38], [0, 0.3], [0.05, 0.15], [0.22, 0]];
export function africa(ctx, x, y, w, h, p, a) {
  if (p <= 0 || a <= 0) return;
  const pts = AFRICA.map(([u, v]) => [x + (u - 0.5) * w, y + (v - 0.5) * h]);
  let len = 0;
  const seg = pts.slice(1).map((q, i) => { const d = Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]); len += d; return d; });
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.beginPath(); pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
  ctx.fillStyle = `rgba(255,150,40,${0.22 * clamp(p * 2 - 1)})`; ctx.fill();
  ctx.strokeStyle = '#FFC14A'; ctx.lineWidth = 8; ctx.shadowColor = '#FF7A1A'; ctx.shadowBlur = 26; ctx.lineJoin = 'round';
  let left = len * clamp(p * 1.4);
  ctx.beginPath(); ctx.moveTo(...pts[0]);
  for (let i = 0; i < seg.length && left > 0; i++) {
    const k = Math.min(1, left / seg[i]);
    ctx.lineTo(lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k));
    left -= seg[i];
  }
  ctx.stroke();
  ctx.restore();
}
// A point inside the Africa box: u, v in 0..1 (East Africa ≈ 0.78, 0.5).
export const africaAt = (x, y, w, h, u, v) => [x + (u - 0.5) * w, y + (v - 0.5) * h];

// Rising embers (fire, hook, teaser).
export function embers(ctx, t, a, n = 60) {
  if (a <= 0) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const sp = 60 + 140 * hash(i, 2), l2 = (t * sp / 1500 + hash(i, 3)) % 1;
    const x = W * hash(i, 1) + Math.sin(t * 1.3 + i) * 40, y = H * 0.85 - l2 * H * 0.8;
    ctx.globalAlpha = a * Math.sin(l2 * Math.PI) * 0.9;
    ctx.fillStyle = hash(i, 5) < 0.5 ? '#FFB43A' : '#FF5A1A';
    ctx.beginPath(); ctx.arc(x, y, 2 + 4 * hash(i, 4), 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// ------------------------------------------------------------------- episode

export async function episode({ beats, words, base }) {
  indexBeats(beats);
  const [realIdx, timeline, sfxPlan] = await Promise.all([
    fetchJson(`${base}out/real/index.json`), fetchJson(`${base}timeline.json`), fetchJson(`${base}sfx_plan.json`),
  ]);
  const D = beats.at(-1).end;
  const B = (i) => beats[i - 1];
  const END = (i) => B(i).end;
  const A = (beat, word, nth = 1) => {
    if (wordIndex(beats, words, beat, word, nth) < 0) { console.warn(`video.js: "${word}" not in beat ${beat}`); return B(beat).start; }
    return cueTime(beats, words, { beat, word, nth });
  };
  const cache = new Map();
  const frame = (k) => {
    k = Math.min(realIdx.S.n, Math.max(1, k));
    if (!cache.has(k)) {
      cache.set(k, loadImage(`${base}${realIdx.S.dir}/f_${String(k).padStart(4, '0')}.jpg`));
      if (cache.size > 90) cache.delete(cache.keys().next().value);
    }
    return cache.get(k);
  };

  // shots: [{ a, b, s0, rate, max }] in output time; each plays source time
  // s0 + (t - a) * rate, clamped to max. The kept clips (timeline.json) are
  // added untouched; clipStart(src0) / clipMax(clip) can trim a clip's picture
  // (e.g. hold the last frame instead of a dip to black).
  // scenes: { beat: (ctx, t) => … }; ext: { beat: seconds the scene runs past its beat };
  // punch: times of camera punch-ins; glow(t): ember strength 0..1.
  function run({ shots, scenes, ext = {}, punch = [], glow = () => 0, clipStart = (s) => s, clipMax = (c) => c.src1 + 0.3 }) {
    const SHOTS = [...shots];
    for (const c of timeline.clips) SHOTS.push({ a: c.at, b: c.at + c.src1 - c.src0, s0: clipStart(c.src0), rate: 1, max: clipMax(c), clip: true });
    SHOTS.sort((x, y) => x.a - y.a);
    // No black between shots: each one holds until the next starts.
    // A shot may omit b: it then runs until the next one starts.
    SHOTS.forEach((s, i) => { const next = SHOTS[i + 1] ? SHOTS[i + 1].a : D + 1; s.b = Math.max(s.b ?? next, next); });
    const FADE = 0.16;
    const live = (t) => SHOTS.filter((s) => t >= s.a - 0.01 && t < s.b + FADE);
    const srcK = (s, t) => Math.floor(Math.min(s.max, s.s0 + Math.max(0, t - s.a) * s.rate) * FPS) + 1;
    const isClip = (t) => SHOTS.some((s) => s.clip && t >= s.a && t < s.b);
    const shakes = sfxPlan.filter((s) => s.shake).map((s) => ({ at: cueTime(beats, words, s), amp: s.shake })).filter((s) => s.at != null);

    function paint(ctx, t, imgs) {
      let sx = 0, sy = 0, pu = 0;
      for (const s of shakes) {
        const d = t - s.at;
        if (d >= 0 && d < 0.5) { const k = s.amp * (1 - d / 0.5) ** 2; sx += S.jit(t, 3) * 34 * k; sy += S.jit(t, 4) * 34 * k; }
      }
      for (const k of punch) { const d = t - k; if (d >= 0 && d < 0.45) pu += 0.05 * (1 - d / 0.45) ** 2; }
      const clip = isClip(t);
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, W, H);
      ctx.save();
      ctx.translate(W / 2 + sx, H / 2 + sy);
      const z = clip ? 1.0 : 1.05 + 0.02 * Math.sin(t * 0.4) + pu;
      ctx.scale(z, z);
      ctx.translate(-W / 2, -H / 2);
      for (const { s, img } of imgs) {
        if (!img) continue;
        ctx.globalAlpha = s.a <= 0.01 ? 1 : win(t, s.a, s.a + FADE);
        // Slow push inside each shot, never in the kept dialogue clips.
        const k = s.clip ? 1 : 1 + 0.06 * win(t, s.a, s.b);
        ctx.drawImage(img, W / 2 - (W * k) / 2, H / 2 - (H * k) / 2, W * k, H * k);
      }
      ctx.globalAlpha = 1;
      ctx.restore();
      if (clip) return; // dialogue scenes stay exactly as they are
      const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.75);
      v.addColorStop(0, 'rgba(0,0,0,0)');
      v.addColorStop(1, 'rgba(0,0,0,0.45)');
      ctx.fillStyle = v;
      ctx.fillRect(0, 0, W, H);
      embers(ctx, t, glow(t), 70);
      ctx.save();
      ctx.translate(W / 2 + sx * 0.5, H / 2 + sy * 0.5);
      ctx.scale(1 + pu * 0.5, 1 + pu * 0.5);
      ctx.translate(-W / 2, -H / 2);
      for (const b of beats) if (t >= b.start - 0.6 && t <= b.end + (ext[b.i] || 0.6)) scenes[b.i]?.(ctx, t);
      ctx.restore();
    }

    return {
      duration: D,
      width: W,
      height: H,
      async draw(ctx, t) {
        const sh = live(t);
        const imgs = await Promise.all(sh.map((s) => frame(srcK(s, t))));
        paint(ctx, t, sh.map((s, i) => ({ s, img: imgs[i] })));
      },
    };
  }

  return { A, B, END, D, run };
}
