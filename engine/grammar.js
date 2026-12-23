// "Grammar Arena" kit for the English Grammar reels (videos/english-grammar).
// Portrait 1080x1920, bright and positive: sunny skies, green grounds, a warm
// classroom, a party gradient for revise/quiz. Built on the optics/space kits
// (type, chips, rings, the full-body kid). Everything that is not plain
// background stays inside y 384–1536 (owner, 2026-10-29). Every drawing
// depends only on its arguments and `t`, so frames render the same every time.
import { clamp, hash, lerp, noise1, outCubic, win } from './core.js';
import * as O from './optics.js';
import * as S from './space.js';

export { W, H, C, pop, life, title, text, chip, ring, burst, sparkle, glow, rrect, tick, cross, kid, bandA, SAFE_TOP, SAFE_BOT } from './optics.js';
const { W, H, C, pop } = O;
const TAU = Math.PI * 2;
export const INK = '#1B1E3A';
export const COL = { red: '#FF3D5A', green: '#22C55E', gold: '#FFC12E', blue: '#2F7BFF', pink: '#FF4FA3', violet: '#8B5CFF', cyan: '#18C8F0', orange: '#FF8A1F' };
const FONT = '"Baloo 2", "Noto Sans Devanagari", sans-serif';

export const hit = (t, at) => win(t, at - 0.05, at + 0.1) * (1 - win(t, at + 0.1, at + 0.55));
export const SC = (t, a, b) => win(t, a - 0.12, a + 0.13) * (1 - win(t, b - 0.12, b + 0.13));
export const prog = (t, a, b) => outCubic(win(t, a, b));
export function with_(ctx, a, fn) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; fn(); ctx.restore(); }

// ------------------------------------------------------------- backgrounds

function cloud(ctx, x, y, s, a = 1) {
  ctx.save(); ctx.globalAlpha *= a * 0.95; ctx.fillStyle = '#FFFFFF';
  for (const [dx, dy, r] of [[0, 0, 46], [44, -18, 52], [92, 0, 42], [46, 14, 44]]) { ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, TAU); ctx.fill(); }
  ctx.restore();
}

// Sunny day: blue sky to the top edge, a sun with turning rays, drifting
// clouds (inside the band), green grass to the bottom edge with tufts.
export function sunny(ctx, t, o = {}) {
  const hz = o.hz ?? 1180;
  const g = ctx.createLinearGradient(0, -300, 0, hz);
  g.addColorStop(0, o.top || '#3AA8FF'); g.addColorStop(1, o.low || '#C8F0FF');
  ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, hz + 300);
  if (o.sun !== false) sunDisc(ctx, o.sunX ?? 880, o.sunY ?? 520, 70, t);
  for (let i = 0; i < 4; i++) {
    const x = ((hash(i, 11) * 1400 + t * (14 + 10 * hash(i, 12))) % 1500) - 260;
    cloud(ctx, x, 460 + hash(i, 13) * 380, 0.7 + 0.5 * hash(i, 14), 0.9);
  }
  if (o.hills !== false) {
    ctx.fillStyle = o.hill || '#8EDB6A';
    ctx.beginPath(); ctx.moveTo(-300, hz);
    for (let x = -300; x <= W + 300; x += 60) ctx.lineTo(x, hz - 60 - 40 * Math.sin(x * 0.006 + 1.3));
    ctx.lineTo(W + 300, hz); ctx.fill();
  }
  const gg = ctx.createLinearGradient(0, hz, 0, H + 300);
  gg.addColorStop(0, o.grass || '#6CCF4A'); gg.addColorStop(1, o.grass2 || '#2F9E44');
  ctx.fillStyle = gg; ctx.fillRect(-300, hz, W + 600, H - hz + 600);
  ctx.strokeStyle = 'rgba(30,110,40,0.5)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const x = hash(i, 21) * W, y = hz + 30 + hash(i, 22) * 330, sw = Math.sin(t * 2 + i) * 4;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 6 + sw, y - 18); ctx.moveTo(x, y); ctx.lineTo(x + 6 + sw, y - 20); ctx.stroke();
  }
  for (let i = 0; i < 14; i++) {
    const x = hash(i, 31) * W, y = hz + 50 + hash(i, 32) * 300;
    ctx.fillStyle = ['#FFFFFF', '#FFD84A', '#FF7AB6'][i % 3];
    ctx.beginPath(); ctx.arc(x, y, 7, 0, TAU); ctx.fill();
  }
}

export function sunDisc(ctx, x, y, r, t, a = 1) {
  ctx.save(); ctx.globalAlpha *= a;
  ctx.translate(x, y); ctx.rotate(t * 0.25);
  ctx.fillStyle = 'rgba(255,214,80,0.55)';
  for (let i = 0; i < 12; i++) { ctx.rotate(TAU / 12); ctx.beginPath(); ctx.moveTo(r * 1.15, -10); ctx.lineTo(r * 1.75, 0); ctx.lineTo(r * 1.15, 10); ctx.fill(); }
  ctx.restore();
  O.glow(ctx, x, y, r * 2.4, 'rgba(255,230,120,0.6)', a);
  ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = '#FFD43B'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
}

// Warm evening: orange-gold sky, violet hills, grass.
export function sunset(ctx, t) {
  sunny(ctx, t, { top: '#FF7E5F', low: '#FFD36E', hill: '#B07BD8', grass: '#79C65A', grass2: '#3E9A48', sunY: 1000, sunX: 540 });
}

// A cricket ground: sunny sky, striped outfield, a pitch, the boundary rope.
export function ground(ctx, t) {
  sunny(ctx, t, { hz: 1020, hills: false });
  ctx.fillStyle = '#5C6CFF'; ctx.fillRect(-300, 960, W + 600, 60); // far stand
  for (let i = 0; i < 40; i++) { ctx.fillStyle = ['#FF5A7A', '#FFD84A', '#FFFFFF', '#38D2FF'][i % 4]; ctx.beginPath(); ctx.arc(i * 30 + 10, 975 + (i % 2) * 18 + Math.sin(t * 6 + i) * 3, 8, 0, TAU); ctx.fill(); }
  for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.08)' : 'rgba(0,60,0,0.06)'; ctx.fillRect(-300, 1020 + i * 120, W + 600, 120); }
  ctx.fillStyle = '#E9C88A';
  ctx.beginPath(); ctx.moveTo(470, 1040); ctx.lineTo(610, 1040); ctx.lineTo(700, 1560); ctx.lineTo(380, 1560); ctx.fill();
}

// Classroom: cream wall, a green chalkboard, two windows with sky, a wooden floor.
export function classroom(ctx, t, o = {}) {
  const fl = o.floor ?? 1160;
  ctx.fillStyle = '#FFE6A8'; ctx.fillRect(-300, -300, W + 600, fl + 300);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  for (let x = -300; x < W + 300; x += 120) ctx.fillRect(x, -300, 50, fl + 300);
  for (const wx of [40, 900]) {
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(wx - 10, 600, 160, 260);
    const g = ctx.createLinearGradient(0, 610, 0, 850); g.addColorStop(0, '#4FB8FF'); g.addColorStop(1, '#C8F0FF');
    ctx.fillStyle = g; ctx.fillRect(wx, 610, 140, 240);
    cloud(ctx, wx + 20 + ((t * 12) % 120), 680, 0.35);
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(wx + 66, 610, 8, 240); ctx.fillRect(wx, 726, 140, 8);
  }
  if (o.board !== false) board(ctx, 150, 404, 780, o.boardH ?? 496);
  const g = ctx.createLinearGradient(0, fl, 0, H + 300);
  g.addColorStop(0, '#D99A5B'); g.addColorStop(1, '#A8693A');
  ctx.fillStyle = g; ctx.fillRect(-300, fl, W + 600, H - fl + 600);
  ctx.strokeStyle = 'rgba(90,50,20,0.35)'; ctx.lineWidth = 3;
  for (let y = fl + 40; y < H + 100; y += 70) { ctx.beginPath(); ctx.moveTo(-300, y); ctx.lineTo(W + 300, y); ctx.stroke(); }
  ctx.fillStyle = '#8A5A33'; ctx.fillRect(-300, fl - 14, W + 600, 18);
}

export function board(ctx, x, y, w, h) {
  ctx.fillStyle = '#9B6B3E'; O.rrect(ctx, x - 16, y - 16, w + 32, h + 32, 14); ctx.fill();
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#2E7D5B'); g.addColorStop(1, '#22654A');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(255,255,255,0.06)'; for (let i = 0; i < 5; i++) ctx.fillRect(x + 30 + i * 130, y + 40 + (i % 2) * 60, 90, 6);
}

// The board's heading: what is being taught, written small and calm at the
// top of the board (rule number + topic), with a chalk line under it.
const rrectPath = (ctx, x, y, w, h, r) => O.rrect(ctx, x, y, w, h, r);
export function boardHead(ctx, rule, topic, a, t = 0) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  // the rule number is the highlight: a glowing gold pill with ink letters
  ctx.font = `800 66px ${FONT}`;
  const rw = ctx.measureText(rule).width + 64;
  ctx.save(); ctx.shadowColor = '#FFD43B'; ctx.shadowBlur = 30 + 12 * Math.sin(t * 3);
  ctx.fillStyle = '#FFD43B'; rrectPath(ctx, 540 - rw / 2, 410, rw, 84, 42); ctx.fill(); ctx.restore();
  ctx.lineWidth = 5; ctx.strokeStyle = '#1B1E3A'; rrectPath(ctx, 540 - rw / 2, 410, rw, 84, 42); ctx.stroke();
  ctx.fillStyle = '#1B1E3A'; ctx.fillText(rule, 540, 455);
  ctx.font = `800 78px ${FONT}`; ctx.fillStyle = '#FFFFFF';
  const k = Math.min(1, 720 / ctx.measureText(topic).width);
  ctx.save(); ctx.translate(540, 540); ctx.scale(k, k); ctx.fillText(topic, 0, 0); ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 4; ctx.setLineDash([18, 10]);
  ctx.beginPath(); ctx.moveTo(220, 596); ctx.lineTo(860, 596); ctx.stroke();
  ctx.restore();
}

// Party gradient with turning soft rays and confetti (confetti stays in the band).
export function party(ctx, t, c1 = '#6D4BFF', c2 = '#FF5FA8') {
  const g = ctx.createLinearGradient(0, -300, 0, H + 300);
  g.addColorStop(0, c1); g.addColorStop(1, c2);
  ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(t * 0.08);
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  for (let i = 0; i < 14; i++) { ctx.rotate(TAU / 14); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(1600, -120); ctx.lineTo(1600, 120); ctx.fill(); }
  ctx.restore();
  confetti(ctx, t, 1);
}

export function confetti(ctx, t, a = 1, n = 50) {
  for (let i = 0; i < n; i++) {
    const y = ((hash(i, 41) * 1200 + t * (60 + 60 * hash(i, 42))) % 1200) + 360;
    const x = hash(i, 43) * W + Math.sin(t * 1.5 + i) * 30;
    const ba = O.bandA(y) * a;
    if (ba <= 0) continue;
    ctx.save(); ctx.globalAlpha *= ba * 0.85; ctx.translate(x, y); ctx.rotate(t * 3 + i);
    ctx.fillStyle = ['#FFD84A', '#FFFFFF', '#38D2FF', '#7CFF8A', '#FF8AD0'][i % 5];
    ctx.fillRect(-9, -5, 18, 10); ctx.restore();
  }
}

// ------------------------------------------------------------------ people

// A full-body kid (front-facing, blinking, breathing) with an optional girl
// look (ponytail, bow, skirt) and a moving mouth while `talk` > 0.
export function person(ctx, x, y, s, t, o = {}) {
  const ph = o.ph || 0;
  O.kid(ctx, x, y, s, t, o);
  const bob = Math.sin(t * 2 + ph) * 3;
  const hx = x, hy = y - (bob + 362) * s;
  ctx.save(); ctx.translate(hx, hy); ctx.scale(s, s);
  if (o.girl) {
    const hair = '#2A1A1E';
    ctx.fillStyle = hair;
    const sw = Math.sin(t * 2.4 + ph) * 0.12;
    for (const d of [-1, 1]) {
      ctx.save(); ctx.translate(58 * d, -6); ctx.rotate(-d * (0.22 + sw));
      ctx.beginPath(); ctx.ellipse(16 * d, 42, 18, 46, 0, 0, TAU); ctx.fill(); ctx.restore();
    }
    ctx.fillStyle = o.bow || '#FF4FA3';
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(48 * d, -18); ctx.lineTo(74 * d, -36); ctx.lineTo(76 * d, 2); ctx.fill(); }
    // skirt over the top of the legs
    ctx.fillStyle = o.skirt || '#7B5CFF';
    ctx.beginPath(); ctx.moveTo(-50, 220); ctx.lineTo(50, 220); ctx.lineTo(74, 320); ctx.lineTo(-74, 320); ctx.closePath(); ctx.fill();
  }
  if (o.talk > 0) {
    const open = o.talk * (0.3 + 0.7 * Math.abs(Math.sin(t * 17 + ph * 3)));
    ctx.fillStyle = '#7A1E2A';
    ctx.beginPath(); ctx.ellipse(0, 22, 14, 3 + 13 * open, 0, 0, TAU); ctx.fill();
  }
  if (o.cap) { ctx.fillStyle = o.cap; ctx.beginPath(); ctx.arc(0, -14, 56, Math.PI, TAU); ctx.fill(); ctx.fillRect(0, -18, 78, 14); }
  ctx.restore();
  return [hx, hy - 60 * s];
}

// Name tag that floats above a speaker while they speak.
export function nameTag(ctx, name, x, y, a, col = COL.blue) {
  if (a <= 0) return;
  O.chip(ctx, name, x, y + 6 * Math.sin(a * 3), a, col, { size: 40, fill: col, color: '#FFFFFF' });
}

// Speech bubble with coloured segments: [[text, kind]] kind = 'n' | 'bad' | 'good'.
// The tail points at (tx, ty). Wraps inside `w`.
export function bubble(ctx, x, y, w, segs, p, tx, ty, o = {}) {
  if (p <= 0) return;
  const size = o.size || 52, lh = size * 1.25;
  ctx.save();
  ctx.font = `800 ${size}px ${FONT}`;
  const sp = ctx.measureText(' ').width;
  const lines = [[]]; let lw = 0;
  for (const [s, k] of segs) for (const word of s.split(' ').filter(Boolean)) {
    const ww = ctx.measureText(word).width;
    if (lw + ww > w - 60 && lines.at(-1).length) { lines.push([]); lw = 0; }
    lines.at(-1).push([word, k, ww]); lw += ww + sp;
  }
  const bh = lines.length * lh + 50;
  const k = pop(p);
  ctx.translate(x, y); ctx.scale(k, k);
  ctx.shadowColor = 'rgba(0,0,0,0.25)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
  ctx.fillStyle = o.fill || '#FFFFFF';
  O.rrect(ctx, -w / 2, -bh / 2, w, bh, 40); ctx.fill();
  ctx.beginPath(); ctx.moveTo(lerp(-30, 30, o.tailSide ?? 0.5), bh / 2 - 4); ctx.lineTo((tx - x) / k, (ty - y) / k); ctx.lineTo(lerp(-30, 30, o.tailSide ?? 0.5) + 60, bh / 2 - 4); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 6; ctx.strokeStyle = o.edge || INK; O.rrect(ctx, -w / 2, -bh / 2, w, bh, 40); ctx.stroke();
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  lines.forEach((ln, i) => {
    const tot = ln.reduce((m, q) => m + q[2], 0) + sp * (ln.length - 1);
    let cx = -tot / 2; const cy = -bh / 2 + 25 + lh * (i + 0.5);
    for (const [word, kk, ww] of ln) {
      ctx.fillStyle = kk === 'bad' ? COL.red : kk === 'good' ? '#14A84A' : INK;
      ctx.fillText(word, cx, cy);
      if (kk === 'bad') { ctx.strokeStyle = COL.red; ctx.lineWidth = 5; ctx.beginPath(); for (let u = 0; u <= ww; u += 6) ctx.lineTo(cx + u, cy + size * 0.5 + 4 * Math.sin(u * 0.5)); ctx.stroke(); }
      if (kk === 'good') { ctx.strokeStyle = '#14A84A'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx, cy + size * 0.52); ctx.lineTo(cx + ww, cy + size * 0.52); ctx.stroke(); }
      cx += ww + sp;
    }
  });
  ctx.restore();
}

// ------------------------------------------------------------ type helpers

// The English term big, an optional short meaning (Hindi in brackets) under it.
export function term(ctx, t, en, hi, a, b, col = COL.gold, o = {}) {
  const L = O.life(t, a, b, 0.4, 0.25);
  if (L.a <= 0) return;
  const y = o.y ?? 520, size = o.size || 104;
  O.title(ctx, en, W / 2, y - 20 * L.out, size, L.in, { color: o.light || '#FFE27A', top: '#FFFFFF', glow: col, alpha: L.a, maxW: 990 });
  if (hi) O.title(ctx, hi, W / 2, y + size * 0.85, o.hiSize || 58, win(t, a + 0.15, a + 0.5), { mode: 'pop', color: '#FFFFFF', top: '#FFFFFF', glow: col, alpha: L.a, maxW: 980 });
}

// Solid label that reads on any background: white plate, ink text.
export function plate(ctx, s, x, y, size, p, o = {}) {
  if (p <= 0 || (o.alpha ?? 1) <= 0) return;
  ctx.save();
  ctx.font = `800 ${size}px ${FONT}`;
  const w = ctx.measureText(s).width + size * 0.9, h = size * 1.45;
  const k = pop(p);
  ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(k, k);
  ctx.globalAlpha *= o.alpha ?? 1;
  ctx.shadowColor = 'rgba(0,0,0,0.3)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
  ctx.fillStyle = o.fill || '#FFFFFF'; O.rrect(ctx, -w / 2, -h / 2, w, h, h * 0.3); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 5; ctx.strokeStyle = o.edge || INK; ctx.stroke();
  ctx.fillStyle = o.color || INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(s, 0, size * 0.05);
  ctx.restore();
}

// A sentence as one line of words with coloured spans, on a white plate.
// spans: [[text, col?]]; returns nothing. Wraps to two lines when too wide.
export function sentence(ctx, spans, x, y, size, p, o = {}) {
  if (p <= 0 || (o.alpha ?? 1) <= 0) return;
  ctx.save();
  ctx.font = `800 ${size}px ${FONT}`;
  const sp = ctx.measureText(' ').width;
  const words = [];
  for (const [s, c, glowA] of spans) for (const w of s.split(' ').filter(Boolean)) words.push([w, c, glowA, ctx.measureText(w).width]);
  const maxW = o.maxW || 960;
  const lines = [[]]; let lw = 0;
  for (const q of words) { if (lw + q[3] > maxW - 60 && lines.at(-1).length) { lines.push([]); lw = 0; } lines.at(-1).push(q); lw += q[3] + sp; }
  const lh = size * 1.22, bh = lines.length * lh + size * 0.6;
  const bw = Math.min(maxW, Math.max(...lines.map((l) => l.reduce((m, q) => m + q[3], 0) + sp * (l.length - 1))) + size * 1.2);
  const k = pop(p);
  ctx.translate(x, y); ctx.scale(k, k); ctx.globalAlpha *= o.alpha ?? 1;
  if (o.plate !== false) {
    ctx.shadowColor = 'rgba(0,0,0,0.3)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
    ctx.fillStyle = o.fill || '#FFFFFF'; O.rrect(ctx, -bw / 2, -bh / 2, bw, bh, 30); ctx.fill();
    ctx.shadowColor = 'transparent'; ctx.lineWidth = 6; ctx.strokeStyle = o.edge || INK; ctx.stroke();
  }
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  lines.forEach((ln, i) => {
    const tot = ln.reduce((m, q) => m + q[3], 0) + sp * (ln.length - 1);
    let cx = -tot / 2; const cy = -bh / 2 + size * 0.3 + lh * (i + 0.5);
    for (const [w, c, ga] of ln) {
      if (ga > 0) { ctx.save(); ctx.globalAlpha *= ga; ctx.fillStyle = c || COL.gold; ctx.shadowColor = c || COL.gold; ctx.shadowBlur = 24; O.rrect(ctx, cx - 10, cy - size * 0.62, w.length ? ctx.measureText(w).width + 20 : 0, size * 1.2, 14); ctx.fill(); ctx.restore(); }
      ctx.fillStyle = ga > 0.5 ? '#FFFFFF' : (c || INK);
      ctx.fillText(w, cx, cy);
      cx += ctx.measureText(w).width + sp;
    }
  });
  ctx.restore();
}

// --------------------------------------------------------- error machine

// Exam-style sentence split into parts (a)(b)(c)… on white boxes.
// parts: [{ s, fix? }]; o = { scan0, scan1, bad (index), badAt, fixAt, size }.
// Wrong part goes red and shakes at badAt; flips to the green fix at fixAt.
// Returns the box rects [{x,y,w,h}] in canvas space.
export function examParts(ctx, t, parts, y, a, o = {}) {
  const size = o.size || 50, gap = 18, padX = 26, h = size * 1.6;
  ctx.save();
  ctx.font = `800 ${size}px ${FONT}`;
  const ws = parts.map((p) => Math.max(ctx.measureText(p.s).width, p.fix ? ctx.measureText(p.fix).width : 0) + padX * 2);
  const rows = [[]]; let rw = 0;
  ws.forEach((w, i) => { if (rw + w > 1000 && rows.at(-1).length) { rows.push([]); rw = 0; } rows.at(-1).push(i); rw += w + gap; });
  const rects = [];
  rows.forEach((r, ri) => {
    const tot = r.reduce((m, i) => m + ws[i], 0) + gap * (r.length - 1);
    let x = W / 2 - tot / 2;
    for (const i of r) { rects[i] = { x, y: y + ri * (h + 52), w: ws[i], h }; x += ws[i] + gap; }
  });
  ctx.restore();
  if (a <= 0) return rects;
  const n = parts.length;
  const scanI = o.scan0 != null && t >= o.scan0 && t < o.scan1 ? Math.floor(lerp(0, n, (t - o.scan0) / (o.scan1 - o.scan0))) : -1;
  parts.forEach((p, i) => {
    const r = rects[i];
    const pin = win(t, (o.in ?? 0) + i * 0.12, (o.in ?? 0) + i * 0.12 + 0.35);
    if (pin <= 0) return;
    const isBad = o.bad === i && o.badAt != null && t >= o.badAt;
    const fixed = isBad && o.fixAt != null && t >= o.fixAt;
    const fk = o.fixAt != null ? win(t, o.fixAt - 0.18, o.fixAt + 0.18) : 0;
    const flip = isBad ? Math.abs(Math.cos(Math.PI * fk)) : 1;
    const shake = isBad && !fixed ? Math.sin(t * 60) * 8 * (1 - win(t, o.badAt + 0.5, o.badAt + 0.9)) : 0;
    ctx.save();
    ctx.globalAlpha *= a;
    ctx.translate(r.x + r.w / 2 + shake, r.y + r.h / 2);
    const k = pop(pin);
    ctx.scale(k, k * Math.max(0.04, flip));
    const fill = fixed && fk >= 0.5 ? COL.green : isBad ? COL.red : '#FFFFFF';
    ctx.shadowColor = scanI === i ? '#FFE14A' : 'rgba(0,0,0,0.3)'; ctx.shadowBlur = scanI === i ? 40 : 14; ctx.shadowOffsetY = scanI === i ? 0 : 5;
    ctx.fillStyle = fill; O.rrect(ctx, -r.w / 2, -r.h / 2, r.w, r.h, 20); ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = scanI === i ? 9 : 5; ctx.strokeStyle = scanI === i ? '#FFC12E' : INK; ctx.stroke();
    ctx.font = `800 ${size}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = fill === '#FFFFFF' ? INK : '#FFFFFF';
    ctx.fillText(fixed && fk >= 0.5 ? p.fix : p.s, 0, size * 0.05);
    ctx.restore();
    // the part letter under the box
    O.text(ctx, `(${String.fromCharCode(97 + i)})`, r.x + r.w / 2, r.y + r.h + 26, 36, '#FFFFFF', { weight: 800, stroke: 8, alpha: a * clamp(pin * 2) });
  });
  return rects;
}

// A curved arrow from one point to another (decides-the-verb links).
export function arrow(ctx, x0, y0, x1, y1, p, col = COL.gold, bend = -120) {
  if (p <= 0) return;
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + bend;
  ctx.save();
  ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.shadowColor = col; ctx.shadowBlur = 18;
  ctx.beginPath();
  const N = 30, m = Math.ceil(N * clamp(p));
  let px = x0, py = y0, qx = x0, qy = y0;
  ctx.moveTo(x0, y0);
  for (let i = 1; i <= m; i++) { const u = i / N; qx = px; qy = py; px = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * mx + u * u * x1; py = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * my + u * u * y1; ctx.lineTo(px, py); }
  ctx.stroke();
  if (p >= 0.98) { const ang = Math.atan2(py - qy, px - qx); ctx.translate(px, py); ctx.rotate(ang); ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(-22, -16); ctx.lineTo(-22, 16); ctx.fill(); }
  ctx.restore();
}

// Formula bar: blocks [{s, col}] joined by '+', each popping at ats[i].
export function formula(ctx, t, blocks, y, ats, a = 1, size = 46) {
  if (a <= 0) return;
  ctx.save(); ctx.font = `800 ${size}px ${FONT}`;
  const ws = blocks.map((b) => ctx.measureText(b.s).width + size * 0.9);
  const plusW = size * 1.1, tot = ws.reduce((m, w) => m + w, 0) + plusW * (blocks.length - 1);
  ctx.restore();
  const k = Math.min(1, 1000 / tot);
  let x = W / 2 - (tot * k) / 2;
  blocks.forEach((b, i) => {
    const p = win(t, ats[i], ats[i] + 0.35);
    const w = ws[i] * k;
    if (p > 0) {
      ctx.save(); ctx.globalAlpha *= a;
      ctx.translate(x + w / 2, y); const kk = pop(p) * k; ctx.scale(kk, kk);
      ctx.shadowColor = b.col; ctx.shadowBlur = 24;
      ctx.fillStyle = b.col; O.rrect(ctx, -ws[i] / 2, -size * 0.8, ws[i], size * 1.6, 18); ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
      ctx.font = `800 ${size}px ${FONT}`; ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(20,20,50,0.5)'; ctx.strokeText(b.s, 0, size * 0.05); ctx.fillText(b.s, 0, size * 0.05);
      ctx.restore();
    }
    x += w;
    if (i < blocks.length - 1) {
      if (win(t, ats[i + 1] - 0.1, ats[i + 1] + 0.2) > 0) O.text(ctx, '+', x + (plusW * k) / 2, y, size * 1.2 * k, '#FFFFFF', { weight: 800, stroke: 10, alpha: a });
      x += plusW * k;
    }
  });
}

// ----------------------------------------------------------- lock and key

// A padlock labelled `lab`; `open` 0..1 lifts the shackle; `state` 'ok'|'jam'.
export function lock(ctx, x, y, s, lab, open, col, glowA = 0, jam = 0, t = 0) {
  ctx.save(); ctx.translate(x + Math.sin(t * 50) * 10 * jam, y); ctx.scale(s, s);
  if (glowA > 0) O.glow(ctx, 0, 0, 260, jam > 0 ? 'rgba(255,60,90,0.8)' : 'rgba(80,255,140,0.8)', glowA);
  ctx.lineWidth = 26; ctx.strokeStyle = '#C9D1E0'; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, -90 - 50 * open, 70, Math.PI, 0); ctx.lineTo(70, -90 - 50 * open + (open > 0 ? -10 : 40)); ctx.moveTo(-70, -90 - 50 * open); ctx.lineTo(-70, -40); ctx.stroke();
  ctx.fillStyle = col; O.rrect(ctx, -120, -70, 240, 190, 30); ctx.fill();
  ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 60, 16, 0, TAU); ctx.fill(); ctx.fillRect(-7, 60, 14, 34);
  ctx.font = `800 70px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#FFFFFF';
  ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.strokeText(lab, 0, -4); ctx.fillText(lab, 0, -4);
  ctx.restore();
}

// A key whose bow carries `icon(ctx)` (one bird or a flock); points right.
export function key(ctx, x, y, s, col, icon, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(-120, 0, 70, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillRect(-55, -16, 190, 32); ctx.strokeRect(-55, -16, 190, 32);
  ctx.fillRect(90, 16, 22, 30); ctx.fillRect(122, 16, 16, 22);
  ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(-120, 0, 52, 0, TAU); ctx.fill();
  ctx.save(); ctx.translate(-120, 0); icon(ctx); ctx.restore();
  ctx.restore();
}

// -------------------------------------------------------------- props

// A round cute bird. flap 0..1, dir 1 = faces right.
export function bird(ctx, x, y, s, col = '#38B6FF', flap = 0, dir = 1, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(0, 0, 40, 34, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-36, -4); ctx.lineTo(-62, -16); ctx.lineTo(-58, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(8, 12, 22, 16, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(16, -12, 11, 0, TAU); ctx.fill();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(19, -12, 5.5, 0, TAU); ctx.fill();
  ctx.fillStyle = '#FFA51F'; ctx.beginPath(); ctx.moveTo(38, -6); ctx.lineTo(56, 0); ctx.lineTo(38, 6); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.translate(-6, -4); ctx.rotate(-flap * 1.4);
  ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(-8, -8, 30, 15, -0.3, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.restore();
}

export function tree(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#8A5A33'; ctx.beginPath(); ctx.moveTo(-50, 0); ctx.lineTo(-34, -360); ctx.lineTo(34, -360); ctx.lineTo(50, 0); ctx.fill();
  const sw = Math.sin(t * 1.2) * 6;
  for (const [dx, dy, r, c] of [[-170, -470, 170, '#3FA34D'], [170, -470, 170, '#3FA34D'], [0, -600, 210, '#4CBB5A'], [-60, -420, 160, '#5CCB66'], [90, -400, 150, '#5CCB66']]) {
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(dx + sw, dy, r, 0, TAU); ctx.fill();
  }
  for (let i = 0; i < 9; i++) { ctx.fillStyle = '#FF5A6E'; ctx.beginPath(); ctx.arc(-200 + hash(i, 61) * 400 + sw, -640 + hash(i, 62) * 300, 14, 0, TAU); ctx.fill(); }
  ctx.restore();
}

export function house(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#FFF2D6'; ctx.fillRect(-160, -220, 320, 220);
  ctx.fillStyle = '#FF6B4A'; ctx.beginPath(); ctx.moveTo(-200, -210); ctx.lineTo(0, -380); ctx.lineTo(200, -210); ctx.fill();
  ctx.fillStyle = '#4FA3FF'; ctx.fillRect(-120, -170, 80, 70); ctx.fillRect(40, -170, 80, 70);
  ctx.fillStyle = '#8A5A33'; ctx.fillRect(-35, -110, 70, 110);
  ctx.restore();
}

export function bike(ctx, x, y, s, t, roll = 0, col = '#FF4FA3') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const wx of [-110, 110]) {
    ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(wx, -70, 70, 0, TAU); ctx.stroke();
    ctx.lineWidth = 4; ctx.save(); ctx.translate(wx, -70); ctx.rotate(roll);
    for (let i = 0; i < 6; i++) { ctx.rotate(TAU / 6); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(64, 0); ctx.stroke(); }
    ctx.restore();
  }
  ctx.strokeStyle = col; ctx.lineWidth = 14; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-110, -70); ctx.lineTo(-20, -70); ctx.lineTo(60, -170); ctx.lineTo(-50, -170); ctx.lineTo(-110, -70); ctx.moveTo(-20, -70); ctx.lineTo(-50, -180); ctx.moveTo(60, -170); ctx.lineTo(110, -70); ctx.moveTo(60, -170); ctx.lineTo(70, -220); ctx.stroke();
  ctx.fillStyle = INK; ctx.fillRect(-80, -196, 64, 16); ctx.fillRect(50, -232, 60, 14);
  ctx.restore();
}

export function bookIcon(ctx, x, y, s, col = '#FF5A6E', rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 5;
  O.rrect(ctx, -34, -44, 68, 88, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-20, -26, 40, 8); ctx.fillRect(-20, -10, 30, 6);
  ctx.restore();
}

export function desk(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#B8743F'; O.rrect(ctx, -110, -150, 220, 34, 8); ctx.fill();
  ctx.fillStyle = '#9A5E30'; ctx.fillRect(-110, -116, 220, 80);
  ctx.fillStyle = '#6E4322'; ctx.fillRect(-100, -36, 16, 36); ctx.fillRect(84, -36, 16, 36);
  ctx.restore();
}

export function note500(ctx, x, y, s, rot = 0, a = 1) {
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = '#B8D9A6'; ctx.strokeStyle = '#4F7A3E'; ctx.lineWidth = 4;
  O.rrect(ctx, -110, -52, 220, 104, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#E8F3DC'; ctx.beginPath(); ctx.arc(40, 0, 32, 0, TAU); ctx.fill();
  ctx.font = `800 40px ${FONT}`; ctx.fillStyle = '#2E5A22'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('₹500', -40, 2);
  ctx.restore();
}

// A cone of light from (x0, y0) down to (x1, y1) with half-width w.
export function spot(ctx, x0, y0, x1, y1, w, a, col = 'rgba(255,240,150,') {
  if (a <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, col + (0.55 * a) + ')'); g.addColorStop(1, col + (0.18 * a) + ')');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(x0 - 14, y0); ctx.lineTo(x0 + 14, y0); ctx.lineTo(x1 + w, y1); ctx.lineTo(x1 - w, y1); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x1, y1, w, w * 0.22, 0, 0, TAU); ctx.fill();
  ctx.restore();
}

// Dashed glowing question mark (hook mystery).
export function bigQ(ctx, t, x, y, size, a, pulse = 0) {
  if (a <= 0 || size <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(1 + 0.08 * pulse, 1 + 0.08 * pulse);
  ctx.font = `800 ${size}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.09; ctx.strokeStyle = INK; ctx.strokeText('?', 0, 0);
  ctx.fillStyle = COL.gold; ctx.shadowColor = COL.gold; ctx.shadowBlur = 30 + 30 * pulse; ctx.fillText('?', 0, 0);
  ctx.restore();
}

// The rule tracker at the top of the band: book rule numbers as chips,
// the current one big and glowing.
export function ruleRow(ctx, t, labels, cur, a) {
  if (a <= 0) return;
  const n = labels.length, gap = 220, x0 = W / 2 - ((n - 1) * gap) / 2;
  labels.forEach((s, i) => {
    const on = i === cur, done = i < cur;
    O.chip(ctx, s, x0 + i * gap, 440, 1, on ? COL.gold : done ? COL.green : '#9AA3C7', { size: on ? 40 : 32, alpha: a * (on ? 1 : 0.85), fill: on ? '#2B2160' : 'rgba(20,24,60,0.75)', color: '#FFFFFF' });
  });
}

// Round countdown (5 → 0) with the seconds inside.
export function countdown(ctx, x, y, r, p, secs) { S.timer(ctx, x, y, r, p, secs); }
