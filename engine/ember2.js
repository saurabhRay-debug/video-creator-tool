// "Ember & Ink" v2 for the Tribal Revolts remake (Ep 1 v5 onward). Adds to
// engine/ember.js:
// - popping typography: gradient plates, gradient headlines, swashes, sparkles, glints;
// - the TV slot (a 16:9 window on the left, type on the right);
// - lightning, a drone flyover, and more places (office, square, plain,
//   famine field, palace room, jail, council room, hill fort);
// - bright, colourful people (villagers, clerk, daroga).
// The camera may zoom and drift now (user feedback, 2026-10-28); the
// zoom itself is applied per scene in video.js.
import { hash } from './core.js';
import {
  W, H, TAU, C, HI, PAL, clamp01, lerp, smooth, outCubic, rr, text, glow, flame, smoke, embers, dust,
  salTree, hut, warrior,
} from './ember.js';

export const pop = (x) => { const k = clamp01(x); const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };

Object.assign(PAL, {
  golden: { sky: ['#3E6FB0', '#FFB86B'], glow: 'rgba(255,200,120,0.40)', far: '#6E8A6A', mid: '#3F6248', near: '#1F3A28', ground: '#B5532E', rim: '#FFE0A0', fog: '255,230,190', sun: true },
  noon: { sky: ['#3C8FD6', '#CDE9FF'], glow: 'rgba(255,255,230,0.35)', far: '#79A97C', mid: '#4C7F55', near: '#2A5233', ground: '#B85A30', rim: '#FFF2C8', fog: '255,255,240', sun: true },
  sunset: { sky: ['#5A2A6E', '#FF8A3D'], glow: 'rgba(255,140,80,0.40)', far: '#7A4A62', mid: '#4A2C46', near: '#24142A', ground: '#3A1A1E', rim: '#FFB37A', fog: '255,180,140', sun: true },
});

// Mood gradients for type plates.
export const GRAD = {
  fire: ['#FF8A1F', '#FF2E63'], gold: ['#FFD54A', '#FF8A1F'], teal: ['#2EE6C5', '#2A7BFF'], royal: ['#9B5CFF', '#FF4FA3'],
  blood: ['#FF4A3D', '#A3122E'], leaf: ['#B6F05A', '#1FAE6B'], sky: ['#6FD3FF', '#5B6CFF'], night: ['#5B6CFF', '#2A1A6E'],
  sand: ['#FFE08A', '#F0A040'], paper: ['#FFF6E0', '#F1D9A8'],
};
const gradFill = (c, g, x0, y0, x1, y1) => { const q = c.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, g[0]); q.addColorStop(1, g[1]); return q; };

// ---------------- typography that pops ----------------

export function sparkles(c, x, y, k, n = 10, r = 160, cols = ['#FFF6C8', '#FFD54A', '#FF9AD5', '#7FF0FF'], seed = 1) {
  if (k < 0 || k > 1) return;
  for (let i = 0; i < n; i++) {
    const a = hash(i, seed) * TAU, d = r * (0.4 + hash(i, seed + 1) * 0.8) * outCubic(k), s = (1 - k) * (8 + hash(i, seed + 2) * 10);
    const px = x + Math.cos(a) * d * 1.6, py = y + Math.sin(a) * d * 0.7;
    c.fillStyle = cols[i % cols.length];
    c.save(); c.translate(px, py); c.rotate(k * 3 + i);
    c.beginPath(); for (let j = 0; j < 8; j++) { const rr2 = j % 2 ? s * 0.35 : s; c.lineTo(Math.cos(j / 8 * TAU) * rr2, Math.sin(j / 8 * TAU) * rr2); } c.fill();
    c.restore();
  }
}

// A brush swash under a word: a tapered curved stroke that draws itself.
export function swash(c, x, y, w, k, col = '#FFD54A', th = 14) {
  const u = smooth(k);
  if (u <= 0) return;
  c.save(); c.fillStyle = col;
  c.beginPath();
  const N = 24;
  for (let i = 0; i <= N * u; i++) { const f = i / N; c.lineTo(x + f * w, y + Math.sin(f * Math.PI) * -th * 0.8 + f * th * 0.6 - th * Math.sin(f * Math.PI) * 0.5); }
  for (let i = Math.floor(N * u); i >= 0; i--) { const f = i / N; c.lineTo(x + f * w, y + Math.sin(f * Math.PI) * -th * 0.8 + f * th * 0.6 + th * Math.sin(f * Math.PI) * 0.5 + 2); }
  c.fill(); c.restore();
}

// A glossy rounded plate with a gradient, a darker 3D lip and a glint that sweeps across.
function plateBox(c, x, y, w, h, g, k, r = 22) {
  c.fillStyle = 'rgba(0,0,0,0.35)'; rr(c, x + 8, y + 12, w, h, r);
  c.fillStyle = 'rgba(0,0,0,0.30)'; rr(c, x, y + 8, w, h, r);
  c.fillStyle = gradFill(c, g, x, y, x + w, y + h); rr(c, x, y, w, h, r);
  c.fillStyle = 'rgba(255,255,255,0.18)'; rr(c, x + 6, y + 5, w - 12, h * 0.42, r * 0.7);
  const gl = (k - 0.35) / 0.6;
  if (gl > 0 && gl < 1) {
    c.save(); c.beginPath(); c.roundRect(x, y, w, h, r); c.clip();
    const gx = x - 120 + (w + 240) * gl;
    const q = c.createLinearGradient(gx - 60, 0, gx + 60, 0);
    q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(0.5, 'rgba(255,255,255,0.55)'); q.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = q; c.save(); c.translate(gx, y + h / 2); c.rotate(0.35); c.fillRect(-60, -h, 120, h * 2); c.restore();
    c.restore();
  }
}

// A word on a gradient plate. o: { size, grad, fg, sub, subSize, subGrad, align, rot, sparkle, font }
export function plate(c, s, x, y, k, o = {}) {
  if (k < 0) return 0;
  let size = o.size ?? 72;
  const g = GRAD[o.grad] || o.grad || GRAD.fire;
  c.save();
  c.font = `800 ${size}px ${o.font ?? HI}`;
  // maxW: shrink the type so the plate stays inside the safe area.
  if (o.maxW) { const w0 = c.measureText(s).width + size * 0.9; if (w0 > o.maxW) { size *= o.maxW / w0; c.font = `800 ${size}px ${o.font ?? HI}`; } }
  const tw = c.measureText(s).width, w = tw + size * 0.9, h = size * 1.42;
  const al = o.align ?? 'center', x0 = al === 'center' ? -w / 2 : al === 'left' ? 0 : -w;
  const sx = pop(k / 0.38), sy = pop((k - 0.04) / 0.38);
  c.translate(x, y); c.rotate(o.rot ?? -0.025);
  c.globalAlpha = clamp01(k / 0.12) * (o.alpha ?? 1);
  c.save(); c.translate(x0 + w / 2, 0); c.scale(Math.max(0.001, sx), Math.max(0.001, sy)); c.translate(-(x0 + w / 2), 0);
  plateBox(c, x0, -h / 2, w, h, g, k, size * 0.3);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineWidth = size * 0.12; c.strokeStyle = 'rgba(40,10,20,0.35)'; c.lineJoin = 'round'; c.strokeText(s, x0 + w / 2, size * 0.06 + 3);
  c.fillStyle = o.fg ?? '#FFFFFF'; c.fillText(s, x0 + w / 2, size * 0.06);
  c.restore();
  if (o.sub) {
    const ss = o.subSize ?? size * 0.46;
    c.font = `700 ${ss}px ${o.font ?? HI}`;
    const sw = c.measureText(o.sub).width + ss * 1.1, sh = ss * 1.5, q = outCubic((k - 0.25) / 0.35);
    if (q > 0) {
      const sxp = al === 'center' ? -sw / 2 : al === 'left' ? size * 0.25 : -sw - size * 0.25;
      c.globalAlpha = clamp01((k - 0.25) / 0.2) * (o.alpha ?? 1);
      c.save(); c.translate(0, h / 2 + sh / 2 + 6 + (1 - q) * 30);
      c.fillStyle = 'rgba(0,0,0,0.3)'; rr(c, sxp + 5, -sh / 2 + 6, sw, sh, sh / 2);
      c.fillStyle = o.subBg ?? 'rgba(255,248,232,0.97)'; rr(c, sxp, -sh / 2, sw, sh, sh / 2);
      c.fillStyle = o.subFg ?? '#2A1420'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.sub, sxp + sw / 2, ss * 0.05);
      c.restore();
    }
  }
  c.restore();
  if (o.sparkle !== false) sparkles(c, x, y, k / 0.7, 12, w * 0.32, undefined, s.length);
  return w;
}

// A huge headline: gradient letters, a dark outline, a coloured outer line and a glow.
// Words pop in one after another (never split inside a word: Devanagari safe).
export function headline(c, s, x, y, k, o = {}) {
  if (k < 0) return;
  let size = o.size ?? 150;
  const g = GRAD[o.grad] || o.grad || GRAD.gold, words = s.split(' ');
  c.save();
  c.font = `800 ${size}px ${o.font ?? HI}`;
  if (o.maxW) { const t0 = words.reduce((a, w) => a + c.measureText(w).width, 0) + size * 0.28 * (words.length - 1); if (t0 > o.maxW) { size *= o.maxW / t0; c.font = `800 ${size}px ${o.font ?? HI}`; } }
  const sp = size * 0.28, ws = words.map((w) => c.measureText(w).width), total = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
  let cx = (o.align ?? 'center') === 'center' ? x - total / 2 : o.align === 'left' ? x : x - total;
  c.textBaseline = 'middle'; c.textAlign = 'left'; c.lineJoin = 'round';
  words.forEach((w, i) => {
    const q = (k - i * (o.stagger ?? 0.09)) / 0.4, sc = pop(q);
    if (q > 0) {
      c.save(); c.globalAlpha = clamp01(q * 3) * (o.alpha ?? 1);
      c.translate(cx + ws[i] / 2, y); c.rotate((o.rot ?? -0.02) + (1 - clamp01(q)) * 0.2 * (i % 2 ? 1 : -1)); c.scale(sc, sc);
      c.shadowColor = o.glow ?? 'rgba(255,120,40,0.65)'; c.shadowBlur = size * 0.35;
      c.lineWidth = size * 0.2; c.strokeStyle = o.outer ?? '#FFF3D6'; c.strokeText(w, -ws[i] / 2, 0);
      c.shadowBlur = 0;
      c.lineWidth = size * 0.11; c.strokeStyle = o.ink ?? '#2A0E18'; c.strokeText(w, -ws[i] / 2, 0);
      c.fillStyle = gradFill(c, g, 0, -size * 0.5, 0, size * 0.45); c.fillText(w, -ws[i] / 2, 0);
      c.restore();
    }
    cx += ws[i] + sp;
  });
  c.restore();
  if (o.swash !== false) swash(c, x - total * 0.42, y + size * 0.62, total * 0.84, (k - 0.3) / 0.5, o.swashCol ?? '#FF4FA3', size * 0.1);
  if (o.sparkle !== false) sparkles(c, x, y, k / 0.8, 16, total * 0.35, undefined, 7);
}

// Keyword card: the term on a plate, the meaning on a cream ribbon under it.
export function keyCard(c, k, term, meaning, x, y, o = {}) {
  return plate(c, term, x, y, k, { size: o.size ?? 74, grad: o.grad ?? 'fire', sub: meaning, subSize: o.subSize ?? 36, align: o.align, rot: o.rot, maxW: o.maxW });
}

// A tilted exam paper. o: { exam, q, ans, wrong, state: k since answer shown, x, y, rot, hi }
export function examPaper(c, k, o) {
  if (k < 0) return;
  const q = outCubic(k / 0.45), w = 1100, h = 560;
  c.save(); c.translate(o.x ?? W / 2, (o.y ?? 560) + (1 - q) * 700); c.rotate((o.rot ?? -0.04) * q + (1 - q) * 0.3);
  c.fillStyle = 'rgba(0,0,0,0.4)'; rr(c, -w / 2 + 16, -h / 2 + 22, w, h, 16);
  c.fillStyle = '#FFFBF0'; rr(c, -w / 2, -h / 2, w, h, 16);
  c.strokeStyle = 'rgba(70,110,200,0.18)'; c.lineWidth = 2;
  for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-w / 2 + 30, -h / 2 + 150 + i * 46); c.lineTo(w / 2 - 30, -h / 2 + 150 + i * 46); c.stroke(); }
  c.fillStyle = gradFill(c, GRAD[o.grad ?? 'blood'], -w / 2, 0, w / 2, 0); c.beginPath(); c.roundRect(-w / 2, -h / 2, w, 96, [16, 16, 0, 0]); c.fill();
  c.fillStyle = '#FFFFFF'; c.font = `800 52px ${HI}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(o.exam, -w / 2 + 40, -h / 2 + 52);
  c.font = `700 30px ${HI}`; c.textAlign = 'right'; c.fillText('PREVIOUS YEAR QUESTION', w / 2 - 40, -h / 2 + 52);
  c.fillStyle = '#1E1A2E'; c.font = `800 50px ${HI}`; c.textAlign = 'left';
  const n = Math.floor(clamp01((k - 0.3) / 1.2) * o.q.length);
  wrap(c, o.q.slice(0, n), -w / 2 + 50, -h / 2 + 170, w - 100, 62);
  if (o.state != null && o.state >= 0) {
    const a = outCubic(o.state / 0.35);
    c.save(); c.globalAlpha = clamp01(o.state / 0.15); c.translate(-w / 2 + 50, h / 2 - 110);
    c.fillStyle = o.wrong ? '#FFE3E3' : '#DDF8E6'; rr(c, -14, -50, w - 72, 100, 22);
    c.fillStyle = o.wrong ? '#C81E2A' : '#16924A'; c.font = `800 52px ${HI}`; c.textAlign = 'left'; c.fillText(o.ans, 80, 4);
    c.lineWidth = 12; c.lineCap = 'round'; c.strokeStyle = o.wrong ? '#E02434' : '#18A957';
    c.beginPath();
    if (o.wrong) { c.moveTo(10, -24); c.lineTo(10 + 48 * a, -24 + 48 * a); c.moveTo(58, -24); c.lineTo(58 - 48 * a, -24 + 48 * a); }
    else { c.moveTo(8, 0); c.lineTo(8 + 18 * clamp01(a * 2), 22 * clamp01(a * 2)); if (a > 0.5) c.lineTo(26 + 36 * (a - 0.5) * 2, 22 - 52 * (a - 0.5) * 2); }
    c.stroke(); c.restore();
  }
  c.restore();
}
function wrap(c, s, x, y, w, lh) {
  const words = s.split(' '); let line = '', yy = y;
  for (const wd of words) { const tst = line ? line + ' ' + wd : wd; if (c.measureText(tst).width > w && line) { c.fillText(line, x, yy); line = wd; yy += lh; } else line = tst; }
  c.fillText(line, x, yy);
}

// Lower-third lock banner: a colourful strip with an opening padlock.
export function lockBanner(c, t, at, n, line, o = {}) {
  if (t < at || t > at + (o.hold ?? 4.2)) return;
  const k = t - at, q = outCubic(k / 0.4), out = smooth((k - (o.hold ?? 4.2) + 0.4) / 0.4);
  const w = 1180, h = 132, x = W / 2 - w / 2, y = 870 + (1 - q) * 260 + out * 260;
  c.save(); c.globalAlpha = 1 - out;
  plateBox(c, x, y, w, h, GRAD.royal, k, 34);
  c.fillStyle = 'rgba(255,255,255,0.96)'; rr(c, x + 18, y + 16, 210, h - 32, 24);
  // padlock
  const lx = x + 70, ly = y + h / 2 + 6, open = smooth((k - 0.2) / 0.3);
  c.strokeStyle = '#5A2A8A'; c.lineWidth = 8; c.save(); c.translate(lx + 16, ly - 10 - open * 12); c.rotate(-open * 0.6);
  c.beginPath(); c.arc(-16, 0, 15, Math.PI, TAU); c.stroke(); c.restore();
  c.fillStyle = '#5A2A8A'; rr(c, lx - 22, ly - 10, 44, 36, 7);
  c.font = `800 40px ${HI}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#5A2A8A';
  c.fillText(`${o.word ?? 'LOCK'} ${n}`, lx + 38, y + h / 2 + 2);
  c.fillStyle = '#FFFFFF'; c.font = `800 ${line.length > 30 ? 46 : 54}px ${HI}`; c.textAlign = 'center';
  c.fillText(line, x + 250 + (w - 270) / 2, y + h / 2 + 4);
  c.restore();
  sparkles(c, x + 120, y + h / 2, (k - 0.2) / 0.7, 14, 120, undefined, n + 3);
}

// The 4 locks at the top right; each opens (and glows) at its time.
export function lockHud(c, t, at, show, label = 'LOCKS') {
  if (t < show) return;
  const n = at.length, size = 66, gap = 14, x0 = W - 60 - n * size - (n - 1) * gap, y0 = 40;
  c.save(); c.globalAlpha = smooth((t - show) / 0.4);
  c.font = `800 26px ${HI}`; c.fillStyle = '#FFF4E0'; c.textAlign = 'right'; c.textBaseline = 'middle';
  c.fillText(label, x0 - 16, y0 + size / 2 + 2);
  at.forEach((a, i) => {
    const x = x0 + i * (size + gap), open = t >= a, k = t - a;
    if (open) { c.fillStyle = gradFill(c, GRAD.gold, x, y0, x + size, y0 + size); rr(c, x, y0, size, size, 16); }
    else { c.fillStyle = 'rgba(20,12,30,0.72)'; rr(c, x, y0, size, size, 16); }
    c.strokeStyle = open ? '#FFF6C8' : 'rgba(200,170,255,0.6)'; c.lineWidth = 3; c.beginPath(); c.roundRect(x, y0, size, size, 16); c.stroke();
    const cx = x + size / 2, cy = y0 + size / 2 + 7, lift = open ? smooth(k / 0.3) * 10 : 0;
    c.save(); c.translate(cx + 10, cy - 9 - lift); c.rotate(open ? -smooth(k / 0.3) * 0.6 : 0);
    c.strokeStyle = open ? '#3A1A50' : '#EDE4FF'; c.lineWidth = 6; c.beginPath(); c.arc(-10, 0, 10, Math.PI, TAU); c.stroke(); c.restore();
    c.fillStyle = open ? '#3A1A50' : '#EDE4FF'; rr(c, cx - 16, cy - 8, 32, 26, 6);
    c.fillStyle = open ? '#FFD54A' : '#3A1A50'; c.font = `800 20px ${HI}`; c.textAlign = 'center'; c.fillText(String(i + 1), cx, cy + 6);
    if (open && k < 0.8) { c.strokeStyle = `rgba(255,220,120,${1 - k / 0.8})`; c.lineWidth = 4; c.beginPath(); c.arc(cx, y0 + size / 2, size / 2 + k * 90, 0, TAU); c.stroke(); }
  });
  c.restore();
}

// Speaker name chip (bottom-left), colourful.
export function speaker(c, name, role, k, grad = 'fire') {
  if (k < 0) return;
  const q = outCubic(k / 0.3);
  c.save(); c.globalAlpha = clamp01(k / 0.2); c.translate(-(1 - q) * 320, 0);
  c.font = `800 40px ${HI}`; const w1 = c.measureText(name).width;
  c.font = `700 26px ${HI}`; const w2 = c.measureText(role).width;
  const w = Math.max(w1, w2) + 84, x = 56, y = H - 168;
  c.fillStyle = 'rgba(16,8,20,0.82)'; rr(c, x, y, w, 112, 22);
  c.fillStyle = gradFill(c, GRAD[grad], x, y, x, y + 112); rr(c, x, y, 14, 112, 7);
  c.fillStyle = '#FFFFFF'; c.font = `800 40px ${HI}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(name, x + 38, y + 40);
  c.fillStyle = '#FFD9A8'; c.font = `700 26px ${HI}`; c.fillText(role, x + 38, y + 82);
  c.restore();
}

// A colourful animated backdrop for TV slots and cards: gradient + slow bokeh + rays.
export function backdrop(c, t, g = ['#2A0F3A', '#0E1838'], accent = '255,120,60') {
  const q = c.createLinearGradient(0, 0, W, H); q.addColorStop(0, g[0]); q.addColorStop(1, g[1]);
  c.fillStyle = q; c.fillRect(-300, -300, W + 600, H + 600);
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 6; i++) {
    const a = t * 0.05 + i * TAU / 6;
    c.fillStyle = `rgba(${accent},0.035)`; c.beginPath(); c.moveTo(W * 0.55, -200); c.lineTo(W * 0.55 + Math.cos(a) * 2600, -200 + Math.abs(Math.sin(a)) * 2600); c.lineTo(W * 0.55 + Math.cos(a + 0.18) * 2600, -200 + Math.abs(Math.sin(a + 0.18)) * 2600); c.fill();
  }
  for (let i = 0; i < 22; i++) {
    const x = (hash(i, 31) * (W + 400) + t * (10 + hash(i, 32) * 30)) % (W + 400) - 200, y = hash(i, 33) * H + Math.sin(t * 0.5 + i) * 30;
    const r = 30 + hash(i, 34) * 90, gr = c.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(${i % 3 ? accent : '255,90,200'},0.10)`); gr.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  c.restore();
}

// The TV slot: a 16:9 window (1120×630) at the left, the scene drawn inside at full size and scaled.
// `still`: draw the frame in its final place (no slide-in), used for the team's overlays.
export const TV = { x: 80, y: 292, w: 880, h: 495, still: false };
// The safe area for all main type: 20 % off each side, 30 % off top and bottom.
export const SAFE = { x0: 384, x1: 1536, y0: 324, y1: 756 };
export function tvFrame(c, t, k, inner, o = {}) {
  backdrop(c, t, o.bg, o.accent);
  const q = TV.still || o.still ? 1 : outCubic(k / 0.5), { x, y, w, h } = TV; // o.still: no slide-in (Ep 4 v2 on: fades only)
  c.save(); c.translate(x + w / 2 - (1 - q) * 120, y + h / 2); c.rotate((1 - q) * -0.04);
  c.fillStyle = 'rgba(0,0,0,0.5)'; rr(c, -w / 2 + 16, -h / 2 + 22, w, h, 28);
  c.fillStyle = gradFill(c, GRAD[o.grad ?? 'gold'], -w / 2, -h / 2, w / 2, h / 2); rr(c, -w / 2 - 10, -h / 2 - 10, w + 20, h + 20, 34);
  c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 26); c.clip();
  c.translate(-w / 2, -h / 2); c.scale(w / W, h / H);
  inner(c, t);
  c.restore();
}

// ---------------- weather + light ----------------

// A lightning bolt that strikes at `at` (seconds); returns the flash strength.
export function lightning(c, t, at, x0 = 1200, o = {}) {
  const k = t - at;
  if (k < 0 || k > 0.9) return 0;
  const fl = k < 0.08 ? 1 : k < 0.16 ? 0.3 : k < 0.24 ? 0.9 : Math.max(0, 1 - (k - 0.24) / 0.6) * 0.6;
  const seed = Math.floor(at * 10);
  c.save();
  c.fillStyle = `rgba(220,230,255,${0.45 * fl})`; c.fillRect(-300, -300, W + 600, H + 600);
  c.globalCompositeOperation = 'lighter';
  const draw = (x, y, len, ang, depth, wd) => {
    let px = x, py = y;
    c.beginPath(); c.moveTo(px, py);
    const n = 12;
    for (let i = 0; i < n; i++) {
      px += Math.sin(ang) * len / n + (hash(i + depth * 30, seed) - 0.5) * 70; py += Math.cos(ang) * len / n;
      c.lineTo(px, py);
      if (depth < 2 && hash(i, seed + depth + 7) > 0.8) { c.stroke(); draw(px, py, len * 0.4, ang + (hash(i, seed + 3) - 0.5) * 1.6, depth + 1, wd * 0.5); c.beginPath(); c.moveTo(px, py); }
    }
    c.stroke();
  };
  c.strokeStyle = `rgba(160,190,255,${0.5 * fl})`; c.lineWidth = 22; c.shadowColor = 'rgba(150,180,255,1)'; c.shadowBlur = 40;
  draw(x0, -40, o.len ?? 760, 0.1, 0, 22);
  c.strokeStyle = `rgba(255,255,255,${fl})`; c.lineWidth = 5; c.shadowBlur = 0;
  draw(x0, -40, o.len ?? 760, 0.1, 0, 5);
  c.restore();
  return fl;
}

export function stormSky(c, t, o = {}) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, o.top ?? '#151B3A'); g.addColorStop(0.6, o.mid ?? '#3B2A5A'); g.addColorStop(1, o.bot ?? '#6A3050');
  c.fillStyle = g; c.fillRect(-300, -300, W + 600, H + 600);
  for (let i = 0; i < 9; i++) {
    const x = ((hash(i, 51) * 2600 + t * (20 + i * 6)) % 2800) - 400, y = 60 + hash(i, 52) * 360;
    c.fillStyle = `rgba(${o.cloud ?? '40,30,70'},0.55)`;
    for (let j = 0; j < 5; j++) { c.beginPath(); c.ellipse(x + j * 110, y + Math.sin(j * 1.7 + i) * 26, 190, 70, 0, 0, TAU); c.fill(); }
  }
}

// ---------------- drone flyover ----------------
// A low aerial glide over a forest with clearings and villages. o: { pal, fire (0..1: share of villages lit), speed, river }
export function aerial(c, t, o = {}) {
  const hz = o.horizon ?? 330, F = 260, spd = o.speed ?? 0.9, camX = Math.sin(t * 0.25) * 5;
  const night = o.night ?? true;
  const P = night ? { canopy: ['#0F2A26', '#173A30', '#1F4A38'], ground: '#0B1612', hut: '#2A1A12', roof: '#3A2616' } : { canopy: ['#2F6B3A', '#3F8048', '#56994F'], ground: '#9C5A32', hut: '#B9774A', roof: '#C9A050' };
  if (!o.noSky) {
    if (night) stormSky(c, t, { top: '#0C1230', mid: '#24204A', bot: '#3A2A4A' });
    else { const g = c.createLinearGradient(0, 0, 0, hz + 80); g.addColorStop(0, '#5AA0E6'); g.addColorStop(1, '#FFD9A0'); c.fillStyle = g; c.fillRect(-300, -300, W + 600, hz + 380); }
  }
  // haze line
  c.fillStyle = night ? '#0C211D' : '#2F6B3A'; c.fillRect(-300, hz - 10, W + 600, H + 400);
  const rows = 70, ph = (t * spd) % 1, sp = 0.45;
  const lit = [];
  for (let j = rows; j >= 1; j--) {
    const z = (j - ph) * 0.22 + 0.3, sy = hz + F / z;
    if (sy > H + 260) continue;
    const id = j + Math.floor(t * spd) * 1, px = sp * F * 0.62 / z;
    const base = Math.floor(camX / sp), n = Math.ceil((W / 2 + 300) / px) + 1;
    const vc = (id * 7) % 25 - 12, village = hash(id, 77) > 0.7, rx = Math.sin(id * 0.35) * 3;
    for (let i = -n; i <= n; i++) {
      const ii = base + i, wx = ii * sp + (hash(id, ii + 400) - 0.5) * sp * 0.5, sx = W / 2 + (wx - camX) * F * 0.62 / z;
      if (sx < -px || sx > W + px) continue;
      if (o.river && Math.abs(wx - rx) < 0.9) { c.fillStyle = night ? 'rgba(90,130,200,0.6)' : 'rgba(110,190,240,0.9)'; c.beginPath(); c.ellipse(sx, sy - px * 0.1, px * 0.75, px * 0.28, 0, 0, TAU); c.fill(); continue; }
      if (village && Math.abs(ii - vc) <= 2) {
        const hs = px / 90;
        c.fillStyle = night ? '#1E1410' : '#B5532E'; c.fillRect(sx - px * 0.55, sy - px * 0.3, px * 1.1, px * 0.4);
        c.fillStyle = P.hut; c.fillRect(sx - 26 * hs, sy - 26 * hs, 52 * hs, 22 * hs);
        c.fillStyle = P.roof; c.beginPath(); c.moveTo(sx - 36 * hs, sy - 24 * hs); c.lineTo(sx, sy - 52 * hs); c.lineTo(sx + 36 * hs, sy - 24 * hs); c.fill();
        if (o.fire != null && hash(id, ii + 9) < o.fire * 1.4) lit.push([sx, sy - 40 * hs, hs * 1.6, id + ii]);
        continue;
      }
      const r = px * (0.62 + hash(id, ii) * 0.28);
      c.fillStyle = P.canopy[(id + ii) & 1 ? 0 : 1]; c.beginPath(); c.arc(sx, sy - r * 0.5, r, 0, TAU); c.fill();
      c.fillStyle = P.canopy[2]; c.beginPath(); c.arc(sx - r * 0.25, sy - r * 0.75, r * 0.6, 0, TAU); c.fill();
      c.fillStyle = night ? 'rgba(160,190,255,0.08)' : 'rgba(255,255,210,0.22)'; c.beginPath(); c.arc(sx - r * 0.35, sy - r * 0.95, r * 0.3, 0, TAU); c.fill();
    }
  }
  for (const [x, y, s, sd] of lit) { glow(c, x, y, 160 * s, 'rgba(255,120,30,0.55)'); flame(c, x, y + 20 * s, 70 * s, t, sd); }
  // fog near the horizon
  const f = c.createLinearGradient(0, hz - 60, 0, hz + 200);
  f.addColorStop(0, night ? 'rgba(60,60,110,0.0)' : 'rgba(255,240,220,0)'); f.addColorStop(0.4, night ? 'rgba(60,60,110,0.55)' : 'rgba(255,240,220,0.7)'); f.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = f; c.fillRect(-300, hz - 60, W + 600, 260);
}

// ---------------- people (front-facing, colourful) ----------------

// A villager seen from the front. o: { col (cloth), skin, female, seed, raise, scared }
export function villager(c, x, y, s, t, o = {}) {
  const seed = o.seed ?? 0, br = Math.sin(t * 1.6 + seed) * 2;
  const skin = o.skin ?? ['#7A4A2E', '#6A3E26', '#8A5634'][seed % 3];
  const cols = ['#E8B04A', '#D9534F', '#3FA7A0', '#F2E6C8', '#8E5CC9', '#F08A3C'];
  const col = o.col ?? cols[seed % cols.length];
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,0.25)'; c.beginPath(); c.ellipse(0, 0, 60, 12, 0, 0, TAU); c.fill();
  if (o.female) { c.fillStyle = col; c.beginPath(); c.moveTo(-46, 0); c.quadraticCurveTo(-40, -120, -30, -200); c.lineTo(30, -200); c.quadraticCurveTo(40, -120, 46, 0); c.fill(); }
  else {
    c.fillStyle = skin; c.fillRect(-26, -90, 18, 90); c.fillRect(8, -90, 18, 90);
    c.fillStyle = '#F2E6C8'; c.beginPath(); c.moveTo(-34, -150); c.lineTo(34, -150); c.lineTo(30, -70); c.lineTo(-30, -70); c.fill();
  }
  c.fillStyle = o.female ? col : skin; c.beginPath(); c.moveTo(-32, -148); c.lineTo(-36, -232 + br); c.quadraticCurveTo(0, -246 + br, 36, -232 + br); c.lineTo(32, -148); c.fill();
  if (!o.female) { c.fillStyle = col; c.beginPath(); c.moveTo(-36, -230 + br); c.lineTo(30, -150); c.lineTo(10, -150); c.lineTo(-36, -205); c.fill(); }
  c.strokeStyle = skin; c.lineWidth = 14; c.lineCap = 'round';
  const ra = o.raise ? -1 : 0;
  c.beginPath(); c.moveTo(-34, -225 + br); c.lineTo(-48, -170 + ra * 90); c.lineTo(-44, -120 + ra * 150); c.stroke();
  c.beginPath(); c.moveTo(34, -225 + br); c.lineTo(48, -170 + ra * 90); c.lineTo(44, -120 + ra * 150); c.stroke();
  c.fillStyle = skin; c.beginPath(); c.arc(0, -268 + br, 26, 0, TAU); c.fill();
  c.fillStyle = '#140C0A';
  if (o.female) { c.beginPath(); c.arc(0, -276 + br, 27, Math.PI * 1.05, Math.PI * 1.95); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(0, -276 + br, 31, Math.PI * 0.9, Math.PI * 2.1); c.lineTo(36, -200); c.lineTo(-36, -200); c.fill(); c.fillStyle = skin; c.beginPath(); c.arc(0, -266 + br, 21, 0, TAU); c.fill(); }
  else { c.beginPath(); c.arc(0, -280 + br, 26, Math.PI, TAU); c.fill(); }
  // face: eyes, brows (react: scared = raised brows), mouth
  const blink = (Math.sin(t * 0.9 + seed * 3) > 0.985) ? 0.2 : 1;
  c.translate((o.look ?? 0) * 6, 0);
  c.fillStyle = '#140C0A';
  c.beginPath(); c.ellipse(-9, -268 + br, 3.2, 3.6 * blink, 0, 0, TAU); c.ellipse(9, -268 + br, 3.2, 3.6 * blink, 0, 0, TAU); c.fill();
  c.strokeStyle = '#140C0A'; c.lineWidth = 2.6;
  const by = o.scared ? -280 : -277;
  c.beginPath(); c.moveTo(-15, by + br); c.lineTo(-4, by - (o.angry ? -3 : 1) + br); c.moveTo(15, by + br); c.lineTo(4, by - (o.angry ? -3 : 1) + br); c.stroke();
  if (o.mouth !== undefined) { c.fillStyle = '#5A1A1A'; c.beginPath(); c.ellipse(0, -254 + br, 6, 1.5 + o.mouth * 5, 0, 0, TAU); c.fill(); }
  else { c.beginPath(); if (o.scared) c.ellipse(0, -254 + br, 4, 5, 0, 0, TAU); else c.arc(0, -258 + br, 6, 0.2, Math.PI - 0.2); c.stroke(); }
  c.restore();
}

// A front-facing hero (bust to knees): turban, moustache, shawl. o: { turban, shawl, beard, skin, mouth (0..1 talking), raise, torch, sword, age }
export function hero(c, x, y, s, t, o = {}) {
  const br = Math.sin(t * 1.5) * 3, skin = o.skin ?? '#6A3E26', talk = o.mouth ?? 0;
  c.save(); c.translate(x, y); c.scale(s, s);
  // legs and dhoti (full body: the feet stand at y + 330 s)
  c.fillStyle = skin; c.fillRect(-62, 170, 38, 150); c.fillRect(24, 170, 38, 150);
  c.fillStyle = '#2A1A10'; rr(c, -72, 312, 56, 20, 8); rr(c, 16, 312, 56, 20, 8);
  c.fillStyle = o.cloth ?? '#F2E6C8'; c.beginPath(); c.moveTo(-112, -10); c.lineTo(112, -10); c.lineTo(96, 200); c.lineTo(8, 190); c.lineTo(0, 120); c.lineTo(-8, 190); c.lineTo(-96, 200); c.fill();
  c.strokeStyle = 'rgba(0,0,0,0.12)'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 120); c.stroke();
  // body
  c.fillStyle = o.cloth ?? '#F2E6C8'; c.beginPath(); c.moveTo(-120, 0); c.lineTo(-110, -260 + br); c.quadraticCurveTo(0, -300 + br, 110, -260 + br); c.lineTo(120, 0); c.fill();
  c.fillStyle = skin; c.beginPath(); c.moveTo(-70, -275 + br); c.quadraticCurveTo(0, -300 + br, 70, -275 + br); c.lineTo(50, -180 + br); c.lineTo(-50, -180 + br); c.fill();
  c.fillStyle = o.shawl ?? '#7A4A2A'; c.beginPath(); c.moveTo(-115, -262 + br); c.lineTo(-40, -280 + br); c.lineTo(90, -20); c.lineTo(40, 0); c.lineTo(-120, -120); c.fill();
  c.strokeStyle = 'rgba(255,220,150,0.35)'; c.lineWidth = 4; c.beginPath(); c.moveTo(-40, -280 + br); c.lineTo(90, -20); c.stroke();
  // arms
  c.strokeStyle = skin; c.lineWidth = 34; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-108, -250 + br); c.lineTo(-140, -150); c.lineTo(-120, -60); c.stroke();
  if (o.raise) { c.beginPath(); c.moveTo(108, -250 + br); c.lineTo(150, -360); c.lineTo(160, -470 - Math.sin(t * 3) * 6); c.stroke(); }
  else { c.beginPath(); c.moveTo(108, -250 + br); c.lineTo(140, -150); c.lineTo(110, -70); c.stroke(); }
  // neck + head
  c.fillStyle = skin; c.fillRect(-22, -320 + br, 44, 50);
  c.beginPath(); c.ellipse(0, -372 + br, 50, 60, 0, 0, TAU); c.fill();
  const lk = o.look ?? 0; c.save(); c.translate(lk * 9, 0); // o.look (-1..1): the face turns toward the other speaker
  // beard + moustache
  if (o.beard !== false) { c.fillStyle = o.beardCol ?? '#1A1210'; c.beginPath(); c.moveTo(-44, -372 + br); c.quadraticCurveTo(-40, -310 + br, 0, -305 + br + talk * 4); c.quadraticCurveTo(40, -310 + br, 44, -372 + br); c.quadraticCurveTo(20, -335 + br, 0, -338 + br); c.quadraticCurveTo(-20, -335 + br, -44, -372 + br); c.fill(); }
  c.fillStyle = o.beardCol ?? '#1A1210'; c.beginPath(); c.moveTo(-34, -347 + br); c.quadraticCurveTo(0, -362 + br, 34, -347 + br); c.quadraticCurveTo(0, -352 + br, -34, -347 + br); c.fill();
  c.fillStyle = '#3A1010'; c.beginPath(); c.ellipse(0, -338 + br, 12, 2 + talk * 9, 0, 0, TAU); c.fill();
  // eyes and brows
  const blink = Math.sin(t * 0.8 + x) > 0.985 ? 0.15 : 1;
  c.fillStyle = '#FFF'; c.beginPath(); c.ellipse(-18, -384 + br, 9, 6 * blink, 0, 0, TAU); c.ellipse(18, -384 + br, 9, 6 * blink, 0, 0, TAU); c.fill();
  c.fillStyle = '#140C0A'; c.beginPath(); c.arc(-17 + lk * 4, -384 + br, 4.5 * blink, 0, TAU); c.arc(19 + lk * 4, -384 + br, 4.5 * blink, 0, TAU); c.fill();
  c.strokeStyle = o.beardCol ?? '#1A1210'; c.lineWidth = 6; c.beginPath(); c.moveTo(-32, -400 + br); c.lineTo(-8, -396 + br + (o.angry ? 4 : 0)); c.moveTo(32, -400 + br); c.lineTo(8, -396 + br + (o.angry ? 4 : 0)); c.stroke();
  c.fillStyle = 'rgba(0,0,0,0.12)'; c.beginPath(); c.moveTo(0, -380 + br); c.lineTo(-6 + lk * 6, -356 + br); c.lineTo(6 + lk * 6, -356 + br); c.fill();
  c.restore();
  // turban
  c.fillStyle = o.turban ?? '#B3262B';
  c.beginPath(); c.ellipse(0, -425 + br, 60, 34, 0, Math.PI, TAU); c.fill();
  c.beginPath(); c.moveTo(-58, -425 + br); c.quadraticCurveTo(0, -385 + br, 58, -425 + br); c.lineTo(52, -445 + br); c.quadraticCurveTo(0, -410 + br, -52, -445 + br); c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = 5; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-50, -430 - i * 10 + br); c.quadraticCurveTo(0, -400 - i * 12 + br, 50, -440 - i * 10 + br); c.stroke(); }
  c.restore();
  if (o.torch) torchAt(c, x + 160 * s, y - 470 * s, s, t);
  if (o.sword) { c.save(); c.strokeStyle = '#E6ECF5'; c.lineWidth = 9 * s; c.lineCap = 'round'; c.shadowColor = 'rgba(200,220,255,0.9)'; c.shadowBlur = 20; c.beginPath(); c.moveTo(x + 160 * s, y - 470 * s); c.quadraticCurveTo(x + 200 * s, y - 600 * s, x + 170 * s, y - 760 * s); c.stroke(); c.restore(); }
}
function torchAt(c, x, y, s, t) {
  c.fillStyle = '#4A2A14'; c.fillRect(x - 8 * s, y - 10 * s, 16 * s, 150 * s);
  glow(c, x, y - 40 * s, 220 * s, 'rgba(255,140,40,0.55)');
  flame(c, x, y - 10 * s, 110 * s, t, 3);
}

// The Rani, front-facing: white sari with a gold border, gold jewellery.
// o.sari / o.border / o.skin recolour her for other women (Ep 2: a Halba village woman).
export function rani(c, x, y, s, t, o = {}) {
  const br = Math.sin(t * 1.4) * 2.5, skin = o.skin ?? '#8A5634', talk = o.mouth ?? 0, sari = o.sari ?? '#F7F2E8', bord = o.border ?? '#E2B23A';
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = sari; c.beginPath(); c.moveTo(-130, -10); c.lineTo(130, -10); c.lineTo(150, 320); c.lineTo(-150, 320); c.fill();
  c.strokeStyle = bord; c.lineWidth = 9; c.beginPath(); c.moveTo(-150, 310); c.lineTo(150, 310); c.stroke();
  c.fillStyle = skin; c.beginPath(); c.ellipse(-50, 326, 30, 10, 0, 0, TAU); c.ellipse(50, 326, 30, 10, 0, 0, TAU); c.fill();
  c.fillStyle = sari; c.beginPath(); c.moveTo(-130, 0); c.quadraticCurveTo(-120, -200, -100, -270 + br); c.quadraticCurveTo(0, -300 + br, 100, -270 + br); c.quadraticCurveTo(120, -200, 130, 0); c.fill();
  c.strokeStyle = bord; c.lineWidth = 9; c.beginPath(); c.moveTo(-96, -276 + br); c.quadraticCurveTo(-20, -150, 70, 0); c.stroke();
  c.fillStyle = skin; c.fillRect(-20, -318 + br, 40, 46);
  c.beginPath(); c.ellipse(0, -365 + br, 46, 56, 0, 0, TAU); c.fill();
  c.fillStyle = '#140C0A'; c.beginPath(); c.ellipse(0, -390 + br, 50, 40, 0, Math.PI, TAU); c.fill(); c.beginPath(); c.arc(0, -420 + br, 24, 0, TAU); c.fill();
  c.fillStyle = sari; c.beginPath(); c.moveTo(-56, -380 + br); c.quadraticCurveTo(-60, -450 + br, 0, -455 + br); c.quadraticCurveTo(60, -450 + br, 56, -380 + br); c.quadraticCurveTo(80, -300, 104, -268 + br); c.lineTo(60, -280); c.quadraticCurveTo(52, -420 + br, 0, -425 + br); c.quadraticCurveTo(-52, -420 + br, -60, -280); c.lineTo(-104, -268 + br); c.quadraticCurveTo(-80, -300, -56, -380 + br); c.fill();
  c.strokeStyle = bord; c.lineWidth = 6; c.beginPath(); c.moveTo(-60, -282); c.quadraticCurveTo(-56, -420 + br, 0, -427 + br); c.quadraticCurveTo(56, -420 + br, 60, -282); c.stroke();
  const blink = Math.sin(t * 0.7 + 2) > 0.985 ? 0.15 : 1, lk = o.look ?? 0;
  c.save(); c.translate(lk * 8, 0);
  c.fillStyle = '#FFF'; c.beginPath(); c.ellipse(-16, -372 + br, 8, 5.5 * blink, 0, 0, TAU); c.ellipse(16, -372 + br, 8, 5.5 * blink, 0, 0, TAU); c.fill();
  c.fillStyle = '#140C0A'; c.beginPath(); c.arc(-15 + lk * 4, -372 + br, 4 * blink, 0, TAU); c.arc(17 + lk * 4, -372 + br, 4 * blink, 0, TAU); c.fill();
  c.strokeStyle = '#140C0A'; c.lineWidth = 4; c.beginPath(); c.moveTo(-28, -386 + br); c.lineTo(-6, -386 + br + (o.angry ? 3 : 0)); c.moveTo(28, -386 + br); c.lineTo(6, -386 + br + (o.angry ? 3 : 0)); c.stroke();
  c.fillStyle = '#9A2A2A'; c.beginPath(); c.ellipse(0, -338 + br, 11, 3 + talk * 7, 0, 0, TAU); c.fill();
  c.fillStyle = '#C81E2A'; c.beginPath(); c.arc(0, -398 + br, 4, 0, TAU); c.fill();
  c.restore();
  c.fillStyle = '#FFD54A'; c.beginPath(); c.arc(-46, -360 + br, 6, 0, TAU); c.arc(46, -360 + br, 6, 0, TAU); c.fill();
  for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(-28 + i * 7, -305 + Math.sin(i / 8 * Math.PI) * 14 + br, 3.5, 0, TAU); c.fill(); }
  c.strokeStyle = skin; c.lineWidth = 30; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-100, -255 + br); c.lineTo(-130, -150); c.lineTo(-100, -70); c.stroke();
  if (o.reach) { c.beginPath(); c.moveTo(100, -255 + br); c.lineTo(170, -230); c.lineTo(240, -200); c.stroke(); }
  else { c.beginPath(); c.moveTo(100, -255 + br); c.lineTo(130, -150); c.lineTo(100, -70); c.stroke(); }
  c.fillStyle = '#FFD54A'; c.fillRect(-140, -112, 24, 10); c.fillRect(o.reach ? 222 : 112, o.reach ? -212 : -112, 24, 10);
  c.restore();
}

// A British man seen from the front: red (or blue) coat, bicorne or wig, talking mouth.
export function brit(c, x, y, s, t, o = {}) {
  const br = Math.sin(t * 1.6) * 2.5, talk = o.mouth ?? 0, coat = o.coat ?? '#C0242E';
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#F2EEE4'; c.fillRect(-66, -10, 54, 190); c.fillRect(12, -10, 54, 190);
  c.fillStyle = '#141018'; rr(c, -70, 170, 60, 150, 10); rr(c, 10, 170, 60, 150, 10); rr(c, -78, 306, 76, 24, 8); rr(c, 2, 306, 76, 24, 8);
  c.fillStyle = coat; c.beginPath(); c.moveTo(-120, 60); c.lineTo(-120, 0); c.lineTo(120, 0); c.lineTo(120, 60); c.lineTo(80, 40); c.lineTo(-80, 40); c.fill();
  c.fillStyle = coat; c.beginPath(); c.moveTo(-120, 0); c.lineTo(-112, -262 + br); c.quadraticCurveTo(0, -292 + br, 112, -262 + br); c.lineTo(120, 0); c.fill();
  c.fillStyle = '#F5F0E6'; c.beginPath(); c.moveTo(-34, -280 + br); c.lineTo(34, -280 + br); c.lineTo(20, -150); c.lineTo(-20, -150); c.fill();
  if (coat === '#C0242E') { c.strokeStyle = '#F5F0E6'; c.lineWidth = 14; c.beginPath(); c.moveTo(-100, -250 + br); c.lineTo(80, 0); c.moveTo(100, -250 + br); c.lineTo(-80, 0); c.stroke(); }
  c.fillStyle = '#FFD54A'; c.fillRect(-122, -268 + br, 40, 14); c.fillRect(82, -268 + br, 40, 14);
  for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(-46, -230 + i * 44, 6, 0, TAU); c.arc(46, -230 + i * 44, 6, 0, TAU); c.fill(); }
  c.strokeStyle = coat; c.lineWidth = 34; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-108, -250 + br); c.lineTo(-140, -150); c.lineTo(-120, -70); c.stroke();
  if (o.point) { c.beginPath(); c.moveTo(108, -250 + br); c.lineTo(200, -290 + Math.sin(t * 5) * 8); c.lineTo(280, -300 + Math.sin(t * 5) * 8); c.stroke(); c.fillStyle = '#F0C8A8'; c.beginPath(); c.arc(292, -300 + Math.sin(t * 5) * 8, 18, 0, TAU); c.fill(); }
  else if (o.paper) { c.beginPath(); c.moveTo(108, -250 + br); c.lineTo(150, -200); c.lineTo(110, -170); c.stroke(); c.fillStyle = '#FFF4D6'; c.save(); c.translate(70, -220); c.rotate(-0.1); c.fillRect(-70, -90, 140, 180); c.fillStyle = '#B3262B'; c.beginPath(); c.arc(0, 70, 14, 0, TAU); c.fill(); c.restore(); }
  else { c.beginPath(); c.moveTo(108, -250 + br); c.lineTo(140, -150); c.lineTo(110, -70); c.stroke(); }
  if (o.sword) { c.save(); c.strokeStyle = '#E6ECF5'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(285, -300); c.lineTo(520, -420); c.stroke(); c.restore(); }
  c.fillStyle = '#F0C8A8'; c.fillRect(-20, -320 + br, 40, 46);
  c.beginPath(); c.ellipse(0, -372 + br, 46, 58, 0, 0, TAU); c.fill();
  const lk = o.look ?? 0;
  c.fillStyle = '#E8E4DC'; c.beginPath(); c.ellipse(-44, -380 + br, 14, 26, 0, 0, TAU); c.ellipse(44, -380 + br, 14, 26, 0, 0, TAU); c.fill();
  if (o.whiskers) { c.fillStyle = '#B8B0A8'; c.fillRect(-46, -380 + br, 12, 40); c.fillRect(34, -380 + br, 12, 40); }
  const blink = Math.sin(t * 0.9 + 1) > 0.985 ? 0.15 : 1;
  c.save(); c.translate(lk * 9, 0);
  c.fillStyle = '#FFF'; c.beginPath(); c.ellipse(-17, -382 + br, 8, 6 * blink, 0, 0, TAU); c.ellipse(17, -382 + br, 8, 6 * blink, 0, 0, TAU); c.fill();
  c.fillStyle = '#2A5A9A'; c.beginPath(); c.arc(-16 + lk * 4, -382 + br, 4 * blink, 0, TAU); c.arc(18 + lk * 4, -382 + br, 4 * blink, 0, TAU); c.fill();
  if (o.specs) { c.strokeStyle = '#C9A050'; c.lineWidth = 3; c.beginPath(); c.arc(-17, -382 + br, 14, 0, TAU); c.moveTo(31, -382 + br); c.arc(17, -382 + br, 14, 0, TAU); c.stroke(); }
  c.strokeStyle = '#8A7A6A'; c.lineWidth = 5;
  const ang = o.angry ? 6 : o.shock ? -6 : 0;
  c.beginPath(); c.moveTo(-30, -400 + br - (o.shock ? 6 : 0)); c.lineTo(-6, -398 + br + ang); c.moveTo(30, -400 + br - (o.shock ? 6 : 0)); c.lineTo(6, -398 + br + ang); c.stroke();
  c.fillStyle = 'rgba(200,100,90,0.35)'; c.beginPath(); c.moveTo(0, -378 + br); c.lineTo(-7, -352 + br); c.lineTo(7, -352 + br); c.fill();
  c.fillStyle = '#7A2A2A'; c.beginPath(); c.ellipse(0, -334 + br, 13, 2.5 + (o.shock ? 9 : talk * 10), 0, 0, TAU); c.fill();
  c.restore();
  if (o.hat !== false) {
    c.fillStyle = '#141018'; c.beginPath(); c.moveTo(-96, -418 + br); c.quadraticCurveTo(0, -500 + br, 96, -418 + br); c.quadraticCurveTo(0, -440 + br, -96, -418 + br); c.fill();
    c.fillStyle = '#FFD54A'; c.beginPath(); c.arc(40, -446 + br, 7, 0, TAU); c.fill();
  } else { c.fillStyle = '#E8E4DC'; c.beginPath(); c.ellipse(0, -418 + br, 50, 26, 0, Math.PI, TAU); c.fill(); }
  c.restore();
}

// The daroga: plump, cream turban, dark-blue coat with a brass badge, a cane.
export function daroga(c, x, y, s, t, o = {}) {
  const br = Math.sin(t * 1.6) * 3, talk = o.mouth ?? 0, skin = '#8A5634';
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#F2E6C8'; c.fillRect(-70, 80, 56, 240); c.fillRect(14, 80, 56, 240);
  c.fillStyle = '#5A2A14'; rr(c, -80, 306, 76, 24, 8); rr(c, 4, 306, 76, 24, 8);
  c.fillStyle = '#1E2E6A'; c.beginPath(); c.moveTo(-140, -10); c.lineTo(140, -10); c.lineTo(130, 130); c.lineTo(-130, 130); c.fill();
  c.fillStyle = '#1E2E6A'; c.beginPath(); c.moveTo(-140, 0); c.quadraticCurveTo(-150, -150, -116, -262 + br); c.quadraticCurveTo(0, -296 + br, 116, -262 + br); c.quadraticCurveTo(150, -150, 140, 0); c.fill();
  c.fillStyle = '#E2B23A'; c.beginPath(); c.arc(-50, -200, 18, 0, TAU); c.fill();
  c.fillStyle = '#F2E6C8'; c.fillRect(-10, -270, 20, 270);
  c.strokeStyle = '#1E2E6A'; c.lineWidth = 36; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-110, -250 + br); c.lineTo(-150, -150); c.lineTo(-120, -70); c.stroke();
  const cane = o.cane ?? 0;
  c.beginPath(); c.moveTo(110, -250 + br); c.lineTo(170, -250 - cane * 60); c.lineTo(220, -300 - cane * 100); c.stroke();
  c.strokeStyle = '#6A3A1E'; c.lineWidth = 9; c.beginPath(); c.moveTo(220, -300 - cane * 100); c.lineTo(250 + cane * 60, -520 - cane * 40); c.stroke();
  c.fillStyle = skin; c.fillRect(-22, -320 + br, 44, 46);
  c.beginPath(); c.ellipse(0, -370 + br, 56, 60, 0, 0, TAU); c.fill();
  c.fillStyle = '#140C0A'; c.beginPath(); c.moveTo(-38, -345 + br); c.quadraticCurveTo(0, -362 + br, 38, -345 + br); c.quadraticCurveTo(46, -330 + br, 52, -340 + br); c.quadraticCurveTo(0, -350 + br, -52, -340 + br); c.quadraticCurveTo(-46, -330 + br, -38, -345 + br); c.fill();
  c.fillStyle = '#5A1A1A'; c.beginPath(); c.ellipse(0, -330 + br, 12, 2.5 + talk * 9, 0, 0, TAU); c.fill();
  c.fillStyle = '#FFF'; c.beginPath(); c.ellipse(-19, -382 + br, 8, 5, 0, 0, TAU); c.ellipse(19, -382 + br, 8, 5, 0, 0, TAU); c.fill();
  c.fillStyle = '#140C0A'; c.beginPath(); c.arc(-18, -382 + br, 4, 0, TAU); c.arc(20, -382 + br, 4, 0, TAU); c.fill();
  c.strokeStyle = '#140C0A'; c.lineWidth = 5; c.beginPath(); c.moveTo(-32, -397 + br); c.lineTo(-8, -393 + br); c.moveTo(32, -397 + br); c.lineTo(8, -393 + br); c.stroke();
  c.fillStyle = '#F2E2B8'; c.beginPath(); c.ellipse(0, -425 + br, 64, 38, 0, Math.PI, TAU); c.fill(); c.beginPath(); c.ellipse(0, -425 + br, 64, 12, 0, 0, TAU); c.fill();
  c.restore();
}

// ---------------- places ----------------

// A Company office interior at night: panelled wall, a rain window with lightning, a desk with ledger and candle.
export function office(c, t, o = {}) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2A1A22'); g.addColorStop(1, '#4A2A20');
  c.fillStyle = g; c.fillRect(-300, -300, W + 600, H + 600);
  c.fillStyle = 'rgba(0,0,0,0.18)'; for (let i = -2; i < 12; i++) c.fillRect(i * 200 + 30, -300, 12, H + 600);
  // window
  const wx = o.winX ?? 1320, wy = 150, ww = 420, wh = 470;
  const fl = o.flash ?? 0;
  const sg = c.createLinearGradient(0, wy, 0, wy + wh); sg.addColorStop(0, `rgb(${30 + fl * 180},${40 + fl * 180},${90 + fl * 160})`); sg.addColorStop(1, `rgb(${20 + fl * 120},${20 + fl * 120},${50 + fl * 120})`);
  c.fillStyle = sg; c.fillRect(wx, wy, ww, wh);
  c.strokeStyle = 'rgba(200,220,255,0.35)'; c.lineWidth = 2;
  for (let i = 0; i < 40; i++) { const rx = wx + hash(i, 71) * ww, ry = wy + ((hash(i, 72) * wh + t * 600) % wh); c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx - 6, ry + 26); c.stroke(); }
  c.fillStyle = '#1A0E0C'; c.fillRect(wx - 16, wy - 16, ww + 32, 16); c.fillRect(wx - 16, wy + wh, ww + 32, 20); c.fillRect(wx - 16, wy, 16, wh); c.fillRect(wx + ww, wy, 16, wh); c.fillRect(wx + ww / 2 - 7, wy, 14, wh); c.fillRect(wx, wy + wh / 2 - 7, ww, 14);
  if (fl > 0) { c.fillStyle = `rgba(200,215,255,${fl * 0.35})`; c.fillRect(-300, -300, W + 600, H + 600); }
  // shelves with files
  for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { c.fillStyle = ['#7A2A2A', '#2A4A6A', '#6A5A2A', '#3A2A4A'][(i + r) % 4]; c.fillRect(150 + i * 46, 180 + r * 150, 38, 120 - hash(i, r) * 30); }
  c.fillStyle = '#2A160E'; for (let r = 0; r < 3; r++) c.fillRect(130, 300 + r * 150, 460, 14);
}
export function desk(c, t, o = {}) {
  c.fillStyle = '#5A3420'; c.fillRect(-300, 760, W + 600, 400);
  c.fillStyle = '#3A2214'; c.fillRect(-300, 760, W + 600, 22);
  // ledger
  c.save(); c.translate(o.ledgerX ?? 760, 850); c.rotate(-0.04);
  c.fillStyle = '#6A1A1A'; rr(c, -260, -70, 520, 160, 10);
  c.fillStyle = '#F4E6C4'; rr(c, -248, -64, 240, 146, 6); rr(c, 8, -64, 240, 146, 6);
  c.strokeStyle = 'rgba(80,50,30,0.4)'; c.lineWidth = 2; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-230, -40 + i * 22); c.lineTo(-30, -40 + i * 22); c.moveTo(26, -40 + i * 22); c.lineTo(230, -40 + i * 22); c.stroke(); }
  if (o.word) { c.fillStyle = '#2A1408'; c.font = `700 40px "Kalam"`; c.textAlign = 'left'; const n = Math.floor(clamp01(o.wordK ?? 1) * o.word.length); c.fillText(o.word.slice(0, n), 30, 20); }
  c.restore();
  // candle
  const cx = o.candleX ?? 1180;
  c.fillStyle = '#F4EAD0'; c.fillRect(cx - 14, 690, 28, 80); c.fillStyle = '#C9A050'; c.fillRect(cx - 30, 764, 60, 10);
  glow(c, cx, 670, 300, 'rgba(255,190,90,0.45)'); flame(c, cx, 692, 50 + (o.gust ?? 0) * 10, t, 4);
}

// A village square: forest edge, huts, red earth, a light tone per palette.
export function square(c, t, pal = 'golden', pan = 0) {
  const P = PAL[pal];
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, P.sky[0]); g.addColorStop(1, P.sky[1]);
  c.fillStyle = g; c.fillRect(-300, -300, W + 600, H + 600);
  if (P.sun) glow(c, 1500, 330, 420, 'rgba(255,230,170,0.6)');
  for (let i = 0; i < 16; i++) salTree(c, ((i * 170 - pan * 0.3) % 2900 + 2900) % 2900 - 400, 640, 0.6 + hash(i, 3) * 0.2, t, P.far, i);
  c.fillStyle = P.ground; c.fillRect(-300, 620, W + 600, H);
  const eg = c.createLinearGradient(0, 620, 0, H); eg.addColorStop(0, 'rgba(255,200,140,0.15)'); eg.addColorStop(1, 'rgba(60,20,10,0.35)');
  c.fillStyle = eg; c.fillRect(-300, 620, W + 600, H);
  [[-60, 0.75], [330, 0.62], [1500, 0.7], [1880, 0.6]].forEach(([x, s], i) => hut(c, x - pan * 0.6, 690, s, t, {}));
}

// An open plain with a river and a dusty sky (Buxar).
export function plain(c, t, pan = 0) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#E07A3A'); g.addColorStop(0.55, '#F6C27A'); g.addColorStop(1, '#C88A4A');
  c.fillStyle = g; c.fillRect(-300, -300, W + 600, H + 600);
  glow(c, 600, 380, 400, 'rgba(255,240,200,0.6)');
  c.fillStyle = '#9A6A4A'; c.beginPath(); c.moveTo(-300, 600); for (let x = -300; x <= W + 300; x += 60) c.lineTo(x, 580 + Math.sin((x + pan * 0.2) * 0.004) * 30); c.lineTo(W + 300, H + 300); c.lineTo(-300, H + 300); c.fill();
  c.fillStyle = 'rgba(120,180,230,0.8)'; c.beginPath(); c.moveTo(-300, 640); c.quadraticCurveTo(900, 600, W + 300, 660); c.lineTo(W + 300, 690); c.quadraticCurveTo(900, 640, -300, 676); c.fill();
  c.fillStyle = '#B07A48'; c.fillRect(-300, 700, W + 600, H);
  for (let i = 0; i < 10; i++) { const x = ((i * 260 - pan) % 2600 + 2600) % 2600 - 300; c.fillStyle = '#F2E6C8'; c.beginPath(); c.moveTo(x, 640); c.lineTo(x + 40, 590); c.lineTo(x + 80, 640); c.fill(); }
  dust(c, t, 40, '255,230,190');
}

// Cracked famine earth under a white sun, a dead tree.
export function famineField(c, t) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#F3E3B4'); g.addColorStop(1, '#E8C27A');
  c.fillStyle = g; c.fillRect(-300, -300, W + 600, H + 600);
  glow(c, 1400, 220, 360, 'rgba(255,255,240,0.9)');
  c.fillStyle = '#C98E4E'; c.fillRect(-300, 600, W + 600, H);
  c.strokeStyle = 'rgba(90,50,20,0.55)'; c.lineWidth = 3;
  for (let i = 0; i < 70; i++) { const x = hash(i, 81) * (W + 200) - 100, y = 620 + hash(i, 82) * 460; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 4; j++) c.lineTo(x + (hash(i, j + 83) - 0.5) * 160, y + (hash(i, j + 90) - 0.3) * 60); c.stroke(); }
  c.strokeStyle = '#4A2E1A'; c.lineWidth = 22; c.lineCap = 'round';
  c.beginPath(); c.moveTo(380, 640); c.lineTo(400, 380); c.lineTo(330, 280); c.moveTo(400, 420); c.lineTo(500, 320); c.lineTo(540, 240); c.moveTo(398, 480); c.lineTo(300, 420); c.stroke();
  // heat shimmer
  c.fillStyle = 'rgba(255,255,255,0.05)'; for (let i = 0; i < 6; i++) c.fillRect(-300, 560 + i * 12 + Math.sin(t * 3 + i) * 4, W + 600, 4);
}

// A lamp-lit palace room (Karnagarh): arches, curtains, oil lamps.
export function palace(c, t) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3A0E1E'); g.addColorStop(1, '#7A2A1A');
  c.fillStyle = g; c.fillRect(-300, -300, W + 600, H + 600);
  for (let i = 0; i < 4; i++) {
    const x = 160 + i * 520;
    c.fillStyle = 'rgba(255,190,110,0.12)'; c.beginPath(); c.moveTo(x, 880); c.lineTo(x, 330); c.quadraticCurveTo(x + 180, 120, x + 360, 330); c.lineTo(x + 360, 880); c.fill();
    c.strokeStyle = '#E2B23A'; c.lineWidth = 6; c.beginPath(); c.moveTo(x, 880); c.lineTo(x, 330); c.quadraticCurveTo(x + 180, 120, x + 360, 330); c.lineTo(x + 360, 880); c.stroke();
    glow(c, x + 180, 520, 200, 'rgba(255,180,80,0.35)'); flame(c, x + 180, 540, 34, t, i);
  }
  c.fillStyle = '#8A1A2A'; for (let i = 0; i < 2; i++) { const x = i ? W - 180 : -40; c.beginPath(); c.moveTo(x, -100); c.quadraticCurveTo(x + 120 + Math.sin(t + i) * 10, 500, x + 40, H + 100); c.lineTo(x + 220, H + 100); c.quadraticCurveTo(x + 260, 400, x + 220, -100); c.fill(); }
  c.fillStyle = '#4A1A12'; c.fillRect(-300, 880, W + 600, 300);
  c.fillStyle = 'rgba(226,178,58,0.25)'; for (let i = -2; i < 14; i++) c.fillRect(i * 160, 880, 6, 300);
}
export function chest(c, x, y, s, t, open = 1) {
  const q = smooth(open);
  c.save(); c.translate(x, y); c.scale(s, s);
  if (q > 0) {
    // the open lid seen from the front: its inside rises behind the box
    c.fillStyle = '#3A1A0A'; c.beginPath(); c.moveTo(-180, -120); c.lineTo(-160, -120 - 150 * q); c.lineTo(160, -120 - 150 * q); c.lineTo(180, -120); c.fill();
    c.strokeStyle = '#E2B23A'; c.lineWidth = 8; c.stroke();
    glow(c, 0, -150, 340 * q, 'rgba(255,230,140,0.75)');
    for (let i = 0; i < 34; i++) { const hx = -160 + hash(i, 5) * 320, hy = -122 - Math.sin((hx + 160) / 320 * Math.PI) * 46 * hash(i, 6); c.fillStyle = i % 3 ? '#E8E8F0' : '#FFD54A'; c.beginPath(); c.ellipse(hx, hy, 17, 8, 0, 0, TAU); c.fill(); }
    sparkles(c, 0, -170, (t * 0.7) % 1, 8, 140, ['#FFF6C8', '#FFD54A'], 3);
  } else {
    c.fillStyle = '#6A3618'; c.beginPath(); c.moveTo(-180, -120); c.quadraticCurveTo(0, -200, 180, -120); c.fill();
  }
  c.fillStyle = '#5A2E14'; rr(c, -180, -120, 360, 140, 12);
  c.fillStyle = 'rgba(255,255,255,0.08)'; rr(c, -170, -112, 340, 40, 8);
  c.fillStyle = '#E2B23A'; c.fillRect(-180, -70, 360, 14); c.fillRect(-12, -120, 24, 140);
  c.fillStyle = '#FFD54A'; rr(c, -22, -84, 44, 40, 8);
  c.restore();
}

// A jail cell: stone wall, a barred moonlit window.
export function jail(c, t) {
  c.fillStyle = '#2A2A3A'; c.fillRect(-300, -300, W + 600, H + 600);
  for (let r = 0; r < 14; r++) for (let i = 0; i < 16; i++) { c.fillStyle = (r + i) % 3 ? '#343448' : '#3C3C52'; c.fillRect(i * 140 - (r % 2) * 70 - 100, r * 80 - 40, 132, 72); }
  const wx = 760, wy = 160;
  c.fillStyle = '#9CC8FF'; c.fillRect(wx, wy, 400, 300); glow(c, wx + 200, wy + 150, 500, 'rgba(160,200,255,0.4)');
  c.fillStyle = '#E8F0FF'; c.beginPath(); c.arc(wx + 280, wy + 110, 40, 0, TAU); c.fill();
  c.fillStyle = '#1A1A24'; for (let i = 0; i <= 6; i++) c.fillRect(wx + i * 64 - 6, wy, 12, 300);
  const lg = c.createLinearGradient(wx, wy, wx + 300, H); lg.addColorStop(0, 'rgba(160,200,255,0.18)'); lg.addColorStop(1, 'rgba(160,200,255,0)');
  c.fillStyle = lg; c.beginPath(); c.moveTo(wx, wy + 300); c.lineTo(wx + 400, wy + 300); c.lineTo(wx + 700, H + 100); c.lineTo(wx + 100, H + 100); c.fill();
  c.fillStyle = '#22222E'; c.fillRect(-300, 900, W + 600, 300);
}

// A Company council room in Calcutta, daylight: columns, a long table.
export function council(c, t) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#F3E6C8'); g.addColorStop(1, '#D8BE8A');
  c.fillStyle = g; c.fillRect(-300, -300, W + 600, H + 600);
  for (let i = 0; i < 6; i++) { const x = 60 + i * 360; c.fillStyle = '#FFF8E8'; c.fillRect(x, 80, 90, 760); c.fillStyle = 'rgba(0,0,0,0.08)'; c.fillRect(x + 60, 80, 30, 760); c.fillStyle = '#EADBB8'; c.fillRect(x - 20, 60, 130, 40); c.fillRect(x - 20, 830, 130, 30); }
  for (let i = 0; i < 5; i++) { const x = 190 + i * 360; c.fillStyle = 'rgba(140,200,255,0.5)'; c.fillRect(x, 200, 140, 360); c.fillStyle = 'rgba(255,255,255,0.4)'; c.fillRect(x + 66, 200, 8, 360); }
  c.fillStyle = '#5A2E14'; c.fillRect(-300, 820, W + 600, 400); c.fillStyle = '#7A4220'; c.fillRect(-300, 820, W + 600, 24);
}

// A hill fort on a rocky hill at dusk (Dongar).
export function hillFort(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#3A1E2A'; c.beginPath(); c.moveTo(-700, 200); c.quadraticCurveTo(-300, -120, 0, -130); c.quadraticCurveTo(320, -120, 720, 200); c.fill();
  c.fillStyle = '#5A2E36'; c.fillRect(-240, -300, 480, 190);
  for (let i = 0; i < 10; i++) c.fillRect(-240 + i * 50, -340, 30, 44);
  c.fillRect(-70, -400, 140, 110); for (let i = 0; i < 3; i++) c.fillRect(-70 + i * 52, -432, 32, 36);
  c.fillStyle = 'rgba(255,190,90,0.85)'; c.fillRect(-160, -240, 30, 40); c.fillRect(130, -240, 30, 40); c.fillRect(-14, -360, 28, 40);
  // flags
  [[-200, -340], [200, -340], [0, -432]].forEach(([fx, fy], i) => {
    c.strokeStyle = '#2A1410'; c.lineWidth = 5; c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx, fy - 90); c.stroke();
    c.fillStyle = '#FF8A1F'; c.beginPath(); c.moveTo(fx, fy - 90); for (let k = 0; k <= 8; k++) c.lineTo(fx + k * 10, fy - 90 + Math.sin(k * 0.8 - t * 7 + i) * 6 + k * 2); c.lineTo(fx, fy - 50); c.fill();
  });
  c.restore();
}

// A parchment map table with the official India outline in ink.
export function parchmentMap(c, india, x, y, w, h, t, o = {}) {
  c.save();
  c.fillStyle = 'rgba(0,0,0,0.35)'; rr(c, x + 14, y + 18, w, h, 18);
  c.fillStyle = '#EEDDB8'; rr(c, x, y, w, h, 18);
  c.fillStyle = 'rgba(150,100,50,0.12)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(x + hash(i, 61) * w, y + hash(i, 62) * h, 60 + hash(i, 63) * 120, 0, TAU); c.fill(); }
  const [lo0, lo1, la0, la1] = o.box ?? [84, 90.5, 20.5, 25.5];
  const P = (lo, la) => [x + (lo - lo0) / (lo1 - lo0) * w, y + (la1 - la) / (la1 - la0) * h];
  c.beginPath(); c.roundRect(x, y, w, h, 18); c.clip();
  c.strokeStyle = '#5A3A1A'; c.lineWidth = 4; c.fillStyle = 'rgba(160,110,60,0.18)';
  for (const r of india.rings) { c.beginPath(); r.forEach(([lo, la], i) => { const [px, py] = P(lo, la); if (i) c.lineTo(px, py); else c.moveTo(px, py); }); c.closePath(); c.fill(); c.stroke(); }
  c.restore();
  return P;
}

// Rebels: quick colourful front-facing fighters for crowd shots (warrior silhouettes, warm rim).
export function fighters(c, t, n, y, s, o = {}) {
  for (let i = 0; i < n; i++) {
    const x = (o.x0 ?? 100) + i * (o.gap ?? 170) + Math.sin(i * 7) * 40 + (o.run ? ((t * 300 + i * 50) % 300) : 0);
    warrior(c, x, y + (i % 2) * 30, s * (0.9 + hash(i, 2) * 0.2), t, { weapon: ['bow', 'spear', 'axe', 'torch'][i % 4], pose: o.pose ?? (o.run ? 'run' : i % 3 ? 'stand' : 'raise'), rim: o.rim ?? '#FFB050', dark: o.dark ?? '#1A0C10', seed: i * 3, flip: o.flip });
  }
}
