// Pastel cinematic style kit for the landscape (1920x1080) study series.
// Light, soft colours, rounded cards with soft shadows, Baloo 2 type, and
// gentle motion everywhere (floating bokeh, breathing cards, orbiting dots).
// Like every engine file, drawing depends only on time, never the clock.
import { clamp, hash, inOutCubic, lerp, noise1, outBack, outCubic, win } from './core.js';

export const W = 1920, H = 1080;

export const P = {
  cream: '#FFF8EE', paper: '#FFFDF8', ink: '#2B2A4C', inkSoft: '#5B5A7A',
  peach: '#FFD3B6', coral: '#FF7A6B', rose: '#FFB8C9', pink: '#FF8FB1',
  butter: '#FFE7A0', gold: '#F5B83D', mint: '#BDEBD3', green: '#4CB97A', teal: '#2BB3A3',
  sky: '#C7E6FF', blue: '#5B8DEF', royal: '#3F5BD9', lav: '#D8CCFF', purple: '#8A6BE8',
  sea: '#BFE2F7', seaDeep: '#9FD0F0', land: '#D4F0D9', landEdge: '#8FCDA5',
  saffron: '#FF9933', indiaGreen: '#138808', navy: '#000080',
  grey: '#C9C9D6', dusk: '#FFC9A8',
};

// Clamped spring pop (an unclamped outBack mirrors drawings for a few frames).
// outBack(0) is 2e-16, not 0, so callers testing `k <= 0` would draw hidden
// things; anything that small counts as 0.
export const pop = (t, at, d = 0.42) => { const v = outBack(win(t, at, at + d)); return v < 1e-6 ? 0 : v; };
export const fade = (t, a, b) => win(t, a, b);
export const float = (t, seed, amp = 8, sp = 1.3) => Math.sin(t * sp + seed * 2.1) * amp;

export function F(size, weight = 700) {
  return `${weight} ${size}px "Baloo 2", "Noto Sans Devanagari", sans-serif`;
}

export function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

export function mix(a, b, k) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (s) => Math.round(lerp((pa >> s) & 255, (pb >> s) & 255, clamp(k)));
  return `rgb(${ch(16)}, ${ch(8)}, ${ch(0)})`;
}

export function glow(c, x, y, r, color, a = 0.5) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, hexA(color, a));
  g.addColorStop(1, hexA(color, 0));
  c.fillStyle = g;
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
}

// Soft pastel backdrop: vertical gradient, big drifting colour blobs and
// small floating bokeh dots. Fills past the frame edge for camera bleed.
export function bg(c, t, top, bottom, o = {}) {
  const g = c.createLinearGradient(0, -200, 0, H + 200);
  g.addColorStop(0, top); g.addColorStop(1, bottom);
  c.fillStyle = g; c.fillRect(-300, -300, W + 600, H + 600);
  const blobs = o.blobs || [P.rose, P.sky, P.butter, P.mint];
  blobs.forEach((col, i) => {
    const x = W * (0.15 + 0.7 * hash(i, 11)) + Math.sin(t * 0.13 + i * 2) * 160;
    const y = H * (0.2 + 0.6 * hash(i, 12)) + Math.cos(t * 0.11 + i) * 110;
    glow(c, x, y, 520 + 160 * hash(i, 13), col, o.blobA ?? 0.55);
  });
  bokeh(c, t, o.dots ?? 26, o.dotColor || '#FFFFFF', o.dotA ?? 0.5);
}

export function bokeh(c, t, n = 26, color = '#FFFFFF', a = 0.5) {
  for (let i = 0; i < n; i++) {
    const x = ((hash(i, 21) * (W + 300) + t * (12 + hash(i, 22) * 22)) % (W + 300)) - 150;
    const y = ((hash(i, 23) * (H + 300) - t * (8 + hash(i, 24) * 16)) % (H + 300) + H + 300) % (H + 300) - 150;
    const r = 4 + hash(i, 25) * 14;
    c.globalAlpha = a * (0.4 + 0.6 * Math.sin(t * (0.8 + hash(i, 26)) + i) ** 2);
    c.fillStyle = color;
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
  }
  c.globalAlpha = 1;
}

// Rounded card with a soft shadow. `o.bar` adds a coloured strip on top.
export function card(c, x, y, w, h, o = {}) {
  c.save();
  c.shadowColor = o.shadow || 'rgba(60, 50, 110, 0.18)';
  c.shadowBlur = o.blur ?? 40; c.shadowOffsetY = o.dy ?? 14;
  c.fillStyle = o.fill || P.paper;
  c.beginPath(); c.roundRect(x, y, w, h, o.r ?? 32); c.fill();
  c.restore();
  if (o.bar) {
    c.save();
    c.beginPath(); c.roundRect(x, y, w, h, o.r ?? 32); c.clip();
    c.fillStyle = o.bar; c.fillRect(x, y, w, o.barH ?? 14);
    c.restore();
  }
  if (o.stroke) {
    c.strokeStyle = o.stroke; c.lineWidth = o.lw ?? 4;
    c.beginPath(); c.roundRect(x, y, w, h, o.r ?? 32); c.stroke();
  }
}

// Text. `o.k` scales around the anchor (use pop()), `o.maxW` shrinks to fit.
export function txt(c, s, x, y, o = {}) {
  const k = o.k ?? 1;
  if (k <= 0 || !s) return 0;
  let size = o.size || 48;
  c.save();
  c.font = F(size, o.weight || 700);
  let w = c.measureText(s).width;
  if (o.maxW && w > o.maxW) { size *= o.maxW / w; c.font = F(size, o.weight || 700); w = o.maxW; }
  c.translate(x, y); c.rotate(o.rot || 0); c.scale(k, k);
  c.globalAlpha *= o.alpha ?? 1;
  c.textAlign = o.align || 'center'; c.textBaseline = 'middle';
  if (o.stroke) { c.lineJoin = 'round'; c.lineWidth = o.sw || size * 0.18; c.strokeStyle = o.stroke; c.strokeText(s, 0, size * 0.06); }
  if (o.shadow) { c.shadowColor = o.shadow; c.shadowBlur = o.blur ?? 18; c.shadowOffsetY = o.sy ?? 4; }
  c.fillStyle = o.color || P.ink;
  c.fillText(s, 0, size * 0.06);
  c.restore();
  return w;
}

// Rounded label pill, anchored at its centre.
export function chip(c, s, x, y, o = {}) {
  const k = o.k ?? 1;
  if (k <= 0) return;
  const size = o.size || 34;
  c.save();
  c.font = F(size, o.weight || 700);
  const w = c.measureText(s).width + size * 1.4 + (o.icon ? size : 0), h = size * 1.75;
  const ax = o.align === 'left' ? w / 2 : o.align === 'right' ? -w / 2 : 0;
  c.translate(x + ax, y); c.scale(k, k);
  c.globalAlpha *= o.alpha ?? 1;
  c.shadowColor = 'rgba(60, 50, 110, 0.18)'; c.shadowBlur = 18; c.shadowOffsetY = 6;
  c.fillStyle = o.bg || P.coral;
  c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, h / 2); c.fill();
  c.shadowColor = 'transparent';
  if (o.icon) { c.fillStyle = o.color || '#FFFFFF'; c.beginPath(); c.arc(-w / 2 + size * 0.95, 0, size * 0.22, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = o.color || '#FFFFFF';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(s, o.icon ? size * 0.5 : 0, size * 0.07);
  c.restore();
}

// A photo in a white rounded frame with a soft shadow, slow push-in and a
// small tilt. `o.tag` is a small label under the photo (source / note).
export function photo(c, img, x, y, w, h, t, o = {}) {
  const k = o.k ?? 1;
  if (k <= 0) return;
  c.save();
  c.translate(x + w / 2, y + h / 2); c.rotate(o.rot || 0); c.scale(k, k);
  c.globalAlpha *= o.alpha ?? 1;
  const b = o.border ?? 14;
  card(c, -w / 2 - b, -h / 2 - b, w + 2 * b, h + 2 * b, { r: 26, fill: '#FFFFFF' });
  c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 16); c.clip();
  const z = (o.zoom || 1.04) + 0.06 * clamp((t - (o.t0 || 0)) / 8);
  const s = Math.max(w / img.width, h / img.height) * z;
  const [fx, fy] = o.focus || [0.5, 0.5];
  const iw = img.width * s, ih = img.height * s;
  const ix = clamp(-fx * iw, w / 2 - iw, -w / 2), iy = clamp(-fy * ih, h / 2 - ih, -h / 2);
  c.filter = o.filter || 'saturate(1.08) contrast(1.03)';
  c.drawImage(img, ix, iy, iw, ih);
  c.filter = 'none';
  c.restore();
  if (o.tag) chip(c, o.tag, x + w / 2, y + h + b + 26, { size: 22, bg: o.tagBg || P.ink, k, weight: 600 });
}

// Round portrait with a pastel ring, a turning dashed orbit and two dots.
export function portrait(c, img, x, y, r, t, o = {}) {
  const k = o.k ?? 1;
  if (k <= 0) return;
  const ring = o.ring || P.coral;
  c.save();
  c.translate(x, y); c.scale(k, k);
  c.globalAlpha *= o.alpha ?? 1;
  glow(c, 0, 0, r * 1.6, ring, 0.35);
  c.save();
  c.shadowColor = 'rgba(60, 50, 110, 0.25)'; c.shadowBlur = 30; c.shadowOffsetY = 10;
  c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(0, 0, r + 12, 0, Math.PI * 2); c.fill();
  c.restore();
  c.save();
  c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.clip();
  const [fx, fy] = o.focus || [0.5, 0.3];
  const z = (o.zoom || 1.6) * (1 + 0.03 * Math.sin(t * 0.5));
  const s = Math.max((2 * r) / img.width, (2 * r) / img.height) * z;
  c.filter = o.filter || 'saturate(1.05) contrast(1.05)';
  c.drawImage(img, -fx * img.width * s, -fy * img.height * s, img.width * s, img.height * s);
  c.filter = 'none';
  if (o.dim) { c.fillStyle = `rgba(80, 80, 110, ${o.dim})`; c.fillRect(-r, -r, 2 * r, 2 * r); }
  c.restore();
  c.strokeStyle = ring; c.lineWidth = 8;
  c.beginPath(); c.arc(0, 0, r + 6, 0, Math.PI * 2); c.stroke();
  c.setLineDash([14, 14]); c.lineDashOffset = -t * 30;
  c.strokeStyle = hexA(ring, 0.7); c.lineWidth = 3;
  c.beginPath(); c.arc(0, 0, r + 30, 0, Math.PI * 2); c.stroke();
  c.setLineDash([]);
  for (let i = 0; i < 2; i++) {
    const a = t * 0.8 + i * Math.PI + (o.seed || 0);
    c.fillStyle = i ? P.gold : P.teal;
    c.beginPath(); c.arc(Math.cos(a) * (r + 30), Math.sin(a) * (r + 30), 8, 0, Math.PI * 2); c.fill();
  }
  c.restore();
}

// Name plate under a portrait: name + small subtitle.
export function plate(c, name, sub, x, y, o = {}) {
  const k = o.k ?? 1;
  if (k <= 0) return;
  c.save();
  c.font = F(o.size || 34, 800);
  const w = Math.max(c.measureText(name).width, (sub ? c.measureText(sub).width * 0.7 : 0)) + 60;
  c.translate(x, y); c.scale(k, k);
  card(c, -w / 2, -34, w, sub ? 98 : 68, { r: 22, fill: '#FFFFFF', bar: o.color || P.coral, barH: 8 });
  txt(c, name, 0, 4, { size: o.size || 34, weight: 800, color: P.ink });
  if (sub) txt(c, sub, 0, 44, { size: 24, weight: 600, color: P.inkSoft });
  c.restore();
}

// Big year: very large, bold, soft glow in the accent colour.
export function bigYear(c, s, x, y, k, o = {}) {
  if (k <= 0) return;
  const col = o.color || P.coral;
  glow(c, x, y, (o.size || 200) * 1.3, col, 0.28 * Math.min(1, k));
  txt(c, s, x, y, { size: o.size || 200, weight: 800, color: col, k, stroke: '#FFFFFF', sw: (o.size || 200) * 0.09, shadow: hexA(col, 0.45), blur: 30 });
}

// Slam: scale from big to 1 with a bounce.
export function slamK(t, at) {
  const k = win(t, at, at + 0.3);
  if (k <= 0) return 0;
  return 1 + (1 - outBack(k)) * 0.8;
}

// Rubber stamp: tilted rounded box with double border.
export function stampMark(c, s, x, y, k, color = P.coral, o = {}) {
  if (k <= 0) return;
  const size = o.size || 46;
  c.save();
  c.translate(x, y); c.rotate(o.rot ?? -0.12);
  const sc = k > 1 ? k : 1 + (1 - k) * 1.2;
  c.scale(sc, sc);
  c.globalAlpha *= clamp(k * 3);
  c.font = F(size, 800);
  const w = c.measureText(s).width + size * 1.2, h = size * 1.7;
  c.strokeStyle = color; c.lineWidth = 6;
  c.fillStyle = hexA(color, 0.12);
  c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 16); c.fill(); c.stroke();
  c.lineWidth = 2; c.beginPath(); c.roundRect(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16, 10); c.stroke();
  c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(s, 0, size * 0.07);
  c.restore();
}

export function rings(c, x, y, t, at, color = P.coral, n = 3, size = 220) {
  for (let i = 0; i < n; i++) {
    const k = win(t, at + i * 0.1, at + i * 0.1 + 0.8);
    if (k <= 0 || k >= 1) continue;
    c.strokeStyle = hexA(color, (1 - k) * 0.8);
    c.lineWidth = 8 * (1 - k) + 2;
    c.beginPath(); c.arc(x, y, 30 + outCubic(k) * size, 0, Math.PI * 2); c.stroke();
  }
}

export function burst(c, x, y, t, at, colors = [P.coral, P.gold, P.teal, P.purple, P.pink], n = 28, dist = 300) {
  const k = win(t, at, at + 0.9);
  if (k <= 0 || k >= 1) return;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + hash(i, 81);
    const d = outCubic(k) * dist * (0.6 + hash(i, 82) * 0.6);
    c.save();
    c.translate(x + Math.cos(a) * d, y + Math.sin(a) * d);
    c.rotate(a + k * 5);
    c.globalAlpha = 1 - k;
    c.fillStyle = colors[i % colors.length];
    const s = 10 + hash(i, 83) * 12;
    if (i % 2) { c.beginPath(); c.arc(0, 0, s / 2.4, 0, Math.PI * 2); c.fill(); } else c.fillRect(-s / 2, -s / 4, s, s / 2);
    c.restore();
  }
}

// Confetti falling from the top, `a` 0..1 amount.
export function confetti(c, t, t0, a = 1, colors = [P.saffron, '#FFFFFF', P.indiaGreen, P.gold, P.pink]) {
  const lt = t - t0;
  if (lt <= 0 || a <= 0) return;
  for (let i = 0; i < 140; i++) {
    const delay = hash(i, 91) * 1.2;
    const k = lt - delay;
    if (k <= 0) continue;
    const x = hash(i, 92) * (W + 200) - 100 + Math.sin(k * 2 + i) * 40;
    const y = -40 + k * (180 + hash(i, 93) * 200);
    if (y > H + 40) continue;
    c.save(); c.translate(x, y); c.rotate(k * (2 + hash(i, 94) * 4));
    c.globalAlpha = a;
    c.fillStyle = colors[i % colors.length];
    c.fillRect(-8, -4, 16, 8);
    c.restore();
  }
}

// --- map -------------------------------------------------------------------

// Equirectangular view: `v` = { lon, lat, s } (centre and pixels per degree).
// Latitude is stretched by 1/cos(lat) around the centre, so shapes look right.
export function proj(v, lon, lat) {
  const ky = 1 / Math.cos((v.lat * Math.PI) / 180);
  return [W / 2 + (lon - v.lon) * v.s, H / 2 - (lat - v.lat) * v.s * ky * 0.92];
}

export function mapView(c, land, v, t, o = {}) {
  const g = c.createLinearGradient(0, -200, 0, H + 200);
  g.addColorStop(0, o.sea || P.sky); g.addColorStop(1, o.seaDeep || P.seaDeep);
  c.fillStyle = g; c.fillRect(-300, -300, W + 600, H + 600);
  // gentle wave marks drifting on the sea
  c.strokeStyle = 'rgba(255, 255, 255, 0.55)'; c.lineWidth = 3; c.lineCap = 'round';
  for (let i = 0; i < 34; i++) {
    const x = ((hash(i, 301) * (W + 300) + t * 14) % (W + 300)) - 150, y = hash(i, 302) * H;
    const ph = Math.sin(t * 1.4 + i) * 6;
    c.beginPath(); c.moveTo(x - 18, y + ph); c.quadraticCurveTo(x - 9, y - 7 + ph, x, y + ph); c.quadraticCurveTo(x + 9, y + 7 + ph, x + 18, y + ph); c.stroke();
  }
  // land: soft shadow, fill, edge
  c.save();
  c.beginPath();
  for (const ring of land.rings) {
    ring.forEach(([lon, lat], i) => { const [x, y] = proj(v, lon, lat); i ? c.lineTo(x, y) : c.moveTo(x, y); });
    c.closePath();
  }
  c.shadowColor = 'rgba(40, 90, 130, 0.25)'; c.shadowBlur = 24; c.shadowOffsetY = 8;
  c.fillStyle = o.land || P.land; c.fill();
  c.shadowColor = 'transparent';
  c.strokeStyle = o.edge || P.landEdge; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke();
  c.restore();
}

// Map pin with a pulsing ring and a label.
export function pin(c, x, y, label, k, t, o = {}) {
  if (k <= 0) return;
  const col = o.color || P.coral;
  for (let i = 0; i < 2; i++) {
    const p = ((t * 0.8 + i * 0.5) % 1);
    c.strokeStyle = hexA(col, (1 - p) * 0.7); c.lineWidth = 4;
    c.beginPath(); c.arc(x, y, 12 + p * 50, 0, Math.PI * 2); c.stroke();
  }
  c.save(); c.translate(x, y); c.scale(k, k);
  c.fillStyle = col; c.strokeStyle = '#FFFFFF'; c.lineWidth = 5;
  c.beginPath(); c.arc(0, -34, 22, Math.PI * 0.85, Math.PI * 0.15); c.lineTo(0, 0); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(0, -34, 8, 0, Math.PI * 2); c.fill();
  c.restore();
  if (label) chip(c, label, x + (o.dx ?? 0), y + (o.dy ?? 36), { size: o.size || 30, bg: o.bg || P.ink, k });
}

// Point along a polyline path at fraction p (by length).
export function along(pts, p) {
  const seg = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); total += d; }
  let goal = clamp(p) * total;
  for (let i = 0; i < seg.length; i++) {
    if (goal <= seg[i] || i === seg.length - 1) {
      const k = seg[i] ? goal / seg[i] : 0;
      const a = pts[i], b = pts[i + 1];
      return { x: lerp(a[0], b[0], k), y: lerp(a[1], b[1], k), ang: Math.atan2(b[1] - a[1], b[0] - a[0]), i };
    }
    goal -= seg[i];
  }
  return { x: pts[0][0], y: pts[0][1], ang: 0, i: 0 };
}

// Smooth a few control points into a dense polyline (Catmull-Rom).
export function smooth(pts, n = 16) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let j = 0; j < n; j++) {
      const s = j / n, s2 = s * s, s3 = s2 * s;
      out.push([0, 1].map((d) => 0.5 * (2 * p1[d] + (-p0[d] + p2[d]) * s + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * s2 + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * s3)));
    }
  }
  out.push(pts.at(-1));
  return out;
}

// Dashed route drawn up to fraction p, with marching dashes.
export function route(c, pts, p, t, color = P.coral) {
  if (p <= 0) return;
  const end = along(pts, p);
  c.save();
  c.strokeStyle = hexA('#FFFFFF', 0.9); c.lineWidth = 12; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i <= end.i; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.lineTo(end.x, end.y); c.stroke();
  c.strokeStyle = color; c.lineWidth = 6; c.setLineDash([18, 14]); c.lineDashOffset = -t * 40;
  c.stroke();
  c.restore();
  return end;
}

// --- props -----------------------------------------------------------------

// Company flag: red and white stripes with a canton. `cross` = St George only
// (the 1600s flag), otherwise a simple Union flag. Waves gently.
export function companyFlag(c, x, y, w, h, t, o = {}) {
  const k = o.k ?? 1;
  if (k <= 0) return;
  c.save(); c.translate(x, y); c.scale(k, k);
  c.fillStyle = '#8A6A4A'; c.fillRect(-8, -20, 10, h + 160);
  const n = 13, sh = h / n;
  for (let i = 0; i < n; i++) {
    c.fillStyle = i % 2 ? '#FFFFFF' : '#E0474C';
    c.beginPath();
    for (let j = 0; j <= 20; j++) {
      const xx = (j / 20) * w, wv = Math.sin(t * 3 + j * 0.5) * 6 * (j / 20);
      j ? c.lineTo(xx, i * sh + wv) : c.moveTo(xx, i * sh + wv);
    }
    for (let j = 20; j >= 0; j--) {
      const xx = (j / 20) * w, wv = Math.sin(t * 3 + j * 0.5) * 6 * (j / 20);
      c.lineTo(xx, (i + 1) * sh + wv + 0.5);
    }
    c.fill();
  }
  const cw = w * 0.42, ch = sh * 7;
  if (o.cross) {
    c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, cw, ch);
    c.fillStyle = '#E0474C'; c.fillRect(cw * 0.42, 0, cw * 0.16, ch); c.fillRect(0, ch * 0.4, cw, ch * 0.2);
  } else {
    c.fillStyle = '#25408F'; c.fillRect(0, 0, cw, ch);
    c.save(); c.beginPath(); c.rect(0, 0, cw, ch); c.clip();
    c.strokeStyle = '#FFFFFF'; c.lineWidth = ch * 0.2;
    c.beginPath(); c.moveTo(0, 0); c.lineTo(cw, ch); c.moveTo(cw, 0); c.lineTo(0, ch); c.stroke();
    c.strokeStyle = '#E0474C'; c.lineWidth = ch * 0.07; c.stroke();
    c.fillStyle = '#FFFFFF'; c.fillRect(cw * 0.4, 0, cw * 0.2, ch); c.fillRect(0, ch * 0.36, cw, ch * 0.28);
    c.fillStyle = '#E0474C'; c.fillRect(cw * 0.45, 0, cw * 0.1, ch); c.fillRect(0, ch * 0.42, cw, ch * 0.16);
    c.restore();
  }
  c.restore();
}

// Indian tricolour, unfurling with `k` 0..1 (width grows), waving.
export function tricolour(c, x, y, w, h, t, k = 1, pole = h + 260) {
  if (k <= 0) return;
  const ww = w * outCubic(k);
  c.save(); c.translate(x, y);
  c.fillStyle = '#9A7B5A'; c.fillRect(-10, -20, 14, pole);
  const cols = [P.saffron, '#FFFFFF', P.indiaGreen];
  for (let b = 0; b < 3; b++) {
    c.fillStyle = cols[b];
    c.beginPath();
    for (let j = 0; j <= 24; j++) { const xx = (j / 24) * ww, wv = Math.sin(t * 3 - j * 0.45) * 10 * (j / 24); j ? c.lineTo(xx, (b * h) / 3 + wv) : c.moveTo(xx, (b * h) / 3 + wv); }
    for (let j = 24; j >= 0; j--) { const xx = (j / 24) * ww, wv = Math.sin(t * 3 - j * 0.45) * 10 * (j / 24); c.lineTo(xx, ((b + 1) * h) / 3 + wv + 0.5); }
    c.fill();
  }
  if (k > 0.6) {
    const cx = ww / 2, cy = h / 2 + Math.sin(t * 3 - 12 * 0.45) * 5, r = h / 7;
    c.strokeStyle = P.navy; c.lineWidth = 3;
    c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.stroke();
    for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2 + t * 0.3; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); c.lineWidth = 1.5; c.stroke(); }
  }
  c.restore();
}

export function crown(c, x, y, s, o = {}) {
  if (s <= 0) return;
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(o.rot || 0);
  glow(c, 0, -20, 140, P.gold, 0.35);
  c.fillStyle = '#F5B83D'; c.strokeStyle = '#C98A1E'; c.lineWidth = 5; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(-90, 40); c.lineTo(-100, -50); c.lineTo(-50, -5); c.lineTo(0, -75); c.lineTo(50, -5); c.lineTo(100, -50); c.lineTo(90, 40); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#E8A426'; c.fillRect(-92, 30, 184, 26);
  [[-100, -50, P.pink], [0, -75, P.blue], [100, -50, P.teal]].forEach(([gx, gy, col]) => { c.fillStyle = col; c.beginPath(); c.arc(gx, gy, 13, 0, Math.PI * 2); c.fill(); });
  for (let i = -2; i <= 2; i++) { c.fillStyle = i % 2 ? P.coral : P.purple; c.beginPath(); c.arc(i * 36, 43, 8, 0, Math.PI * 2); c.fill(); }
  if (o.crack) {
    c.strokeStyle = P.ink; c.lineWidth = 5;
    c.beginPath(); c.moveTo(5, -70); c.lineTo(-10, -30); c.lineTo(12, 0); c.lineTo(-6, 50); c.stroke();
  }
  c.restore();
}

// Scroll that unrolls horizontally, `k` 0..1. Draws `lines` of fake text.
export function scroll(c, x, y, w, h, k, o = {}) {
  if (k <= 0) return;
  const ww = w * outCubic(k);
  c.save(); c.translate(x, y);
  c.shadowColor = 'rgba(80, 60, 30, 0.25)'; c.shadowBlur = 30; c.shadowOffsetY = 10;
  c.fillStyle = o.paper || '#FFF1D2'; c.fillRect(-ww / 2, -h / 2, ww, h);
  c.shadowColor = 'transparent';
  c.strokeStyle = '#E8C98E'; c.lineWidth = 3; c.strokeRect(-ww / 2 + 14, -h / 2 + 14, ww - 28, h - 28);
  c.save(); c.beginPath(); c.rect(-ww / 2, -h / 2, ww, h); c.clip();
  c.strokeStyle = 'rgba(120, 90, 50, 0.35)'; c.lineWidth = 5; c.lineCap = 'round';
  for (let i = 0; i < (o.lines ?? 6); i++) {
    const ly = -h / 2 + 90 + i * ((h - 150) / Math.max(1, (o.lines ?? 6) - 1));
    c.beginPath(); c.moveTo(-w / 2 + 60, ly); c.lineTo(-w / 2 + 60 + (w - 120) * (0.6 + 0.4 * hash(i, 71)), ly); c.stroke();
  }
  if (o.title) txt(c, o.title, 0, -h / 2 + 50, { size: o.titleSize || 44, weight: 800, color: '#8A5A2B' });
  c.restore();
  for (const sx of [-ww / 2, ww / 2]) {
    const g = c.createLinearGradient(sx - 18, 0, sx + 18, 0);
    g.addColorStop(0, '#D9A75E'); g.addColorStop(0.5, '#F6D9A0'); g.addColorStop(1, '#C48C42');
    c.fillStyle = g; c.beginPath(); c.roundRect(sx - 18, -h / 2 - 22, 36, h + 44, 18); c.fill();
  }
  c.restore();
}

// Wax seal: red disc with a wobbly edge and an emblem.
export function seal(c, x, y, k, color = '#D9434B', letter = 'ER') {
  if (k <= 0) return;
  c.save(); c.translate(x, y); c.scale(k, k);
  c.fillStyle = color;
  c.beginPath();
  for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI * 2, r = 62 + (i % 2 ? 6 : 0); i ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 44, 0, Math.PI * 2); c.stroke();
  txt(c, letter, 0, 2, { size: 40, weight: 800, color: '#FFFFFF' });
  c.restore();
}

// Sailing ship, side view, facing right. Bobs on its own.
export function ship(c, x, y, s, t, o = {}) {
  if (s <= 0) return;
  c.save(); c.translate(x, y + Math.sin(t * 2 + (o.seed || 0)) * 5 * s); c.rotate(Math.sin(t * 1.6 + (o.seed || 0)) * 0.04 + (o.rot || 0)); c.scale(s * (o.flip ? -1 : 1), s);
  c.globalAlpha *= o.alpha ?? 1;
  c.fillStyle = o.hull || '#8A5A3C';
  c.beginPath(); c.moveTo(-110, 0); c.lineTo(110, 0); c.lineTo(80, 46); c.lineTo(-90, 46); c.closePath(); c.fill();
  c.fillStyle = '#F5B83D'; c.fillRect(-100, 10, 196, 8);
  c.fillStyle = '#6B4530'; c.fillRect(-6, -170, 8, 172); c.fillRect(-66, -130, 6, 132); c.fillRect(54, -120, 6, 122);
  const sail = (sx, top, hgt, wdt) => {
    c.fillStyle = o.sail || '#FFFDF5'; c.beginPath();
    c.moveTo(sx - wdt / 2, top); c.quadraticCurveTo(sx + wdt * 0.15 + Math.sin(t * 2) * 4, top + hgt / 2, sx - wdt / 2, top + hgt);
    c.lineTo(sx + wdt / 2, top + hgt); c.quadraticCurveTo(sx + wdt * 0.75 + Math.sin(t * 2) * 4, top + hgt / 2, sx + wdt / 2, top); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.08)'; c.lineWidth = 2; c.stroke();
  };
  sail(-2, -160, 70, 90); sail(-2, -84, 66, 104); sail(-63, -122, 100, 70); sail(57, -112, 92, 64);
  if (o.flag !== false) companyFlag(c, 2, -196, 46, 26, t, { cross: o.cross });
  c.restore();
}

export function coinChest(c, x, y, s, fill, t) {
  if (s <= 0) return;
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#A8693E'; c.beginPath(); c.roundRect(-110, -40, 220, 120, 16); c.fill();
  c.fillStyle = '#F5B83D'; c.fillRect(-110, -6, 220, 14); c.fillRect(-14, -40, 28, 120);
  for (let i = 0; i < Math.round(18 * fill); i++) {
    const cx = -90 + hash(i, 41) * 180, cy = -44 - hash(i, 42) * 40 * fill;
    c.fillStyle = '#FFD45E'; c.strokeStyle = '#D9A12A'; c.lineWidth = 3;
    c.beginPath(); c.ellipse(cx, cy, 20, 12, 0, 0, Math.PI * 2); c.fill(); c.stroke();
  }
  // coins falling in
  for (let i = 0; i < 6; i++) {
    const p = (t * 1.4 + i / 6) % 1;
    c.fillStyle = '#FFD45E'; c.beginPath(); c.ellipse(-50 + i * 20, -260 + p * 200, 16, 16 * Math.abs(Math.cos(t * 6 + i)), 0, 0, Math.PI * 2); c.fill();
  }
  c.restore();
}

export function gavel(c, x, y, s, ang) {
  if (s <= 0) return;
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#8A5A3C'; c.beginPath(); c.roundRect(-90, 60, 180, 30, 10); c.fill();
  c.save(); c.translate(60, 40); c.rotate(ang);
  c.fillStyle = '#B07A4E'; c.fillRect(-150, -8, 150, 16);
  c.fillStyle = '#8A5A3C'; c.beginPath(); c.roundRect(-190, -38, 64, 76, 12); c.fill();
  c.fillStyle = '#F5B83D'; c.fillRect(-180, -38, 8, 76); c.fillRect(-144, -38, 8, 76);
  c.restore();
  c.restore();
}

// Balance scale (traders). `tilt` swings the beam.
export function scales(c, x, y, s, tilt) {
  if (s <= 0) return;
  c.save(); c.translate(x, y); c.scale(s, s);
  c.strokeStyle = '#C98A1E'; c.fillStyle = '#F5B83D'; c.lineWidth = 8; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, -110); c.lineTo(0, 80); c.stroke();
  c.beginPath(); c.ellipse(0, 86, 60, 14, 0, 0, Math.PI * 2); c.fill();
  c.save(); c.translate(0, -100); c.rotate(tilt);
  c.beginPath(); c.moveTo(-110, 0); c.lineTo(110, 0); c.stroke();
  for (const sx of [-110, 110]) {
    c.save(); c.translate(sx, 0); c.rotate(-tilt);
    c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(-36, 80); c.moveTo(0, 0); c.lineTo(36, 80); c.stroke();
    c.beginPath(); c.ellipse(0, 84, 46, 12, 0, 0, Math.PI); c.fill();
    c.restore();
  }
  c.restore();
  c.restore();
}

export function fort(c, x, y, s, t) {
  if (s <= 0) return;
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#F2B8A0'; c.fillRect(-160, -120, 320, 120);
  c.fillStyle = '#E79C83';
  for (const tx of [-180, 120]) { c.fillRect(tx, -190, 60, 190); for (let i = 0; i < 3; i++) c.fillRect(tx + i * 22, -210, 14, 22); }
  for (let i = 0; i < 9; i++) c.fillRect(-160 + i * 38, -140, 22, 22);
  c.fillStyle = '#B9705C'; c.beginPath(); c.moveTo(-40, 0); c.lineTo(-40, -60); c.arc(0, -60, 40, Math.PI, 0); c.lineTo(40, 0); c.fill();
  companyFlag(c, -150, -330, 70, 40, t, {});
  c.restore();
}

// Open book (the Constitution), pages fluttering with `flip` 0..1.
export function book(c, x, y, s, t, o = {}) {
  if (s <= 0) return;
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(o.rot || 0);
  c.shadowColor = 'rgba(60, 50, 110, 0.25)'; c.shadowBlur = 40; c.shadowOffsetY = 16;
  c.fillStyle = o.cover || '#3F5BD9'; c.beginPath(); c.roundRect(-250, -170, 500, 340, 18); c.fill();
  c.shadowColor = 'transparent';
  c.fillStyle = '#FFFDF5';
  c.beginPath(); c.moveTo(0, -150); c.quadraticCurveTo(-120, -175, -232, -150); c.lineTo(-232, 150); c.quadraticCurveTo(-120, 125, 0, 150); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(0, -150); c.quadraticCurveTo(120, -175, 232, -150); c.lineTo(232, 150); c.quadraticCurveTo(120, 125, 0, 150); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(80, 80, 120, 0.25)'; c.lineWidth = 4;
  for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(-205, -100 + i * 34); c.lineTo(-30, -100 + i * 34); c.moveTo(30, -100 + i * 34); c.lineTo(205, -100 + i * 34); c.stroke(); }
  if (o.flip) {
    for (let i = 0; i < 4; i++) {
      const p = (t * (o.speed || 2.2) + i / 4) % 1;
      const ang = o.back ? Math.PI * p : Math.PI * (1 - p);
      const cx = Math.cos(ang) * 232;
      c.fillStyle = `rgba(255, 253, 245, ${0.95})`;
      c.strokeStyle = 'rgba(80,80,120,0.2)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(0, -150); c.quadraticCurveTo(cx / 2, -160 - Math.sin(ang) * 30, cx, -150); c.lineTo(cx, 150); c.quadraticCurveTo(cx / 2, 140 - Math.sin(ang) * 30, 0, 150); c.closePath(); c.fill(); c.stroke();
    }
  }
  if (o.title) txt(c, o.title, 0, 214, { size: 40, weight: 800, color: P.ink });
  c.restore();
}

export function clock(c, x, y, r, ang, t) {
  c.save(); c.translate(x, y);
  c.shadowColor = 'rgba(60,50,110,0.2)'; c.shadowBlur = 24;
  c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();
  c.shadowColor = 'transparent';
  c.strokeStyle = P.purple; c.lineWidth = 10; c.stroke();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; c.fillStyle = P.inkSoft; c.beginPath(); c.arc(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8, 5, 0, Math.PI * 2); c.fill(); }
  c.strokeStyle = P.ink; c.lineCap = 'round';
  c.lineWidth = 10; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(ang / 12 - Math.PI / 2) * r * 0.45, Math.sin(ang / 12 - Math.PI / 2) * r * 0.45); c.stroke();
  c.lineWidth = 6; c.strokeStyle = P.coral; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(ang - Math.PI / 2) * r * 0.7, Math.sin(ang - Math.PI / 2) * r * 0.7); c.stroke();
  c.fillStyle = P.ink; c.beginPath(); c.arc(0, 0, 10, 0, Math.PI * 2); c.fill();
  c.restore();
}

export function cannon(c, x, y, s, recoil = 0, flip = false) {
  if (s <= 0) return;
  c.save(); c.translate(x, y); c.scale(flip ? -s : s, s);
  c.translate(-recoil * 30, 0);
  c.fillStyle = '#5B5A7A'; c.save(); c.rotate(-0.18); c.beginPath(); c.roundRect(-40, -26, 170, 52, 24); c.fill(); c.fillStyle = '#44435E'; c.fillRect(120, -30, 18, 60); c.restore();
  c.fillStyle = '#A8693E'; c.beginPath(); c.arc(-10, 30, 38, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#7A4A2A'; c.beginPath(); c.arc(-10, 30, 12, 0, Math.PI * 2); c.fill();
  c.restore();
}

export function smoke(c, x, y, t, at, s = 1) {
  const k = t - at;
  if (k < 0 || k > 2.4) return;
  for (let i = 0; i < 9; i++) {
    const d = outCubic(clamp(k / 1.6)) * (70 + hash(i, 33) * 110) * s;
    const a = -0.5 + hash(i, 34) * 1.2;
    c.fillStyle = `rgba(255, 255, 255, ${0.85 * (1 - k / 2.4)})`;
    c.beginPath(); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d - k * 30, (30 + hash(i, 35) * 40) * s * (0.6 + k * 0.5), 0, Math.PI * 2); c.fill();
  }
}

export function moneyBag(c, x, y, s, t, seed = 0) {
  if (s <= 0) return;
  c.save(); c.translate(x, y + Math.sin(t * 2 + seed) * 6); c.scale(s, s);
  c.fillStyle = '#D9B26F'; c.beginPath(); c.moveTo(-30, -70); c.lineTo(30, -70); c.lineTo(18, -50); c.quadraticCurveTo(80, -20, 70, 40); c.quadraticCurveTo(60, 80, 0, 80); c.quadraticCurveTo(-60, 80, -70, 40); c.quadraticCurveTo(-80, -20, -18, -50); c.closePath(); c.fill();
  c.fillStyle = '#B8904F'; c.fillRect(-26, -56, 52, 10);
  txt(c, '₹', 0, 20, { size: 64, weight: 800, color: '#7A5A2A' });
  c.restore();
}

// --- Lakshmi, the student ---------------------------------------------------
// A friendly flat girl, bust shot: two plaits, school collar, blinking eyes,
// mouth that moves while she talks, eyebrows by mood, an optional pointing hand.
export function lakshmi(c, x, y, s, t, o = {}) {
  if (s <= 0) return;
  const breathe = 1 + Math.sin(t * 2.2) * 0.015;
  c.save(); c.translate(x, y); c.scale(s, s * breathe);
  c.rotate(o.tilt || 0);
  // plaits behind
  c.fillStyle = '#2A2238';
  for (const sx of [-1, 1]) {
    c.beginPath(); c.ellipse(sx * 92, 40, 26, 90, sx * 0.1, 0, Math.PI * 2); c.fill();
    c.fillStyle = P.coral; c.beginPath(); c.arc(sx * 98, 130, 14, 0, Math.PI * 2); c.fill(); c.fillStyle = '#2A2238';
  }
  // body + collar
  c.fillStyle = '#7FA8F0'; c.beginPath(); c.roundRect(-150, 120, 300, 200, 90); c.fill();
  c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(-60, 120); c.lineTo(0, 175); c.lineTo(60, 120); c.lineTo(30, 112); c.lineTo(0, 140); c.lineTo(-30, 112); c.closePath(); c.fill();
  c.fillStyle = P.coral; c.beginPath(); c.moveTo(0, 150); c.lineTo(-14, 210); c.lineTo(0, 225); c.lineTo(14, 210); c.closePath(); c.fill();
  // bag strap
  c.strokeStyle = '#F5B83D'; c.lineWidth = 16; c.beginPath(); c.moveTo(-110, 140); c.lineTo(60, 300); c.stroke();
  // neck + head
  c.fillStyle = '#D99A73'; c.fillRect(-26, 80, 52, 50);
  c.fillStyle = '#E8AE86'; c.beginPath(); c.ellipse(0, 0, 100, 112, 0, 0, Math.PI * 2); c.fill();
  // hair top
  c.fillStyle = '#2A2238';
  c.beginPath(); c.ellipse(0, -46, 108, 80, 0, Math.PI, 0); c.quadraticCurveTo(70, -30, 20, -50); c.quadraticCurveTo(-60, -20, -108, -46); c.fill();
  c.fillStyle = P.coral; c.beginPath(); c.arc(70, -84, 16, 0, Math.PI * 2); c.fill();
  // cheeks
  c.fillStyle = 'rgba(255, 120, 140, 0.4)';
  c.beginPath(); c.ellipse(-56, 36, 18, 10, 0, 0, Math.PI * 2); c.ellipse(56, 36, 18, 10, 0, 0, Math.PI * 2); c.fill();
  // eyes (blink)
  const per = 3.4, ph = t % per, open = ph < 0.14 ? Math.abs(ph - 0.07) / 0.07 : 1;
  const big = o.mood === 'wow' ? 1.25 : 1;
  c.fillStyle = '#2A2238';
  for (const ex of [-38, 38]) {
    c.beginPath(); c.ellipse(ex, 4, 12 * big, 15 * big * open + 0.5, 0, 0, Math.PI * 2); c.fill();
    if (open > 0.5) { c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(ex + 4, -2, 4, 0, Math.PI * 2); c.fill(); c.fillStyle = '#2A2238'; }
  }
  // brows
  c.strokeStyle = '#2A2238'; c.lineWidth = 6; c.lineCap = 'round';
  const up = o.mood === 'think' ? 1 : o.mood === 'wow' ? 0.6 : 0;
  c.beginPath(); c.moveTo(-56, -26 - up * 8); c.lineTo(-22, -30 - up * 4); c.stroke();
  c.beginPath(); c.moveTo(22, -30 - up * 14); c.lineTo(56, -26 - up * 22); c.stroke();
  // mouth: open/close while talking
  const talk = o.talk ? 0.35 + 0.65 * Math.abs(Math.sin(t * 13)) * noise1(t * 6, 3) : 0;
  c.fillStyle = '#9C3B4A';
  if (talk > 0.1) { c.beginPath(); c.ellipse(0, 56, 20, 6 + 14 * talk, 0, 0, Math.PI * 2); c.fill(); }
  else { c.strokeStyle = '#9C3B4A'; c.lineWidth = 6; c.beginPath(); c.arc(0, 44, 20, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke(); }
  // pointing hand
  if (o.point) {
    const k = o.point;
    c.save(); c.translate(130, 170); c.rotate(-0.9 * k);
    c.fillStyle = '#7FA8F0'; c.beginPath(); c.roundRect(-20, -20, 150 * k, 44, 22); c.fill();
    c.fillStyle = '#E8AE86'; c.beginPath(); c.arc(150 * k, 2, 26, 0, Math.PI * 2); c.fill();
    c.fillRect(150 * k, -6, 44, 14);
    c.restore();
  }
  // hand scratching head (thinking)
  if (o.scratch) {
    const wig = Math.sin(t * 14) * 8;
    c.fillStyle = '#E8AE86'; c.beginPath(); c.arc(-96 + wig, -70, 26, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#7FA8F0'; c.lineWidth = 40; c.lineCap = 'round'; c.beginPath(); c.moveTo(-130, 200); c.lineTo(-110 + wig, -40); c.stroke();
  }
  c.restore();
}

// Speech/thought bubble with text, tail pointing to (tx, ty).
export function bubble(c, s, x, y, k, o = {}) {
  if (k <= 0) return;
  c.save();
  c.font = F(o.size || 44, 800);
  const w = c.measureText(s).width + 70, h = (o.size || 44) * 1.9;
  c.translate(x, y); c.scale(k, k);
  card(c, -w / 2, -h / 2, w, h, { r: h / 2, fill: '#FFFFFF' });
  c.fillStyle = '#FFFFFF';
  c.beginPath(); c.moveTo(o.tail === 'right' ? w / 2 - 70 : -w / 2 + 50, h / 2 - 6); c.lineTo(o.tail === 'right' ? w / 2 - 30 : -w / 2 + 20, h / 2 + 36); c.lineTo(o.tail === 'right' ? w / 2 - 40 : -w / 2 + 90, h / 2 - 6); c.fill();
  txt(c, s, 0, 0, { size: o.size || 44, weight: 800, color: o.color || P.ink });
  c.restore();
}

// Arrow from a to b (pastel, rounded), drawn to fraction k.
export function arrow(c, x0, y0, x1, y1, k, color = P.coral, wdt = 14) {
  if (k <= 0) return;
  const x = lerp(x0, x1, k), y = lerp(y0, y1, k), a = Math.atan2(y1 - y0, x1 - x0);
  c.save(); c.strokeStyle = color; c.fillStyle = color; c.lineWidth = wdt; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(x - Math.cos(a) * wdt * 1.5, y - Math.sin(a) * wdt * 1.5); c.stroke();
  c.translate(x, y); c.rotate(a);
  c.beginPath(); c.moveTo(0, 0); c.lineTo(-wdt * 2.6, -wdt * 1.7); c.lineTo(-wdt * 2.6, wdt * 1.7); c.closePath(); c.fill();
  c.restore();
}

export { clamp, lerp, win, outCubic, inOutCubic, outBack, hash, noise1 };
