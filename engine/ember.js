// "Ember & Ink" kit for the Tribal Revolts of India series (videos/tribal-revolts).
// A historical war film made of layered 2D paintings: silhouettes with a rim
// light, parallax forests, fire, smoke and embers, Company sepoys in red.
// Series rules: the camera never zooms. Depth comes from sideways parallax
// (`pan`), things enter by sliding, wiping or dropping, never by scaling up,
// and every drawing keeps moving on its own (sway, flicker, drift).
import { hash } from './core.js';

export const W = 1920, H = 1080;
export const TAU = Math.PI * 2;
export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (x) => { const k = clamp01(x); return k * k * (3 - 2 * k); };
export const outCubic = (x) => 1 - Math.pow(1 - clamp01(x), 3);
export const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const nz = (x, s = 0) => Math.sin(x * 1.7 + s) * 0.5 + Math.sin(x * 3.1 + s * 2.3) * 0.3 + Math.sin(x * 5.3 + s * 0.7) * 0.2;

export const C = {
  ink: '#0E0A10', cream: '#FFF4E0', gold: '#FFC93C', ember: '#FF7A1A', fire: '#FF4A1C', blood: '#C81E2A',
  red: '#B3262B', teal: '#3FC1B0', sky: '#8FD0FF', leaf: '#5DBB63', paper: '#EEDDB8', earth: '#A3482A',
};
export const HI = '"Baloo 2"', DEV = '"Noto Sans Devanagari"';

// ---------- skies and land ----------

export const PAL = {
  night: { sky: ['#06101F', '#173452'], glow: 'rgba(120,170,255,0.16)', far: '#1D3550', mid: '#12233A', near: '#08111D', ground: '#0A1420', rim: '#9CC8FF', fog: '180,210,255', moon: true },
  torch: { sky: ['#0A0B1C', '#3A1A22'], glow: 'rgba(255,120,40,0.30)', far: '#3A2030', mid: '#24131E', near: '#110910', ground: '#160B10', rim: '#FFB050', fog: '255,170,110' },
  fire: { sky: ['#1A0608', '#8A2412'], glow: 'rgba(255,90,30,0.40)', far: '#5A1C14', mid: '#33100C', near: '#160606', ground: '#1E0806', rim: '#FF8A3A', fog: '255,120,70' },
  day: { sky: ['#4E9FD8', '#F6D29A'], glow: 'rgba(255,240,200,0.35)', far: '#6E9A7A', mid: '#3F6B4A', near: '#1F3A28', ground: '#A3482A', rim: '#FFE7B0', fog: '255,250,235', sun: true },
  dusk: { sky: ['#24163E', '#E37848'], glow: 'rgba(255,150,90,0.32)', far: '#5A3450', mid: '#33203A', near: '#160E1C', ground: '#2A1418', rim: '#FFB070', fog: '255,190,150' },
  dawn: { sky: ['#2C3C6C', '#F3B765'], glow: 'rgba(255,215,150,0.40)', far: '#5A5A78', mid: '#33384E', near: '#151824', ground: '#2A2228', rim: '#FFD08A', fog: '255,225,190', sun: true },
  storm: { sky: ['#0E121C', '#3B4458'], glow: 'rgba(170,190,255,0.14)', far: '#2A3242', mid: '#1A202C', near: '#0B0E14', ground: '#10141C', rim: '#C8D6FF', fog: '200,210,230' },
  famine: { sky: ['#B9A27A', '#EAD9AE'], glow: 'rgba(255,250,220,0.45)', far: '#A89270', mid: '#8A7356', near: '#5A4836', ground: '#B08A5C', rim: '#FFF1C8', fog: '255,245,220', sun: true },
  palace: { sky: ['#1C0C10', '#4A1E18'], glow: 'rgba(255,180,90,0.30)', far: '#3A1A16', mid: '#2A120F', near: '#140806', ground: '#2A140E', rim: '#FFC070', fog: '255,200,140' },
};

export function sky(c, t, pal, o = {}) {
  const P = PAL[pal] || PAL.night;
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, P.sky[0]); g.addColorStop(1, P.sky[1]);
  c.fillStyle = g; c.fillRect(-300, -300, W + 600, H + 600);
  for (let i = 0; i < 3; i++) {
    const x = W * (0.2 + 0.3 * i) + Math.sin(t * 0.2 + i * 2) * 180, y = H * 0.55 + Math.cos(t * 0.17 + i) * 80;
    const r = c.createRadialGradient(x, y, 10, x, y, 620);
    r.addColorStop(0, P.glow); r.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = r; c.fillRect(-300, -300, W + 600, H + 600);
  }
  if (P.moon && !o.noMoon) {
    const mx = 1500 - t * 4 % 200, my = 190;
    const r = c.createRadialGradient(mx, my, 10, mx, my, 220);
    r.addColorStop(0, 'rgba(220,235,255,0.5)'); r.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = r; c.fillRect(mx - 240, my - 240, 480, 480);
    c.fillStyle = '#E8F0FF'; c.beginPath(); c.arc(mx, my, 46, 0, TAU); c.fill();
  }
  if (P.sun && !o.noSun) {
    const sx = o.sunX ?? 1450, sy = o.sunY ?? 300;
    const r = c.createRadialGradient(sx, sy, 10, sx, sy, 420);
    r.addColorStop(0, 'rgba(255,245,210,0.9)'); r.addColorStop(0.25, 'rgba(255,220,150,0.35)'); r.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = r; c.fillRect(sx - 440, sy - 440, 880, 880);
  }
  if (pal === 'night' || pal === 'torch') for (let i = 0; i < 80; i++) {
    const x = (hash(i, 1) * (W + 200) + t * 3) % (W + 200) - 100, y = hash(i, 3) * H * 0.5;
    c.fillStyle = `rgba(255,255,255,${0.12 + 0.45 * Math.abs(Math.sin(t * 1.3 + i))})`;
    c.beginPath(); c.arc(x, y, 0.7 + hash(i, 4) * 1.5, 0, TAU); c.fill();
  }
  // clouds drifting sideways
  for (let i = 0; i < 5; i++) {
    const x = ((hash(i, 9) * 2400 + t * (12 + i * 5)) % 2600) - 400, y = 120 + hash(i, 10) * 260;
    c.fillStyle = pal === 'day' || pal === 'famine' ? 'rgba(255,255,255,0.35)' : `rgba(${P.fog},0.07)`;
    for (let j = 0; j < 4; j++) { c.beginPath(); c.ellipse(x + j * 70, y + Math.sin(j * 2) * 12, 120, 34, 0, 0, TAU); c.fill(); }
  }
  if (pal === 'storm') {
    const f = Math.max(0, Math.sin(t * 2.3) * Math.sin(t * 7.1)) > 0.85 ? 1 : 0;
    if (f) { c.fillStyle = 'rgba(220,230,255,0.35)'; c.fillRect(-300, -300, W + 600, H + 600); }
  }
}

// A sal tree: a tall straight trunk and a crown of clustered leaf clouds.
export function salTree(c, x, y, s, t, col, seed = 0) {
  const sw = Math.sin(t * 0.8 + seed) * 6 * s;
  c.fillStyle = col;
  c.beginPath(); c.moveTo(x - 9 * s, y); c.lineTo(x - 5 * s + sw * 0.3, y - 330 * s); c.lineTo(x + 5 * s + sw * 0.3, y - 330 * s); c.lineTo(x + 9 * s, y); c.fill();
  for (let i = 0; i < 9; i++) {
    const a = hash(seed, i) * TAU, d = 40 + hash(seed, i + 20) * 60;
    c.beginPath();
    c.ellipse(x + sw + Math.cos(a) * d * s, y - 360 * s + Math.sin(a) * d * 0.7 * s, (50 + hash(seed, i + 40) * 40) * s, (36 + hash(seed, i + 60) * 26) * s, 0, 0, TAU);
    c.fill();
  }
  c.lineWidth = 6 * s; c.strokeStyle = col;
  c.beginPath(); c.moveTo(x, y - 230 * s); c.lineTo(x + 60 * s + sw, y - 300 * s); c.stroke();
  c.beginPath(); c.moveTo(x, y - 260 * s); c.lineTo(x - 55 * s + sw, y - 320 * s); c.stroke();
}

// Rolling ground line.
function groundPath(c, y0, amp, off, col) {
  c.fillStyle = col; c.beginPath(); c.moveTo(-300, H + 300);
  for (let x = -300; x <= W + 300; x += 40) c.lineTo(x, y0 + nz((x + off) * 0.003, y0) * amp);
  c.lineTo(W + 300, H + 300); c.closePath(); c.fill();
}

// The forest in parallax. `pan` is the camera's sideways travel in px; the
// near layer moves with it, the far layers less. Fog drifts in between.
export function forest(c, t, pal, pan = 0, o = {}) {
  const P = PAL[pal] || PAL.night;
  const layers = [
    { col: P.far, s: 0.55, y: 760, d: 0.25, n: 16, gap: 170 },
    { col: P.mid, s: 0.8, y: 860, d: 0.5, n: 12, gap: 240 },
    { col: P.near, s: 1.2, y: 1010, d: 1.0, n: 7, gap: 420 },
  ];
  layers.forEach((L, li) => {
    if (o.only != null && o.only !== li) return;
    groundPath(c, L.y + 10, 30, pan * L.d, L.col);
    const span = L.n * L.gap;
    for (let i = 0; i < L.n; i++) {
      if (o.clear && li === 2 && i % 2) continue;
      let x = (i * L.gap + hash(i, li + 3) * L.gap * 0.6 - pan * L.d) % span;
      if (x < 0) x += span;
      x -= 300;
      salTree(c, x, L.y + 20, L.s * (0.85 + hash(i, li) * 0.35), t, L.col, i * 7 + li);
    }
    if (li < 2) {
      const f = c.createLinearGradient(0, L.y - 120, 0, L.y + 40);
      f.addColorStop(0, `rgba(${P.fog},0)`); f.addColorStop(1, `rgba(${P.fog},${li ? 0.10 : 0.16})`);
      c.fillStyle = f; c.fillRect(-300, L.y - 120, W + 600, 180);
    }
  });
  if (pal === 'day' || pal === 'famine') groundPath(c, 1000, 18, pan, P.ground);
}

export function ground(c, pal, y = 960, pan = 0) {
  groundPath(c, y, 20, pan, (PAL[pal] || PAL.night).ground);
}

// ---------- particles ----------

export function embers(c, t, n = 40, x0 = 0, x1 = W, col = '255,150,60') {
  for (let i = 0; i < n; i++) {
    const p = (t * (0.12 + hash(i, 5) * 0.2) + hash(i, 6)) % 1;
    const x = x0 + hash(i, 7) * (x1 - x0) + Math.sin(t * 2 + i) * 30, y = H + 40 - p * (H + 120);
    c.fillStyle = `rgba(${col},${(1 - p) * 0.9})`;
    c.beginPath(); c.arc(x, y, 1.5 + hash(i, 8) * 3, 0, TAU); c.fill();
  }
}

export function dust(c, t, n = 40, col = '255,240,210') {
  for (let i = 0; i < n; i++) {
    const x = (hash(i, 11) * (W + 200) + t * (10 + hash(i, 12) * 25)) % (W + 200) - 100;
    const y = hash(i, 13) * H + Math.sin(t * 0.6 + i) * 20;
    c.fillStyle = `rgba(${col},${0.08 + 0.18 * Math.abs(Math.sin(t + i))})`;
    c.beginPath(); c.arc(x, y, 1 + hash(i, 14) * 2.2, 0, TAU); c.fill();
  }
}

export function smoke(c, t, x, y, s = 1, col = '60,55,60', n = 9) {
  for (let i = 0; i < n; i++) {
    const p = (t * 0.18 + i / n) % 1;
    const px = x + Math.sin(p * 4 + i) * 40 * s + p * 140 * s, py = y - p * 420 * s, r = (40 + p * 140) * s;
    const g = c.createRadialGradient(px, py, 1, px, py, r);
    g.addColorStop(0, `rgba(${col},${0.45 * (1 - p)})`); g.addColorStop(1, `rgba(${col},0)`);
    c.fillStyle = g; c.beginPath(); c.arc(px, py, r, 0, TAU); c.fill();
  }
}

export function rain(c, t, n = 160, a = 0.35) {
  c.strokeStyle = `rgba(200,215,240,${a})`; c.lineWidth = 2;
  for (let i = 0; i < n; i++) {
    const x = (hash(i, 31) * (W + 400) - t * 300) % (W + 400), y = (hash(i, 32) * H + t * 1500) % (H + 100) - 50;
    c.beginPath(); c.moveTo(x + 400, y); c.lineTo(x + 386, y + 40); c.stroke();
  }
}

export function glow(c, x, y, r, col = 'rgba(255,170,80,0.5)') {
  const g = c.createRadialGradient(x, y, 1, x, y, r);
  g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
}

// A flickering flame with its glow. h = height in px.
export function flame(c, x, y, h, t, seed = 0) {
  glow(c, x, y - h * 0.4, h * 2.2, 'rgba(255,130,40,0.35)');
  const layers = [['#FF4A1C', 1], ['#FF8A1C', 0.72], ['#FFD25A', 0.45]];
  layers.forEach(([col, k], li) => {
    const hh = h * k * (0.9 + 0.12 * Math.sin(t * 13 + seed + li));
    const w = h * 0.36 * k;
    c.fillStyle = col; c.beginPath(); c.moveTo(x - w, y);
    c.quadraticCurveTo(x - w * 1.1, y - hh * 0.5, x + Math.sin(t * 9 + seed) * w * 0.5, y - hh);
    c.quadraticCurveTo(x + w * 1.1, y - hh * 0.5, x + w, y);
    c.closePath(); c.fill();
  });
}

export function torch(c, x, y, s, t, seed = 0) {
  c.strokeStyle = '#3A2414'; c.lineWidth = 10 * s; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 120 * s); c.stroke();
  c.fillStyle = '#5A3A20'; rr(c, x - 10 * s, y - 136 * s, 20 * s, 22 * s, 4 * s);
  flame(c, x, y - 130 * s, 80 * s, t, seed);
}

// Ten or more torches lighting up on the hills one after another (k 0..1).
export function torchLine(c, t, k, n = 30, y0 = 640, seed = 3) {
  for (let i = 0; i < n; i++) {
    if (k * n < i) continue;
    const x = 80 + (i / (n - 1)) * (W - 160) + hash(i, seed) * 40, y = y0 + nz(i * 0.7, seed) * 60;
    const f = 7 + 3 * Math.sin(t * 12 + i);
    glow(c, x, y, 60, 'rgba(255,140,40,0.55)');
    c.fillStyle = '#FFD25A'; c.beginPath(); c.ellipse(x, y, f * 0.6, f, 0, 0, TAU); c.fill();
  }
}

// Arrows flying across from (x0, y0) toward (x1, y1); k 0..1 per volley.
export function arrows(c, k, x0, y0, x1, y1, n = 14, seed = 1) {
  if (k <= 0 || k >= 1.3) return;
  c.strokeStyle = '#E8D9B0'; c.fillStyle = '#E8D9B0'; c.lineWidth = 3;
  for (let i = 0; i < n; i++) {
    const p = clamp01(k - hash(i, seed) * 0.3);
    if (p <= 0 || p >= 1) continue;
    const ox = (hash(i, seed + 1) - 0.5) * 300, oy = (hash(i, seed + 2) - 0.5) * 200;
    const x = lerp(x0 + ox, x1 + ox, p), y = lerp(y0 + oy, y1 + oy, p) - Math.sin(p * Math.PI) * 180;
    const ang = Math.atan2((y1 - y0) - Math.cos(p * Math.PI) * 180 * Math.PI, x1 - x0);
    c.save(); c.translate(x, y); c.rotate(ang);
    c.beginPath(); c.moveTo(-40, 0); c.lineTo(20, 0); c.stroke();
    c.beginPath(); c.moveTo(28, 0); c.lineTo(16, -6); c.lineTo(16, 6); c.fill();
    c.beginPath(); c.moveTo(-40, 0); c.lineTo(-48, -6); c.moveTo(-40, 0); c.lineTo(-48, 6); c.stroke();
    c.restore();
  }
}

export function muzzle(c, x, y, k, dir = -1) {
  if (k < 0 || k > 0.5) return;
  const a = 1 - k / 0.5;
  glow(c, x, y, 120, `rgba(255,220,120,${0.8 * a})`);
  c.fillStyle = `rgba(255,240,180,${a})`;
  c.beginPath();
  for (let i = 0; i < 10; i++) { const r = i % 2 ? 14 : 46, an = i / 10 * TAU; c.lineTo(x + dir * Math.abs(Math.cos(an)) * r * 1.4, y + Math.sin(an) * r * 0.6); }
  c.fill();
  c.fillStyle = `rgba(200,200,200,${0.4 * a})`; c.beginPath(); c.arc(x + dir * 60 * (1 - a), y - 10, 30 + 60 * (1 - a), 0, TAU); c.fill();
}

// A red ink splash: a hit, drawn like a brush mark (k 0..1 spreads it).
export function splash(c, x, y, r, k, col = C.blood, seed = 2) {
  if (k <= 0) return;
  const q = outCubic(k / 0.25), fade = 1 - smooth((k - 1.2) / 0.8);
  if (fade <= 0) return;
  c.save(); c.globalAlpha = fade; c.fillStyle = col;
  c.beginPath();
  for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU, rr2 = r * q * (0.7 + 0.5 * hash(i, seed)); c.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2 * 0.7); }
  c.fill();
  for (let i = 0; i < 14; i++) {
    const a = hash(i, seed + 5) * TAU, d = r * (1 + hash(i, seed + 6) * 1.4) * q;
    c.beginPath(); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7, 4 + hash(i, seed + 7) * 14 * q, 0, TAU); c.fill();
  }
  c.restore();
}

// ---------- people ----------

// Draws `parts(col)` twice: once in the rim colour nudged toward the light,
// then in the dark body colour: a silhouette with a lit edge.
function rimmed(c, rim, dark, dx, parts) {
  c.save(); c.translate(dx, -Math.abs(dx) * 0.4); parts(rim); c.restore();
  parts(dark);
}

// A tribal fighter in silhouette. o: { weapon: 'bow'|'spear'|'axe'|'torch'|'sword'|'drum'|'none',
// pose: 'stand'|'run'|'raise'|'draw', flip, rim, dark, turban, light (rim side: -1 left, 1 right) }.
export function warrior(c, x, y, s, t, o = {}) {
  const dir = o.flip ? -1 : 1, rim = o.rim || '#FFB050', dark = o.dark || '#0C0810', seed = o.seed || 0;
  const run = o.pose === 'run', ph = t * 9 + seed;
  const bob = run ? Math.abs(Math.sin(ph)) * -10 : Math.sin(t * 1.6 + seed) * 2;
  const lean = run ? 0.18 : 0;
  c.save(); c.translate(x, y); c.scale(dir * s, s);
  const legA = run ? Math.sin(ph) * 0.7 : 0.08, legB = run ? -Math.sin(ph) * 0.7 : -0.08;
  const raise = o.pose === 'raise';
  const parts = (col) => {
    c.fillStyle = col; c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round';
    c.save(); c.translate(0, bob);
    // legs
    c.lineWidth = 22;
    [legA, legB].forEach((a) => { c.beginPath(); c.moveTo(0, -150); c.lineTo(Math.sin(a) * 80, -150 + Math.cos(a) * 80); c.lineTo(Math.sin(a * 0.6) * 150 - (run ? 10 : 0), -150 + 150); c.stroke(); });
    c.save(); c.rotate(lean);
    // dhoti
    c.beginPath(); c.moveTo(-30, -190); c.lineTo(32, -190); c.lineTo(40, -120); c.lineTo(-40, -120); c.fill();
    // torso
    c.beginPath(); c.moveTo(-28, -186); c.lineTo(-38, -276); c.quadraticCurveTo(0, -292, 38, -276); c.lineTo(28, -186); c.fill();
    // head + hair knot / turban
    c.beginPath(); c.arc(4, -312, 24, 0, TAU); c.fill();
    if (o.turban) { c.beginPath(); c.ellipse(4, -330, 30, 18, 0, 0, TAU); c.fill(); }
    else { c.beginPath(); c.arc(-14, -330, 13, 0, TAU); c.fill(); }
    if (o.feather) { c.beginPath(); c.moveTo(-10, -340); c.quadraticCurveTo(-30, -400, -4, -420); c.quadraticCurveTo(-8, -380, 0, -340); c.fill(); }
    // arms
    c.lineWidth = 16;
    const sw = run ? Math.sin(ph) * 0.8 : Math.sin(t * 1.4 + seed) * 0.06;
    c.beginPath(); c.moveTo(-30, -268); c.lineTo(-50 - Math.sin(sw) * 30, -210); c.lineTo(-48 - Math.sin(sw) * 50, -160); c.stroke();
    if (raise) { c.beginPath(); c.moveTo(30, -268); c.lineTo(58, -330); c.lineTo(66, -400); c.stroke(); }
    else { c.beginPath(); c.moveTo(30, -268); c.lineTo(66, -222); c.lineTo(96, -236); c.stroke(); }
    c.restore();
    c.restore();
  };
  rimmed(c, rim, dark, (o.light ?? 1) * 4, parts);
  // weapon (drawn once, dark with rim)
  c.save(); c.translate(0, bob); c.rotate(lean);
  const hx = raise ? 66 : 96, hy = raise ? -400 : -236;
  c.strokeStyle = dark; c.fillStyle = dark; c.lineWidth = 7;
  if (o.weapon === 'spear') { c.beginPath(); c.moveTo(hx, hy + 150); c.lineTo(hx, hy - 210); c.stroke(); c.fillStyle = rim; c.beginPath(); c.moveTo(hx - 10, hy - 200); c.lineTo(hx, hy - 250); c.lineTo(hx + 10, hy - 200); c.fill(); }
  if (o.weapon === 'bow') { c.lineWidth = 6; c.beginPath(); c.arc(hx - 20, hy, 110, -1.2, 1.2); c.stroke(); c.strokeStyle = rim; c.lineWidth = 1.5; c.beginPath(); c.moveTo(hx - 20 + Math.cos(-1.2) * 110, hy + Math.sin(-1.2) * 110); c.lineTo(hx - 20 + Math.cos(1.2) * 110, hy + Math.sin(1.2) * 110); c.stroke(); }
  if (o.weapon === 'axe') { c.beginPath(); c.moveTo(hx, hy + 40); c.lineTo(hx + 10, hy - 110); c.stroke(); c.fillStyle = rim; c.beginPath(); c.moveTo(hx + 10, hy - 100); c.quadraticCurveTo(hx + 60, hy - 120, hx + 52, hy - 70); c.lineTo(hx + 8, hy - 80); c.fill(); }
  if (o.weapon === 'sword') { c.strokeStyle = rim; c.lineWidth = 6; c.beginPath(); c.moveTo(hx, hy); c.quadraticCurveTo(hx + 30, hy - 90, hx + 10, hy - 170); c.stroke(); }
  c.restore();
  c.restore();
  if (o.weapon === 'torch') {
    const tx = x + dir * (raise ? 66 : 96) * s, ty = y + (raise ? -400 : -236) * s + bob * s;
    torch(c, tx, ty + 110 * s, s, t, seed);
  }
}

// A woman in a sari, in silhouette with gold jewellery (Rani Shiromani).
export function queen(c, x, y, s, t, o = {}) {
  const rim = o.rim || '#FFC070', dark = o.dark || '#1A0C10', dir = o.flip ? -1 : 1;
  const br = Math.sin(t * 1.5) * 2;
  c.save(); c.translate(x, y); c.scale(dir * s, s);
  rimmed(c, rim, dark, 4, (col) => {
    c.fillStyle = col;
    c.beginPath(); c.moveTo(-70, 0); c.quadraticCurveTo(-50, -150, -36, -230); c.lineTo(36, -230); c.quadraticCurveTo(50, -150, 76, 0); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-34, -228); c.lineTo(-40, -300 + br); c.quadraticCurveTo(0, -318 + br, 40, -300 + br); c.lineTo(34, -228); c.fill();
    c.beginPath(); c.arc(2, -334 + br, 25, 0, TAU); c.fill();
    // pallu over the head, falling behind
    c.beginPath(); c.moveTo(-34, -350 + br); c.quadraticCurveTo(0, -378 + br, 36, -346 + br); c.quadraticCurveTo(70, -250, 60 + Math.sin(t) * 6, -120); c.lineTo(40, -230); c.quadraticCurveTo(30, -320, -30, -320); c.fill();
    c.lineWidth = 15; c.strokeStyle = col; c.lineCap = 'round';
    c.beginPath(); c.moveTo(34, -292 + br); c.lineTo(70, (o.reach ? -270 : -220)); c.lineTo(o.reach ? 130 : 84, o.reach ? -260 : -170); c.stroke();
  });
  c.fillStyle = C.gold;
  for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(-22 + i * 7, -300 + Math.sin(i) * 4 + br, 3, 0, TAU); c.fill(); }
  c.beginPath(); c.arc(-18, -330 + br, 4, 0, TAU); c.fill();
  c.restore();
}

// The pre-1801 Union flag (St George on St Andrew; St Patrick's cross came in 1801).
export function union(c, x, y, w, h) {
  c.fillStyle = '#1E3A8A'; c.fillRect(x, y, w, h);
  c.strokeStyle = '#FFFFFF'; c.lineWidth = h * 0.2;
  c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y + h); c.moveTo(x + w, y); c.lineTo(x, y + h); c.stroke();
  c.fillStyle = '#FFFFFF'; c.fillRect(x + w * 0.4, y, w * 0.2, h); c.fillRect(x, y + h * 0.36, w, h * 0.28);
  c.fillStyle = '#C8102E'; c.fillRect(x + w * 0.45, y, w * 0.1, h); c.fillRect(x, y + h * 0.42, w, h * 0.16);
}

// The East India Company flag on a pole: red and white stripes, Union canton.
export function companyFlag(c, x, y, s, t, k = 1, label = true) {
  c.strokeStyle = '#2A1A10'; c.lineWidth = 8 * s; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 300 * s); c.stroke();
  const fw = 200 * s, fh = 130 * s, top = y - 300 * s + (1 - smooth(k)) * 200 * s;
  c.save(); c.beginPath(); c.rect(x, top, fw, fh); c.clip();
  for (let i = 0; i < 9; i++) {
    c.fillStyle = i % 2 ? '#FFFFFF' : '#C8102E';
    c.beginPath();
    for (let xx = 0; xx <= fw; xx += 10) { const wv = Math.sin(xx * 0.04 - t * 5) * 6 * s * (xx / fw); c.lineTo(x + xx, top + i * fh / 9 + wv); }
    for (let xx = fw; xx >= 0; xx -= 10) { const wv = Math.sin(xx * 0.04 - t * 5) * 6 * s * (xx / fw); c.lineTo(x + xx, top + (i + 1) * fh / 9 + wv); }
    c.fill();
  }
  union(c, x, top, fw * 0.42, fh * 0.52);
  c.restore();
  // Red and white stripes read as the US flag to most viewers: always name it.
  if (label && k > 0.6 && s >= 0.6) chip(c, 'East India Company', x + fw / 2, top + fh + 34 * s, (k - 0.6) * 2, Math.max(20, 22 * s), C.cream, 'rgba(150,20,30,0.92)');
}

// A Company sepoy (Bengal Native Infantry): red coat, white cross-belts, round hat, musket.
// o: { pose: 'march'|'aim', flip, fire (seconds since he fired) }
export function sepoy(c, x, y, s, t, o = {}) {
  const dir = o.flip ? -1 : 1, march = o.pose !== 'aim', still = o.pose === 'stand', ph = t * 6 + (o.seed || 0);
  c.save(); c.translate(x, y); c.scale(dir * s, s);
  c.lineCap = 'round';
  const la = still ? 0.07 : march ? Math.sin(ph) * 0.4 : 0.15, lb = still ? -0.07 : march ? -Math.sin(ph) * 0.4 : -0.3; // pose 'stand': at attention
  c.strokeStyle = '#EDE6D6'; c.lineWidth = 20;
  [la, lb].forEach((a) => { c.beginPath(); c.moveTo(0, -150); c.lineTo(Math.sin(a) * 150, 0); c.stroke(); });
  c.fillStyle = '#B3262B'; c.beginPath(); c.moveTo(-34, -150); c.lineTo(-38, -280); c.lineTo(38, -280); c.lineTo(34, -150); c.fill();
  c.strokeStyle = '#F5F0E6'; c.lineWidth = 8; c.beginPath(); c.moveTo(-34, -276); c.lineTo(30, -160); c.moveTo(34, -276); c.lineTo(-30, -160); c.stroke();
  c.fillStyle = '#7A4A2E'; c.beginPath(); c.arc(0, -308, 24, 0, TAU); c.fill();
  c.fillStyle = '#141018'; rr(c, -26, -356, 52, 40, 8); c.fillRect(-34, -322, 68, 8);
  c.strokeStyle = '#3A2414'; c.lineWidth = 9;
  if (march) {
    c.beginPath(); c.moveTo(20, -150); c.lineTo(40, -420); c.stroke();
    c.strokeStyle = '#B3262B'; c.lineWidth = 15; c.beginPath(); c.moveTo(30, -270); c.lineTo(40, -220); c.lineTo(30, -180); c.stroke();
  } else {
    c.beginPath(); c.moveTo(-10, -280); c.lineTo(230, -300); c.stroke();
    c.strokeStyle = '#B9B9C4'; c.lineWidth = 3; c.beginPath(); c.moveTo(230, -300); c.lineTo(280, -304); c.stroke();
    c.strokeStyle = '#B3262B'; c.lineWidth = 15; c.beginPath(); c.moveTo(30, -270); c.lineTo(90, -260); c.lineTo(120, -290); c.stroke();
  }
  c.restore();
  if (!march && o.fire != null) {
    muzzle(c, x + dir * 290 * s, y - 304 * s, o.fire, dir);
  }
}

// A British officer: red coat with gold, bicorne hat, sword or pointing hand.
export function officer(c, x, y, s, t, o = {}) {
  const dir = o.flip ? -1 : 1;
  c.save(); c.translate(x, y); c.scale(dir * s, s); c.lineCap = 'round';
  c.strokeStyle = '#F2EEE4'; c.lineWidth = 22;
  c.beginPath(); c.moveTo(-12, -150); c.lineTo(-20, 0); c.moveTo(12, -150); c.lineTo(22, 0); c.stroke();
  c.fillStyle = '#141018'; c.fillRect(-36, -40, 30, 40); c.fillRect(8, -40, 30, 40);
  c.fillStyle = '#A3202A'; c.beginPath(); c.moveTo(-40, -130); c.lineTo(-42, -290); c.lineTo(42, -290); c.lineTo(44, -130); c.lineTo(20, -100); c.lineTo(-20, -100); c.fill();
  c.fillStyle = C.gold; c.fillRect(-44, -292, 22, 10); c.fillRect(22, -292, 22, 10);
  for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(0, -270 + i * 36, 4, 0, TAU); c.fill(); }
  c.fillStyle = '#E8C4A0'; c.beginPath(); c.arc(0, -318, 26, 0, TAU); c.fill();
  c.fillStyle = '#F2EEE4'; c.beginPath(); c.arc(-6, -334, 22, Math.PI, TAU); c.fill();
  c.fillStyle = '#141018'; c.beginPath(); c.ellipse(0, -346, 56, 16, 0, Math.PI, TAU); c.fill(); c.beginPath(); c.moveTo(-50, -346); c.quadraticCurveTo(0, -390, 50, -346); c.fill();
  c.strokeStyle = '#A3202A'; c.lineWidth = 16;
  if (o.point) { c.beginPath(); c.moveTo(36, -276); c.lineTo(100, -300 + Math.sin(t * 4) * 6); c.lineTo(150, -310 + Math.sin(t * 4) * 6); c.stroke(); }
  else { c.beginPath(); c.moveTo(36, -276); c.lineTo(60, -200); c.lineTo(50, -150); c.stroke(); }
  if (o.sword) { c.strokeStyle = '#D8DCE6'; c.lineWidth = 5; c.beginPath(); c.moveTo(150, -310); c.lineTo(300, -380); c.stroke(); }
  if (o.pen) { c.strokeStyle = '#F5F0E6'; c.lineWidth = 3; c.beginPath(); c.moveTo(50, -150); c.lineTo(80, -190); c.stroke(); }
  c.restore();
}

// ---------- places and things ----------

export function hut(c, x, y, s, t, o = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = o.dark ? '#2A1A12' : '#B9774A'; c.fillRect(-90, -110, 180, 110);
  c.fillStyle = o.dark ? '#120A08' : '#5A3220'; c.fillRect(-22, -70, 44, 70);
  c.fillStyle = o.dark ? '#1E140C' : '#C9A050';
  c.beginPath(); c.moveTo(-130, -100); c.lineTo(0, -210); c.lineTo(130, -100); c.closePath(); c.fill();
  c.strokeStyle = o.dark ? 'rgba(0,0,0,0.4)' : 'rgba(120,80,30,0.5)'; c.lineWidth = 3;
  for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-120 + i * 30, -104); c.lineTo(-60 + i * 15, -170); c.stroke(); }
  c.restore();
  if (o.burn) {
    smoke(c, t, x, y - 200 * s, s * 0.9, '40,30,30', 7);
    flame(c, x - 40 * s, y - 120 * s, 170 * s * Math.min(1, o.burn), t, x);
    flame(c, x + 50 * s, y - 110 * s, 140 * s * Math.min(1, o.burn), t + 1, x + 3);
  }
}

// A Company outpost: a wooden stockade with a gate and the Company flag.
export function stockade(c, x, y, s, t, o = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  for (let i = -6; i <= 6; i++) {
    c.fillStyle = i % 2 ? '#4A3020' : '#3A2416';
    c.beginPath(); c.moveTo(i * 34 - 15, 0); c.lineTo(i * 34 - 15, -150); c.lineTo(i * 34, -176); c.lineTo(i * 34 + 15, -150); c.lineTo(i * 34 + 15, 0); c.fill();
  }
  c.fillStyle = '#1A100A'; c.fillRect(-46, -110, 92, 110);
  c.restore();
  companyFlag(c, x + 150 * s, y - 150 * s, s * 0.8, t, o.flagK ?? 1);
  if (o.burn) { smoke(c, t, x, y - 160 * s, s, '30,25,25', 8); flame(c, x - 120 * s, y - 130 * s, 200 * s * o.burn, t); flame(c, x + 80 * s, y - 140 * s, 240 * s * o.burn, t + 2); }
}

// A big nagara war drum, beaten (hit = seconds since the last hit).
export function nagara(c, x, y, s, t, hit = 9) {
  const q = Math.exp(-hit * 10);
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#6A3A1E'; c.beginPath(); c.moveTo(-170, -100); c.quadraticCurveTo(-150, 80, 0, 100); c.quadraticCurveTo(150, 80, 170, -100); c.fill();
  c.strokeStyle = '#C9A050'; c.lineWidth = 4;
  for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-150 + i * 37, -96); c.lineTo(-80 + i * 20, 80); c.stroke(); }
  c.fillStyle = '#E9D6AE'; c.beginPath(); c.ellipse(0, -100 + q * 6, 172, 40, 0, 0, TAU); c.fill();
  c.strokeStyle = `rgba(255,220,150,${q})`; c.lineWidth = 6;
  for (let i = 1; i <= 3; i++) { c.beginPath(); c.ellipse(0, -100, 60 * i * (1 + hit * 3), 14 * i * (1 + hit * 3), 0, 0, TAU); c.stroke(); }
  c.restore();
}

// A British report on paper, writing itself (k 0..1). lines: strings in English.
export function report(c, x, y, w, h, k, t, head, lines, o = {}) {
  c.save(); c.translate(x, y); c.rotate(o.rot ?? -0.03);
  c.fillStyle = 'rgba(0,0,0,0.35)'; rr(c, -w / 2 + 14, -h / 2 + 18, w, h, 10);
  c.fillStyle = C.paper; rr(c, -w / 2, -h / 2, w, h, 10);
  c.fillStyle = 'rgba(120,80,40,0.12)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(-w / 2 + hash(i, 40) * w, -h / 2 + hash(i, 41) * h, 40 + hash(i, 42) * 80, 0, TAU); c.fill(); }
  c.fillStyle = '#3A2414'; c.font = `700 ${o.size ?? 44}px "Kalam"`; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  c.fillText(head, -w / 2 + 50, -h / 2 + 80);
  c.fillStyle = '#2A1A10'; c.font = `400 ${o.size2 ?? 38}px "Kalam"`;
  const all = lines.join('\n'), n = Math.floor(all.length * clamp01(k));
  let shown = all.slice(0, n).split('\n');
  shown.forEach((s, i) => c.fillText(s, -w / 2 + 50, -h / 2 + 150 + i * (o.lh ?? 58)));
  c.restore();
}

export function bars(c, x, y, w, h, k) {
  const q = smooth(k);
  c.fillStyle = '#2A2A30';
  const top = y - h - (1 - q) * (h + 300);
  for (let i = 0; i <= 6; i++) { const bx = x + i * w / 6; c.fillRect(bx - 7, top, 14, h); }
  c.fillRect(x - 10, top - 12, w + 20, 24); c.fillRect(x - 10, top + h * 0.5, w + 20, 18);
}

// ---------- text (Baloo 2 ExtraBold, outlined; no scaling: slide or drop) ----------

export function text(c, s, x, y, size, col = C.cream, o = {}) {
  c.save();
  c.font = `${o.weight ?? 800} ${size}px ${o.font ?? HI}`; c.textAlign = o.align ?? 'center'; c.textBaseline = 'middle';
  if (o.glow) { c.shadowColor = o.glow; c.shadowBlur = size * 0.4; }
  if (o.stroke !== false) { c.lineWidth = size * 0.14; c.strokeStyle = o.strokeCol ?? 'rgba(10,6,12,0.92)'; c.lineJoin = 'round'; c.strokeText(s, x, y); }
  c.shadowBlur = 0; c.fillStyle = col; c.fillText(s, x, y);
  c.restore();
}

// A title that slides in from the side behind a wipe, with a brush underline.
export function title(c, s, x, y, k, size = 110, col = C.gold, o = {}) {
  if (k < 0) return;
  const q = outCubic(k / 0.45), dir = o.dir ?? -1;
  c.save(); c.globalAlpha = clamp01(k / 0.2) * (o.alpha ?? 1);
  c.font = `800 ${size}px ${HI}`; const w = c.measureText(s).width;
  const al = o.align ?? 'center', x0 = al === 'center' ? x - w / 2 : al === 'left' ? x : x - w;
  c.beginPath(); c.rect(x0 - size * 0.8, y - size * 1.7, (w + size * 1.6) * q, size * 3.4); c.clip();
  text(c, s, x + dir * (1 - q) * 60, y, size, col, { align: al, glow: o.glow ?? 'rgba(255,140,40,0.55)' });
  if (o.line !== false) {
    const u = smooth((k - 0.25) / 0.4);
    c.fillStyle = o.lineCol ?? C.ember;
    c.beginPath(); c.moveTo(x0, y + size * 0.62); c.lineTo(x0 + w * u, y + size * 0.56); c.lineTo(x0 + w * u, y + size * 0.66); c.lineTo(x0, y + size * 0.7); c.fill();
  }
  c.restore();
}

// A pill label that slides up into place.
export function chip(c, s, x, y, k, size = 40, fg = C.ink, bgc = C.gold, o = {}) {
  if (k < 0) return;
  const q = outCubic(k / 0.35);
  c.save(); c.globalAlpha = clamp01(k / 0.2) * (o.alpha ?? 1); c.translate(x, y + (1 - q) * 40);
  c.font = `${o.weight ?? 800} ${size}px ${o.font ?? HI}`;
  const w = c.measureText(s).width + size * 1.1, hh = size * 1.55;
  const ox = o.align === 'left' ? 0 : o.align === 'right' ? -w : -w / 2;
  c.fillStyle = 'rgba(0,0,0,0.35)'; rr(c, ox + 5, -hh / 2 + 7, w, hh, hh / 2);
  c.fillStyle = bgc; rr(c, ox, -hh / 2, w, hh, hh / 2);
  if (o.border) { c.strokeStyle = o.border; c.lineWidth = 3; c.beginPath(); c.roundRect(ox, -hh / 2, w, hh, hh / 2); c.stroke(); }
  c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, ox + w / 2, size * 0.06);
  c.restore();
  return w;
}

// A word stamped onto the frame: drops from above, turns slightly, settles.
export function stamp(c, s, x, y, k, size = 90, col = C.blood, o = {}) {
  if (k < 0) return;
  const q = outCubic(k / 0.18), rot = (o.rot ?? -0.08) * (1 + (1 - q) * 2);
  c.save(); c.translate(x, y - (1 - q) * 160); c.rotate(rot); c.globalAlpha = clamp01(k / 0.1) * (o.alpha ?? 1);
  c.font = `800 ${size}px ${o.font ?? HI}`;
  const w = c.measureText(s).width + size * 0.8, h = size * 1.35;
  c.strokeStyle = col; c.lineWidth = size * 0.08; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, size * 0.12); c.stroke();
  if (o.fill) { c.fillStyle = o.fill; rr(c, -w / 2, -h / 2, w, h, size * 0.12); }
  c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, 0, size * 0.06);
  c.restore();
}

// A year: digits that roll in from below one after another.
export function year(c, s, x, y, k, size = 170, col = C.gold) {
  if (k < 0) return;
  c.save(); c.font = `800 ${size}px ${HI}`;
  const w = c.measureText(s).width; let cx = x - w / 2;
  [...s].forEach((ch, i) => {
    const q = outCubic((k - i * 0.07) / 0.35), cw = c.measureText(ch).width;
    if (q > 0) {
      c.save(); c.beginPath(); c.rect(cx - size * 0.2, y - size * 0.62, cw + size * 0.4, size * 1.24); c.clip();
      text(c, ch, cx + cw / 2, y + (1 - q) * size, size, col); c.restore();
    }
    cx += cw;
  });
  c.restore();
}

// ---------- HUD ----------

// The "याद रखो" counter: 4 padlocks top-right; each opens at its time.
export function locks(c, t, at, o = {}) {
  const n = at.length, size = 74, gap = 18, x0 = W - 70 - n * size - (n - 1) * gap, y0 = 40;
  const show = o.show ?? 0;
  if (t < show) return;
  const fade = smooth((t - show) / 0.4);
  c.save(); c.globalAlpha = fade;
  c.font = `800 26px ${HI}`; c.fillStyle = C.cream; c.textAlign = 'right'; c.textBaseline = 'middle';
  c.fillText('याद रखो', x0 - 18, y0 + size / 2 + 2);
  at.forEach((a, i) => {
    const x = x0 + i * (size + gap), open = t >= a, k = t - a;
    c.fillStyle = open ? C.gold : 'rgba(14,10,16,0.7)'; rr(c, x, y0, size, size, 16);
    c.strokeStyle = open ? '#FFF2B0' : 'rgba(255,220,160,0.55)'; c.lineWidth = 3; c.beginPath(); c.roundRect(x, y0, size, size, 16); c.stroke();
    const cx = x + size / 2, cy = y0 + size / 2 + 8;
    const lift = open ? smooth(k / 0.3) * 12 : 0, swing = open ? smooth(k / 0.3) * 0.6 : 0;
    c.save(); c.translate(cx + 11, cy - 10 - lift); c.rotate(-swing);
    c.strokeStyle = open ? C.ink : C.cream; c.lineWidth = 6; c.beginPath(); c.arc(-11, 0, 11, Math.PI, TAU); c.stroke();
    c.beginPath(); c.moveTo(-22, 0); c.lineTo(-22, 6); c.moveTo(0, 0); c.lineTo(0, 6); c.stroke();
    c.restore();
    c.fillStyle = open ? C.ink : C.cream; rr(c, cx - 18, cy - 8, 36, 28, 6);
    c.fillStyle = open ? C.gold : 'rgba(14,10,16,0.9)'; c.font = `800 22px ${HI}`; c.textAlign = 'center'; c.fillText(String(i + 1), cx, cy + 7);
    if (open && k < 0.8) { c.strokeStyle = `rgba(255,220,120,${1 - k / 0.8})`; c.lineWidth = 4; c.beginPath(); c.arc(cx, y0 + size / 2, size / 2 + k * 90, 0, TAU); c.stroke(); }
  });
  c.restore();
}

// "PYQ ALERT" stamp with the exam chip under it.
export function pyq(c, exam, x, y, k, label = 'PYQ ALERT') {
  if (k < 0) return;
  const q = outCubic(k / 0.2);
  c.save(); c.translate(x - (1 - q) * 300, y); c.rotate(-0.06 * q);
  c.globalAlpha = clamp01(k / 0.1);
  c.fillStyle = 'rgba(0,0,0,0.4)'; rr(c, -230 + 8, -64 + 10, 460, 128, 18);
  c.fillStyle = C.blood; rr(c, -230, -64, 460, 128, 18);
  c.strokeStyle = C.gold; c.lineWidth = 6; c.beginPath(); c.roundRect(-218, -52, 436, 104, 12); c.stroke();
  c.fillStyle = C.gold; c.font = `800 74px ${HI}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, 0, 6);
  c.restore();
  chip(c, exam, x, y + 120, k - 0.25, 38, C.ink, C.cream);
  if (k < 0.6) { c.save(); c.globalAlpha = 1 - k / 0.6; c.strokeStyle = C.gold; c.lineWidth = 6; c.beginPath(); c.arc(x, y, 240 + k * 300, 0, TAU); c.stroke(); c.restore(); }
}

export function speakerChip(c, name, role, k, col = C.ember) {
  if (k < 0) return;
  const q = outCubic(k / 0.3);
  c.save(); c.globalAlpha = clamp01(k / 0.2); c.translate(-(1 - q) * 300, 0);
  c.font = `800 40px ${HI}`; const w1 = c.measureText(name).width;
  c.font = `700 26px ${DEV}`; const w2 = c.measureText(role).width;
  const w = Math.max(w1, w2) + 80, x = 60, y = H - 160;
  c.fillStyle = 'rgba(10,6,12,0.78)'; rr(c, x, y, w, 108, 18);
  c.fillStyle = col; rr(c, x, y, 10, 108, 5);
  c.fillStyle = C.cream; c.font = `800 40px ${HI}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(name, x + 36, y + 38);
  c.fillStyle = 'rgba(255,240,220,0.75)'; c.font = `700 26px ${DEV}`; c.fillText(role, x + 36, y + 80);
  c.restore();
}

export function epTag(c, s) {
  c.save(); c.font = `800 28px ${HI}`;
  const w = c.measureText(s).width + 48;
  c.fillStyle = 'rgba(10,6,12,0.6)'; rr(c, 60, 46, w, 52, 26);
  c.fillStyle = C.ember; c.beginPath(); c.arc(84, 72, 7, 0, TAU); c.fill();
  c.fillStyle = C.cream; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(s, 100, 73);
  c.restore();
}

// ---------- maps ----------

// A regional map from land rings, projected into (x, y, w, h) for the lon/lat box.
// Land is drawn dark with a glowing coast; the sea is deep blue. Returns P(lon, lat).
export function regionMap(c, land, box, x, y, w, h, t, o = {}) {
  const [lo0, lo1, la0, la1] = box;
  const P = (lon, lat) => [x + (lon - lo0) / (lo1 - lo0) * w, y + (la1 - lat) / (la1 - la0) * h];
  c.save();
  c.beginPath(); c.roundRect(x, y, w, h, 24); c.clip();
  const sea = c.createLinearGradient(0, y, 0, y + h);
  sea.addColorStop(0, o.sea0 ?? '#0E2A44'); sea.addColorStop(1, o.sea1 ?? '#081A2C');
  c.fillStyle = sea; c.fillRect(x, y, w, h);
  c.strokeStyle = 'rgba(140,200,255,0.10)'; c.lineWidth = 2;
  for (let i = 0; i < 12; i++) { const yy = y + ((i * 90 + t * 20) % h); c.beginPath(); c.moveTo(x, yy); c.bezierCurveTo(x + w * 0.3, yy - 20, x + w * 0.6, yy + 20, x + w, yy); c.stroke(); }
  c.fillStyle = o.land ?? '#3A2A1E'; c.strokeStyle = o.coast ?? 'rgba(255,200,120,0.9)'; c.lineWidth = 3;
  for (const ring of land.rings) {
    c.beginPath(); ring.forEach(([lo, la], i) => { const [px, py] = P(lo, la); if (i) c.lineTo(px, py); else c.moveTo(px, py); });
    c.closePath(); c.fill(); c.stroke();
  }
  c.restore();
  c.strokeStyle = 'rgba(255,220,160,0.6)'; c.lineWidth = 3; c.beginPath(); c.roundRect(x, y, w, h, 24); c.stroke();
  return P;
}

export function pin(c, x, y, k, label, col = C.gold, o = {}) {
  if (k < 0) return;
  const q = outCubic(k / 0.3);
  c.save(); c.globalAlpha = clamp01(k / 0.15);
  c.translate(x, y - (1 - q) * 60);
  c.fillStyle = col; c.beginPath(); c.arc(0, -26, 16, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(-12, -16); c.lineTo(0, 0); c.lineTo(12, -16); c.fill();
  c.fillStyle = C.ink; c.beginPath(); c.arc(0, -26, 6, 0, TAU); c.fill();
  c.restore();
  if (label) chip(c, label, x + (o.dx ?? 0), y + (o.dy ?? -80), k - 0.1, o.size ?? 32, C.ink, col);
}

// A burning spot on a map (the "map of fire").
export function mapFire(c, x, y, t, s = 1, seed = 0) {
  glow(c, x, y, 70 * s, 'rgba(255,120,30,0.6)');
  flame(c, x, y + 10 * s, 46 * s, t, seed);
}

// ---------- transitions ----------

// Brush wipe: the new shot is revealed behind a ragged edge that sweeps
// across, with a charcoal brush band along the edge. p 0..1.
export function brushClip(c, p, dir = 1, seed = 0) {
  const ex = lerp(-300, W + 300, p);
  c.beginPath();
  const pts = [];
  for (let y = -60; y <= H + 60; y += 30) pts.push([ex + nz(y * 0.02, seed) * 90 + (y / H) * 120 * dir, y]);
  if (dir > 0) { c.moveTo(-400, -60); pts.forEach(([x, y]) => c.lineTo(x, y)); c.lineTo(-400, H + 60); }
  else { c.moveTo(W + 400, -60); pts.forEach(([x, y]) => c.lineTo(W - x, y)); c.lineTo(W + 400, H + 60); }
  c.closePath();
  return pts;
}

export function brushBand(c, p, dir = 1, seed = 0, col = '14,8,10') {
  const ex = lerp(-300, W + 300, p);
  for (let b = 0; b < 3; b++) {
    c.strokeStyle = `rgba(${col},${0.85 - b * 0.25})`; c.lineWidth = 70 - b * 20;
    c.beginPath();
    for (let y = -60; y <= H + 60; y += 30) {
      const x = ex + nz(y * 0.02, seed) * 90 + (y / H) * 120 * dir - b * 26;
      const xx = dir > 0 ? x : W - x;
      if (y === -60) c.moveTo(xx, y); else c.lineTo(xx, y);
    }
    c.stroke();
  }
  c.strokeStyle = 'rgba(255,140,50,0.7)'; c.lineWidth = 4; c.beginPath();
  for (let y = -60; y <= H + 60; y += 30) { const x = ex + nz(y * 0.02, seed) * 90 + (y / H) * 120 * dir + 40; const xx = dir > 0 ? x : W - x; if (y === -60) c.moveTo(xx, y); else c.lineTo(xx, y); }
  c.stroke();
}

export function vignette(c, a = 0.55) {
  const g = c.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 1.0);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}

// Film grain-ish flicker dots (deterministic).
export function grain(c, t, n = 120) {
  const f = Math.floor(t * 24);
  for (let i = 0; i < n; i++) {
    c.fillStyle = `rgba(255,255,255,${0.03 + hash(i, f) * 0.04})`;
    c.fillRect(hash(i, f + 1) * W, hash(i, f + 2) * H, 2, 2);
  }
}

// ---------- added for Ep 2 (Halba): cavalry, Maratha flag, cannon, throne ----------

// A cavalry rider in silhouette (Maratha horseman): galloping horse, rider with a spear.
export function horseman(c, x, y, s, t, o = {}) {
  const dir = o.flip ? -1 : 1, rim = o.rim || '#FFB050', dark = o.dark || '#0C0810', ph = t * 11 + (o.seed || 0);
  const bob = Math.sin(ph * 2) * 6;
  c.save(); c.translate(x, y); c.scale(dir * s, s);
  const parts = (col) => {
    c.fillStyle = col; c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round';
    c.save(); c.translate(0, bob);
    // legs (four, galloping): thick upper leg, thin lower leg, small hoof
    [[-95, 0.9], [-70, -0.7], [85, -0.9], [110, 0.7]].forEach(([lx, a], i) => {
      const sw = Math.sin(ph + i * 1.3) * a;
      const kx = lx + Math.sin(sw) * 55, ky = -95, fx = lx + Math.sin(sw * 1.5) * 85, fy = -8 - bob;
      c.lineWidth = 24; c.beginPath(); c.moveTo(lx, -170); c.lineTo(kx, ky); c.stroke();
      c.lineWidth = 13; c.beginPath(); c.moveTo(kx, ky); c.lineTo(fx, fy); c.stroke();
      c.beginPath(); c.ellipse(fx + 6, fy + 2, 12, 7, 0, 0, TAU); c.fill();
    });
    // body: deep chest, round rump
    c.beginPath(); c.moveTo(-150, -190); c.quadraticCurveTo(-150, -250, -60, -248); c.quadraticCurveTo(40, -258, 120, -230);
    c.quadraticCurveTo(160, -190, 130, -140); c.quadraticCurveTo(20, -120, -110, -140); c.quadraticCurveTo(-160, -150, -150, -190); c.fill();
    // neck rising forward, head angled down
    c.beginPath(); c.moveTo(90, -236); c.quadraticCurveTo(140, -300, 170, -340); c.lineTo(205, -345);
    c.quadraticCurveTo(250, -320, 268, -278); c.quadraticCurveTo(272, -262, 255, -258); c.quadraticCurveTo(225, -275, 205, -290);
    c.quadraticCurveTo(180, -230, 145, -180); c.fill();
    c.beginPath(); c.moveTo(180, -342); c.lineTo(178, -372); c.lineTo(196, -346); c.fill();
    // mane and tail
    c.lineWidth = 10; c.beginPath(); c.moveTo(165, -336); c.quadraticCurveTo(120, -300, 100, -250); c.stroke();
    c.lineWidth = 14; c.beginPath(); c.moveTo(-148, -205); c.quadraticCurveTo(-210, -200 + Math.sin(ph) * 22, -215, -125); c.stroke();
    // rider
    c.beginPath(); c.moveTo(-30, -245); c.lineTo(-40, -350); c.quadraticCurveTo(-10, -365, 20, -350); c.lineTo(20, -245); c.fill();
    c.beginPath(); c.arc(-8, -382, 22, 0, TAU); c.fill();
    c.lineWidth = 16; c.beginPath(); c.moveTo(-15, -245); c.lineTo(30, -175); c.lineTo(20, -140); c.stroke();
    c.beginPath(); c.moveTo(15, -330); c.lineTo(70, -305); c.stroke();
    c.restore();
  };
  c.save(); c.translate(4, -2); parts(rim); c.restore(); parts(dark);
  c.strokeStyle = dark; c.lineWidth = 6; c.beginPath(); c.moveTo(-80, -280 + bob); c.lineTo(300, -380 + bob); c.stroke();
  c.fillStyle = rim; c.beginPath(); c.moveTo(300, -390 + bob); c.lineTo(336, -390 + bob); c.lineTo(300, -372 + bob); c.fill();
  if (o.turban) { c.fillStyle = o.turban; c.beginPath(); c.ellipse(-8, -404 + bob, 28, 15, 0, 0, TAU); c.fill(); }
  c.restore();
}

// The Maratha saffron swallow-tailed flag (bhagwa) on a pole.
export function bhagwa(c, x, y, s, t, k = 1) {
  c.strokeStyle = '#2A1A10'; c.lineWidth = 8 * s; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 300 * s); c.stroke();
  const top = y - 300 * s + (1 - smooth(k)) * 200 * s, fw = 190 * s, fh = 140 * s;
  c.fillStyle = '#F07A1A';
  c.beginPath(); c.moveTo(x, top);
  for (let xx = 0; xx <= fw; xx += 10) c.lineTo(x + xx, top + Math.sin(xx * 0.04 - t * 5) * 6 * s * (xx / fw) + (xx / fw) * fh * 0.15);
  c.lineTo(x + fw * 0.7, top + fh * 0.5);
  for (let xx = fw; xx >= 0; xx -= 10) c.lineTo(x + xx, top + fh + Math.sin(xx * 0.04 - t * 5) * 6 * s * (xx / fw) - (xx / fw) * fh * 0.15);
  c.closePath(); c.fill();
}

// A field cannon; fire = seconds since it fired.
export function cannon(c, x, y, s, t, fire = 9, dir = 1) {
  c.save(); c.translate(x, y); c.scale(dir * s, s);
  c.fillStyle = '#2A2A30'; c.save(); c.translate(0, -90); c.rotate(-0.18 - Math.exp(-fire * 12) * 0.08);
  c.beginPath(); c.moveTo(-90, -26); c.lineTo(150, -16); c.lineTo(150, 16); c.lineTo(-90, 30); c.closePath(); c.fill();
  c.restore();
  c.strokeStyle = '#4A3020'; c.lineWidth = 12; c.beginPath(); c.arc(-20, -50, 50, 0, TAU); c.stroke();
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + t * 0.1; c.beginPath(); c.moveTo(-20, -50); c.lineTo(-20 + Math.cos(a) * 50, -50 + Math.sin(a) * 50); c.stroke(); }
  c.restore();
  if (fire >= 0 && fire < 0.5) muzzle(c, x + dir * 150 * s, y - 120 * s, fire, dir);
  if (fire >= 0 && fire < 3) smoke(c, fire, x + dir * 160 * s, y - 120 * s, s * 0.8, '90,90,95', 5);
}

// A royal seat (gaddi) with a canopy.
export function throne(c, x, y, s, t, o = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  glow(c, 0, -160, 260, 'rgba(255,200,90,0.35)');
  c.fillStyle = o.col || '#B8862E'; rr(c, -110, -200, 220, 200, 18);
  c.fillStyle = '#7A1E1E'; rr(c, -90, -180, 180, 120, 14);
  c.fillStyle = o.col || '#B8862E'; c.beginPath(); c.moveTo(-130, -200); c.quadraticCurveTo(0, -340, 130, -200); c.lineTo(110, -200); c.quadraticCurveTo(0, -300, -110, -200); c.fill();
  c.fillStyle = C.gold; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(-80 + i * 40, -210, 6, 0, TAU); c.fill(); }
  if (o.crack) { c.strokeStyle = '#1A0A08'; c.lineWidth = 6; c.beginPath(); c.moveTo(-10, -300); c.lineTo(10, -240); c.lineTo(-14, -190); c.lineTo(12, -120); c.lineTo(-6, -40); c.stroke(); }
  c.restore();
}

// A crown; crack 0..1 splits it.
export function crown(c, x, y, s, t, crack = 0) {
  c.save(); c.translate(x, y); c.scale(s, s);
  glow(c, 0, -40, 160, 'rgba(255,210,90,0.4)');
  const half = (side) => {
    c.save(); c.translate(side * crack * 40, crack * crack * 60); c.rotate(side * crack * 0.25);
    c.fillStyle = C.gold; c.beginPath();
    if (side < 0) { c.moveTo(0, 0); c.lineTo(-90, 0); c.lineTo(-100, -80); c.lineTo(-60, -40); c.lineTo(-30, -100); c.lineTo(0, -50); }
    else { c.moveTo(0, 0); c.lineTo(90, 0); c.lineTo(100, -80); c.lineTo(60, -40); c.lineTo(30, -100); c.lineTo(0, -50); }
    c.closePath(); c.fill();
    c.fillStyle = C.blood; c.beginPath(); c.arc(side * 45, -20, 10, 0, TAU); c.fill();
    c.restore();
  };
  half(-1); half(1);
  c.restore();
}

// ---------- shared episode blocks ----------

// A lock opening: a lower-third banner sliding up ("ताला n" + what to remember).
export function lockCard(c, t, at, n, line) {
  if (t < at) return;
  const q = outCubic((t - at) / 0.35);
  c.save(); c.translate(0, (1 - q) * 200);
  c.fillStyle = 'rgba(10,6,12,0.88)'; rr(c, W / 2 - 520, 880, 1040, 150, 30);
  c.strokeStyle = C.gold; c.lineWidth = 4; c.beginPath(); c.roundRect(W / 2 - 520, 880, 1040, 150, 30); c.stroke();
  c.fillStyle = C.gold; rr(c, W / 2 - 500, 900, 180, 110, 22);
  text(c, `ताला ${n}`, W / 2 - 410, 957, 40, C.ink, { stroke: false });
  text(c, line, W / 2 + 90, 955, line.length > 26 ? 52 : 62, C.cream);
  c.restore();
}

// Four recap cards; items [{n, a, b, at}].
export function recapCards(c, t, items) {
  items.forEach(({ n, a, b, at }, i) => {
    if (t < at) return;
    const q = outCubic((t - at) / 0.4), x = 150 + i * 420, y = 330 + (1 - q) * 80;
    c.save(); c.globalAlpha = clamp01((t - at) / 0.2);
    c.fillStyle = 'rgba(10,6,12,0.85)'; rr(c, x, y, 380, 460, 28);
    c.strokeStyle = C.gold; c.lineWidth = 4; c.beginPath(); c.roundRect(x, y, 380, 460, 28); c.stroke();
    c.fillStyle = C.gold; c.beginPath(); c.arc(x + 190, y + 90, 50, 0, TAU); c.fill();
    text(c, String(n), x + 190, y + 94, 60, C.ink, { stroke: false });
    text(c, a, x + 190, y + 230, a.length > 12 ? 42 : 52, C.cream);
    text(c, b, x + 190, y + 330, 34, 'rgba(255,240,220,0.85)', { weight: 700, font: DEV, stroke: false });
    c.restore();
  });
}

// One quiz question card. Q: { exam, text, opts, ans, note? }; tm: { optT, cdStart, ansT }.
export function quizCard(c, t, k, Q, qi, tm) {
  c.fillStyle = 'rgba(16,10,18,0.85)'; rr(c, 140, 150, W - 280, 830, 36);
  c.strokeStyle = 'rgba(255,200,90,0.5)'; c.lineWidth = 3; c.beginPath(); c.roundRect(140, 150, W - 280, 830, 36); c.stroke();
  chip(c, `सवाल ${qi + 1}`, 330, 230, k, 36, C.ink, C.gold);
  chip(c, Q.exam, W - 360, 230, k - 0.15, 34, C.cream, Q.exam === 'Practice' ? 'rgba(40,90,60,0.95)' : 'rgba(160,30,40,0.95)');
  const n = Math.floor(Math.max(0, (k - 0.2) * 34));
  text(c, Q.text.slice(0, n), W / 2, 350, 62, C.cream);
  const answered = t >= tm.ansT;
  Q.opts.forEach((o, i) => {
    const s = outCubic((t - tm.optT - i * 0.15) / 0.35);
    if (s <= 0) return;
    const x = 260 + (i % 2) * 720, y = 450 + Math.floor(i / 2) * 180;
    const right = answered && i === Q.ans, wrong = answered && i !== Q.ans;
    c.save(); c.globalAlpha = wrong ? 0.35 : clamp01(s * 1.5); c.translate((1 - s) * (i % 2 ? 160 : -160), 0);
    c.fillStyle = right ? '#3FBF7F' : 'rgba(255,244,224,0.10)'; rr(c, x, y, 680, 140, 28);
    c.strokeStyle = right ? '#B5F2C8' : 'rgba(255,200,90,0.6)'; c.lineWidth = 4; c.beginPath(); c.roundRect(x, y, 680, 140, 28); c.stroke();
    c.font = `800 46px ${HI}`; c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillStyle = right ? '#0E2A1A' : C.gold; c.fillText('ABCD'[i], x + 40, y + 74);
    c.fillStyle = right ? '#0E2A1A' : C.cream; c.font = `800 ${o.length > 18 ? 40 : 48}px ${HI}`; c.fillText(o, x + 110, y + 74);
    c.restore();
    if (right) for (let p = 0; p < 16; p++) {
      const a = p / 16 * TAU, r = (t - tm.ansT) * 520;
      if (r < 260) { c.fillStyle = `rgba(181,242,200,${1 - r / 260})`; c.beginPath(); c.arc(x + 340 + Math.cos(a) * r, y + 70 + Math.sin(a) * r * 0.6, 8, 0, TAU); c.fill(); }
    }
  });
  const cdLen = tm.ansT - tm.cdStart;
  if (t >= tm.cdStart && t < tm.ansT) {
    const p = clamp01((t - tm.cdStart) / cdLen), left = Math.max(1, Math.ceil(cdLen - (t - tm.cdStart)));
    c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = 14; c.beginPath(); c.arc(W / 2, 890, 52, 0, TAU); c.stroke();
    c.strokeStyle = C.gold; c.beginPath(); c.arc(W / 2, 890, 52, -Math.PI / 2, -Math.PI / 2 + p * TAU); c.stroke();
    text(c, String(left), W / 2, 894, 54, C.cream);
  }
  if (t >= tm.ansT) chip(c, Q.note ? `सही जवाब! · ${Q.note}` : 'सही जवाब!', W / 2, 895, t - tm.ansT, 42, '#0E2A1A', '#B5F2C8');
}
