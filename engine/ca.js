// Current-affairs reels kit (videos/current-affairs): a LIGHT theme, portrait 1080x1920.
// Warm-white and sky backgrounds with drifting colour blobs and floating
// capsules, big type on solid colour plates with a 3D lip and a glint, a
// FOOTAGE window the owner fills with real video in V2, and small flat props
// and people. Every drawing depends only on its arguments (no clock, no
// Math.random), so a frame renders the same every time.
import { clamp, hash, lerp, noise1, outBack, outCubic, win } from './core.js';

export const W = 1080, H = 1920;
export const FONT = '"Baloo 2", "Noto Sans Devanagari", sans-serif';
export const P = {
  ink: '#14213D', teal: '#0FA3A3', saffron: '#FF8A00', green: '#22B573', blue: '#2B4BCE',
  red: '#E5384F', gold: '#F5B400', violet: '#7B4DFF', white: '#FFFFFF', cream: '#FFF8EE',
  skin: '#F2C29B', skin2: '#C98B5E',
};
// The FOOTAGE window (16:9). Type never goes inside it: V2 covers it with real video.
export const WIN = { x: 40, y: 400, w: 1000, h: 563, r: 34 };

// 0 → overshoot → 1, never below 0 (an unclamped outBack mirrors drawings).
export const pop = (p) => (p <= 0 ? 0 : p >= 1 ? 1 : Math.max(0, outBack(p)));

const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
// k < 0 mixes towards black, k > 0 towards white.
export const shade = (hex, k) => { const m = k < 0 ? 0 : 255, a = Math.abs(k); return `rgb(${rgb(hex).map((v) => Math.round(v + (m - v) * a)).join(',')})`; };
export const rgba = (hex, a) => `rgba(${rgb(hex).join(',')},${a})`;

export function rrect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Indian digit grouping: 130000 → "1,30,000", 8447.4 → "8,447.4".
export function inr(n, dec = 0) {
  const [i, d] = n.toFixed(dec).split('.');
  const last = i.slice(-3), rest = i.slice(0, -3);
  const s = (rest ? rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' : '') + last;
  return d ? `${s}.${d}` : s;
}

// ---------------------------------------------------------------- background

// Soft vertical gradient past the frame edges (the shake must not show an edge).
export function backdrop(ctx, top, bot) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, top);
  g.addColorStop(1, bot);
  ctx.fillStyle = g;
  ctx.fillRect(-300, -300, W + 600, H + 600);
}

// Big drifting colour blobs: the light theme's "nebula".
export function blobs(ctx, t, cols, a = 1, seed = 0) {
  if (a <= 0) return;
  for (let i = 0; i < 6; i++) {
    const x = W * (-0.1 + 1.2 * noise1(t * 0.06 + i * 3.1, seed + i));
    const y = H * (-0.05 + 1.1 * noise1(t * 0.05 + i * 5.7, seed + 40 + i));
    const r = 420 + 180 * hash(i, seed + 9);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rgba(cols[i % cols.length], 0.28 * a));
    g.addColorStop(1, rgba(cols[i % cols.length], 0));
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
}

// A two-colour capsule (pill), centred at x,y.
export function capsule(ctx, x, y, len, r, rot, c1, c2, a = 1) {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.translate(x, y);
  ctx.rotate(rot);
  const h = len / 2;
  ctx.fillStyle = c1;
  ctx.beginPath(); ctx.arc(-h + r, 0, r, Math.PI / 2, -Math.PI / 2); ctx.lineTo(0, -r); ctx.lineTo(0, r); ctx.closePath(); ctx.fill();
  ctx.fillStyle = c2;
  ctx.beginPath(); ctx.arc(h - r, 0, r, -Math.PI / 2, Math.PI / 2); ctx.lineTo(0, r); ctx.lineTo(0, -r); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  rrect(ctx, -h + r * 0.6, -r * 0.62, len - r * 1.2, r * 0.36, r * 0.18); ctx.fill();
  ctx.restore();
}

// Floating capsules and plus signs drifting up the whole frame.
export function confetti(ctx, t, a = 1, seed = 0, n = 26, cols = [P.teal, P.saffron, P.green, P.blue, P.violet]) {
  if (a <= 0) return;
  for (let i = 0; i < n; i++) {
    const x = (hash(i, seed) * (W + 200) - 100 + 30 * Math.sin(t * 0.7 + i)) ;
    const sp = 30 + 50 * hash(i, seed + 1);
    const y = ((hash(i, seed + 2) * (H + 300) - t * sp) % (H + 300) + H + 300) % (H + 300) - 150;
    const rot = t * (0.4 + hash(i, seed + 3)) * (i % 2 ? 1 : -1) + i;
    const al = (0.18 + 0.22 * hash(i, seed + 4)) * a;
    if (i % 3 === 0) {
      ctx.save(); ctx.globalAlpha *= al; ctx.translate(x, y); ctx.rotate(rot);
      ctx.fillStyle = cols[i % cols.length];
      const s = 14 + 10 * hash(i, seed + 5);
      rrect(ctx, -s, -s * 0.33, s * 2, s * 0.66, s * 0.2); ctx.fill();
      rrect(ctx, -s * 0.33, -s, s * 0.66, s * 2, s * 0.2); ctx.fill();
      ctx.restore();
    } else capsule(ctx, x, y, 60 + 30 * hash(i, seed + 6), 14 + 6 * hash(i, seed + 7), rot, cols[i % cols.length], '#FFFFFF', al * 1.4);
  }
}

// Thin progress bar on the very top edge (no type there).
export function progress(ctx, t, D) {
  ctx.fillStyle = 'rgba(20,33,61,0.10)';
  ctx.fillRect(0, 0, W, 12);
  const g = ctx.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, P.teal); g.addColorStop(0.6, P.saffron); g.addColorStop(1, P.red);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W * clamp(t / D), 12);
}

// ---------------------------------------------------------------- type

function fitFont(ctx, s, size, maxW, weight = 800) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  const w = ctx.measureText(s).width;
  if (w <= maxW) return { fs: size, w };
  const fs = size * maxW / w;
  ctx.font = `${weight} ${fs}px ${FONT}`;
  return { fs, w: maxW };
}

// Big white type on a solid colour plate with a 3D lip, a soft shadow and a
// glint that sweeps across once after entry. p = entry (pop), age = seconds
// since entry (for the glint). Returns the plate's width and height.
export function plate(ctx, s, x, y, size, p, col, o = {}) {
  if (p <= 0 || (o.alpha ?? 1) <= 0) return { w: 0, h: 0 };
  ctx.save();
  const { fs, w: tw } = fitFont(ctx, s, size, (o.maxW ?? 980) - size * 0.9);
  const padX = fs * 0.42, h = fs * 1.22, w = (o.w ?? tw + padX * 2), lip = Math.max(6, fs * 0.09), r = o.r ?? h * 0.3;
  const k = pop(p);
  ctx.translate(x, y);
  ctx.rotate(o.rot || 0);
  ctx.scale(k, k);
  ctx.globalAlpha *= clamp(p * 3) * (o.alpha ?? 1);
  ctx.fillStyle = 'rgba(20,33,61,0.16)';
  rrect(ctx, -w / 2 + 8, -h / 2 + lip + 12, w, h, r); ctx.fill();
  ctx.fillStyle = shade(col, -0.32);
  rrect(ctx, -w / 2, -h / 2 + lip, w, h, r); ctx.fill();
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  g.addColorStop(0, shade(col, 0.16)); g.addColorStop(1, col);
  ctx.fillStyle = g;
  rrect(ctx, -w / 2, -h / 2, w, h, r); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  rrect(ctx, -w / 2 + 8, -h / 2 + 6, w - 16, h * 0.36, r * 0.8); ctx.fill();
  if (o.age != null) {
    const gp = win(o.age, 0.12, 0.7);
    if (gp > 0 && gp < 1) {
      ctx.save();
      rrect(ctx, -w / 2, -h / 2, w, h, r); ctx.clip();
      const gx = lerp(-w / 2 - 150, w / 2 + 150, gp);
      const gg = ctx.createLinearGradient(gx - 70, 0, gx + 70, 0);
      gg.addColorStop(0, 'rgba(255,255,255,0)'); gg.addColorStop(0.5, 'rgba(255,255,255,0.6)'); gg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gg;
      ctx.fillRect(gx - 70, -h, 140, h * 2);
      ctx.restore();
    }
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillText(s, 0, fs * 0.07 + 4);
  ctx.fillStyle = o.text || '#FFFFFF';
  ctx.fillText(s, 0, fs * 0.07);
  ctx.restore();
  return { w: w * k, h };
}

// Deep-ink type with a thick white outline: readable on any light background.
export function ink(ctx, s, x, y, size, p = 1, o = {}) {
  if (p <= 0 || (o.alpha ?? 1) <= 0) return 0;
  ctx.save();
  const { fs, w } = fitFont(ctx, s, size, o.maxW ?? 980, o.weight ?? 800);
  ctx.translate(x, y);
  const k = o.noPop ? 1 : pop(p);
  ctx.scale(k, k);
  ctx.globalAlpha *= clamp(p * 3) * (o.alpha ?? 1);
  ctx.textAlign = o.align || 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = fs * 0.2;
  ctx.strokeStyle = o.stroke || '#FFFFFF';
  ctx.strokeText(s, 0, fs * 0.07);
  ctx.fillStyle = o.col || P.ink;
  ctx.fillText(s, 0, fs * 0.07);
  if (o.underline) {
    const ux = o.align === 'left' ? 0 : -w / 2, uw = w * win(p, 0.2, 0.9);
    ctx.fillStyle = o.underline;
    rrect(ctx, ux, fs * 0.55, uw, fs * 0.12, fs * 0.06); ctx.fill();
  }
  ctx.restore();
  return w;
}

// White pill with a colour border and colour text, for small facts (≥ 42 px).
export function chip(ctx, s, x, y, size, p, col, o = {}) {
  if (p <= 0 || (o.alpha ?? 1) <= 0) return;
  ctx.save();
  const { fs, w: tw } = fitFont(ctx, s, size, (o.maxW ?? 980) - size, 700);
  const h = fs * 1.5, w = tw + fs * 1.1;
  const k = pop(p);
  ctx.translate(x, y);
  ctx.scale(k, k);
  ctx.globalAlpha *= clamp(p * 3) * (o.alpha ?? 1);
  ctx.fillStyle = 'rgba(20,33,61,0.12)';
  rrect(ctx, -w / 2 + 4, -h / 2 + 8, w, h, h / 2); ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  rrect(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = col;
  rrect(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = o.text || shade(col, -0.25);
  ctx.fillText(s, 0, fs * 0.08);
  ctx.restore();
}

// A rubber stamp that lands from big to its size and tilts.
export function stamp(ctx, s, x, y, size, p, col, rot = -0.08) {
  if (p <= 0) return;
  ctx.save();
  const e = outCubic(clamp(p / 0.45));
  ctx.translate(x, y);
  ctx.rotate(rot);
  const k = lerp(2.4, 1, e) + 0.06 * Math.sin(clamp((p - 0.45) / 0.55) * Math.PI);
  ctx.scale(k, k);
  ctx.globalAlpha *= clamp(p * 4);
  const { fs, w: tw } = fitFont(ctx, s, size, 860);
  const w = tw + fs * 0.9, h = fs * 1.4;
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  rrect(ctx, -w / 2, -h / 2, w, h, 18); ctx.fill();
  ctx.lineWidth = 10; ctx.strokeStyle = col;
  rrect(ctx, -w / 2, -h / 2, w, h, 18); ctx.stroke();
  ctx.lineWidth = 3;
  rrect(ctx, -w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 10); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = col;
  ctx.fillText(s, 0, fs * 0.07);
  ctx.restore();
}

// ---------------------------------------------------------------- effects

export function ring(ctx, x, y, p, col, r0 = 30, r1 = 360) {
  if (p <= 0 || p >= 1) return;
  ctx.save();
  ctx.globalAlpha *= 1 - p;
  ctx.lineWidth = 14 * (1 - p) + 2;
  ctx.strokeStyle = col;
  ctx.beginPath(); ctx.arc(x, y, lerp(r0, r1, outCubic(p)), 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

export function burst(ctx, x, y, p, n = 28, dist = 420, seed = 0, cols = [P.saffron, P.teal, P.gold, P.green, P.blue]) {
  if (p <= 0 || p >= 1) return;
  ctx.save();
  for (let i = 0; i < n; i++) {
    const ang = hash(i, seed) * Math.PI * 2, d = dist * (0.4 + 0.6 * hash(i, seed + 1)) * outCubic(p);
    const px = x + Math.cos(ang) * d, py = y + Math.sin(ang) * d + 120 * p * p;
    ctx.globalAlpha = 1 - p;
    ctx.fillStyle = cols[i % cols.length];
    ctx.save(); ctx.translate(px, py); ctx.rotate(ang + p * 6);
    if (i % 2) { rrect(ctx, -10, -5, 20, 10, 3); ctx.fill(); } else { ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
  ctx.restore();
}

export function sparkle(ctx, x, y, r, a = 1, col = P.gold) {
  if (a <= 0 || r <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
  ctx.restore();
}

// Speed / shock lines around a point.
export function shock(ctx, x, y, p, col = P.saffron, n = 10, r0 = 90, r1 = 170) {
  if (p <= 0 || p >= 1) return;
  ctx.save();
  ctx.globalAlpha *= 1 - p;
  ctx.strokeStyle = col; ctx.lineWidth = 8; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + 0.2, d0 = lerp(r0, r1, p), d1 = d0 + 40;
    ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * d0, y + Math.sin(a) * d0); ctx.lineTo(x + Math.cos(a) * d1, y + Math.sin(a) * d1); ctx.stroke();
  }
  ctx.restore();
}

// ---------------------------------------------------------------- FOOTAGE window

// The 16:9 window that real footage replaces in V2. a = visibility (fades
// only), draw(ctx, x, y, w, h) paints the motion-graphics version inside.
// green = true paints a chroma-green plate instead (the V2 template render).
export function screen(ctx, a, draw, green = false) {
  if (a <= 0) return;
  const { x, y, w, h, r } = WIN;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.fillStyle = 'rgba(20,33,61,0.18)';
  rrect(ctx, x - 4, y + 18, w + 8, h + 8, r + 10); ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  rrect(ctx, x - 12, y - 12, w + 24, h + 24, r + 12); ctx.fill();
  ctx.save();
  rrect(ctx, x, y, w, h, r); ctx.clip();
  if (green) { ctx.fillStyle = '#00FF00'; ctx.fillRect(x, y, w, h); } else draw(ctx, x, y, w, h);
  ctx.restore();
  ctx.restore();
}

// ---------------------------------------------------------------- props

// A price tag hanging from a string at (x, y) (the hole). Swings by `ang`.
export function priceTag(ctx, x, y, s, label, ang, col = P.saffron, flip = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.strokeStyle = '#6B7280'; ctx.lineWidth = 3 * s;
  ctx.beginPath(); ctx.moveTo(0, -40 * s); ctx.lineTo(0, 0); ctx.stroke();
  ctx.scale(flip, 1);
  const w = 190 * s, h = 92 * s;
  ctx.fillStyle = shade(col, -0.3);
  ctx.beginPath(); ctx.moveTo(-28 * s, 6 * s); ctx.lineTo(28 * s, 6 * s); ctx.lineTo(w / 2, 34 * s); ctx.lineTo(w / 2, h + 6 * s); ctx.lineTo(-w / 2, h + 6 * s); ctx.lineTo(-w / 2, 34 * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(-28 * s, 0); ctx.lineTo(28 * s, 0); ctx.lineTo(w / 2, 28 * s); ctx.lineTo(w / 2, h); ctx.lineTo(-w / 2, h); ctx.lineTo(-w / 2, 28 * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.arc(0, 14 * s, 7 * s, 0, Math.PI * 2); ctx.fill();
  if (Math.abs(flip) > 0.15) {
    const { fs } = fitFont(ctx, label, 44 * s, w - 24 * s);
    ctx.font = `800 ${fs}px ${FONT}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(label, 0, 62 * s);
  }
  ctx.restore();
}

export function coin(ctx, x, y, r, spin = 0, a = 1) {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.translate(x, y);
  ctx.scale(Math.max(0.15, Math.abs(Math.cos(spin))), 1);
  ctx.fillStyle = '#C98A00';
  ctx.beginPath(); ctx.arc(0, r * 0.12, r, 0, Math.PI * 2); ctx.fill();
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 0, 0, 0, r);
  g.addColorStop(0, '#FFE680'); g.addColorStop(1, '#F5B400');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.font = `800 ${r * 1.2}px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#B07800';
  ctx.fillText('₹', 0, r * 0.1);
  ctx.restore();
}

// Indian tricolour on a pole, waving. (x, y) = top of the pole.
export function flag(ctx, x, y, s, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#8A8F98'; ctx.lineWidth = 4 * s;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 120 * s); ctx.stroke();
  const fw = 90 * s, fh = 60 * s, cols = ['#FF9933', '#FFFFFF', '#138808'];
  for (let k = 0; k < 3; k++) {
    ctx.fillStyle = cols[k];
    ctx.beginPath();
    for (let i = 0; i <= 10; i++) {
      const u = i / 10, wv = Math.sin(t * 5 - u * 5) * 5 * s * u;
      const px = 2 * s + u * fw, py = k * fh / 3 + wv;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    for (let i = 10; i >= 0; i--) {
      const u = i / 10, wv = Math.sin(t * 5 - u * 5) * 5 * s * u;
      ctx.lineTo(2 * s + u * fw, (k + 1) * fh / 3 + wv);
    }
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = '#000080'; ctx.lineWidth = 2 * s;
  ctx.beginPath(); ctx.arc(2 * s + fw / 2, fh / 2 + Math.sin(t * 5 - 2.5) * 2.5 * s, 8 * s, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

// A flat, friendly person standing with feet at (x, y). Height ≈ 300 * s.
// o: { coat, shirt, pants, hair, skin, talk (0..1), blink (0..1), nod, arm (raise 0..1),
//      bands (lawyer/judge white bands), robe, glasses, smile, hairLong, bounce, sleepy }
export function person(ctx, x, y, s, t, o = {}) {
  ctx.save();
  ctx.translate(x, y - (o.bounce || 0));
  ctx.scale(s, s);
  const coat = o.coat || P.blue, pants = o.pants || '#2E3A59', skin = o.skin || P.skin;
  const breathe = Math.sin(t * 2.4 + (o.seed || 0)) * 2;
  // legs + shoes
  if (!o.robe) {
    ctx.fillStyle = pants;
    rrect(ctx, -34, -130, 30, 130, 12); ctx.fill();
    rrect(ctx, 4, -130, 30, 130, 12); ctx.fill();
  }
  ctx.fillStyle = '#1E2230';
  rrect(ctx, -44, -14, 42, 16, 8); ctx.fill();
  rrect(ctx, 2, -14, 42, 16, 8); ctx.fill();
  // body
  ctx.save();
  ctx.translate(0, breathe);
  ctx.fillStyle = coat;
  if (o.robe) { ctx.beginPath(); ctx.moveTo(-58, -250); ctx.lineTo(58, -250); ctx.lineTo(74, -12); ctx.lineTo(-74, -12); ctx.closePath(); ctx.fill(); }
  else { rrect(ctx, -58, -258, 116, 140, 34); ctx.fill(); }
  ctx.fillStyle = o.shirt || '#FFFFFF';
  ctx.beginPath(); ctx.moveTo(-18, -256); ctx.lineTo(18, -256); ctx.lineTo(0, -200); ctx.closePath(); ctx.fill();
  if (o.bands) { ctx.fillStyle = '#FFFFFF'; rrect(ctx, -12, -236, 10, 34, 3); ctx.fill(); rrect(ctx, 2, -236, 10, 34, 3); ctx.fill(); }
  // arms
  ctx.strokeStyle = coat; ctx.lineCap = 'round'; ctx.lineWidth = 26;
  ctx.beginPath(); ctx.moveTo(-52, -236); ctx.lineTo(-70, -170); ctx.lineTo(-66, -120); ctx.stroke();
  const ar = clamp(o.arm || 0), wave = Math.sin(t * 7) * 0.12 * ar;
  const hx = lerp(66, 96, ar), hy = lerp(-120, -300, ar) + wave * 60;
  ctx.beginPath(); ctx.moveTo(52, -236); ctx.lineTo(lerp(70, 88, ar), lerp(-170, -240, ar)); ctx.lineTo(hx, hy); ctx.stroke();
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(-66, -116, 13, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(hx, hy + (ar > 0.5 ? -4 : 4), 13, 0, Math.PI * 2); ctx.fill();
  // head
  const nod = (o.nod || 0) * 6;
  ctx.translate(0, nod);
  ctx.fillStyle = skin;
  rrect(ctx, -12, -280, 24, 30, 8); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -318, 50, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = o.hair || '#2B2118';
  ctx.beginPath(); ctx.arc(0, -326, 52, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath(); ctx.fill();
  if (o.hairLong) { rrect(ctx, -56, -340, 22, 96, 11); ctx.fill(); rrect(ctx, 34, -340, 22, 96, 11); ctx.fill(); }
  if (o.grey) { ctx.fillStyle = '#D9D9D9'; ctx.beginPath(); ctx.arc(-44, -330, 14, 0, Math.PI * 2); ctx.arc(44, -330, 14, 0, Math.PI * 2); ctx.fill(); }
  // face
  const bl = o.sleepy ? 0.9 : (o.blink || 0);
  ctx.fillStyle = '#1E2230';
  for (const ex of [-18, 18]) { ctx.beginPath(); ctx.ellipse(ex, -318, 6, Math.max(1, 8 * (1 - bl)), 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.strokeStyle = '#1E2230'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  const brow = o.brow || 0;
  ctx.beginPath(); ctx.moveTo(-28, -336 - brow * 6); ctx.lineTo(-10, -338 - brow * 3); ctx.moveTo(10, -338 - brow * 3); ctx.lineTo(28, -336 - brow * 6); ctx.stroke();
  if (o.glasses) { ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(-18, -318, 13, 0, Math.PI * 2); ctx.moveTo(31, -318); ctx.arc(18, -318, 13, 0, Math.PI * 2); ctx.moveTo(-5, -318); ctx.lineTo(5, -318); ctx.stroke(); }
  const talk = clamp(o.talk || 0);
  if (talk > 0.05) { ctx.fillStyle = '#7A2E2E'; ctx.beginPath(); ctx.ellipse(0, -292, 11, 3 + 9 * talk, 0, 0, Math.PI * 2); ctx.fill(); }
  else { ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, -300, 12, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,120,120,0.35)';
  ctx.beginPath(); ctx.arc(-30, -302, 8, 0, Math.PI * 2); ctx.arc(30, -302, 8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.restore();
}

// A name tag that pops above a speaker while they speak.
export function nameTag(ctx, s, x, y, p, col) {
  chip(ctx, s, x, y, 34, p, col, { maxW: 520 });
}

// Scales of justice centred at (x, y) = pivot, tilt in radians.
export function scales(ctx, x, y, s, tilt, t, left, right) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#C99A2E';
  rrect(ctx, -12, 0, 24, 330, 10); ctx.fill();
  rrect(ctx, -110, 320, 220, 34, 14); ctx.fill();
  ctx.fillStyle = '#F5C542';
  ctx.beginPath(); ctx.arc(0, -6, 24, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.rotate(tilt);
  ctx.fillStyle = '#E2B13C';
  rrect(ctx, -300, -12, 600, 24, 12); ctx.fill();
  ctx.restore();
  for (const side of [-1, 1]) {
    const px = side * 280 * Math.cos(tilt), py = side * 280 * Math.sin(tilt);
    ctx.strokeStyle = '#B88A20'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - 90, py + 170); ctx.moveTo(px, py); ctx.lineTo(px + 90, py + 170); ctx.stroke();
    ctx.fillStyle = '#F5C542';
    ctx.beginPath(); ctx.ellipse(px, py + 172, 110, 26, 0, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#E2B13C';
    ctx.beginPath(); ctx.ellipse(px, py + 172, 110, 14, 0, 0, Math.PI * 2); ctx.fill();
    const draw = side < 0 ? left : right;
    if (draw) { ctx.save(); ctx.translate(px, py + 160); draw(ctx); ctx.restore(); }
  }
  ctx.restore();
}

// A gavel pivoting on its handle's end at (x, y); the head is 200 px up the
// handle. ang = 0 points the handle straight up; strike by swinging ang.
export function gavel(ctx, x, y, s, ang) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.scale(s, s);
  ctx.fillStyle = '#8B5A2B';
  rrect(ctx, -10, -190, 20, 190, 8); ctx.fill();
  ctx.fillStyle = '#A0522D';
  rrect(ctx, -70, -240, 140, 60, 18); ctx.fill();
  ctx.fillStyle = '#F5C542';
  rrect(ctx, -76, -240, 16, 60, 6); ctx.fill();
  rrect(ctx, 60, -240, 16, 60, 6); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  rrect(ctx, -56, -234, 112, 14, 6); ctx.fill();
  ctx.restore();
}
