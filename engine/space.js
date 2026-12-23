// Space documentary kit (videos/space): a starfield you fly through, nebula
// light, glowing kinetic type and small cute space objects. Portrait 1080x1920.
// Every drawing depends only on its arguments, so frames render the same
// every time (no clock, no Math.random).
import { clamp, hash, lerp, noise1, outBack, outCubic, outExpo, win } from './core.js';

export const W = 1080, H = 1920;
export const C = {
  ink: '#04050E', navy: '#0A1030', cyan: '#3FE0FF', pink: '#FF4FD8', gold: '#FFC94A',
  orange: '#FF7A2F', violet: '#8B5CFF', green: '#3DFFA2', red: '#FF4A5E', white: '#FFFFFF',
};
export const FONT = '"Baloo 2", "Noto Sans Devanagari", sans-serif';

// 0 → overshoot → 1, never below 0 (an unclamped outBack mirrors drawings).
export const pop = (p) => (p <= 0 ? 0 : p >= 1 ? 1 : Math.max(0, outBack(p)));

// Life of an element shown from a to b: { in, out, a } with a = alpha.
export function life(t, a, b, inD = 0.3, outD = 0.25) {
  const i = win(t, a, a + inD), o = b == null ? 0 : win(t, b - outD, b);
  return { in: i, out: o, a: clamp(Math.min(i * 1.6, 1) * (1 - o)), on: t >= a && (b == null || t <= b) };
}

// ---------------------------------------------------------------- background

// Deep space gradient, tinted by `tint` ([r,g,b] 0..255) at `amt`.
export function sky(ctx, tint = [20, 26, 70], amt = 1) {
  const g = ctx.createLinearGradient(0, -200, 0, H + 200);
  const [r, gg, b] = tint;
  g.addColorStop(0, `rgb(${(4 + r * 0.25 * amt) | 0},${(5 + gg * 0.25 * amt) | 0},${(14 + b * 0.3 * amt) | 0})`);
  g.addColorStop(0.55, `rgb(${(4 + r * 0.5 * amt) | 0},${(5 + gg * 0.5 * amt) | 0},${(14 + b * 0.55 * amt) | 0})`);
  g.addColorStop(1, `rgb(${(2 + r * 0.2 * amt) | 0},${(3 + gg * 0.2 * amt) | 0},${(10 + b * 0.25 * amt) | 0})`);
  ctx.fillStyle = g;
  ctx.fillRect(-300, -300, W + 600, H + 600);
}

// Soft nebula clouds that drift. `cols` = list of css colours, `a` = strength.
export function nebula(ctx, t, cols, a = 1, seed = 0) {
  if (a <= 0) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  cols.forEach((col, i) => {
    const x = W * (0.2 + 0.6 * hash(i, seed + 3)) + Math.sin(t * 0.13 + i * 2) * 120;
    const y = H * (0.18 + 0.64 * hash(i, seed + 7)) + Math.cos(t * 0.11 + i) * 160;
    const r = 520 + 260 * hash(i, seed + 11);
    glow(ctx, x, y, r, col, 0.32 * a);
  });
  ctx.restore();
}

export function glow(ctx, x, y, r, col, a = 1) {
  if (a <= 0 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha *= clamp(a);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Stars flying past the camera. `dist` is how far we have flown (grows with
// time, faster = warp), `speed` stretches stars into streaks, `a` = alpha.
export function stars(ctx, dist, speed, a = 1, cx = W / 2, cy = H * 0.47, n = 420) {
  if (a <= 0) return;
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const ang = hash(i, 1) * Math.PI * 2;
    const z = 1 - ((hash(i, 2) + dist * (0.05 + 0.05 * hash(i, 4))) % 1); // 1 far → 0 near
    const zz = Math.max(0.04, z);
    const spread = 60 + 900 * hash(i, 3);
    const r = spread * (0.18 / zz);
    const x = cx + Math.cos(ang) * r, y = cy + Math.sin(ang) * r * 1.15;
    if (x < -100 || x > W + 100 || y < -100 || y > H + 100) continue;
    const size = (0.6 + 2.4 * hash(i, 5)) * (0.5 / zz) ** 0.6;
    const tw = 0.65 + 0.35 * Math.sin(dist * 3 + i);
    const al = a * clamp((1 - z) * 2.2) * tw;
    const hue = hash(i, 6);
    ctx.strokeStyle = ctx.fillStyle = hue < 0.12 ? `rgba(255,214,150,${al})` : hue < 0.25 ? `rgba(160,220,255,${al})` : `rgba(255,255,255,${al})`;
    const len = Math.min(320, speed * r * 0.08);
    if (len > 2) {
      ctx.lineWidth = Math.min(5, size);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - Math.cos(ang) * len, y - Math.sin(ang) * len * 1.15);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(x, y, Math.min(4, size), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// ---------------------------------------------------------------------- type

// Glowing headline. p = entry progress (0..1), mode 'slam' | 'pop' | 'stretch'.
export function title(ctx, text, x, y, size, p, o = {}) {
  if (p <= 0 || (o.alpha ?? 1) <= 0) return;
  const mode = o.mode || 'slam';
  let sx = 1, sy = 1, al = 1;
  if (mode === 'slam') { const e = outExpo(clamp(p)); sx = sy = lerp(2.4, 1, e); al = clamp(p * 3); }
  else if (mode === 'pop') { sx = sy = pop(p); }
  else if (mode === 'stretch') { const e = pop(p); sx = lerp(0.2, 1, e) * (1 + 0.35 * Math.sin(Math.PI * clamp(p))); sy = lerp(1.6, 1, outCubic(clamp(p))); }
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(o.rot || 0);
  ctx.scale(sx, sy);
  ctx.globalAlpha *= al * (o.alpha ?? 1);
  ctx.font = `800 ${size}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let w = ctx.measureText(text).width;
  if (o.maxW && w > o.maxW) { const k = o.maxW / w; ctx.scale(k, k); w = o.maxW / k; }
  const top = o.top || C.white, bot = o.color || C.cyan;
  const g = ctx.createLinearGradient(0, -size * 0.5, 0, size * 0.5);
  g.addColorStop(0, top);
  g.addColorStop(1, bot);
  ctx.lineJoin = 'round';
  // Thick dark outline and a tight glow: the letters stay crisp on any background.
  ctx.lineWidth = size * 0.2;
  ctx.strokeStyle = o.stroke || 'rgba(4,6,24,0.96)';
  ctx.shadowColor = o.glow || bot;
  ctx.shadowBlur = size * 0.22;
  ctx.strokeText(text, 0, 0);
  ctx.shadowBlur = 0;
  if (o.glitch) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(255,40,120,0.75)';
    ctx.fillText(text, -o.glitch, 0);
    ctx.fillStyle = 'rgba(40,220,255,0.75)';
    ctx.fillText(text, o.glitch, 0);
    ctx.globalCompositeOperation = 'source-over';
  }
  ctx.fillStyle = g;
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

// Plain text helper (no animation).
export function text(ctx, s, x, y, size, col = C.white, o = {}) {
  ctx.save();
  ctx.globalAlpha *= o.alpha ?? 1;
  ctx.font = `${o.weight || 700} ${size}px ${FONT}`;
  ctx.textAlign = o.align || 'center';
  ctx.textBaseline = 'middle';
  if (o.shadow !== false) { ctx.shadowColor = o.glow || 'rgba(0,0,0,0.8)'; ctx.shadowBlur = o.blur ?? 14; }
  if (o.stroke) { ctx.lineJoin = 'round'; ctx.lineWidth = o.stroke; ctx.strokeStyle = 'rgba(6,8,30,0.9)'; ctx.strokeText(s, x, y); }
  ctx.fillStyle = col;
  ctx.fillText(s, x, y);
  ctx.restore();
}

export function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Pill label with a glowing border. `mark` = optional leading symbol.
export function chip(ctx, s, x, y, p, col = C.cyan, o = {}) {
  if (p <= 0 || (o.alpha ?? 1) <= 0) return;
  const size = o.size || 52;
  ctx.save();
  ctx.font = `800 ${size}px ${FONT}`;
  const tw = ctx.measureText(s).width;
  const mw = o.mark ? size * 1.05 : 0;
  const w = tw + mw + size * 1.1, h = size * 1.55;
  const k = pop(p);
  ctx.translate(x, y);
  ctx.rotate(o.rot || 0);
  ctx.scale(k, k);
  ctx.globalAlpha *= o.alpha ?? 1;
  ctx.shadowColor = col;
  ctx.shadowBlur = 30;
  rrect(ctx, -w / 2, -h / 2, w, h, h / 2);
  ctx.fillStyle = o.fill || 'rgba(8,10,34,0.86)';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 5;
  ctx.strokeStyle = col;
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  let cx = -w / 2 + size * 0.55;
  if (o.mark) {
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(cx + size * 0.42, 0, size * 0.42, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = C.ink;
    ctx.font = `800 ${size * 0.62}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(o.mark, cx + size * 0.42, size * 0.04);
    ctx.textAlign = 'left';
    ctx.font = `800 ${size}px ${FONT}`;
    cx += mw;
  }
  ctx.fillStyle = o.color || C.white;
  ctx.fillText(s, cx, size * 0.06);
  ctx.restore();
}

// Rubber stamp (years, "सबूत"). p = entry.
export function stamp(ctx, s, x, y, size, p, col = C.gold, rot = -0.12) {
  if (p <= 0) return;
  const e = outExpo(clamp(p));
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(lerp(2.6, 1, e), lerp(2.6, 1, e));
  ctx.globalAlpha *= clamp(p * 4);
  ctx.font = `800 ${size}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const w = ctx.measureText(s).width + size * 0.8, h = size * 1.3;
  ctx.shadowColor = col;
  ctx.shadowBlur = 40;
  ctx.lineWidth = size * 0.09;
  ctx.strokeStyle = col;
  rrect(ctx, -w / 2, -h / 2, w, h, size * 0.2);
  ctx.stroke();
  ctx.fillStyle = col;
  ctx.fillText(s, 0, size * 0.06);
  ctx.restore();
}

// Expanding ring burst at a reveal.
export function ring(ctx, x, y, p, col = C.cyan, r0 = 40, r1 = 420) {
  if (p <= 0 || p >= 1) return;
  ctx.save();
  ctx.globalAlpha *= 1 - p;
  ctx.strokeStyle = col;
  ctx.shadowColor = col;
  ctx.shadowBlur = 24;
  ctx.lineWidth = 14 * (1 - p) + 2;
  ctx.beginPath();
  ctx.arc(x, y, lerp(r0, r1, outCubic(p)), 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

// Particles thrown out from (x, y). p = 0..1 of their flight.
export function burst(ctx, x, y, p, n = 60, dist = 700, seed = 0, cols = [C.gold, C.pink, C.cyan, C.white]) {
  if (p <= 0 || p >= 1) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const a = hash(i, seed + 1) * Math.PI * 2, d = dist * (0.3 + 0.7 * hash(i, seed + 2)) * outCubic(p);
    const s = (3 + 9 * hash(i, seed + 3)) * (1 - p * 0.7);
    ctx.globalAlpha = 1 - p;
    ctx.fillStyle = cols[i % cols.length];
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// Four-point sparkle star.
export function sparkle(ctx, x, y, r, a = 1, col = '#fff') {
  if (a <= 0 || r <= 0) return;
  ctx.save();
  ctx.globalAlpha *= clamp(a);
  glow(ctx, x, y, r * 2.2, col, 0.5);
  ctx.fillStyle = col;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4, rr = i % 2 ? r * 0.22 : r;
    ctx.lineTo(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// ------------------------------------------------------------------- objects

// Spiral galaxy made of dots. rot = turn angle, tint = core colour.
export function galaxy(ctx, x, y, r, rot, a = 1, o = {}) {
  if (a <= 0 || r <= 1) return;
  const arms = o.arms || 2, n = o.n || 360, seed = o.seed || 0;
  const c1 = o.c1 || [150, 200, 255], c2 = o.c2 || [255, 140, 220];
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, o.tilt ?? 0.62);
  ctx.rotate(rot);
  ctx.globalCompositeOperation = 'lighter';
  glow(ctx, 0, 0, r * 0.9, `rgba(${c2[0]},${c2[1]},${c2[2]},0.35)`, a);
  for (let i = 0; i < n; i++) {
    const f = hash(i, seed + 1);
    const arm = i % arms;
    const d = r * Math.pow(f, 0.7);
    const ang = f * 5.2 + (arm * Math.PI * 2) / arms + (hash(i, seed + 2) - 0.5) * 0.9 * (1 - f * 0.4);
    const px = Math.cos(ang) * d, py = Math.sin(ang) * d;
    const k = f;
    const col = [lerp(255, c1[0], k), lerp(240, c1[1], k), lerp(200, c1[2], k)];
    const s = (1 + 3.2 * hash(i, seed + 3)) * (r / 300) ** 0.5;
    ctx.globalAlpha = a * (0.35 + 0.65 * hash(i, seed + 4));
    ctx.fillStyle = `rgb(${col[0] | 0},${col[1] | 0},${col[2] | 0})`;
    ctx.beginPath();
    ctx.arc(px, py, s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = a;
  glow(ctx, 0, 0, r * 0.28, 'rgba(255,245,220,1)', 0.95);
  ctx.restore();
}

// Atom: nucleus + three orbits with electrons.
export function atom(ctx, x, y, r, t, a = 1, col = C.cyan) {
  if (a <= 0 || r <= 0) return;
  ctx.save();
  ctx.globalAlpha *= clamp(a);
  ctx.translate(x, y);
  for (let k = 0; k < 3; k++) {
    ctx.save();
    ctx.rotate((k * Math.PI) / 3 + t * 0.3);
    ctx.strokeStyle = col;
    ctx.shadowColor = col;
    ctx.shadowBlur = 16;
    ctx.lineWidth = Math.max(2, r * 0.035);
    ctx.beginPath();
    ctx.ellipse(0, 0, r, r * 0.36, 0, 0, Math.PI * 2);
    ctx.stroke();
    const e = t * (2.4 + k * 0.5) + k;
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(Math.cos(e) * r, Math.sin(e) * r * 0.36, r * 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ball(ctx, -r * 0.08, -r * 0.05, r * 0.14, C.red);
  ball(ctx, r * 0.09, r * 0.04, r * 0.14, '#9FB4FF');
  ctx.restore();
}

// Glossy little sphere (particles, nucleus parts).
export function ball(ctx, x, y, r, col) {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, '#fff');
  g.addColorStop(0.35, col);
  g.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// Glossy balloon with a knot and a string.
export function balloon(ctx, x, y, r, a = 1, skin = 1) {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.globalAlpha *= skin;
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, y + r * 1.05);
  ctx.bezierCurveTo(x - 30, y + r * 1.3, x + 30, y + r * 1.5, x, y + r * 1.75);
  ctx.stroke();
  ctx.fillStyle = '#2E7BFF';
  ctx.beginPath();
  ctx.moveTo(x - 16, y + r * 1.08); ctx.lineTo(x + 16, y + r * 1.08); ctx.lineTo(x, y + r * 0.98);
  ctx.fill();
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r * 1.05);
  g.addColorStop(0, 'rgba(190,230,255,0.95)');
  g.addColorStop(0.4, 'rgba(60,140,255,0.85)');
  g.addColorStop(1, 'rgba(20,40,140,0.9)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.92, r * 1.02, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.ellipse(x - r * 0.38, y - r * 0.45, r * 0.12, r * 0.24, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Round timer that empties over p = 0..1, with the seconds left inside.
export function timer(ctx, x, y, r, p, secs) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineWidth = r * 0.16;
  ctx.strokeStyle = 'rgba(255,255,255,0.15)';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  const col = p > 0.7 ? C.red : C.gold;
  ctx.strokeStyle = col;
  ctx.shadowColor = col;
  ctx.shadowBlur = 24;
  ctx.beginPath();
  ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - clamp(p)));
  ctx.stroke();
  ctx.restore();
  text(ctx, String(secs), x, y + 4, r * 0.95, C.white, { weight: 800 });
}

// Pie chart. parts = [{ v (0..1), col, p (fill 0..1) }].
export function pie(ctx, x, y, r, parts, pull = []) {
  let a0 = -Math.PI / 2;
  parts.forEach((pt, i) => {
    const span = pt.v * Math.PI * 2;
    const f = clamp(pt.p);
    if (f > 0) {
      const mid = a0 + span / 2, d = (pull[i] || 0) * 40;
      ctx.save();
      ctx.translate(Math.cos(mid) * d, Math.sin(mid) * d);
      ctx.shadowColor = pt.col;
      ctx.shadowBlur = 30;
      ctx.fillStyle = pt.col;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.arc(x, y, r * lerp(0.6, 1, outBack(f) > 0 ? Math.min(1.08, outBack(f)) : 0), a0, a0 + span * outCubic(f));
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.lineWidth = 6;
      ctx.strokeStyle = C.ink;
      ctx.stroke();
      ctx.restore();
    }
    a0 += span;
  });
}

// Little pigeon (side view), flap 0..1 opens the wing, dir = 1 faces right.
export function pigeon(ctx, x, y, s, flap = 0, dir = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s * dir, s);
  ctx.fillStyle = '#AEB6C8';
  ctx.beginPath(); ctx.ellipse(0, 0, 34, 24, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8C95AB';
  ctx.beginPath(); ctx.moveTo(-28, -4); ctx.lineTo(-56, -14); ctx.lineTo(-54, 8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7A86A0';
  ctx.beginPath(); ctx.arc(28, -20, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5FD3B6';
  ctx.beginPath(); ctx.ellipse(20, -6, 10, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#FFB13B';
  ctx.beginPath(); ctx.moveTo(42, -22); ctx.lineTo(54, -18); ctx.lineTo(42, -14); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#111';
  ctx.beginPath(); ctx.arc(32, -23, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#C5CCDA';
  ctx.save();
  ctx.translate(-2, -6);
  ctx.rotate(-flap * 1.3);
  ctx.beginPath(); ctx.ellipse(-8, -6, 26, 12, -0.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#FFB13B';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-4, 22); ctx.lineTo(-6, 32); ctx.moveTo(8, 22); ctx.lineTo(8, 32); ctx.stroke();
  ctx.restore();
}

// Half-circle speed gauge, v = 0..1.
export function gauge(ctx, x, y, r, v, a = 1) {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.lineCap = 'round';
  ctx.lineWidth = 34;
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath(); ctx.arc(x, y, r, Math.PI, 0); ctx.stroke();
  const g = ctx.createLinearGradient(x - r, 0, x + r, 0);
  g.addColorStop(0, C.green); g.addColorStop(0.5, C.gold); g.addColorStop(1, C.red);
  ctx.strokeStyle = g;
  ctx.shadowColor = C.red;
  ctx.shadowBlur = 20;
  ctx.beginPath(); ctx.arc(x, y, r, Math.PI, Math.PI + Math.PI * clamp(v)); ctx.stroke();
  ctx.shadowBlur = 0;
  const ang = Math.PI + Math.PI * clamp(v);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(ang) * r * 0.85, y + Math.sin(ang) * r * 0.85); ctx.stroke();
  ball(ctx, x, y, 24, C.gold);
  ctx.restore();
}

// Cute eye that blinks: open = 1 open, 0 shut.
export function eye(ctx, x, y, s, open) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.ellipse(0, 0, 80, 46 * Math.max(0.04, open), 0, 0, Math.PI * 2);
  ctx.fill();
  if (open > 0.25) {
    ctx.save();
    ctx.clip();
    ball(ctx, 0, 0, 34, '#3B7BFF');
    ctx.fillStyle = '#0A0A1A';
    ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(-10, -10, 7, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.strokeStyle = C.white;
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i++) {
    const ax = i * 26, ay = -44 * Math.max(0.04, open);
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax * 1.25, ay - 22); ctx.stroke();
  }
  ctx.restore();
}

// Blotchy oval "baby photo" of the early universe (CMB-style map).
export function cmbMap(ctx, x, y, w, h, a = 1) {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.beginPath();
  ctx.ellipse(x, y, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#1E3CFF';
  ctx.fill();
  ctx.clip();
  for (let i = 0; i < 260; i++) {
    const px = x + (hash(i, 51) - 0.5) * w, py = y + (hash(i, 52) - 0.5) * h;
    const v = hash(i, 53);
    const col = v < 0.3 ? '#2A6BFF' : v < 0.55 ? '#33D0FF' : v < 0.75 ? '#FFD23F' : v < 0.9 ? '#FF8A2A' : '#FF3B3B';
    ctx.fillStyle = col;
    ctx.globalAlpha = a * 0.7;
    ctx.beginPath();
    ctx.arc(px, py, 10 + 26 * hash(i, 54), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(x, y, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

// Light wave from x0 to x1 at y. lambda = wavelength in px, col = colour.
export function wave(ctx, x0, x1, y, lambda, amp, phase, col, a = 1) {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.strokeStyle = col;
  ctx.shadowColor = col;
  ctx.shadowBlur = 20;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let x = x0; x <= x1; x += 4) {
    const yy = y + Math.sin(((x - x0) / lambda) * Math.PI * 2 - phase) * amp;
    if (x === x0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
  }
  ctx.stroke();
  ctx.restore();
}

// Vertical meter (heat / density) filled to v.
export function meter(ctx, x, y, w, h, v, col, label, a = 1) {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  rrect(ctx, x - w / 2, y - h, w, h, w / 2);
  ctx.fillStyle = 'rgba(255,255,255,0.1)';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.stroke();
  const fh = (h - 12) * clamp(v);
  if (fh > 2) {
    rrect(ctx, x - w / 2 + 6, y - 6 - fh, w - 12, fh, (w - 12) / 2);
    ctx.fillStyle = col;
    ctx.shadowColor = col;
    ctx.shadowBlur = 26;
    ctx.fill();
  }
  ctx.restore();
  text(ctx, label, x, y + 52, 46, C.white, { weight: 800, alpha: a });
  if (v > 0.95) text(ctx, 'MAX', x, y - h - 36, 40, col, { weight: 800, alpha: a * clamp((v - 0.95) * 20) });
}

// Corn kernel; heat 0..1 turns it glowing red.
export function kernel(ctx, x, y, s, heat = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (heat > 0) glow(ctx, 0, 0, 90, 'rgba(255,90,40,0.9)', heat);
  const g = ctx.createRadialGradient(-10, -14, 4, 0, 0, 46);
  g.addColorStop(0, '#FFF3B0');
  g.addColorStop(0.5, heat > 0.5 ? '#FF9A3C' : '#FFC93C');
  g.addColorStop(1, heat > 0.5 ? '#C2410C' : '#D98A00');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, -48);
  ctx.bezierCurveTo(36, -40, 40, 20, 0, 46);
  ctx.bezierCurveTo(-40, 20, -36, -40, 0, -48);
  ctx.fill();
  ctx.restore();
}

// Fluffy popcorn: a cluster of cream puffs.
export function popcorn(ctx, x, y, r, a = 1, seed = 0) {
  if (a <= 0 || r <= 0) return;
  ctx.save();
  ctx.globalAlpha *= clamp(a);
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 + hash(i, seed) * 0.6, d = r * (0.35 + 0.25 * hash(i, seed + 1));
    const px = x + Math.cos(ang) * d, py = y + Math.sin(ang) * d, pr = r * (0.42 + 0.18 * hash(i, seed + 2));
    const g = ctx.createRadialGradient(px - pr * 0.3, py - pr * 0.4, pr * 0.1, px, py, pr);
    g.addColorStop(0, '#FFFFFF');
    g.addColorStop(0.7, '#FFF4D6');
    g.addColorStop(1, '#E9C98A');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#FFFDF5';
  ctx.beginPath();
  ctx.arc(x, y, r * 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#E8A33A';
  ctx.beginPath();
  ctx.ellipse(x + r * 0.1, y + r * 0.42, r * 0.16, r * 0.1, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// See-through glowing hand, palm facing right (it pushes to the right).
export function ghostHand(ctx, x, y, s, a = 1) {
  if (a <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.globalAlpha *= clamp(a);
  ctx.fillStyle = 'rgba(170,120,255,0.35)';
  ctx.strokeStyle = '#C9A8FF';
  ctx.shadowColor = '#B04CFF';
  ctx.shadowBlur = 40;
  ctx.lineWidth = 6;
  rrect(ctx, -110, -130, 200, 260, 70);
  ctx.fill(); ctx.stroke();
  [[-95, 'f'], [-35, 'f'], [25, 'f'], [80, 'f']].forEach(([fy], i) => {
    rrect(ctx, 60, fy - 22 + (i === 3 ? 10 : 0), 120 - (i === 3 ? 30 : 0), 48, 24);
    ctx.fill(); ctx.stroke();
  });
  rrect(ctx, -40, -190, 48, 110, 24);
  ctx.fill(); ctx.stroke();
  ctx.restore();
}

// Elliptical galaxy: a smooth egg of old, golden stars.
export function ellipGal(ctx, x, y, r, rot, a = 1, seed = 0) {
  if (a <= 0 || r <= 1) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(1, 0.68);
  ctx.globalCompositeOperation = 'lighter';
  glow(ctx, 0, 0, r * 1.15, 'rgba(255,190,110,0.55)', a);
  glow(ctx, 0, 0, r * 0.55, 'rgba(255,235,190,0.9)', a);
  for (let i = 0; i < 260; i++) {
    const d = r * Math.pow(hash(i, seed + 1), 1.6), ang = hash(i, seed + 2) * Math.PI * 2;
    ctx.globalAlpha = a * (0.3 + 0.6 * hash(i, seed + 3));
    ctx.fillStyle = hash(i, seed + 4) < 0.5 ? '#FFD9A0' : '#FFB070';
    ctx.beginPath();
    ctx.arc(Math.cos(ang) * d, Math.sin(ang) * d, 1.2 + 2.2 * hash(i, seed + 5), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// Irregular galaxy: lumpy clumps of blue young stars and pink gas, no shape.
export function irregGal(ctx, x, y, r, t, a = 1, seed = 0) {
  if (a <= 0 || r <= 1) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let c = 0; c < 6; c++) {
    const cx = x + (hash(c, seed + 11) - 0.5) * r * 1.4 + Math.sin(t * 0.8 + c) * 8, cy = y + (hash(c, seed + 12) - 0.5) * r + Math.cos(t * 0.7 + c) * 8;
    glow(ctx, cx, cy, r * (0.25 + 0.2 * hash(c, seed + 13)), c % 2 ? 'rgba(255,90,200,0.6)' : 'rgba(90,170,255,0.7)', a);
    for (let i = 0; i < 40; i++) {
      const d = r * 0.3 * hash(i + c * 50, seed + 14), ang = hash(i + c * 50, seed + 15) * Math.PI * 2;
      ctx.globalAlpha = a * (0.4 + 0.6 * hash(i, seed + 16));
      ctx.fillStyle = hash(i + c, seed + 17) < 0.6 ? '#BFE2FF' : '#FFFFFF';
      ctx.beginPath();
      ctx.arc(cx + Math.cos(ang) * d, cy + Math.sin(ang) * d, 1.2 + 2 * hash(i, seed + 18), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// Lenticular galaxy: a flat bright disc with a bulge and no arms.
export function lentiGal(ctx, x, y, r, a = 1) {
  if (a <= 0 || r <= 1) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.18);
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = a;
  ctx.save();
  ctx.scale(1, 0.22);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, 'rgba(255,240,210,0.95)');
  g.addColorStop(0.5, 'rgba(220,200,255,0.5)');
  g.addColorStop(1, 'rgba(120,120,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  glow(ctx, 0, 0, r * 0.32, 'rgba(255,240,200,1)', 1);
  ctx.restore();
}

// Black hole: a dark heart with a hot, spinning ring of light around it.
export function blackHole(ctx, x, y, r, t, a = 1) {
  if (a <= 0 || r <= 1) return;
  ctx.save();
  ctx.globalAlpha *= clamp(a);
  glow(ctx, x, y, r * 3.2, 'rgba(255,140,40,0.55)', 1);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 0.38);
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 90; i++) {
    const ang = (i / 90) * Math.PI * 2 + t * 1.6, d = r * (1.35 + 0.6 * hash(i, 61));
    ctx.fillStyle = hash(i, 62) < 0.5 ? '#FFB347' : '#FFF1C2';
    ctx.globalAlpha = 0.5 + 0.5 * hash(i, 63);
    ctx.beginPath(); ctx.arc(Math.cos(ang) * d, Math.sin(ang) * d, 5 + 6 * hash(i, 64), 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = '#FFD27A';
  ctx.shadowColor = '#FF9A2A';
  ctx.shadowBlur = 40;
  ctx.lineWidth = r * 0.12;
  ctx.beginPath(); ctx.arc(x, y, r * 1.05, 0, Math.PI * 2); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#000';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// A cute little dinosaur (side view), walking with phase `step`.
export function dino(ctx, x, y, s, step = 0, col = '#5FD38D') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = col;
  ctx.beginPath(); ctx.ellipse(0, 0, 70, 44, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-60, -10); ctx.quadraticCurveTo(-130, -20, -150, 10); ctx.quadraticCurveTo(-110, 10, -60, 20); ctx.fill();
  ctx.beginPath(); ctx.moveTo(40, -20); ctx.quadraticCurveTo(70, -90, 100, -100); ctx.lineTo(120, -80); ctx.quadraticCurveTo(80, -60, 64, 0); ctx.fill();
  ctx.beginPath(); ctx.ellipse(112, -96, 30, 20, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#123'; ctx.beginPath(); ctx.arc(120, -102, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3FA96B';
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-40 + i * 22, -40); ctx.lineTo(-30 + i * 22, -62); ctx.lineTo(-20 + i * 22, -40); ctx.fill(); }
  ctx.fillStyle = col;
  [[-30, 0], [30, Math.PI]].forEach(([lx, ph]) => {
    const sw = Math.sin(step * Math.PI * 2 + ph) * 12;
    ctx.fillRect(lx - 12 + sw, 30, 24, 40);
  });
  ctx.restore();
}

// Cosmic web: glowing threads between knots of galaxies (superclusters).
export function cosmicWeb(ctx, cx, cy, r, t, a = 1, seed = 0) {
  if (a <= 0) return;
  const nodes = [];
  for (let i = 0; i < 26; i++) {
    const ang = hash(i, seed + 71) * Math.PI * 2, d = r * Math.sqrt(hash(i, seed + 72));
    nodes.push([cx + Math.cos(ang) * d + Math.sin(t * 0.4 + i) * 6, cy + Math.sin(ang) * d * 1.2 + Math.cos(t * 0.3 + i) * 6]);
  }
  ctx.save();
  ctx.globalAlpha *= clamp(a);
  ctx.strokeStyle = 'rgba(140,170,255,0.45)';
  ctx.shadowColor = '#8B5CFF';
  ctx.shadowBlur = 14;
  ctx.lineWidth = 3;
  nodes.forEach(([x, y], i) => {
    nodes.forEach(([x2, y2], j) => {
      if (j <= i || Math.hypot(x - x2, y - y2) > r * 0.42) return;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke();
    });
  });
  ctx.shadowBlur = 0;
  nodes.forEach(([x, y], i) => glow(ctx, x, y, 22 + 26 * hash(i, seed + 73), i % 3 ? 'rgba(200,180,255,0.9)' : 'rgba(255,200,240,0.9)', 1));
  ctx.restore();
}

// ---------------------------------------------------------- Solar System kit

const PLANET = {
  mercury: { base: '#9C9690', bands: ['#B5AEA6', '#857F79'], craters: true },
  venus: { base: '#E9C98A', bands: ['#F2DCA8', '#D9B36E', '#EFD49A'] },
  earth: { base: '#2E7BFF', land: '#3DBE6E', clouds: true },
  mars: { base: '#D2603A', bands: ['#B84A2A', '#E0784E'], cap: true },
  jupiter: { base: '#D9B48A', bands: ['#EBD3B0', '#B98455', '#F0DEC2', '#A9714A', '#E6C9A0'], spot: true },
  saturn: { base: '#E6CF95', bands: ['#F0E0B0', '#D4B878', '#EBD7A2'], ring: true },
  uranus: { base: '#8FE3EA', bands: ['#A6EEF2', '#7DD3DD'], ring: 'thin' },
  neptune: { base: '#3A64F0', bands: ['#4F78FF', '#2C4FD0'], darkSpot: true },
  pluto: { base: '#D8BFA0', heart: true },
  ganymede: { base: '#A8998A', bands: ['#B9AC9C', '#8E8174'], craters: true },
};

// A planet, drawn flat with shading. `spin` scrolls its bands and land.
export function planet(ctx, x, y, r, kind, spin = 0, a = 1, o = {}) {
  if (a <= 0 || r <= 0.5) return;
  const P = PLANET[kind];
  const ringTilt = o.ringTilt ?? -0.25, ringRot = o.ringRot ?? 0;
  const drawRing = (front) => {
    if (!P.ring) return;
    ctx.save();
    ctx.translate(x, y); ctx.rotate(ringRot + ringTilt);
    ctx.beginPath();
    if (front) ctx.rect(-r * 3, 0, r * 6, r * 3); else ctx.rect(-r * 3, -r * 3, r * 6, r * 3);
    ctx.clip();
    const thin = P.ring === 'thin';
    for (let i = 0; i < (thin ? 2 : 5); i++) {
      ctx.strokeStyle = thin ? 'rgba(200,240,245,0.55)' : ['#F2E3B8', '#D9C08A', '#C9A86A', '#EBD8A8', '#B8975E'][i];
      ctx.lineWidth = r * (thin ? 0.04 : 0.11);
      ctx.beginPath(); ctx.ellipse(0, 0, r * (1.45 + i * 0.16), r * (1.45 + i * 0.16) * 0.28, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  };
  ctx.save();
  ctx.globalAlpha *= clamp(a);
  drawRing(false);
  glow(ctx, x, y, r * 1.6, 'rgba(160,190,255,0.25)', 1);
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = P.base; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  if (P.bands) P.bands.forEach((col, i) => {
    ctx.fillStyle = col;
    const by = y - r + (i + 0.5) * (2 * r / P.bands.length);
    ctx.beginPath(); ctx.ellipse(x + Math.sin(spin + i) * r * 0.05, by, r * 1.2, r * 0.09 + r * 0.05 * hash(i, 7), 0, 0, Math.PI * 2); ctx.fill();
  });
  if (P.land) for (let i = 0; i < 5; i++) {
    const lx = x + (((hash(i, 21) * 2 - 1) * r + spin * r * 0.4) % (2.4 * r) + 2.4 * r) % (2.4 * r) - 1.2 * r;
    ctx.fillStyle = P.land;
    ctx.beginPath(); ctx.ellipse(lx, y + (hash(i, 22) - 0.5) * r * 1.2, r * (0.22 + 0.18 * hash(i, 23)), r * (0.14 + 0.12 * hash(i, 24)), hash(i, 25) * 3, 0, Math.PI * 2); ctx.fill();
  }
  if (P.clouds) { ctx.fillStyle = 'rgba(255,255,255,0.7)'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(x + Math.sin(spin * 0.7 + i * 2) * r * 0.6, y + (hash(i, 31) - 0.5) * r * 1.4, r * 0.35, r * 0.06, 0.2, 0, Math.PI * 2); ctx.fill(); } }
  if (P.craters) for (let i = 0; i < 7; i++) { ctx.fillStyle = 'rgba(70,64,60,0.45)'; ctx.beginPath(); ctx.arc(x + (hash(i, 41) - 0.5) * r * 1.5, y + (hash(i, 42) - 0.5) * r * 1.5, r * (0.07 + 0.1 * hash(i, 43)), 0, Math.PI * 2); ctx.fill(); }
  if (P.cap) { ctx.fillStyle = '#F4F8FF'; ctx.beginPath(); ctx.ellipse(x, y - r * 0.95, r * 0.45, r * 0.18, 0, 0, Math.PI * 2); ctx.fill(); }
  if (P.spot) { ctx.fillStyle = '#C0452E'; ctx.beginPath(); ctx.ellipse(x + r * 0.3 + Math.sin(spin) * r * 0.1, y + r * 0.35, r * 0.2, r * 0.11, 0, 0, Math.PI * 2); ctx.fill(); }
  if (P.darkSpot) { ctx.fillStyle = '#1E2F8A'; ctx.beginPath(); ctx.ellipse(x - r * 0.25, y - r * 0.2, r * 0.18, r * 0.1, 0, 0, Math.PI * 2); ctx.fill(); }
  if (P.heart) { ctx.fillStyle = '#F4EDE2'; ctx.beginPath(); ctx.arc(x + r * 0.1, y + r * 0.1, r * 0.22, 0, Math.PI * 2); ctx.arc(x + r * 0.36, y + r * 0.1, r * 0.22, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - r * 0.1, y + r * 0.18); ctx.lineTo(x + r * 0.23, y + r * 0.6); ctx.lineTo(x + r * 0.56, y + r * 0.18); ctx.fill(); }
  // shading: lit from the upper left
  const sh = ctx.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.15, x, y, r * 1.05);
  sh.addColorStop(0, 'rgba(255,255,255,0.28)'); sh.addColorStop(0.55, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,20,0.6)');
  ctx.fillStyle = sh; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
  drawRing(true);
  ctx.restore();
}

// The Sun: a glowing ball with a flickering corona.
export function sun(ctx, x, y, r, t, a = 1) {
  if (a <= 0 || r <= 0) return;
  ctx.save();
  ctx.globalAlpha *= clamp(a);
  glow(ctx, x, y, r * 3.2, 'rgba(255,160,40,0.55)', 1);
  ctx.save(); ctx.translate(x, y); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 24; i++) {
    const ang = (i / 24) * Math.PI * 2 + t * 0.15, len = r * (1.15 + 0.18 * noise1(t * 2 + i, 5));
    ctx.fillStyle = 'rgba(255,190,70,0.35)';
    ctx.beginPath(); ctx.moveTo(Math.cos(ang - 0.12) * r, Math.sin(ang - 0.12) * r); ctx.lineTo(Math.cos(ang) * len, Math.sin(ang) * len); ctx.lineTo(Math.cos(ang + 0.12) * r, Math.sin(ang + 0.12) * r); ctx.fill();
  }
  ctx.restore();
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
  g.addColorStop(0, '#FFF6C8'); g.addColorStop(0.5, '#FFC23A'); g.addColorStop(1, '#F27A12');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// A little gold crown (the head of the family).
export function crown(ctx, x, y, s, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#FFD24A'; ctx.strokeStyle = '#B07A10'; ctx.lineWidth = 4; ctx.shadowColor = '#FFD24A'; ctx.shadowBlur = 20;
  ctx.beginPath(); ctx.moveTo(-60, 30); ctx.lineTo(-70, -30); ctx.lineTo(-35, 0); ctx.lineTo(0, -45); ctx.lineTo(35, 0); ctx.lineTo(70, -30); ctx.lineTo(60, 30); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.shadowBlur = 0;
  [[-35, 12, '#FF4A5E'], [0, 8, '#3FE0FF'], [35, 12, '#3DFFA2']].forEach(([gx, gy, col]) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(gx, gy, 8, 0, Math.PI * 2); ctx.fill(); });
  ctx.restore();
}

// Wobbly noise for jitter (shake, tremble).
export const jit = (t, s = 0) => noise1(t * 18, s) - 0.5;

// ------------------------------------------------- scene backgrounds (Ep 6+)
// So each section of an episode has its own world behind the action, not
// the same starfield every time. All are dim layers drawn under the scene.

// A giant planet's edge filling part of the frame, its bands flowing sideways.
export function gasLimb(ctx, t, o = {}) {
  const { cx = W * 0.5, cy = H + 1350, r = 1900, a = 1, bands = ['#C98A55', '#EBD3B0', '#A9714A', '#F0DEC2', '#B98455', '#E6C9A0'], speed = 40, spot = null } = o;
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= clamp(a);
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = bands[0]; ctx.fillRect(-300, cy - r, W + 600, r * 2);
  const bw = 70;
  for (let i = 0; i < 40; i++) {
    const y = cy - r + i * bw;
    if (y > H + 100) break;
    if (y < -200) continue;
    ctx.fillStyle = bands[i % bands.length];
    ctx.beginPath();
    ctx.moveTo(-300, y);
    for (let x = -300; x <= W + 300; x += 40) ctx.lineTo(x, y + Math.sin((x + t * speed * (i % 2 ? 1 : -0.7)) / 90 + i) * 12);
    ctx.lineTo(W + 300, y + bw * (0.5 + 0.4 * hash(i, 91)));
    for (let x = W + 300; x >= -300; x -= 40) ctx.lineTo(x, y + bw * (0.5 + 0.4 * hash(i, 91)) + Math.sin((x - t * speed) / 70 + i * 2) * 10);
    ctx.fill();
  }
  if (spot) { ctx.fillStyle = '#C0452E'; ctx.beginPath(); ctx.ellipse(spot[0] + Math.sin(t * 0.3) * 20, spot[1], 170, 90, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#E07A55'; ctx.beginPath(); ctx.ellipse(spot[0] + Math.sin(t * 0.3) * 20, spot[1], 100, 50, 0, 0, Math.PI * 2); ctx.fill(); }
  const sh = ctx.createRadialGradient(cx, cy, r * 0.75, cx, cy, r);
  sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(255,240,210,0.35)');
  ctx.fillStyle = sh; ctx.fillRect(-300, cy - r, W + 600, r * 2);
  ctx.restore();
  glow(ctx, cx, cy - r, 600, 'rgba(255,200,140,0.18)', a);
}

// Giant tilted rings sweeping across the background, with glinting chunks.
export function ringSweep(ctx, t, o = {}) {
  const { cx = W * 0.5, cy = H * 0.62, rx = 1500, ry = 330, rot = -0.32, a = 1 } = o;
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= clamp(a);
  ctx.translate(cx, cy); ctx.rotate(rot);
  const cols = ['rgba(242,227,184,0.5)', 'rgba(217,192,138,0.42)', 'rgba(201,168,106,0.36)', 'rgba(235,216,168,0.45)', 'rgba(184,151,94,0.3)'];
  cols.forEach((c, i) => { ctx.strokeStyle = c; ctx.lineWidth = 36 - i * 4; ctx.beginPath(); ctx.ellipse(0, 0, rx * (0.78 + i * 0.06), ry * (0.78 + i * 0.06), 0, 0, Math.PI * 2); ctx.stroke(); });
  for (let i = 0; i < 90; i++) {
    const k = 0.76 + 0.3 * hash(i, 71), ang = hash(i, 72) * Math.PI * 2 + t * (0.05 + 0.04 * hash(i, 73));
    const x = Math.cos(ang) * rx * k, y = Math.sin(ang) * ry * k;
    const tw = 0.5 + 0.5 * Math.sin(t * 3 + i);
    ctx.fillStyle = `rgba(255,250,235,${0.5 * tw})`;
    ctx.beginPath(); ctx.arc(x, y, 2 + 3 * hash(i, 74), 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// Ice crystals drifting down slowly, for the cold outer planets.
export function frost(ctx, t, a = 1, col = '200,240,255', n = 46) {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= clamp(a);
  ctx.strokeStyle = `rgba(${col},0.7)`; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const s = 6 + 14 * hash(i, 81), sp = 30 + 50 * hash(i, 82);
    const x = ((hash(i, 83) * (W + 200) + t * 18 * (hash(i, 84) - 0.3)) % (W + 200) + W + 200) % (W + 200) - 100;
    const y = ((hash(i, 85) * (H + 200) + t * sp) % (H + 200)) - 100;
    ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.4 * (hash(i, 86) - 0.5) + i);
    ctx.globalAlpha *= 0.35 + 0.4 * hash(i, 87);
    ctx.lineWidth = Math.max(1.5, s * 0.12);
    for (let k = 0; k < 3; k++) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(-s, 0); ctx.lineTo(s, 0); ctx.stroke(); }
    ctx.restore();
  }
  ctx.restore();
}

// Fast wind streaks racing across the frame (Neptune).
export function windStreaks(ctx, t, a = 1, col = '170,200,255', n = 34) {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= clamp(a);
  ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const sp = 900 + 900 * hash(i, 51), len = 160 + 380 * hash(i, 52);
    const x = ((hash(i, 53) * (W + 1200) + t * sp) % (W + 1200)) - 600;
    const y = 120 + (H - 240) * hash(i, 54) + Math.sin(t * 2 + i) * 18;
    const g = ctx.createLinearGradient(x - len, y, x, y);
    g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},0.55)`);
    ctx.strokeStyle = g; ctx.lineWidth = 2 + 5 * hash(i, 55);
    ctx.beginPath(); ctx.moveTo(x - len, y); ctx.quadraticCurveTo(x - len / 2, y - 14, x, y); ctx.stroke();
  }
  ctx.restore();
}

// One lumpy space rock (asteroid), lit from the upper left.
export function rock(ctx, x, y, r, rot = 0, seed = 0, col = '#8A8580', a = 1) {
  if (a <= 0 || r <= 0.5) return;
  ctx.save();
  ctx.globalAlpha *= clamp(a);
  ctx.translate(x, y); ctx.rotate(rot);
  ctx.beginPath();
  for (let i = 0; i < 11; i++) {
    const ang = (i / 11) * Math.PI * 2, rr = r * (0.72 + 0.32 * hash(i, seed + 61));
    i ? ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr) : ctx.moveTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
  }
  ctx.closePath();
  ctx.fillStyle = col; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc((hash(i, seed + 62) - 0.5) * r, (hash(i, seed + 63) - 0.5) * r, r * (0.12 + 0.12 * hash(i, seed + 64)), 0, Math.PI * 2); ctx.fill(); }
  const sh = ctx.createLinearGradient(-r, -r, r, r);
  sh.addColorStop(0, 'rgba(255,255,255,0.25)'); sh.addColorStop(0.6, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,0.5)');
  ctx.fillStyle = sh; ctx.fillRect(-r * 1.2, -r * 1.2, r * 2.4, r * 2.4);
  ctx.restore();
  ctx.restore();
}

// A drifting field of tumbling rocks in two depths.
export function rockField(ctx, t, a = 1, seed = 0, n = 26) {
  if (a <= 0) return;
  for (let i = 0; i < n; i++) {
    const far = i % 2 === 0, sp = far ? 25 : 60;
    const x = ((hash(i, seed + 41) * (W + 400) - t * sp * (0.6 + hash(i, seed + 42))) % (W + 400) + W + 400) % (W + 400) - 200;
    const y = H * hash(i, seed + 43) + Math.sin(t * 0.4 + i) * 20;
    rock(ctx, x, y, (far ? 10 : 22) + (far ? 14 : 40) * hash(i, seed + 44), t * (hash(i, seed + 45) - 0.5), i + seed, far ? '#4E4B58' : '#76717A', a * (far ? 0.45 : 0.7));
  }
}

// A comet: a dirty snowball with a glowing tail pointing along `ang`
// (the tail always points away from the Sun).
export function comet(ctx, x, y, r, ang, len, t, a = 1) {
  if (a <= 0 || r <= 0) return;
  ctx.save();
  ctx.globalAlpha *= clamp(a);
  ctx.globalCompositeOperation = 'lighter';
  const tx = Math.cos(ang), ty = Math.sin(ang), nx = -ty, ny = tx;
  for (let k = 0; k < 3; k++) {
    const spread = r * (2.2 + k * 1.4), L = len * (1 - k * 0.18);
    const g = ctx.createLinearGradient(x, y, x + tx * L, y + ty * L);
    g.addColorStop(0, k === 2 ? 'rgba(120,200,255,0.55)' : 'rgba(220,240,255,0.5)'); g.addColorStop(1, 'rgba(120,180,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x + nx * r * 0.9, y + ny * r * 0.9);
    ctx.quadraticCurveTo(x + tx * L * 0.5 + nx * spread * 0.8, y + ty * L * 0.5 + ny * spread * 0.8, x + tx * L + nx * spread * (k === 1 ? 1.4 : 0.6), y + ty * L + ny * spread * (k === 1 ? 1.4 : 0.6));
    ctx.lineTo(x + tx * L - nx * spread * 0.6, y + ty * L - ny * spread * 0.6);
    ctx.quadraticCurveTo(x + tx * L * 0.5 - nx * spread * 0.5, y + ty * L * 0.5 - ny * spread * 0.5, x - nx * r * 0.9, y - ny * r * 0.9);
    ctx.fill();
  }
  for (let i = 0; i < 14; i++) {
    const p = ((t * 0.7 + hash(i, 33)) % 1);
    ctx.fillStyle = `rgba(230,245,255,${0.6 * (1 - p)})`;
    ctx.beginPath(); ctx.arc(x + tx * len * p + nx * (hash(i, 34) - 0.5) * r * 3 * p, y + ty * len * p + ny * (hash(i, 34) - 0.5) * r * 3 * p, 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
  glow(ctx, x, y, r * 3, 'rgba(200,235,255,0.8)', 1);
  rock(ctx, x, y, r, t * 0.5, 7, '#C9D3E0', 1);
  ctx.restore();
}

// Embers rising from a red glow (volcanic young Earth).
export function embers(ctx, t, a = 1, n = 50) {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= clamp(a);
  const g = ctx.createLinearGradient(0, H * 0.55, 0, H + 200);
  g.addColorStop(0, 'rgba(255,80,20,0)'); g.addColorStop(1, 'rgba(255,90,30,0.45)');
  ctx.fillStyle = g; ctx.fillRect(-300, H * 0.55, W + 600, H);
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const p = (t * (0.08 + 0.1 * hash(i, 21)) + hash(i, 22)) % 1;
    const x = W * hash(i, 23) + Math.sin(t * 1.5 + i) * 40, y = H + 60 - p * (H + 200);
    ctx.fillStyle = `rgba(255,${(150 + 80 * hash(i, 24)) | 0},60,${0.8 * (1 - p)})`;
    ctx.beginPath(); ctx.arc(x, y, 2 + 4 * hash(i, 25), 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// Thick orange haze drifting in layers (Titan's air).
export function haze(ctx, t, a = 1, col = '230,140,60') {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= clamp(a);
  for (let i = 0; i < 6; i++) {
    const y = H * (0.15 + 0.14 * i) + Math.sin(t * 0.3 + i) * 40;
    const g = ctx.createLinearGradient(0, y - 160, 0, y + 160);
    g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(0.5, `rgba(${col},0.16)`); g.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = g; ctx.fillRect(-300 + Math.sin(t * 0.2 + i) * 80, y - 160, W + 600, 320);
  }
  ctx.restore();
}
