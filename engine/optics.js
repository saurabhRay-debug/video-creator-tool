// "Neon Optics Lab" kit for the Light series (videos/light-ch9). Portrait
// 1080x1920, built on the space kit's type and glow helpers. Glowing rays
// with photon dots that never stop marching, chrome mirrors, flat full-body
// people. Every drawing depends only on its arguments and `t` (no clock, no
// Math.random), so frames render the same every time.
import { clamp, hash, lerp, noise1, outCubic, win } from './core.js';
import * as S from './space.js';

export { W, H, C, life, pop, glow, title, text, chip, ring, burst, sparkle, sun, planet, wave, stars, ball, rrect, eye } from './space.js';
const { W, H, C } = S;
const TAU = Math.PI * 2;

// Everything (type, people, objects, effects) stays between y 384 and 1536:
// the top 20 % and the bottom 20 % of the frame stay empty (owner, 2026-10-29).
export const SAFE_TOP = 384, SAFE_BOT = 1536;
export const bandA = (y) => clamp((y - SAFE_TOP) / 90) * clamp((SAFE_BOT - y) / 90);

// ---------------------------------------------------------------- background

// Lab night: navy gradient tinted by `tint`, a faint grid that slides, light motes.
export function bg(ctx, t, tint = [20, 30, 90], grid = 1) {
  S.sky(ctx, tint, 1);
  if (grid > 0) {
    ctx.save();
    ctx.globalAlpha = 0.07 * grid;
    ctx.strokeStyle = '#8FD8FF';
    ctx.lineWidth = 2;
    const off = (t * 18) % 90;
    // the background (and its grid) always fills the whole frame: no bands or boxes
    for (let x = -90 + off; x < W + 90; x += 90) { ctx.beginPath(); ctx.moveTo(x, -200); ctx.lineTo(x, H + 200); ctx.stroke(); }
    for (let y = -90 + off * 0.5; y < H + 90; y += 90) { ctx.beginPath(); ctx.moveTo(-200, y); ctx.lineTo(W + 200, y); ctx.stroke(); }
    ctx.restore();
  }
  motes(ctx, t, 0.8);
}

// Drifting specks of light: something always moves in every corner.
export function motes(ctx, t, a = 1, n = 60) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const x = ((hash(i, 51) * W + t * (8 + 20 * hash(i, 52))) % (W + 80)) - 40;
    const y = ((hash(i, 53) * H - t * (12 + 30 * hash(i, 54))) % H + H) % H;
    const tw = 0.4 + 0.6 * noise1(t * 1.5 + i, 55);
    ctx.globalAlpha = a * 0.5 * tw * bandA(y);
    ctx.fillStyle = hash(i, 56) < 0.3 ? '#FFE08A' : '#9FE8FF';
    ctx.beginPath(); ctx.arc(x, y, 1.5 + 2.5 * hash(i, 57), 0, TAU); ctx.fill();
  }
  ctx.restore();
}

// ---------------------------------------------------------------------- rays

// A ray along `pts` ([[x,y],…]) drawn up to fraction `p` of its length: a soft
// glow, a bright core, photon dots marching along it and optional arrowheads.
export function ray(ctx, pts, p, t, col = '#FFE27A', o = {}) {
  if (p <= 0 || (o.alpha ?? 1) <= 0) return;
  const segs = [];
  let L = 0;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    const l = Math.hypot(x1 - x0, y1 - y0);
    segs.push({ x0, y0, x1, y1, l, a: L });
    L += l;
  }
  const end = L * clamp(p);
  const at = (d) => {
    for (const s of segs) if (d <= s.a + s.l) { const k = (d - s.a) / s.l; return [lerp(s.x0, s.x1, k), lerp(s.y0, s.y1, k), Math.atan2(s.y1 - s.y0, s.x1 - s.x0)]; }
    const s = segs.at(-1); return [s.x1, s.y1, Math.atan2(s.y1 - s.y0, s.x1 - s.x0)];
  };
  const path = () => {
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (const s of segs) {
      if (end >= s.a + s.l) ctx.lineTo(s.x1, s.y1);
      else { const [x, y] = at(end); ctx.lineTo(x, y); break; }
    }
  };
  const w = o.w || 8;
  ctx.save();
  ctx.globalAlpha *= o.alpha ?? 1;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (o.dash) { ctx.setLineDash(o.dash); ctx.lineDashOffset = -t * 60; }
  ctx.strokeStyle = col; ctx.shadowColor = col; ctx.shadowBlur = w * 3;
  ctx.globalAlpha *= 0.45; ctx.lineWidth = w * 2.6; path(); ctx.stroke();
  ctx.globalAlpha /= 0.45; ctx.lineWidth = w; path(); ctx.stroke();
  ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = w * 0.35; path(); ctx.stroke();
  ctx.setLineDash([]);
  if (o.dots !== false) {
    const gap = o.gap || 70, sp = o.speed ?? 260;
    ctx.globalCompositeOperation = 'lighter';
    for (let d = ((t * sp) % gap); d < end; d += gap) {
      const [x, y] = at(d);
      S.glow(ctx, x, y, w * 2.4, col, 0.9);
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(x, y, w * 0.55, 0, TAU); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  if (o.arrow) for (const s of segs) {
    const m = s.a + s.l * (o.arrowAt ?? 0.5);
    if (m > end) continue;
    const [x, y, ang] = at(m), k = w * 2.6;
    ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(ang) * k, y + Math.sin(ang) * k);
    ctx.lineTo(x + Math.cos(ang + 2.5) * k, y + Math.sin(ang + 2.5) * k);
    ctx.lineTo(x + Math.cos(ang - 2.5) * k, y + Math.sin(ang - 2.5) * k);
    ctx.fill();
  }
  ctx.restore();
}

// The hero photon: a white-hot head with a chromatic comet tail along `trail`
// (newest point first).
export function photon(ctx, x, y, r, trail = [], a = 1) {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  [['#FF4FD8', -4], ['#3FE0FF', 4], ['#FFC94A', 0]].forEach(([col, off]) => {
    for (let i = 1; i < trail.length; i++) {
      const k = 1 - i / trail.length;
      ctx.strokeStyle = col; ctx.globalAlpha = a * 0.55 * k; ctx.lineWidth = r * 1.4 * k + 1;
      ctx.beginPath(); ctx.moveTo(trail[i - 1][0] + off * k, trail[i - 1][1] + off * k); ctx.lineTo(trail[i][0] + off * k, trail[i][1] + off * k); ctx.stroke();
    }
  });
  ctx.globalAlpha = a;
  S.glow(ctx, x, y, r * 6, 'rgba(255,240,200,0.9)', 1);
  S.glow(ctx, x, y, r * 2.4, '#FFFFFF', 1);
  ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  ctx.restore();
}

// Light-speed streaks flying out from (cx, cy). `k` = strength.
export function streaks(ctx, t, k, cx = W / 2, cy = H / 2, n = 70, inward = false) {
  if (k <= 0) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const ang = hash(i, 61) * TAU;
    let ph = (t * (1.2 + 1.5 * hash(i, 62)) + hash(i, 63)) % 1;
    if (inward) ph = 1 - ph;
    const r0 = 80 + ph * 900, len = 60 + 200 * ph * k;
    const ya = bandA(cy + Math.sin(ang) * (r0 + len)) * bandA(cy + Math.sin(ang) * r0);
    if (ya <= 0) continue;
    ctx.strokeStyle = ['#9FE8FF', '#FFFFFF', '#FFD98A', '#FFA6EC'][i % 4];
    ctx.globalAlpha = k * 0.7 * Math.sin(Math.PI * ph) * ya;
    ctx.lineWidth = 2 + 4 * hash(i, 64);
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
    ctx.lineTo(cx + Math.cos(ang) * (r0 + len), cy + Math.sin(ang) * (r0 + len));
    ctx.stroke();
  }
  ctx.restore();
}

// A rainbow fan of light beams turning around (x, y).
export function rainbowFan(ctx, x, y, r, t, a = 1) {
  if (a <= 0) return;
  const cols = ['#FF4A5E', '#FF8A2A', '#FFD93B', '#3DFFA2', '#3FE0FF', '#5B6CFF', '#B05BFF'];
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 21; i++) {
    const ang = (i / 21) * TAU + t * 0.35;
    ctx.globalAlpha = a * 0.28;
    ctx.fillStyle = cols[i % 7];
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang - 0.06) * r, y + Math.sin(ang - 0.06) * r);
    ctx.lineTo(x + Math.cos(ang + 0.06) * r, y + Math.sin(ang + 0.06) * r);
    ctx.fill();
  }
  ctx.restore();
}

// ------------------------------------------------------------------- objects

// Earth with a neon wireframe that spins over it.
export function wireEarth(ctx, x, y, r, t, a = 1) {
  if (a <= 0 || r <= 1) return;
  S.glow(ctx, x, y, r * 1.8, 'rgba(60,160,255,0.45)', a);
  S.planet(ctx, x, y, r, 'earth', t * 0.8, a);
  ctx.save();
  ctx.globalAlpha *= a * 0.75;
  ctx.strokeStyle = '#7FF0FF'; ctx.shadowColor = '#3FE0FF'; ctx.shadowBlur = 10; ctx.lineWidth = Math.max(1.5, r * 0.012);
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  for (let i = 0; i < 6; i++) {
    const ph = ((i / 6) * Math.PI + t * 0.9) % Math.PI;
    ctx.beginPath(); ctx.ellipse(x, y, Math.abs(Math.cos(ph)) * r, r, 0, 0, TAU); ctx.stroke();
  }
  for (let j = -2; j <= 2; j++) {
    const yy = y + (j / 3) * r, rr = Math.sqrt(Math.max(0, r * r - (yy - y) ** 2));
    ctx.beginPath(); ctx.ellipse(x, yy, rr, rr * 0.18, 0, 0, TAU); ctx.stroke();
  }
  ctx.restore();
}

// Stopwatch: a dial whose hand turns with `p` (laps), a label inside.
export function stopwatch(ctx, x, y, r, p, label, a = 1, col = '#FFC94A') {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.fillStyle = 'rgba(8,12,40,0.88)'; ctx.strokeStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 24; ctx.lineWidth = r * 0.09;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = col; S.rrect(ctx, x - r * 0.14, y - r * 1.28, r * 0.28, r * 0.2, 6); ctx.fill();
  ctx.shadowBlur = 0; ctx.lineWidth = 4;
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * TAU;
    ctx.beginPath(); ctx.moveTo(x + Math.cos(ang) * r * 0.8, y + Math.sin(ang) * r * 0.8); ctx.lineTo(x + Math.cos(ang) * r * 0.9, y + Math.sin(ang) * r * 0.9); ctx.stroke();
  }
  const ang = -Math.PI / 2 + p * TAU;
  ctx.strokeStyle = '#FF4A5E'; ctx.lineWidth = r * 0.06; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(ang) * r * 0.72, y + Math.sin(ang) * r * 0.72); ctx.stroke();
  ctx.restore();
  if (label) S.text(ctx, label, x, y + r * 0.42, r * 0.34, '#FFFFFF', { weight: 800, alpha: a, stroke: 8 });
}

// Curved chrome mirror. Its reflecting face looks along `dir` (radians; 0 =
// faces right, -PI/2 = faces up). `depth` > 0 = concave, < 0 = convex.
// Returns nothing; use `dishY` to find points on an upward-facing dish.
export function mirror(ctx, x, y, len, depth, dir, a = 1, t = 0) {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.translate(x, y); ctx.rotate(dir + Math.PI / 2);
  // local frame: the mirror runs along x, its face looks to -y
  const h = len / 2;
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(80,90,120,0.95)'; ctx.lineWidth = 34;
  ctx.beginPath(); ctx.moveTo(-h, -depth * 0.0 + 14); ctx.quadraticCurveTo(0, depth * 2 + 14, h, 14); ctx.stroke();
  for (let i = -6; i <= 6; i++) {
    const u = i / 6.5, xx = u * h, yy = depth * 2 * (1 - u * u) * 0.5 + 22;
    ctx.strokeStyle = 'rgba(30,36,60,0.9)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + 18, yy + 22); ctx.stroke();
  }
  const g = ctx.createLinearGradient(-h, 0, h, 0);
  g.addColorStop(0, '#9AA8C8'); g.addColorStop(0.35 + 0.15 * Math.sin(t * 1.5), '#FFFFFF'); g.addColorStop(0.7, '#C8D6F0'); g.addColorStop(1, '#8A98B8');
  ctx.strokeStyle = g; ctx.lineWidth = 20; ctx.shadowColor = '#BFEFFF'; ctx.shadowBlur = 26;
  ctx.beginPath(); ctx.moveTo(-h, 0); ctx.quadraticCurveTo(0, depth * 2, h, 0); ctx.stroke();
  ctx.restore();
}

// Flat mirror (a chrome bar) with hatching on its back, face looking along `dir`.
export function planeMirror(ctx, x, y, len, dir, a = 1, t = 0) { mirror(ctx, x, y, len, 0, dir, a, t); }

// Flickering fire. s ≈ height/200.
export function fire(ctx, x, y, s, t, a = 1) {
  if (a <= 0 || s <= 0) return;
  ctx.save();
  ctx.globalAlpha *= clamp(a);
  S.glow(ctx, x, y - 90 * s, 260 * s, 'rgba(255,120,30,0.6)', 1);
  ctx.globalCompositeOperation = 'lighter';
  const layers = [['rgba(255,70,20,0.85)', 1], ['rgba(255,150,30,0.85)', 0.75], ['rgba(255,230,120,0.9)', 0.48], ['rgba(255,255,230,0.9)', 0.25]];
  layers.forEach(([col, k], li) => {
    for (let j = -1; j <= 1; j++) {
      const fl = noise1(t * 6 + j * 3 + li, 71 + j);
      const hh = 200 * s * k * (0.75 + 0.5 * fl) * (j === 0 ? 1 : 0.7), ww = 70 * s * k * (j === 0 ? 1 : 0.8);
      const xx = x + j * 50 * s * k + Math.sin(t * 7 + j) * 8 * s;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(xx - ww, y);
      ctx.quadraticCurveTo(xx - ww * 1.1, y - hh * 0.5, xx + Math.sin(t * 9 + li) * 10 * s, y - hh);
      ctx.quadraticCurveTo(xx + ww * 1.1, y - hh * 0.5, xx + ww, y);
      ctx.closePath(); ctx.fill();
    }
  });
  for (let i = 0; i < 18; i++) {
    const p = (t * (0.7 + 0.6 * hash(i, 72)) + hash(i, 73)) % 1;
    ctx.fillStyle = `rgba(255,${(160 + 80 * hash(i, 74)) | 0},60,${1 - p})`;
    ctx.beginPath(); ctx.arc(x + (hash(i, 75) - 0.5) * 160 * s + Math.sin(t * 3 + i) * 20 * s, y - p * 380 * s, (2 + 4 * hash(i, 76)) * s, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

// Rising grey smoke curls.
export function smoke(ctx, x, y, s, t, a = 1) {
  if (a <= 0) return;
  ctx.save();
  for (let i = 0; i < 10; i++) {
    const p = (t * 0.5 + hash(i, 81)) % 1;
    ctx.globalAlpha = a * 0.35 * Math.sin(Math.PI * p);
    ctx.fillStyle = '#B8B8C8';
    ctx.beginPath(); ctx.arc(x + Math.sin(t * 2 + i) * 30 * s * p, y - p * 260 * s, (16 + 40 * p) * s, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

// A sheet of paper seen at a slant; `char` 0..1 = burnt spot size.
export function paper(ctx, x, y, w, t, char = 0, a = 1) {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.translate(x, y); ctx.rotate(Math.sin(t * 1.3) * 0.03);
  ctx.fillStyle = '#F4ECD8'; ctx.strokeStyle = '#C9BFA6'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.lineTo(-w / 2 + 40, -60); ctx.lineTo(w / 2 + 40, -60); ctx.lineTo(w / 2, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(120,140,190,0.5)';
  for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-w / 2 + 10 * i + 8, -15 * i); ctx.lineTo(w / 2 + 10 * i - 8, -15 * i); ctx.stroke(); }
  if (char > 0) {
    const g = ctx.createRadialGradient(20, -30, 0, 20, -30, 60 * char + 4);
    g.addColorStop(0, '#1A0E08'); g.addColorStop(0.6, '#5A2A10'); g.addColorStop(1, 'rgba(120,70,30,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(20, -30, 70 * char + 4, 26 * char + 2, 0, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

// Hanging bulb; `on` 0..1.
export function bulb(ctx, x, y, s, on, t, a = 1) {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.strokeStyle = '#3A3F5A'; ctx.lineWidth = 6 * s;
  ctx.beginPath(); ctx.moveTo(x, SAFE_TOP); ctx.lineTo(x, y - 60 * s); ctx.stroke();
  ctx.fillStyle = '#6A7090'; S.rrect(ctx, x - 22 * s, y - 70 * s, 44 * s, 34 * s, 6 * s); ctx.fill();
  const fl = 0.92 + 0.08 * noise1(t * 9, 91);
  if (on > 0) S.glow(ctx, x, y, 420 * s * on, `rgba(255,220,130,${0.55 * on * fl})`, 1);
  ctx.fillStyle = on > 0.05 ? `rgba(255,${(230 + 25 * on) | 0},${(150 + 80 * on) | 0},${0.35 + 0.65 * on})` : 'rgba(120,130,170,0.35)';
  ctx.beginPath(); ctx.arc(x, y, 34 * s, 0, TAU); ctx.fill();
  ctx.strokeStyle = on > 0.05 ? '#FFF6C8' : 'rgba(170,180,220,0.6)'; ctx.lineWidth = 3 * s;
  ctx.stroke();
  ctx.restore();
}

// Small standing lamp (point source) for side views.
export function lamp(ctx, x, y, s, t, a = 1) {
  if (a <= 0) return;
  const fl = 0.9 + 0.1 * noise1(t * 10, 92);
  S.glow(ctx, x, y, 200 * s, `rgba(255,220,130,${0.6 * fl})`, a);
  ctx.save(); ctx.globalAlpha *= a;
  ctx.fillStyle = '#FFF2B0'; ctx.beginPath(); ctx.arc(x, y, 26 * s, 0, TAU); ctx.fill();
  ctx.fillStyle = '#5A6080'; S.rrect(ctx, x - 14 * s, y + 24 * s, 28 * s, 200 * s, 6 * s); ctx.fill();
  S.rrect(ctx, x - 60 * s, y + 220 * s, 120 * s, 18 * s, 8 * s); ctx.fill();
  ctx.restore();
}

// Lit/unlit furniture: with lit 0 only a faint outline shows.
const mix = (c0, c1, k) => c0.map((v, i) => Math.round(lerp(v, c1[i], k)));
const rgb = (c, al = 1) => `rgba(${c[0]},${c[1]},${c[2]},${al})`;
function shade(ctx, lit, fillCol, draw) {
  const dark = [22, 26, 54];
  ctx.fillStyle = rgb(mix(dark, fillCol, lit));
  ctx.strokeStyle = `rgba(140,190,255,${0.35 * (1 - lit)})`;
  ctx.lineWidth = 3;
  draw();
}
export function table(ctx, x, y, s, lit) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  shade(ctx, lit, [150, 92, 52], () => {
    ctx.beginPath(); ctx.rect(-170, -200, 340, 26); ctx.fill(); ctx.stroke();
    for (const lx of [-150, 130]) { ctx.beginPath(); ctx.rect(lx, -174, 22, 174); ctx.fill(); ctx.stroke(); }
  });
  ctx.restore();
}
export function chair(ctx, x, y, s, lit) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  shade(ctx, lit, [60, 140, 200], () => {
    ctx.beginPath(); ctx.rect(-80, -340, 18, 340); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.rect(-80, -170, 160, 22); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.rect(62, -150, 18, 150); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.rect(-80, -340, 40, 150); ctx.fill(); ctx.stroke();
  });
  ctx.restore();
}
export function book(ctx, x, y, s, lit, col = [230, 70, 90]) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  shade(ctx, lit, col, () => { ctx.beginPath(); ctx.rect(-70, -34, 140, 34); ctx.fill(); ctx.stroke(); });
  ctx.fillStyle = rgb(mix([40, 44, 70], [255, 245, 225], lit)); ctx.fillRect(-64, -10, 128, 6);
  ctx.restore();
}

// Flat, colourful, full-body kid, facing the viewer. Poses: 'stand', 'grope'
// (arms forward, groping in the dark), 'shade' (right hand shades the eyes),
// 'raiseL' / 'raiseR' (raise the arm on the screen-left / screen-right side).
// `lit` 0..1 fades from a dark outline to full colour. Returns the eye point.
export function kid(ctx, x, y, s, t, o = {}) {
  const lit = o.lit ?? 1, ph = o.ph || 0, pose = o.pose || 'stand';
  const skin = mix([30, 34, 62], o.skin || [201, 139, 94], lit), shirt = mix([30, 34, 62], o.shirt || [255, 179, 60], lit);
  const pants = mix([24, 28, 52], o.pants || [52, 82, 160], lit), hair = mix([20, 22, 40], [34, 26, 30], lit);
  const walk = pose === 'grope' ? Math.sin(t * 3 + ph) : 0;
  const bob = Math.sin(t * 2 + ph) * 3 + Math.abs(walk) * 4;
  ctx.save();
  ctx.translate(x, y - bob * s); ctx.scale(s, s);
  if (o.mirror) ctx.scale(-1, 1);
  ctx.globalAlpha *= o.alpha ?? 1;
  const out = `rgba(140,190,255,${0.4 * (1 - lit)})`;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // legs + shoes
  ctx.strokeStyle = rgb(pants); ctx.lineWidth = 30;
  ctx.beginPath(); ctx.moveTo(-20, -150); ctx.lineTo(-22 + walk * 14, -14); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(20, -150); ctx.lineTo(22 - walk * 14, -14); ctx.stroke();
  ctx.fillStyle = rgb(mix([20, 22, 40], [40, 40, 50], lit));
  S.rrect(ctx, -46 + walk * 14, -18, 44, 20, 10); ctx.fill();
  S.rrect(ctx, 2 - walk * 14, -18, 44, 20, 10); ctx.fill();
  // arms: [upper, fore] angles from straight down, + = towards screen-left side for the left arm
  const sway = Math.sin(t * 1.6 + ph) * 0.05;
  let L = [0.18 + sway, 0.1], R = [0.18 - sway, 0.1];
  if (pose === 'grope') { L = [1.25 + walk * 0.12, 1.4]; R = [1.25 - walk * 0.12, 1.4]; }
  if (pose === 'shade') R = [2.3, 3.55 + Math.sin(t * 3) * 0.04];
  if (pose === 'raiseL') L = [2.75 + Math.sin(t * 6) * 0.08, 2.95];
  if (pose === 'raiseR') R = [2.75 + Math.sin(t * 6) * 0.08, 2.95];
  if (o.lift != null) { const k = clamp(o.lift); if (o.liftSide === 'L') L = [lerp(L[0], 2.75, k), lerp(L[1], 2.95, k)]; else R = [lerp(R[0], 2.75, k), lerp(R[1], 2.95, k)]; }
  const arm = (side, [a1, a2]) => {
    const sx = side * 48, sy = -285;
    const ex = sx + side * Math.sin(a1) * 78, ey = sy + Math.cos(a1) * 78;
    const hx = ex + side * Math.sin(a2) * 72, hy = ey + Math.cos(a2) * 72;
    ctx.strokeStyle = rgb(shirt); ctx.lineWidth = 26;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.strokeStyle = rgb(skin); ctx.lineWidth = 20;
    ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.fillStyle = rgb(skin); ctx.beginPath(); ctx.arc(hx, hy, 14, 0, TAU); ctx.fill();
  };
  arm(-1, L);
  // torso
  ctx.fillStyle = rgb(shirt); ctx.strokeStyle = out; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-54, -300); ctx.quadraticCurveTo(-62, -200, -46, -140); ctx.lineTo(46, -140); ctx.quadraticCurveTo(62, -200, 54, -300); ctx.quadraticCurveTo(0, -318, -54, -300); ctx.fill(); ctx.stroke();
  ctx.fillStyle = rgb(mix([30, 34, 62], [255, 255, 255], lit * 0.35), 0.5);
  ctx.beginPath(); ctx.arc(0, -300, 16, 0, Math.PI); ctx.fill();
  arm(1, R);
  // head
  ctx.fillStyle = rgb(skin); ctx.beginPath(); ctx.arc(0, -362, 52, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = rgb(hair);
  ctx.beginPath(); ctx.arc(0, -372, 54, Math.PI * 1.02, Math.PI * 1.98); ctx.quadraticCurveTo(30, -395, -50, -378); ctx.fill();
  // face
  if (lit > 0.15) {
    const blink = ((t + ph * 1.7) % 3.4) < 0.12 ? 0.15 : 1;
    const squint = pose === 'shade' ? 0.5 : 1;
    ctx.fillStyle = rgb([20, 20, 30], lit);
    for (const ex of [-18, 18]) { ctx.beginPath(); ctx.ellipse(ex, -364, 6, 8 * blink * squint, 0, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = rgb([120, 50, 40], lit); ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, -342, o.grin ? 16 : 11, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.fillStyle = `rgba(255,120,120,${0.25 * lit})`;
    for (const cx of [-32, 32]) { ctx.beginPath(); ctx.arc(cx, -346, 9, 0, TAU); ctx.fill(); }
  } else {
    // in the dark only the eye whites glint
    ctx.fillStyle = 'rgba(220,230,255,0.55)';
    for (const ex of [-18, 18]) { ctx.beginPath(); ctx.arc(ex + Math.sin(t * 2) * 4, -364, 5, 0, TAU); ctx.fill(); }
  }
  ctx.restore();
  return [x + (o.mirror ? -1 : 1) * 0 * s, y - (bob + 364) * s];
}

// Night window with a moon and drifting clouds; `lit` warms the frame.
export function windowNight(ctx, x, y, w, h, t, lit = 0) {
  ctx.save();
  ctx.fillStyle = '#0B1438'; ctx.fillRect(x - w / 2, y - h / 2, w, h);
  ctx.beginPath(); ctx.rect(x - w / 2, y - h / 2, w, h); ctx.clip();
  for (let i = 0; i < 14; i++) { ctx.fillStyle = `rgba(255,255,255,${0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i))})`; ctx.beginPath(); ctx.arc(x - w / 2 + hash(i, 101) * w, y - h / 2 + hash(i, 102) * h * 0.7, 2.5, 0, TAU); ctx.fill(); }
  S.glow(ctx, x + w * 0.22, y - h * 0.2, 70, 'rgba(255,250,210,0.6)', 1);
  ctx.fillStyle = '#FFF6D0'; ctx.beginPath(); ctx.arc(x + w * 0.22, y - h * 0.2, 26, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(160,170,210,0.5)';
  for (let i = 0; i < 2; i++) { const cx = x - w / 2 + ((t * 18 + i * 140) % (w + 160)) - 80; ctx.beginPath(); ctx.ellipse(cx, y + h * 0.15 - i * 40, 60, 16, 0, 0, TAU); ctx.fill(); }
  ctx.restore();
  ctx.strokeStyle = `rgb(${lerp(60, 230, lit) | 0},${lerp(70, 200, lit) | 0},${lerp(110, 170, lit) | 0})`; ctx.lineWidth = 14;
  ctx.strokeRect(x - w / 2, y - h / 2, w, h);
  ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x, y - h / 2); ctx.lineTo(x, y + h / 2); ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y); ctx.stroke();
}
export function wallClock(ctx, x, y, r, t, lit = 0) {
  ctx.save();
  ctx.fillStyle = `rgb(${lerp(30, 250, lit) | 0},${lerp(34, 244, lit) | 0},${lerp(64, 230, lit) | 0})`;
  ctx.strokeStyle = `rgb(${lerp(80, 220, lit) | 0},${lerp(90, 90, lit) | 0},${lerp(140, 70, lit) | 0})`; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = `rgba(30,30,50,${0.3 + 0.7 * lit})`; ctx.lineCap = 'round';
  ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(t * 0.2 - 1) * r * 0.5, y + Math.sin(t * 0.2 - 1) * r * 0.5); ctx.stroke();
  ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(t * 2.4) * r * 0.75, y + Math.sin(t * 2.4) * r * 0.75); ctx.stroke();
  ctx.restore();
}

// Scientist silhouette with a lab coat and a rim light (no face).
export function scientist(ctx, x, y, s, t, lean = 0, rim = '#7FF0FF', a = 1, hand = null) {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  if (hand) {
    // both arms reach to the rope at `hand` (world coords)
    ctx.save(); ctx.strokeStyle = '#E8EEF8'; ctx.lineWidth = 22 * s; ctx.lineCap = 'round';
    const sx = x + Math.sin(lean) * 290 * s, sy = y - Math.cos(lean) * 290 * s;
    for (const dy of [-10, 14]) { ctx.beginPath(); ctx.moveTo(sx, sy + dy * s); ctx.lineTo(hand[0], hand[1] + dy * 0.6); ctx.stroke(); }
    ctx.fillStyle = '#C98B5E'; ctx.beginPath(); ctx.arc(hand[0], hand[1], 14 * s, 0, TAU); ctx.fill();
    ctx.restore();
  }
  ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(lean);
  ctx.fillStyle = '#141830';
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#141830'; ctx.lineWidth = 28;
  ctx.beginPath(); ctx.moveTo(-20, -160); ctx.lineTo(-24, 0); ctx.moveTo(20, -160); ctx.lineTo(24, 0); ctx.stroke();
  ctx.fillStyle = '#E8EEF8';
  ctx.beginPath(); ctx.moveTo(-58, -310); ctx.lineTo(-70, -110); ctx.lineTo(70, -110); ctx.lineTo(58, -310); ctx.quadraticCurveTo(0, -330, -58, -310); ctx.fill();
  ctx.fillStyle = '#3A4170'; ctx.beginPath(); ctx.arc(0, -370, 50, 0, TAU); ctx.fill();
  ctx.fillStyle = '#20243F'; ctx.beginPath(); ctx.arc(0, -382, 52, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
  ctx.strokeStyle = rim; ctx.lineWidth = 5; ctx.shadowColor = rim; ctx.shadowBlur = 16;
  ctx.beginPath(); ctx.arc(0, -370, 53, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(60, -305); ctx.lineTo(72, -112); ctx.stroke();
  ctx.restore();
}

// Glass of water with a pencil that looks broken at the surface.
export function waterGlass(ctx, x, y, w, h, t, a = 1, pencil = true) {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  const top = y - h, wl = y - h * 0.62;
  ctx.fillStyle = 'rgba(70,150,255,0.35)';
  ctx.beginPath(); ctx.moveTo(x - w / 2 + 6, wl);
  for (let xx = -w / 2 + 6; xx <= w / 2 - 6; xx += 8) ctx.lineTo(x + xx, wl + Math.sin(xx * 0.08 + t * 3) * 4);
  ctx.lineTo(x + w / 2 - 10, y - 6); ctx.lineTo(x - w / 2 + 10, y - 6); ctx.closePath(); ctx.fill();
  if (pencil) {
    ctx.lineCap = 'round'; ctx.lineWidth = 16;
    ctx.strokeStyle = '#FFB547';
    ctx.beginPath(); ctx.moveTo(x - w * 0.55, top - h * 0.25); ctx.lineTo(x - w * 0.08, wl); ctx.stroke();
    ctx.globalAlpha *= 0.85;
    ctx.beginPath(); ctx.moveTo(x + w * 0.02, wl + 4); ctx.lineTo(x + w * 0.28, y - 24); ctx.stroke();
    ctx.fillStyle = '#333'; ctx.beginPath(); ctx.arc(x + w * 0.28, y - 24, 6, 0, TAU); ctx.fill();
    ctx.globalAlpha /= 0.85;
  }
  ctx.strokeStyle = 'rgba(210,240,255,0.9)'; ctx.lineWidth = 6; ctx.shadowColor = '#BFEFFF'; ctx.shadowBlur = 14;
  ctx.beginPath(); ctx.moveTo(x - w / 2, top); ctx.lineTo(x - w / 2 + 10, y); ctx.lineTo(x + w / 2 - 10, y); ctx.lineTo(x + w / 2, top); ctx.stroke();
  ctx.restore();
}

// Window pane (glass) with a shimmer sweep.
export function pane(ctx, x, y, w, h, t, a = 1) {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.fillStyle = 'rgba(150,220,255,0.16)'; ctx.fillRect(x - w / 2, y - h / 2, w, h);
  ctx.strokeStyle = '#BFEFFF'; ctx.lineWidth = 8; ctx.shadowColor = '#BFEFFF'; ctx.shadowBlur = 16; ctx.strokeRect(x - w / 2, y - h / 2, w, h);
  ctx.beginPath(); ctx.moveTo(x, y - h / 2); ctx.lineTo(x, y + h / 2); ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y); ctx.lineWidth = 5; ctx.stroke();
  const sx = x - w / 2 + ((t * 0.4) % 1.6) * w;
  ctx.save(); ctx.beginPath(); ctx.rect(x - w / 2, y - h / 2, w, h); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.beginPath(); ctx.moveTo(sx, y - h / 2); ctx.lineTo(sx + 40, y - h / 2); ctx.lineTo(sx - 60, y + h / 2); ctx.lineTo(sx - 100, y + h / 2); ctx.fill();
  ctx.restore();
  ctx.restore();
}

export function woodBlock(ctx, x, y, w, h, a = 1) {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.fillStyle = '#9A6234'; ctx.fillRect(x - w / 2, y - h / 2, w, h);
  ctx.strokeStyle = '#6E4220'; ctx.lineWidth = 4;
  for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(x - w / 2, y - h / 2 + (h / 5) * i); ctx.bezierCurveTo(x - w / 6, y - h / 2 + (h / 5) * i - 12, x + w / 6, y - h / 2 + (h / 5) * i + 12, x + w / 2, y - h / 2 + (h / 5) * i); ctx.stroke(); }
  ctx.strokeStyle = '#C88A50'; ctx.lineWidth = 5; ctx.strokeRect(x - w / 2, y - h / 2, w, h);
  ctx.restore();
}

// Big tick / cross marks.
export function tick(ctx, x, y, r, p, a = 1) {
  if (p <= 0 || a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); const k = S.pop(p); ctx.scale(k, k);
  ctx.fillStyle = '#22C27A'; ctx.shadowColor = '#3DFFA2'; ctx.shadowBlur = 24; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = r * 0.22; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.shadowBlur = 0;
  ctx.beginPath(); ctx.moveTo(-r * 0.45, 0); ctx.lineTo(-r * 0.1, r * 0.35); ctx.lineTo(r * 0.5, -r * 0.35); ctx.stroke();
  ctx.restore();
}
export function cross(ctx, x, y, r, p, a = 1) {
  if (p <= 0 || a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); const k = S.pop(p); ctx.scale(k, k);
  ctx.fillStyle = '#E8384F'; ctx.shadowColor = '#FF4A5E'; ctx.shadowBlur = 24; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = r * 0.22; ctx.lineCap = 'round'; ctx.shadowBlur = 0;
  ctx.beginPath(); ctx.moveTo(-r * 0.38, -r * 0.38); ctx.lineTo(r * 0.38, r * 0.38); ctx.moveTo(r * 0.38, -r * 0.38); ctx.lineTo(-r * 0.38, r * 0.38); ctx.stroke();
  ctx.restore();
}

// A stream of glowing beads moving right along y (light as particles).
export function beads(ctx, x0, x1, y, t, a = 1, col = '#FF7AE0', o = {}) {
  if (a <= 0) return;
  const gap = o.gap || 64, amp = o.amp || 0, lambda = o.lambda || 300;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let x = x0 + ((t * (o.speed || 240)) % gap); x < x1; x += gap) {
    const yy = y + Math.sin(((x - x0) / lambda) * TAU - t * 3) * amp;
    S.glow(ctx, x, yy, 30, col, a);
    ctx.globalAlpha = a; ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(x, yy, 9, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

// Ambulance with the word written mirrored on its bonnet; a blinking siren.
export function ambulance(ctx, x, y, s, t, a = 1) {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.translate(x, y); ctx.scale(s, s);
  const on = Math.sin(t * 14) > 0;
  S.glow(ctx, -60, -330, 260, on ? 'rgba(255,60,80,0.7)' : 'rgba(60,120,255,0.7)', 1);
  ctx.fillStyle = '#F4F6FA'; S.rrect(ctx, -300, -300, 600, 250, 30); ctx.fill();
  ctx.fillStyle = '#E8384F'; ctx.fillRect(-300, -170, 600, 34);
  ctx.fillStyle = '#9FD8FF'; S.rrect(ctx, 150, -270, 120, 90, 14); ctx.fill();
  ctx.fillStyle = '#E8384F'; ctx.fillRect(-150, -268, 26, 76); ctx.fillRect(-175, -243, 76, 26);
  ctx.fillStyle = on ? '#FF4A5E' : '#4A7BFF'; S.rrect(ctx, -90, -336, 60, 38, 10); ctx.fill();
  ctx.fillStyle = !on ? '#FF4A5E' : '#4A7BFF'; S.rrect(ctx, -20, -336, 60, 38, 10); ctx.fill();
  ctx.save(); ctx.scale(-1, 1);
  ctx.font = `800 64px ${S.FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#E8384F';
  ctx.fillText('AMBULANCE', 20, -100);
  ctx.restore();
  for (const wx of [-190, 190]) {
    ctx.fillStyle = '#1A1C28'; ctx.beginPath(); ctx.arc(wx, -40, 58, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#8A90A8'; ctx.lineWidth = 8;
    for (let k = 0; k < 3; k++) { const ang = t * 9 + (k * TAU) / 3; ctx.beginPath(); ctx.moveTo(wx, -40); ctx.lineTo(wx + Math.cos(ang) * 40, -40 + Math.sin(ang) * 40); ctx.stroke(); }
  }
  ctx.restore();
}

// Recap card: number badge, a line of text, and a small looping picture on
// the right drawn by `pic(ctx, cx, cy)`.
export function card(ctx, x, y, w, h, p, a, n, label, col, pic) {
  if (p <= 0 || a <= 0) return;
  const k = S.pop(p);
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.translate(x + w / 2, y + h / 2); ctx.scale(k, k); ctx.translate(-(x + w / 2), -(y + h / 2));
  ctx.shadowColor = col; ctx.shadowBlur = 30;
  S.rrect(ctx, x, y, w, h, 34); ctx.fillStyle = 'rgba(10,14,44,0.9)'; ctx.fill();
  ctx.shadowBlur = 0; ctx.lineWidth = 5; ctx.strokeStyle = col; ctx.stroke();
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x + 70, y + h / 2, 42, 0, TAU); ctx.fill();
  ctx.restore();
  S.text(ctx, String(n), x + 70, y + h / 2 + 4, 56, '#0A0E2C', { weight: 800, shadow: false, alpha: a * clamp(p * 2) });
  ctx.save(); ctx.globalAlpha *= a * clamp(p * 2);
  S.text(ctx, label, x + 136, y + h / 2 + 4, 46, '#FFFFFF', { weight: 800, align: 'left', stroke: 8 });
  if (pic) pic(ctx, x + w - 110, y + h / 2);
  ctx.restore();
}

// Ripples spreading to the right from a point (used for diffraction).
export function ripples(ctx, x, y, t, a = 1, col = '#7FF0FF', maxR = 560, spread = 0.75) {
  if (a <= 0) return;
  ctx.save();
  ctx.strokeStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 14; ctx.lineWidth = 7;
  for (let i = 0; i < 7; i++) {
    const r = ((t * 120 + i * (maxR / 7)) % maxR);
    ctx.globalAlpha = a * (1 - r / maxR);
    ctx.beginPath(); ctx.arc(x, y, r, -Math.PI * spread, Math.PI * spread); ctx.stroke();
  }
  ctx.restore();
}

// ------------------------------------------------------------ Ep 2 additions

// Reflect direction d off a surface with unit normal n: d − 2(d·n)n.
export function reflect([dx, dy], [nx, ny]) {
  const k = 2 * (dx * nx + dy * ny);
  return [dx - k * nx, dy - k * ny];
}

// An angle arc at (x, y) from angle a0 to a1 (radians), opened to fraction p,
// with a label at its middle.
export function angleArc(ctx, x, y, r, a0, a1, p, col, label, a = 1, size = 54) {
  if (p <= 0 || a <= 0) return;
  const am = lerp(a0, a1, clamp(p));
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.fillStyle = col; ctx.globalAlpha *= 0.22;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r, a0, am, a1 < a0); ctx.closePath(); ctx.fill();
  ctx.globalAlpha /= 0.22;
  ctx.strokeStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 16; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x, y, r, a0, am, a1 < a0); ctx.stroke();
  ctx.restore();
  if (label && p > 0.5) {
    const mid = (a0 + a1) / 2;
    S.text(ctx, label, x + Math.cos(mid) * (r + size * 0.75), y + Math.sin(mid) * (r + size * 0.75), size, col, { weight: 800, stroke: 10, alpha: a * clamp((p - 0.5) * 3) });
  }
}

// Dashed glowing guide line (normals, extensions behind a mirror).
export function dashed(ctx, x0, y0, x1, y1, p, t, col = '#FFFFFF', a = 1, w = 5) {
  if (p <= 0 || a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.strokeStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 10; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.setLineDash([18, 14]); ctx.lineDashOffset = -t * 40;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(lerp(x0, x1, clamp(p)), lerp(y0, y1, clamp(p))); ctx.stroke();
  ctx.restore();
}

// The Moon: grey with craters; `lit` 0..1 from a dark disc to a glowing moon.
export function moon(ctx, x, y, r, t, lit = 1, a = 1) {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  if (lit > 0) S.glow(ctx, x, y, r * 2.6, `rgba(230,236,255,${0.45 * lit})`, 1);
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
  const c0 = mix([34, 38, 64], [250, 248, 236], lit), c1 = mix([18, 20, 40], [176, 178, 196], lit);
  g.addColorStop(0, rgb(c0)); g.addColorStop(1, rgb(c1));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = `rgba(90,92,120,${0.15 + 0.35 * lit})`;
    ctx.beginPath(); ctx.arc(x + (hash(i, 111) - 0.5) * r * 1.3, y + (hash(i, 112) - 0.5) * r * 1.3, r * (0.06 + 0.12 * hash(i, 113)), 0, TAU); ctx.fill();
  }
  ctx.strokeStyle = `rgba(160,190,255,${0.5 * (1 - lit)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  ctx.restore();
}

// A candle standing on (x, y) with a flickering flame; h = wax height.
// `ghost` draws it as a dashed see-through copy (a virtual image).
export function candle(ctx, x, y, h, t, a = 1, ghost = false) {
  if (a <= 0) return;
  const w = 56, fl = noise1(t * 7, 121);
  ctx.save();
  ctx.globalAlpha *= a;
  if (ghost) {
    ctx.strokeStyle = '#BFEFFF'; ctx.lineWidth = 5; ctx.setLineDash([14, 10]); ctx.lineDashOffset = -t * 30;
    ctx.shadowColor = '#7FF0FF'; ctx.shadowBlur = 14;
    ctx.fillStyle = 'rgba(150,220,255,0.18)';
    S.rrect(ctx, x - w / 2, y - h, w, h, 10); ctx.fill(); ctx.stroke();
    ctx.setLineDash([]);
  } else {
    const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    g.addColorStop(0, '#F2E2C2'); g.addColorStop(0.5, '#FFF8EA'); g.addColorStop(1, '#D9C49E');
    ctx.fillStyle = g; S.rrect(ctx, x - w / 2, y - h, w, h, 10); ctx.fill();
    ctx.fillStyle = '#E8D3AE'; ctx.beginPath(); ctx.ellipse(x - 10, y - h + 6, 10, 16, 0, 0, TAU); ctx.fill();
  }
  ctx.strokeStyle = '#2A2A30'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x, y - h - 14); ctx.stroke();
  const fy = y - h - 14, fh = 64 * (0.9 + 0.2 * fl);
  ctx.globalAlpha *= ghost ? 0.75 : 1;
  S.glow(ctx, x, fy - fh * 0.4, 120, 'rgba(255,190,80,0.55)', 1);
  ctx.globalCompositeOperation = 'lighter';
  [['rgba(255,120,30,0.9)', 1], ['rgba(255,210,90,0.95)', 0.66], ['rgba(255,255,230,0.95)', 0.36]].forEach(([col, k]) => {
    const sw = Math.sin(t * 8) * 4;
    ctx.fillStyle = col; ctx.beginPath();
    ctx.moveTo(x - 18 * k, fy);
    ctx.quadraticCurveTo(x - 22 * k, fy - fh * k * 0.5, x + sw * k, fy - fh * k);
    ctx.quadraticCurveTo(x + 22 * k, fy - fh * k * 0.5, x + 18 * k, fy);
    ctx.closePath(); ctx.fill();
  });
  ctx.restore();
}

// Carrom board seen from the top, filling w×h around (x, y): wooden frame,
// pale playing surface, corner pockets and the centre circle.
export function carrom(ctx, x, y, w, h, a = 1) {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.fillStyle = '#5A2E14'; S.rrect(ctx, x - w / 2 - 50, y - h / 2 - 50, w + 100, h + 100, 30); ctx.fill();
  ctx.fillStyle = '#7A4220'; S.rrect(ctx, x - w / 2 - 30, y - h / 2 - 30, w + 60, h + 60, 20); ctx.fill();
  const g = ctx.createRadialGradient(x, y, 50, x, y, Math.max(w, h) * 0.7);
  g.addColorStop(0, '#F8E2B4'); g.addColorStop(1, '#E2C08A');
  ctx.fillStyle = g; ctx.fillRect(x - w / 2, y - h / 2, w, h);
  ctx.fillStyle = '#1A0E08';
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) { ctx.beginPath(); ctx.arc(x + sx * (w / 2 - 34), y + sy * (h / 2 - 34), 30, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = '#8A3A20'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x, y, 90, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, 24, 0, TAU); ctx.stroke();
  ctx.restore();
}

// A carrom coin (goti) from the top.
export function goti(ctx, x, y, r, col = '#2B2B33', a = 1) {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.arc(x + 4, y + 6, r, 0, TAU); ctx.fill();
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, r * 0.66, 0, TAU); ctx.stroke();
  ctx.restore();
}

// Ambulance seen from the front: the word is written mirrored on the bonnet
// (`readable` = true draws it the right way round, as a mirror shows it).
export function ambulanceFront(ctx, x, y, s, t, a = 1, readable = false) {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.translate(x, y); ctx.scale(s, s);
  const on = Math.sin(t * 14) > 0;
  S.glow(ctx, -70, -430, 200, on ? 'rgba(255,60,80,0.75)' : 'rgba(60,120,255,0.2)', 1);
  S.glow(ctx, 70, -430, 200, !on ? 'rgba(60,120,255,0.75)' : 'rgba(255,60,80,0.2)', 1);
  ctx.fillStyle = '#1A1C28'; S.rrect(ctx, -250, -60, 90, 70, 16); ctx.fill(); S.rrect(ctx, 160, -60, 90, 70, 16); ctx.fill();
  ctx.fillStyle = '#F4F6FA'; S.rrect(ctx, -270, -420, 540, 380, 40); ctx.fill();
  ctx.fillStyle = '#9FD8FF'; S.rrect(ctx, -220, -380, 440, 130, 22); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.moveTo(-200, -260); ctx.lineTo(-120, -370); ctx.lineTo(-80, -370); ctx.lineTo(-160, -260); ctx.fill();
  ctx.fillStyle = on ? '#FF4A5E' : '#7A2A36'; S.rrect(ctx, -120, -452, 100, 36, 12); ctx.fill();
  ctx.fillStyle = !on ? '#4A7BFF' : '#26386A'; S.rrect(ctx, 20, -452, 100, 36, 12); ctx.fill();
  ctx.fillStyle = '#E8384F'; ctx.fillRect(-270, -130, 540, 26);
  ctx.save();
  if (!readable) ctx.scale(-1, 1);
  ctx.font = `800 74px ${S.FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#E8384F';
  ctx.fillText('AMBULANCE', 0, -195, 500);
  ctx.restore();
  for (const hx of [-205, 205]) { S.glow(ctx, hx, -80, 70, 'rgba(255,250,210,0.9)', 1); ctx.fillStyle = '#FFFBE0'; ctx.beginPath(); ctx.arc(hx, -80, 30, 0, TAU); ctx.fill(); }
  ctx.restore();
}

// A car seen from behind, with the driver's head in the rear window.
export function carBack(ctx, x, y, s, t, a = 1, col = '#3A7BFF') {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.translate(x, y + Math.sin(t * 9) * 1.5); ctx.scale(s, s);
  ctx.fillStyle = '#1A1C28'; S.rrect(ctx, -230, -50, 80, 60, 14); ctx.fill(); S.rrect(ctx, 150, -50, 80, 60, 14); ctx.fill();
  ctx.fillStyle = col; S.rrect(ctx, -250, -230, 500, 200, 40); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-190, -230); ctx.lineTo(-140, -360); ctx.lineTo(140, -360); ctx.lineTo(190, -230); ctx.fill();
  ctx.fillStyle = '#1E2A48'; ctx.beginPath(); ctx.moveTo(-165, -240); ctx.lineTo(-124, -345); ctx.lineTo(124, -345); ctx.lineTo(165, -240); ctx.fill();
  ctx.fillStyle = '#C98B5E'; ctx.beginPath(); ctx.arc(-60, -285, 34, 0, TAU); ctx.fill();
  ctx.fillStyle = '#2A1E1E'; ctx.beginPath(); ctx.arc(-60, -295, 36, Math.PI, TAU); ctx.fill();
  ctx.fillStyle = '#FF3A4A'; S.glow(ctx, -200, -150, 60, 'rgba(255,60,60,0.7)', 1); S.glow(ctx, 200, -150, 60, 'rgba(255,60,60,0.7)', 1);
  S.rrect(ctx, -235, -170, 70, 40, 10); ctx.fill(); S.rrect(ctx, 165, -170, 70, 40, 10); ctx.fill();
  ctx.fillStyle = '#F2F2F2'; S.rrect(ctx, -60, -110, 120, 40, 6); ctx.fill();
  ctx.restore();
}

// A steel spoon standing upright; its bowl shows a small face (upside down
// on the inner side). `flip` 0..1 turns the face over.
export function spoon(ctx, x, y, s, t, a = 1, flip = 1) {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 1.2) * 0.05);
  const g = ctx.createLinearGradient(-150, 0, 150, 0);
  g.addColorStop(0, '#7E8AA8'); g.addColorStop(0.4 + 0.15 * Math.sin(t * 2), '#FFFFFF'); g.addColorStop(1, '#8A96B4');
  ctx.fillStyle = g; ctx.shadowColor = '#BFEFFF'; ctx.shadowBlur = 30;
  S.rrect(ctx, -24, 0, 48, 420, 24); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -150, 150, 200, 0, 0, TAU); ctx.fill();
  ctx.shadowBlur = 0;
  const ig = ctx.createRadialGradient(-40, -200, 10, 0, -150, 190);
  ig.addColorStop(0, '#FFFFFF'); ig.addColorStop(1, '#6A7898');
  ctx.fillStyle = ig; ctx.beginPath(); ctx.ellipse(0, -150, 124, 172, 0, 0, TAU); ctx.fill();
  // the tiny face
  ctx.save(); ctx.translate(0, -150); ctx.scale(1, Math.cos(Math.PI * clamp(flip)));
  ctx.fillStyle = '#C98B5E'; ctx.beginPath(); ctx.arc(0, 0, 54, 0, TAU); ctx.fill();
  ctx.fillStyle = '#2A1E1E'; ctx.beginPath(); ctx.arc(0, -10, 56, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
  ctx.fillStyle = '#1A1A22'; for (const ex of [-18, 18]) { ctx.beginPath(); ctx.arc(ex, 4, 6, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = '#7A3228'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 18, 16, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.restore();
  ctx.restore();
}

// A white screen (परदा) on a stand; stays blank where no real light falls.
export function screenBoard(ctx, x, y, w, h, a = 1) {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.fillStyle = '#5A6080'; ctx.fillRect(x - 6, y + h / 2, 12, 120); ctx.fillRect(x - 60, y + h / 2 + 110, 120, 14);
  ctx.fillStyle = '#EEF2FA'; ctx.shadowColor = '#BFEFFF'; ctx.shadowBlur = 20; ctx.fillRect(x - w / 2, y - h / 2, w, h);
  ctx.shadowBlur = 0; ctx.strokeStyle = '#9AA6C4'; ctx.lineWidth = 6; ctx.strokeRect(x - w / 2, y - h / 2, w, h);
  ctx.restore();
}

export { outCubic, win };
