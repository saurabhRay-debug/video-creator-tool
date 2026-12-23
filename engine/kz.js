// Flat, glowing, always-moving style kit, inspired by animated explainer
// channels: dark night palette, bright accents, soft glows, parallax layers,
// round friendly characters that blink and breathe, bouncy pop-ins.
// Everything is drawn from time `t` only, so frames stay deterministic.
import { clamp, hash, inOutCubic, lerp, noise1, outBack, outCubic, win } from './core.js';
import { font } from './text.js';

export const K = {
  bgTop: '#0B1030', bgBottom: '#2A1458',
  night: '#070A1A', navy: '#16204A', indigo: '#2B2F7A', purple: '#5B3FB8',
  orange: '#FF8A3D', pink: '#FF4F7B', cyan: '#38E1FF', yellow: '#FFD23F', green: '#3DDC97',
  cream: '#FFF4DE', red: '#E2383F', coat: '#C8323A', skin: '#C98A5B', white: '#FFFFFF',
};

// Spring-like pop: 0 before `at`, overshoots a little, settles at 1.
// outBack dips below 0 right at the start; used as a scale, that flips the
// drawing into a mirror image for a few frames, so it is clamped at 0.
export const pop = (lt, at, d = 0.45) => Math.max(0, outBack(win(lt, at, at + d)));
// Gentle float for "nothing ever stands still".
export const float = (t, seed, amp = 8, sp = 1.4) => Math.sin(t * sp + seed * 2.1) * amp;

export function glow(ctx, x, y, r, color, a = 0.6) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, hexA(color, a));
  g.addColorStop(1, hexA(color, 0));
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}

export function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

// Night sky: gradient, drifting glow clouds, twinkling stars. `px` shifts
// layers sideways for parallax (pass the camera drift).
export function sky(ctx, W, H, t, o = {}) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, o.top || K.bgTop);
  g.addColorStop(1, o.bottom || K.bgBottom);
  ctx.fillStyle = g;
  ctx.fillRect(-150, -150, W + 300, H + 300);
  const px = o.px || 0;
  for (let i = 0; i < 5; i++) {
    const x = (hash(i, 71) * W + t * (6 + i * 3) + px * 0.2) % (W + 600) - 300;
    const y = 200 + hash(i, 72) * H * 0.7;
    glow(ctx, x, y, 260 + hash(i, 73) * 260, [K.purple, K.pink, K.cyan, K.indigo, K.purple][i], 0.18);
  }
  for (let i = 0; i < (o.stars ?? 110); i++) {
    const x = (hash(i, 74) * (W + 200) + px * (0.1 + hash(i, 76) * 0.3)) % (W + 200) - 100;
    const y = hash(i, 75) * H * (o.starsTo ?? 0.75);
    const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (1 + hash(i, 77) * 3) + i));
    ctx.globalAlpha = tw;
    ctx.fillStyle = i % 9 === 0 ? K.yellow : K.cream;
    const r = 1 + hash(i, 78) * 2.2;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// A band of rolling hills. `depth` 0..1 sets how much it moves with `px`.
export function hills(ctx, W, H, y, color, o = {}) {
  const amp = o.amp ?? 60, f = o.freq ?? 0.006, px = (o.px || 0) * (o.depth ?? 0.5), seed = o.seed ?? 1;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-150, H + 150);
  for (let x = -150; x <= W + 150; x += 20) {
    const yy = y + Math.sin((x + px) * f + seed) * amp + Math.sin((x + px) * f * 2.3 + seed * 3) * amp * 0.35;
    ctx.lineTo(x, yy);
  }
  ctx.lineTo(W + 150, H + 150);
  ctx.closePath(); ctx.fill();
}

// Expanding rings, for impacts and reveals. `lt` local time, `at` start.
export function rings(ctx, x, y, lt, at, color = K.cyan, n = 3, size = 260) {
  for (let i = 0; i < n; i++) {
    const k = win(lt, at + i * 0.09, at + i * 0.09 + 0.7);
    if (k <= 0 || k >= 1) continue;
    ctx.strokeStyle = hexA(color, (1 - k) * 0.9);
    ctx.lineWidth = 10 * (1 - k) + 2;
    ctx.beginPath(); ctx.arc(x, y, 30 + outCubic(k) * size, 0, Math.PI * 2); ctx.stroke();
  }
}

// Burst of little shards flying out from (x, y).
export function burst(ctx, x, y, lt, at, colors = [K.yellow, K.orange, K.pink, K.cyan], n = 26, dist = 320) {
  const k = win(lt, at, at + 0.9);
  if (k <= 0 || k >= 1) return;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + hash(i, 81);
    const d = outCubic(k) * dist * (0.6 + hash(i, 82) * 0.6);
    ctx.save();
    ctx.translate(x + Math.cos(a) * d, y + Math.sin(a) * d);
    ctx.rotate(a + k * 4);
    ctx.globalAlpha = 1 - k;
    ctx.fillStyle = colors[i % colors.length];
    const s = 8 + hash(i, 83) * 12;
    ctx.fillRect(-s / 2, -s / 4, s, s / 2);
    ctx.restore();
  }
}

// Bold glowing title text, centred.
export function title(ctx, text, x, y, o = {}) {
  ctx.save();
  ctx.font = font(o.size || 110, o.family || 'body', o.weight || 800);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (o.scale) { ctx.translate(x, y); ctx.scale(o.scale, o.scale); ctx.translate(-x, -y); }
  ctx.globalAlpha *= o.alpha ?? 1;
  ctx.shadowColor = o.glow || hexA(o.color || K.cream, 0.8);
  ctx.shadowBlur = o.blur ?? 30;
  ctx.fillStyle = o.color || K.cream;
  ctx.fillText(text, x, y);
  ctx.shadowBlur = 0;
  ctx.restore();
}

// Rounded label pill.
export function pill(ctx, text, x, y, o = {}) {
  ctx.save();
  ctx.font = font(o.size || 44, 'body', 800);
  const w = ctx.measureText(text).width + 56, h = (o.size || 44) * 1.6;
  const s = o.scale ?? 1;
  ctx.translate(x, y); ctx.scale(s, s);
  ctx.globalAlpha *= o.alpha ?? 1;
  ctx.fillStyle = o.bg || K.pink;
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill();
  ctx.fillStyle = o.color || K.white;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 4);
  ctx.restore();
}

// A friendly round character. Eyes blink on their own clock, the body
// breathes, and `mood` tilts the brows. `kind`: 'sepoy' | 'redcoat' | 'king' | 'trader'.
export function dude(ctx, x, y, s, t, o = {}) {
  const seed = o.seed ?? 1;
  const breathe = 1 + Math.sin(t * 2.2 + seed) * 0.025;
  ctx.save();
  ctx.translate(x, y + float(t, seed, o.bob ?? 3, 2.2));
  ctx.scale(s * (o.flip ? -1 : 1), s * breathe);
  const kind = o.kind || 'sepoy';
  const coat = o.coat || (kind === 'redcoat' ? K.coat : kind === 'king' ? K.purple : kind === 'trader' ? '#8A5A3B' : '#E9E2D0');
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath(); ctx.ellipse(0, 4, 34, 8, 0, 0, Math.PI * 2); ctx.fill();
  // legs
  ctx.fillStyle = kind === 'redcoat' ? '#1E2340' : '#3A3F66';
  const step = o.walk ? Math.sin(t * 8 + seed) * 6 : 0;
  ctx.beginPath(); ctx.roundRect(-16 + step, -30, 12, 32, 6); ctx.fill();
  ctx.beginPath(); ctx.roundRect(4 - step, -30, 12, 32, 6); ctx.fill();
  // body
  ctx.fillStyle = coat;
  ctx.beginPath(); ctx.roundRect(-28, -96, 56, 72, 24); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath(); ctx.roundRect(-22, -90, 18, 50, 10); ctx.fill();
  if (kind === 'redcoat') { ctx.fillStyle = K.cream; ctx.fillRect(-3, -94, 6, 64); }
  // arm + item
  ctx.strokeStyle = coat; ctx.lineWidth = 12; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(22, -78); ctx.lineTo(34, -50); ctx.stroke();
  if (o.hold === 'musket') {
    ctx.strokeStyle = '#6B4A2B'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(40, -20); ctx.lineTo(30, -150); ctx.stroke();
    ctx.strokeStyle = '#B9C2D0'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(30, -150); ctx.lineTo(28, -175); ctx.stroke();
  } else if (o.hold === 'bag') {
    ctx.fillStyle = K.yellow; ctx.beginPath(); ctx.arc(40, -44, 14, 0, Math.PI * 2); ctx.fill();
  }
  // head
  ctx.fillStyle = o.skin || K.skin;
  ctx.beginPath(); ctx.arc(0, -124, 30, 0, Math.PI * 2); ctx.fill();
  // headwear
  if (kind === 'sepoy') {
    ctx.fillStyle = o.turban || K.red;
    ctx.beginPath(); ctx.ellipse(0, -148, 33, 17, 0, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -146, 31, 9, 0, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'redcoat') {
    ctx.fillStyle = '#1E2340'; ctx.beginPath(); ctx.roundRect(-22, -178, 44, 34, 6); ctx.fill();
    ctx.fillStyle = K.yellow; ctx.fillRect(-22, -152, 44, 5);
  } else if (kind === 'king') {
    ctx.fillStyle = K.yellow;
    ctx.beginPath(); ctx.moveTo(-26, -146); ctx.lineTo(-26, -172); ctx.lineTo(-13, -160); ctx.lineTo(0, -180); ctx.lineTo(13, -160); ctx.lineTo(26, -172); ctx.lineTo(26, -146); ctx.fill();
  } else if (kind === 'trader') {
    ctx.fillStyle = '#2B2F4A'; ctx.beginPath(); ctx.roundRect(-30, -160, 60, 10, 4); ctx.fill();
    ctx.beginPath(); ctx.roundRect(-18, -186, 36, 30, 6); ctx.fill();
  }
  if (o.beard) { ctx.fillStyle = '#EDEDED'; ctx.beginPath(); ctx.ellipse(0, -100, 22, 16, 0, 0, Math.PI); ctx.fill(); }
  // eyes: blink about every 3-4 s, each character on its own clock
  const per = 3 + hash(seed, 91) * 1.5;
  const ph = (t + hash(seed, 92) * per) % per;
  const open = ph < 0.12 ? Math.abs(ph - 0.06) / 0.06 : 1;
  const look = (o.look ?? 0) * 4;
  for (const ex of [-11, 11]) {
    ctx.fillStyle = K.white;
    ctx.beginPath(); ctx.ellipse(ex, -126, 8, 9 * open + 0.5, 0, 0, Math.PI * 2); ctx.fill();
    if (open > 0.3) {
      ctx.fillStyle = '#111';
      ctx.beginPath(); ctx.arc(ex + look, -125, 4, 0, Math.PI * 2); ctx.fill();
    }
  }
  // brows show mood: 0 calm, 1 angry, -1 worried
  const m = o.mood || 0;
  ctx.strokeStyle = '#2A1A10'; ctx.lineWidth = 3.5;
  for (const sgn of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(sgn * 5, -139 + m * sgn * 0 + (m > 0 ? 3 : m < 0 ? -2 : 0));
    ctx.lineTo(sgn * 18, -139 - (m > 0 ? 3 : m < 0 ? -4 : 0) * 1);
    ctx.stroke();
  }
  // mouth
  ctx.strokeStyle = '#3A2010'; ctx.lineWidth = 3;
  ctx.beginPath();
  if (o.mouth === 'o') ctx.arc(0, -108, 5, 0, Math.PI * 2);
  else if (m > 0) ctx.arc(0, -102, 7, Math.PI * 1.15, Math.PI * 1.85);
  else ctx.arc(0, -112, 7, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  ctx.restore();
}

// Round portrait with a glowing ring and a slowly turning dashed orbit.
export function portrait(ctx, img, x, y, r, t, o = {}) {
  const s = o.scale ?? 1;
  ctx.save();
  ctx.translate(x, y); ctx.scale(s, s);
  ctx.globalAlpha *= o.alpha ?? 1;
  glow(ctx, 0, 0, r * 1.7, o.ring || K.cyan, 0.35);
  ctx.save();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = K.navy; ctx.fillRect(-r, -r, r * 2, r * 2);
  const [fx, fy] = o.focus || [0.5, 0.35];
  const z = (o.zoom || 1) * (1.05 + 0.05 * Math.sin(t * 0.4));
  const k = Math.max((2 * r) / img.width, (2 * r) / img.height) * z;
  ctx.filter = o.filter || 'sepia(0.25) saturate(1.15) contrast(1.1)';
  ctx.drawImage(img, -fx * img.width * k, -fy * img.height * k + r * 0.15, img.width * k, img.height * k);
  ctx.filter = 'none';
  ctx.restore();
  ctx.strokeStyle = o.ring || K.cyan; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([18, 16]); ctx.lineDashOffset = -t * 40;
  ctx.strokeStyle = hexA(o.ring || K.cyan, 0.6); ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(0, 0, r + 28, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  // two small orbiting dots
  for (let i = 0; i < 2; i++) {
    const a = t * 0.9 + i * Math.PI;
    ctx.fillStyle = i ? K.yellow : K.pink;
    ctx.beginPath(); ctx.arc(Math.cos(a) * (r + 28), Math.sin(a) * (r + 28), 9, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// Flat flames: layered pink/orange/yellow tongues along y = 0.
export function fire(ctx, t, w, h, seed = 3) {
  const cols = [K.pink, K.orange, K.yellow];
  cols.forEach((c, layer) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(-w / 2, 0);
    const n = 22;
    for (let i = 0; i <= n; i++) {
      const x = -w / 2 + (i / n) * w;
      const fh = h * (1 - layer * 0.28) * (0.45 + noise1(t * 2.4 + i * 0.6 + layer, seed + layer) * 0.75);
      ctx.quadraticCurveTo(x - w / n / 2, -fh * 0.4, x, -fh);
    }
    ctx.lineTo(w / 2, 0);
    ctx.closePath(); ctx.fill();
  });
}

// Circle reveal mask for transitions: clip to a growing circle.
export function circleClip(ctx, x, y, r) {
  ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, Math.PI * 2); ctx.clip();
}

// Year numbers flying toward the camera, for "going back in time".
export function yearTunnel(ctx, W, H, lt, from, to, d) {
  const n = 12;
  for (let i = n - 1; i >= 0; i--) {
    const p = (lt / d) * n - i;
    if (p < 0 || p > 1.4) continue;
    const z = Math.pow(p, 2.2);
    const year = Math.round(lerp(from, to, i / (n - 1)));
    const s = 0.15 + z * 3;
    ctx.save();
    ctx.globalAlpha = clamp(p * 3) * clamp(1.4 - p);
    ctx.translate(W / 2 + Math.sin(i) * 120 * z, H * 0.42 + Math.cos(i * 1.7) * 80 * z);
    ctx.scale(s, s);
    title(ctx, String(year), 0, 0, { size: 120, color: i === n - 1 ? K.yellow : K.cream, blur: 20 });
    ctx.restore();
  }
}

export { inOutCubic, outCubic, win, clamp, lerp };
