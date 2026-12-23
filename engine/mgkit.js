// Motion-graphics kit for the history story series (videos/history-story).
// Everything is drawn in code: no photos. Flat vector shapes with soft
// gradients and a warm rim light, so it reads as a cinematic animation and not
// as a kids' cartoon. Every drawing takes `t` (seconds) and keeps moving on its
// own (sway, bob, particles), so no frame is ever still.
//
// Shots are built from these pieces in videos/history-story/epN/video.js.
import { hash } from './core.js';

export const W = 1920, H = 1080;
export const C = {
  night: '#0B1230', night2: '#1C1040', dusk: '#3A1B3A', ink: '#120A1E', gold: '#FFD23F', amber: '#FFB547',
  saffron: '#FF8A3D', cream: '#FFF3DC', parchment: '#F2E3C0', clay: '#C0683A', teal: '#3FC1B0', sky: '#7FC8FF',
  rose: '#FF5C8A', leaf: '#4FA36B', stone: '#9C968A', rim: '#FFD9A0',
};

export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (x) => { const k = clamp01(x); return k * k * (3 - 2 * k); };
export const outCubic = (x) => 1 - Math.pow(1 - clamp01(x), 3);
// Clamped outBack: overshoots a little, never goes below 0 (a negative scale mirrors drawings).
export const pop = (x) => { const k = clamp01(x); return Math.max(0, 1 + 2.70158 * Math.pow(k - 1, 3) + 1.70158 * Math.pow(k - 1, 2)); };
export const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const TAU = Math.PI * 2;

// ---------- backgrounds ----------

const THEMES = {
  night: ['#0B1230', '#1C1040', 'rgba(120,150,255,0.18)'],
  dusk: ['#2A1236', '#5A2440', 'rgba(255,140,90,0.22)'],
  earth: ['#24160F', '#4A2A18', 'rgba(255,170,90,0.18)'],
  court: ['#2A0F14', '#5A1E1E', 'rgba(255,190,110,0.22)'],
  dawn: ['#1E2A55', '#C76A4A', 'rgba(255,210,150,0.25)'],
  teal: ['#08262C', '#12474A', 'rgba(120,255,220,0.14)'],
  // brighter, warmer "feel-good" themes (from Ep 6 v2 on)
  morning: ['#2C2B5E', '#E39A5E', 'rgba(255,224,170,0.30)'],
  golden: ['#3A2342', '#D98A4C', 'rgba(255,214,140,0.32)'],
  sky: ['#244A7A', '#7FC0CF', 'rgba(255,255,255,0.20)'],
  // bright day themes (from Ep 10 v2 on; the user found the dusk themes too dark)
  bsky: ['#3E86C8', '#A9DCEB', 'rgba(255,255,255,0.32)'],
  peach: ['#D9705E', '#FFC992', 'rgba(255,240,220,0.32)'],
  mint: ['#2E9480', '#A8E3C4', 'rgba(255,255,255,0.30)'],
  lilac: ['#7259C2', '#EFA9C6', 'rgba(255,240,250,0.30)'],
  sunny: ['#E08A2E', '#FFD98A', 'rgba(255,250,220,0.34)'],
};

export function bg(c, t, theme = 'night', stars = true) {
  const [a, b, glow] = THEMES[theme] || THEMES.night;
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, a); g.addColorStop(1, b);
  c.fillStyle = g; c.fillRect(-200, -200, W + 400, H + 400);
  for (let i = 0; i < 3; i++) {
    const x = W * (0.25 + 0.25 * i) + Math.sin(t * 0.23 + i * 2) * 160;
    const y = H * 0.38 + Math.cos(t * 0.19 + i) * 110;
    const r = c.createRadialGradient(x, y, 10, x, y, 520);
    r.addColorStop(0, glow); r.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = r; c.fillRect(-200, -200, W + 400, H + 400);
  }
  if (stars) for (let i = 0; i < 90; i++) {
    const x = (hash(i, 1) * W + t * (4 + hash(i, 2) * 8)) % W;
    const y = hash(i, 3) * H * 0.7;
    c.fillStyle = `rgba(255,255,255,${0.15 + 0.5 * Math.abs(Math.sin(t * 1.7 + i))})`;
    c.beginPath(); c.arc(x, y, 0.8 + hash(i, 4) * 1.6, 0, TAU); c.fill();
  }
}

export function dust(c, t, n = 50, col = '255,230,180') {
  for (let i = 0; i < n; i++) {
    const x = (hash(i, 7) * W + Math.sin(t * 0.5 + i) * 40 + W) % W;
    const y = (hash(i, 8) * H - t * (14 + hash(i, 9) * 26) + H * 4) % H;
    c.fillStyle = `rgba(${col},${0.1 + hash(i, 10) * 0.35})`;
    c.beginPath(); c.arc(x, y, 1.4 + hash(i, 11) * 2.6, 0, TAU); c.fill();
  }
}

export function vignette(c) {
  const g = c.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.95);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.55)');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}

// Soft rolling hills along the bottom, two parallax layers.
export function hills(c, t, y0 = H * 0.78, cols = ['rgba(40,24,60,0.85)', 'rgba(20,12,34,0.95)']) {
  cols.forEach((col, layer) => {
    c.fillStyle = col; c.beginPath(); c.moveTo(-200, H + 50);
    for (let x = -200; x <= W + 200; x += 30) {
      const y = y0 + layer * 60 + Math.sin(x * 0.004 + t * (0.08 + layer * 0.06) + layer * 2) * 50 + Math.sin(x * 0.013 + layer) * 18;
      c.lineTo(x, y);
    }
    c.lineTo(W + 200, H + 50); c.closePath(); c.fill();
  });
}

export function glowAt(c, x, y, r, col = 'rgba(255,200,120,0.45)') {
  const g = c.createRadialGradient(x, y, 4, x, y, r);
  g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
}

// ---------- text ----------

const FONT = '"Noto Sans Devanagari", sans-serif';

// A big keyword that slams in and gets an underline sweep. `k` is the time since it started.
export function headline(c, text, x, y, k, size = 110, col = C.gold) {
  if (k < 0) return;
  const s = pop(k / 0.35);
  c.save(); c.translate(x, y); c.scale(s, s);
  c.font = `800 ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineWidth = size * 0.14; c.strokeStyle = C.ink; c.lineJoin = 'round'; c.strokeText(text, 0, 0);
  c.fillStyle = col; c.fillText(text, 0, 0);
  const w = c.measureText(text).width;
  const u = smooth((k - 0.25) / 0.4);
  c.fillStyle = col; c.globalAlpha = 0.9; c.fillRect(-w / 2, size * 0.62, w * u, size * 0.07);
  c.restore();
}

export function label(c, text, x, y, k, size = 40, col = C.cream, bgc = 'rgba(14,10,26,0.72)') {
  if (k < 0) return;
  const a = smooth(k / 0.3);
  c.save(); c.globalAlpha = a; c.translate(x, y + (1 - a) * 16);
  c.font = `700 ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  const w = c.measureText(text).width + size * 1.2;
  c.fillStyle = bgc; rr(c, -w / 2, -size * 0.85, w, size * 1.7, size * 0.85);
  c.fillStyle = col; c.fillText(text, 0, 2);
  c.restore();
}

// A red cross drawn stroke by stroke over a thing that did not exist.
export function crossOut(c, x, y, r, k) {
  const a = smooth(k / 0.25), b = smooth((k - 0.2) / 0.25);
  c.save(); c.strokeStyle = C.rose; c.lineWidth = r * 0.16; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - r, y - r); c.lineTo(x - r + 2 * r * a, y - r + 2 * r * a); c.stroke();
  if (b > 0) { c.beginPath(); c.moveTo(x + r, y - r); c.lineTo(x + r - 2 * r * b, y - r + 2 * r * b); c.stroke(); }
  c.restore();
}

// ---------- people ----------

// A standing or walking person in silhouette with a rim light. pose: stand | walk | point | read.
export function person(c, x, y, s, t, o = {}) {
  const body = o.body || '#1A1226', rim = o.rim || C.rim, ph = o.ph || 0;
  const walk = o.pose === 'walk' ? Math.sin(t * 7 + ph) : 0;
  const bob = o.pose === 'walk' ? Math.abs(Math.sin(t * 7 + ph)) * 6 : Math.sin(t * 1.8 + ph) * 2;
  c.save(); c.translate(x, y - bob * s); c.scale(o.flip ? -s : s, s);
  c.strokeStyle = body; c.lineCap = 'round';
  // legs
  c.lineWidth = 26;
  c.beginPath(); c.moveTo(-14, -120); c.lineTo(-14 + walk * 26, 0); c.stroke();
  c.beginPath(); c.moveTo(14, -120); c.lineTo(14 - walk * 26, 0); c.stroke();
  // robe / torso
  c.fillStyle = o.robe || body;
  c.beginPath(); c.moveTo(-48, -250); c.quadraticCurveTo(-60, -150, -44, -100); c.lineTo(44, -100); c.quadraticCurveTo(60, -150, 48, -250); c.closePath(); c.fill();
  if (o.sash) { c.fillStyle = o.sash; c.beginPath(); c.moveTo(-44, -250); c.lineTo(44, -150); c.lineTo(44, -128); c.lineTo(-44, -228); c.closePath(); c.fill(); }
  // arms
  c.lineWidth = 20; c.strokeStyle = o.robe || body;
  const swing = o.pose === 'walk' ? walk * 0.5 : Math.sin(t * 1.5 + ph) * 0.06;
  const armR = o.pose === 'point' ? -1.9 : o.pose === 'read' ? -0.9 : swing;
  const armL = o.pose === 'read' ? 0.9 : -swing;
  c.beginPath(); c.moveTo(40, -235); c.lineTo(40 + Math.sin(-armR) * -110, -235 + Math.cos(armR) * 110); c.stroke();
  c.beginPath(); c.moveTo(-40, -235); c.lineTo(-40 + Math.sin(armL) * -110, -235 + Math.cos(armL) * 110); c.stroke();
  if (o.staff) { c.strokeStyle = '#6A4A2A'; c.lineWidth = 8; c.beginPath(); c.moveTo(-80, -300); c.lineTo(-60 + walk * 10, 10); c.stroke(); }
  if (o.bag) { c.fillStyle = '#7A4A22'; rr(c, 30, -230, 50, 60, 12); }
  // head
  c.fillStyle = body; c.beginPath(); c.arc(0, -292, 38, 0, TAU); c.fill();
  if (o.turban) { c.fillStyle = o.turban; c.beginPath(); c.ellipse(0, -318, 44, 26, 0, Math.PI, TAU); c.fill(); c.beginPath(); c.arc(0, -322, 22, 0, TAU); c.fill(); }
  if (o.crown) { c.fillStyle = C.gold; c.beginPath(); c.moveTo(-34, -318); c.lineTo(-34, -350); c.lineTo(-17, -332); c.lineTo(0, -358); c.lineTo(17, -332); c.lineTo(34, -350); c.lineTo(34, -318); c.closePath(); c.fill(); }
  if (o.beard) { c.fillStyle = o.beard; c.beginPath(); c.moveTo(-26, -280); c.quadraticCurveTo(0, -200, 26, -280); c.closePath(); c.fill(); }
  c.strokeStyle = rim; c.lineWidth = 4; c.beginPath(); c.arc(0, -292, 41, Math.PI * 1.1, Math.PI * 1.75); c.stroke();
  c.beginPath(); c.moveTo(48, -250); c.quadraticCurveTo(60, -160, 44, -104); c.stroke();
  c.restore();
}

// A seated sage (rishi) in lotus pose with a topknot and beard, rim-lit; `talk` adds sound rings,
// `beard` sets its colour (a darker one reads better when the sage is drawn large).
export function sage(c, x, y, s, t, o = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  glowAt(c, 0, -180, 300, 'rgba(255,200,120,0.35)');
  const br = Math.sin(t * 1.4) * 3;
  c.fillStyle = o.robe || '#2A1418';
  c.beginPath(); c.ellipse(0, -30, 170, 50, 0, 0, TAU); c.fill(); // crossed legs
  c.beginPath(); c.moveTo(-90, -40); c.quadraticCurveTo(-100, -200 - br, -40, -230 - br); c.lineTo(40, -230 - br); c.quadraticCurveTo(100, -200 - br, 90, -40); c.closePath(); c.fill();
  c.fillStyle = o.cloth || '#E9894A';
  c.beginPath(); c.moveTo(-60, -228 - br); c.lineTo(70, -110); c.lineTo(70, -80); c.lineTo(-70, -205 - br); c.closePath(); c.fill();
  c.fillStyle = '#1A1020';
  c.beginPath(); c.arc(0, -278 - br, 46, 0, TAU); c.fill();
  c.beginPath(); c.arc(0, -334 - br, 20, 0, TAU); c.fill(); // topknot
  c.fillStyle = o.beard || '#E8E2D6'; c.beginPath(); c.moveTo(-30, -265 - br); c.quadraticCurveTo(0, -170 - br, 30, -265 - br); c.closePath(); c.fill(); // beard
  c.strokeStyle = C.rim; c.lineWidth = 4; c.beginPath(); c.arc(0, -278 - br, 50, Math.PI * 1.1, Math.PI * 1.8); c.stroke();
  // hands resting, one raised in blessing when talking
  c.strokeStyle = o.robe || '#2A1418'; c.lineWidth = 22; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-70, -180); c.lineTo(-50, -70); c.stroke();
  const raise = o.talk ? 0.5 + Math.sin(t * 3) * 0.1 : 0;
  c.beginPath(); c.moveTo(70, -180); c.lineTo(70 + 30 * raise, -70 - 120 * raise); c.stroke();
  if (o.talk) for (let i = 0; i < 3; i++) {
    const r = ((t * 0.8 + i / 3) % 1) * 200 + 70;
    c.strokeStyle = `rgba(255,214,140,${0.55 * (1 - (r - 70) / 200)})`; c.lineWidth = 4;
    c.beginPath(); c.arc(0, -278 - br, r, 0, TAU); c.stroke();
  }
  c.restore();
}

// ---------- objects ----------

export function newspaper(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.rotate(Math.sin(t * 1.3) * 0.05); c.scale(s, s);
  c.fillStyle = '#EDE6D8'; rr(c, -130, -90, 260, 180, 8);
  c.fillStyle = '#2A2A2A'; c.fillRect(-110, -72, 220, 26);
  c.fillStyle = '#8A8A8A';
  for (let i = 0; i < 5; i++) { c.fillRect(-110, -32 + i * 22, 100, 10); c.fillRect(10, -32 + i * 22, 100, 10); }
  c.restore();
}

export function camera(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.rotate(Math.sin(t * 1.1 + 1) * 0.05); c.scale(s, s);
  c.fillStyle = '#2E2A36'; rr(c, -130, -70, 260, 160, 22);
  c.fillStyle = '#3E3A48'; rr(c, -60, -100, 90, 40, 10);
  c.fillStyle = '#111'; c.beginPath(); c.arc(0, 10, 58, 0, TAU); c.fill();
  c.fillStyle = '#4A7ABF'; c.beginPath(); c.arc(0, 10, 36, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.arc(-12, -2, 10, 0, TAU); c.fill();
  c.restore();
}

export function hourglass(c, x, y, s, t) {
  const k = (t * 0.25) % 1;
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#7A4A22'; rr(c, -110, -170, 220, 22, 8); rr(c, -110, 148, 220, 22, 8);
  c.strokeStyle = 'rgba(200,230,255,0.8)'; c.lineWidth = 6;
  c.beginPath(); c.moveTo(-90, -148); c.quadraticCurveTo(-90, -40, -8, 0); c.quadraticCurveTo(-90, 40, -90, 148); c.lineTo(90, 148); c.quadraticCurveTo(90, 40, 8, 0); c.quadraticCurveTo(90, -40, 90, -148); c.closePath(); c.stroke();
  c.fillStyle = C.amber;
  c.beginPath(); c.moveTo(-80 * (1 - k), -140 + 120 * k); c.lineTo(80 * (1 - k), -140 + 120 * k); c.lineTo(0, -10); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(-84, 140); c.lineTo(84, 140); c.lineTo(84 * (1 - k * 0.6), 140 - 110 * k); c.lineTo(-84 * (1 - k * 0.6), 140 - 110 * k); c.closePath(); c.fill();
  c.fillRect(-2, -10, 4, 150 - 110 * k);
  c.restore();
}

// A treasure chest. `open` 0..1 lifts the lid and lets light and sparks out.
export function chest(c, x, y, s, t, open = 0, col = '#8A4A22') {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (open > 0) glowAt(c, 0, -60, 260 * open, `rgba(255,210,120,${0.6 * open})`);
  c.fillStyle = col; rr(c, -110, -60, 220, 120, 14);
  c.fillStyle = C.gold; c.fillRect(-110, -10, 220, 12); c.fillRect(-14, -30, 28, 40);
  // Lid seen from the front: as it opens, its dark inside face rises behind the box
  // and the domed top ends up above it.
  const lift = 130 * open;
  if (open > 0) {
    c.fillStyle = 'rgba(30,14,10,0.95)';
    c.beginPath(); c.moveTo(-110, -60); c.lineTo(110, -60); c.lineTo(100, -60 - lift); c.lineTo(-100, -60 - lift); c.closePath(); c.fill();
    c.strokeStyle = C.gold; c.lineWidth = 6; c.stroke();
  }
  c.save(); c.translate(0, -60 - lift); c.scale(1 - 0.1 * open, 1 - 0.55 * open);
  c.fillStyle = col; c.beginPath(); c.moveTo(-110, 0); c.quadraticCurveTo(0, -80, 110, 0); c.closePath(); c.fill();
  c.strokeStyle = C.gold; c.lineWidth = 8; c.stroke();
  c.restore();
  // light and sparks pour out of the open box, in front of the dark lid
  if (open > 0) {
    glowAt(c, 0, -70, 150 * open, `rgba(255,230,150,${0.7 * open})`);
    for (let i = 0; i < 14; i++) {
      const p = ((t * 0.7 + hash(i, 3)) % 1);
      c.fillStyle = `rgba(255,230,150,${(1 - p) * open})`;
      c.beginPath(); c.arc((hash(i, 4) - 0.5) * 160, -60 - p * 220, 3 + hash(i, 5) * 4, 0, TAU); c.fill();
    }
  }
  c.restore();
}

// A scroll that unrolls (open 0..1); lines of script write themselves in.
export function scroll(c, x, y, w, h, open, t, ink = 'rgba(70,35,20,0.75)') {
  const ow = w * smooth(open);
  c.save(); c.translate(x, y);
  c.fillStyle = C.parchment; rr(c, -ow / 2, -h / 2, ow, h, 10);
  c.fillStyle = 'rgba(180,140,80,0.35)'; c.fillRect(-ow / 2, -h / 2, ow, 14); c.fillRect(-ow / 2, h / 2 - 14, ow, 14);
  c.fillStyle = ink;
  const rows = Math.floor((h - 80) / 42);
  for (let i = 0; i < rows; i++) {
    const lw = (ow - 120) * clamp01(open * 1.6 - 0.5 - i * 0.08) * (0.7 + 0.3 * hash(i, 9));
    if (lw > 0) for (let g = 0; g < lw; g += 34) c.fillRect(-ow / 2 + 60 + g, -h / 2 + 50 + i * 42, 24 + hash(i * 40 + g, 2) * 6, 6);
  }
  c.fillStyle = '#8A5A2A';
  for (const sx of [-ow / 2, ow / 2]) { rr(c, sx - 16, -h / 2 - 24, 32, h + 48, 14); c.fillStyle = C.gold; c.beginPath(); c.arc(sx, -h / 2 - 30, 14, 0, TAU); c.arc(sx, h / 2 + 30, 14, 0, TAU); c.fill(); c.fillStyle = '#8A5A2A'; }
  c.restore();
}

// A closed book standing up, with a title on the spine face.
export function book(c, x, y, w, h, col, title, t, k = 1) {
  if (k <= 0) return;
  const s = pop(k);
  c.save(); c.translate(x, y + Math.sin(t * 1.6 + x) * 4); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.ellipse(0, h / 2 + 14, w * 0.55, 14, 0, 0, TAU); c.fill();
  c.fillStyle = '#F2E3C0'; rr(c, -w / 2 + 10, -h / 2 + 8, w, h, 10);
  c.fillStyle = col; rr(c, -w / 2, -h / 2, w, h, 12);
  c.strokeStyle = C.gold; c.lineWidth = 5; c.beginPath(); c.roundRect(-w / 2 + 18, -h / 2 + 18, w - 36, h - 36, 8); c.stroke();
  c.fillStyle = C.gold; c.beginPath(); c.arc(0, -h / 2 + 70, 22, 0, TAU); c.fill();
  c.fillStyle = C.cream; c.font = `800 ${Math.round(w * 0.16)}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(title, 0, 20);
  c.restore();
}

// A stack of palm-leaf manuscripts tied with string.
export function palmLeaves(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  for (let i = 0; i < 6; i++) {
    c.fillStyle = i % 2 ? '#D9B26A' : '#E6C37E';
    rr(c, -220 + Math.sin(t + i) * 3, -60 + i * 18, 440, 22, 10);
  }
  c.fillStyle = '#7A2A1A'; c.fillRect(-120, -70, 8, 140); c.fillRect(112, -70, 8, 140);
  c.restore();
}

export function quill(c, x, y, s, t) {
  c.save(); c.translate(x + Math.sin(t * 6) * 12, y + Math.cos(t * 12) * 4); c.rotate(-0.6); c.scale(s, s);
  c.fillStyle = C.cream; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(40, -120, 10, -220); c.quadraticCurveTo(-20, -120, 0, 0); c.fill();
  c.strokeStyle = '#6A4A2A'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(8, -200); c.stroke();
  c.restore();
}

export function pot(c, x, y, s, t, col = C.clay) {
  c.save(); c.translate(x, y); c.rotate(Math.sin(t * 1.2) * 0.03); c.scale(s, s);
  c.fillStyle = col;
  c.beginPath(); c.moveTo(-40, -110); c.lineTo(40, -110); c.quadraticCurveTo(30, -80, 80, -40); c.quadraticCurveTo(110, 40, 40, 80); c.lineTo(-40, 80); c.quadraticCurveTo(-110, 40, -80, -40); c.quadraticCurveTo(-30, -80, -40, -110); c.fill();
  c.strokeStyle = 'rgba(40,20,10,0.6)'; c.lineWidth = 6;
  for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-80 + i * 4, -10 + i * 28); c.quadraticCurveTo(0, 10 + i * 28, 80 - i * 4, -10 + i * 28); c.stroke(); }
  c.restore();
}

export function coin(c, x, y, r, t, spin = true) {
  const sx = spin ? Math.abs(Math.cos(t * 2.4)) * 0.85 + 0.15 : 1;
  c.save(); c.translate(x, y); c.scale(sx, 1);
  c.fillStyle = '#C9A24A'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
  c.strokeStyle = '#8A6A20'; c.lineWidth = r * 0.08; c.beginPath(); c.arc(0, 0, r * 0.82, 0, TAU); c.stroke();
  c.fillStyle = '#8A6A20';
  for (let i = 0; i < 5; i++) { const a = i * TAU / 5; c.beginPath(); c.arc(Math.cos(a) * r * 0.45, Math.sin(a) * r * 0.45, r * 0.12, 0, TAU); c.fill(); }
  c.restore();
}

// An inscribed stone; `carve` 0..1 cuts the glyph rows in.
export function stoneSlab(c, x, y, s, t, carve = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#8E887C'; c.beginPath(); c.moveTo(-150, 120); c.lineTo(-160, -100); c.quadraticCurveTo(0, -170, 160, -100); c.lineTo(150, 120); c.closePath(); c.fill();
  c.strokeStyle = '#4E4A42'; c.lineWidth = 5; c.lineCap = 'round';
  for (let r = 0; r < 4; r++) for (let g = 0; g < 7; g++) {
    const k = clamp01(carve * 28 - (r * 7 + g));
    if (k <= 0) continue;
    const gx = -110 + g * 36, gy = -60 + r * 46, v = hash(r * 7 + g, 4);
    c.beginPath();
    if (v < 0.33) { c.moveTo(gx, gy - 14); c.lineTo(gx, gy + 14 * k); c.moveTo(gx - 10, gy); c.lineTo(gx + 10 * k, gy); }
    else if (v < 0.66) { c.arc(gx, gy, 12, 0, TAU * k); }
    else { c.moveTo(gx - 12, gy + 12); c.lineTo(gx, gy - 12 * k); c.lineTo(gx + 12 * k, gy + 12); }
    c.stroke();
  }
  c.restore();
}

export function brush(c, x, y, s, t) {
  c.save(); c.translate(x + Math.sin(t * 8) * 24, y); c.rotate(0.5 + Math.sin(t * 8) * 0.15); c.scale(s, s);
  c.fillStyle = '#8A5A2A'; rr(c, -8, -140, 16, 120, 6);
  c.fillStyle = '#D9C9A0'; rr(c, -22, -24, 44, 50, 8);
  c.restore();
}

// Layers of earth seen in cross-section, scrolling slowly; a dig window lights up.
export function earthLayers(c, t, top = 560) {
  const cols = ['#5A3A22', '#6E4628', '#4A2E1A', '#7A5230', '#3A2414'];
  cols.forEach((col, i) => {
    c.fillStyle = col; c.beginPath();
    const y0 = top + i * 100;
    c.moveTo(-200, H + 200); c.lineTo(-200, y0);
    for (let x = -200; x <= W + 200; x += 40) c.lineTo(x, y0 + Math.sin(x * 0.01 + i * 1.7 + t * 0.1) * 14);
    c.lineTo(W + 200, H + 200); c.closePath(); c.fill();
  });
  for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(30,18,10,0.5)'; c.beginPath(); c.arc(hash(i, 1) * W, top + 40 + hash(i, 2) * 480, 3 + hash(i, 3) * 8, 0, TAU); c.fill(); }
}

export function grass(c, t, y = 560) {
  c.strokeStyle = '#4FA36B'; c.lineWidth = 4;
  for (let i = 0; i < 160; i++) {
    const x = i * 12 + hash(i, 5) * 8, h = 18 + hash(i, 6) * 26;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.sin(t * 2 + i) * 6, y - h / 2, x + Math.sin(t * 2 + i) * 10, y - h); c.stroke();
  }
}

export function tree(c, x, y, s, t, col = '#1E3A2A') {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#3A2414'; c.beginPath(); c.moveTo(-30, 0); c.lineTo(-18, -260); c.lineTo(18, -260); c.lineTo(30, 0); c.closePath(); c.fill();
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * TAU, sw = Math.sin(t * 1.2 + i) * 6;
    c.fillStyle = i % 2 ? col : '#2A4A34';
    c.beginPath(); c.arc(Math.cos(a) * 110 + sw, -300 + Math.sin(a) * 70, 110, 0, TAU); c.fill();
  }
  c.restore();
}

// Market stalls with striped awnings that flutter, and a few walking shoppers.
export function market(c, t, y = 820) {
  const stalls = [[260, '#FF8A3D'], [700, '#3FC1B0'], [1140, '#FFD23F'], [1580, '#FF5C8A']];
  stalls.forEach(([x, col], i) => {
    c.fillStyle = '#5A3A22'; c.fillRect(x - 160, y - 220, 12, 220); c.fillRect(x + 148, y - 220, 12, 220);
    c.fillStyle = '#7A4A22'; rr(c, x - 170, y - 90, 340, 90, 8);
    for (let k = 0; k < 6; k++) {
      c.fillStyle = k % 2 ? col : C.cream;
      const fl = Math.sin(t * 3 + k + i) * 6;
      c.beginPath(); c.moveTo(x - 180 + k * 60, y - 230); c.lineTo(x - 120 + k * 60, y - 230); c.lineTo(x - 120 + k * 60, y - 190 + fl); c.quadraticCurveTo(x - 150 + k * 60, y - 170 + fl, x - 180 + k * 60, y - 190 + fl); c.closePath(); c.fill();
    }
    for (let k = 0; k < 4; k++) { c.fillStyle = ['#E9894A', '#7FC8FF', '#B5F28B', '#FFD23F'][(k + i) % 4]; c.beginPath(); c.arc(x - 110 + k * 70, y - 100, 22, 0, TAU); c.fill(); }
  });
  for (let i = 0; i < 5; i++) {
    const px = ((t * 60 * (i % 2 ? 1 : -1) + i * 420) % (W + 400) + W + 400) % (W + 400) - 200;
    person(c, px, y + 140, 0.55, t, { pose: 'walk', flip: i % 2 === 0, ph: i, body: '#140E1C', robe: ['#3A1E2A', '#1E2A3A', '#2A2A1A'][i % 3] });
  }
}

// A hall of learning: steps, pillars and a pediment, with a lamp glow inside.
export function university(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  glowAt(c, 0, -160, 320, `rgba(255,200,120,${0.3 + 0.08 * Math.sin(t * 3)})`);
  c.fillStyle = '#C9B08A';
  for (let i = 0; i < 3; i++) c.fillRect(-300 + i * 20, -20 + i * 20 - 40, 600 - i * 40, 20);
  for (let i = 0; i < 6; i++) { c.fillStyle = '#E2CDA6'; c.fillRect(-250 + i * 96, -300, 40, 240); }
  c.fillStyle = '#B89A70'; c.beginPath(); c.moveTo(-300, -300); c.lineTo(0, -420); c.lineTo(300, -300); c.closePath(); c.fill();
  c.fillStyle = '#E2CDA6'; c.fillRect(-310, -310, 620, 20);
  c.restore();
}

export function ship(c, x, y, s, t) {
  c.save(); c.translate(x, y + Math.sin(t * 1.6) * 8); c.rotate(Math.sin(t * 1.3) * 0.04); c.scale(s, s);
  c.fillStyle = '#5A3A22'; c.beginPath(); c.moveTo(-200, 0); c.lineTo(200, 0); c.lineTo(150, 70); c.lineTo(-150, 70); c.closePath(); c.fill();
  c.fillStyle = '#3A2414'; c.fillRect(-6, -260, 12, 260);
  c.fillStyle = C.cream; c.beginPath(); c.moveTo(10, -250); c.quadraticCurveTo(170 + Math.sin(t * 2) * 10, -140, 10, -30); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(-10, -230); c.quadraticCurveTo(-140 + Math.sin(t * 2) * 8, -140, -10, -50); c.closePath(); c.fill();
  c.restore();
}

export function waves(c, t, y = 880, col = 'rgba(80,140,220,0.9)') {
  for (let layer = 0; layer < 3; layer++) {
    c.fillStyle = layer === 0 ? col : `rgba(40,90,170,${0.6 + layer * 0.15})`;
    c.beginPath(); c.moveTo(-200, H + 50);
    for (let x = -200; x <= W + 200; x += 20) c.lineTo(x, y + layer * 50 + Math.sin(x * 0.012 + t * (1.4 + layer * 0.3) + layer) * 16);
    c.lineTo(W + 200, H + 50); c.closePath(); c.fill();
  }
}

export function camel(c, x, y, s, t) {
  const st = Math.sin(t * 5) * 8;
  c.save(); c.translate(x, y); c.scale(s, s);
  c.strokeStyle = '#2A1A10'; c.lineWidth = 16; c.lineCap = 'round';
  [[-70, st], [-40, -st], [50, -st], [80, st]].forEach(([lx, d]) => { c.beginPath(); c.moveTo(lx, -90); c.lineTo(lx + d, 0); c.stroke(); });
  c.fillStyle = '#2A1A10';
  c.beginPath(); c.ellipse(0, -120, 110, 50, 0, 0, TAU); c.fill();
  c.beginPath(); c.arc(-20, -170, 46, Math.PI, TAU); c.fill();
  c.beginPath(); c.moveTo(90, -140); c.quadraticCurveTo(140, -200, 160, -230); c.lineTo(180, -220); c.quadraticCurveTo(150, -160, 110, -110); c.closePath(); c.fill();
  c.beginPath(); c.ellipse(178, -232, 30, 16, 0.2, 0, TAU); c.fill();
  c.restore();
}

// ---------- map ----------

// The subcontinent outline from land_india.json, fitted into the rect (x, y, w, h).
export function landMap(c, land, x, y, w, h, fill = 'rgba(255,214,140,0.16)', stroke = 'rgba(255,214,140,0.8)') {
  const [lo0, lo1, la0, la1] = land.box;
  const P = (lon, lat) => [x + (lon - lo0) / (lo1 - lo0) * w, y + (la1 - lat) / (la1 - la0) * h];
  // The data is clipped to its box, so the big ring has straight edges along the box.
  // Fill with a glow that fades out before those edges, and never stroke them.
  const e = 0.02, onEdge = ([lon, lat]) => lon <= lo0 + e || lon >= lo1 - e || lat <= la0 + e || lat >= la1 - e;
  const g = c.createRadialGradient(x + w * 0.42, y + h * 0.6, 20, x + w * 0.42, y + h * 0.6, Math.max(w, h) * 0.6);
  g.addColorStop(0, fill); g.addColorStop(0.75, fill); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.strokeStyle = stroke; c.lineWidth = 3;
  for (const ring of land.rings) {
    c.beginPath();
    ring.forEach(([lon, lat], i) => { const [px, py] = P(lon, lat); if (i) c.lineTo(px, py); else c.moveTo(px, py); });
    c.closePath(); c.fill();
    c.beginPath();
    ring.forEach((p, i) => {
      const prev = ring[(i + ring.length - 1) % ring.length];
      const [px, py] = P(p[0], p[1]);
      if (i === 0 || (onEdge(p) && onEdge(prev))) c.moveTo(px, py); else c.lineTo(px, py);
    });
    c.stroke();
  }
  return P;
}

// A dashed route along a quadratic curve; a dot travels it (k 0..1).
export function route(c, x0, y0, cx, cy, x1, y1, k, col = C.gold) {
  c.save(); c.strokeStyle = col; c.lineWidth = 6; c.setLineDash([18, 14]); c.lineDashOffset = -k * 200;
  c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(cx, cy, x1, y1); c.stroke(); c.setLineDash([]);
  const q = clamp01(k), u = 1 - q;
  const px = u * u * x0 + 2 * u * q * cx + q * q * x1, py = u * u * y0 + 2 * u * q * cy + q * q * y1;
  glowAt(c, px, py, 40, 'rgba(255,220,120,0.7)');
  c.fillStyle = col; c.beginPath(); c.arc(px, py, 12, 0, TAU); c.fill();
  c.restore();
  return [px, py];
}

// ---------- ideas ----------

// Concentric sound rings moving outward from (x, y).
export function soundRings(c, x, y, t, n = 4, max = 380, col = '255,214,140') {
  for (let i = 0; i < n; i++) {
    const r = ((t * 0.7 + i / n) % 1) * max + 20;
    c.strokeStyle = `rgba(${col},${0.6 * (1 - r / max)})`; c.lineWidth = 5;
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
  }
}

// A row of bars like an audio waveform, alive.
export function waveform(c, x, y, w, h, t, col = C.gold, n = 48) {
  c.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const v = 0.2 + 0.8 * Math.abs(Math.sin(t * 5 + i * 0.6) * Math.sin(t * 2.3 + i * 0.21));
    const bw = w / n * 0.6, bx = x - w / 2 + i * (w / n);
    c.fillRect(bx, y - v * h / 2, bw, v * h);
  }
}

export function brain(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  glowAt(c, 0, 0, 260, `rgba(255,140,200,${0.35 + 0.1 * Math.sin(t * 3)})`);
  c.fillStyle = '#F19BB8';
  for (const [bx, by, r] of [[-60, -30, 70], [0, -60, 70], [60, -30, 70], [-40, 30, 66], [40, 30, 66]]) { c.beginPath(); c.arc(bx, by, r, 0, TAU); c.fill(); }
  c.strokeStyle = '#B85A80'; c.lineWidth = 6; c.lineCap = 'round';
  for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(-60 + i * 24, -10 + (i % 2) * 20, 30, 0.5, 2.4); c.stroke(); }
  for (let i = 0; i < 8; i++) {
    const p = (t * 0.8 + i / 8) % 1, a = hash(i, 2) * TAU;
    c.fillStyle = `rgba(255,240,200,${1 - p})`; c.beginPath(); c.arc(Math.cos(a) * 150 * p, Math.sin(a) * 150 * p - 10, 5, 0, TAU); c.fill();
  }
  c.restore();
}

export function printingPress(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#4A4A52'; rr(c, -140, -40, 280, 120, 10);
  c.fillStyle = '#2E2E36'; c.fillRect(-120, -200, 24, 180); c.fillRect(96, -200, 24, 180); c.fillRect(-140, -220, 280, 30);
  const press = Math.abs(Math.sin(t * 2)) * 50;
  c.fillStyle = '#6A6A72'; c.fillRect(-90, -160 + press, 180, 40);
  c.fillStyle = C.cream; c.fillRect(-110, -50, 220, 12);
  c.restore();
}

export function bulb(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  glowAt(c, 0, -20, 220, `rgba(255,230,120,${0.45 + 0.15 * Math.sin(t * 4)})`);
  c.fillStyle = '#FFE680'; c.beginPath(); c.arc(0, -40, 80, 0, TAU); c.fill();
  c.fillStyle = '#9A9A9A'; rr(c, -40, 30, 80, 60, 10);
  c.strokeStyle = '#C08A20'; c.lineWidth = 6; c.beginPath(); c.moveTo(-24, 20); c.lineTo(-10, -40); c.lineTo(10, -10); c.lineTo(24, -60); c.stroke();
  c.restore();
}

export function hut(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#B07A4A'; c.fillRect(-120, -120, 240, 120);
  c.fillStyle = '#C9A24A'; c.beginPath(); c.moveTo(-160, -110); c.lineTo(0, -250); c.lineTo(160, -110); c.closePath(); c.fill();
  c.fillStyle = '#3A2414'; rr(c, -30, -90, 60, 90, 6);
  // cooking fire with smoke curls
  c.fillStyle = '#FF8A3D'; c.beginPath(); c.moveTo(170, 0); c.quadraticCurveTo(190, -50 - Math.sin(t * 9) * 10, 210, 0); c.fill();
  for (let i = 0; i < 4; i++) { const p = (t * 0.4 + i / 4) % 1; c.fillStyle = `rgba(200,200,210,${0.4 * (1 - p)})`; c.beginPath(); c.arc(190 + Math.sin(p * 6) * 14, -40 - p * 160, 12 + p * 20, 0, TAU); c.fill(); }
  c.restore();
}

// A ring of n segments that light up one by one (k = how many are lit, fractional).
export function segmentRing(c, x, y, r, n, k, t, col = C.gold) {
  for (let i = 0; i < n; i++) {
    const a0 = -Math.PI / 2 + i * TAU / n + 0.04, a1 = a0 + TAU / n - 0.08;
    const on = clamp01(k - i);
    c.strokeStyle = on > 0 ? col : 'rgba(255,255,255,0.12)'; c.globalAlpha = 0.35 + 0.65 * on;
    c.lineWidth = 34; c.beginPath(); c.arc(x, y, r, a0, a1); c.stroke();
  }
  c.globalAlpha = 1;
  glowAt(c, x, y, r * 0.8, `rgba(255,210,120,${0.15 + 0.05 * Math.sin(t * 3)})`);
}

// A grid of small dots that fill in (k 0..1), for a count like 1028.
export function dotGrid(c, x, y, cols, rows, gap, k, t, col = C.teal) {
  const n = cols * rows, lit = Math.floor(n * clamp01(k));
  for (let i = 0; i < n; i++) {
    const cx = x + (i % cols) * gap, cy = y + Math.floor(i / cols) * gap;
    c.fillStyle = i < lit ? col : 'rgba(255,255,255,0.08)';
    c.beginPath(); c.arc(cx, cy, gap * 0.32 * (i === lit - 1 ? 1.5 : 1), 0, TAU); c.fill();
  }
}

// A big number that counts up to `n` across k 0..1. `year` drops the thousands comma (1707, not 1,707).
export function counter(c, n, x, y, k, size = 140, col = C.gold, unit = '', year = false) {
  const v = Math.round(n * outCubic(k));
  const s = (year ? String(v) : v.toLocaleString('en-IN')) + unit;
  c.save(); c.font = `800 ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineWidth = size * 0.12; c.strokeStyle = C.ink; c.strokeText(s, x, y);
  c.fillStyle = col; c.fillText(s, x, y);
  c.restore();
}

// Light streaks that sweep across the frame, for the fast transitions.
export function streaks(c, k, dir = 1) {
  const a = Math.sin(clamp01(k) * Math.PI);
  if (a <= 0) return;
  for (let i = 0; i < 14; i++) {
    const y = hash(i, 31) * H, w = 300 + hash(i, 32) * 900;
    const x = dir > 0 ? lerp(-w, W, k + hash(i, 33) * 0.2) : lerp(W, -w, k + hash(i, 33) * 0.2);
    c.fillStyle = `rgba(255,236,200,${0.35 * a})`; c.fillRect(x, y, w, 3 + hash(i, 34) * 10);
  }
}

// ---------- added for Ep 1 (names of India) ----------

// Snow-capped peaks in two layers, with blowing snow off the summits.
export function peaks(c, t, y0 = 760, s = 1) {
  const layers = [[0.55, '#3A4A7A', '#EAF2FF'], [0.85, '#24305A', '#FFFFFF']];
  layers.forEach(([depth, rock, snow], li) => {
    const n = 7 - li * 2;
    for (let i = 0; i < n; i++) {
      const cx = (i + 0.5) * (W / n) + Math.sin(t * 0.1 + i) * 10 + (li ? 60 : 0);
      const h = (280 + hash(i, li + 5) * 260) * s * depth / 0.7, w = (W / n) * 1.25;
      const top = y0 - h;
      c.fillStyle = rock; c.beginPath(); c.moveTo(cx - w / 2, y0 + 10); c.lineTo(cx, top); c.lineTo(cx + w / 2, y0 + 10); c.closePath(); c.fill();
      c.fillStyle = snow; c.beginPath(); c.moveTo(cx, top); c.lineTo(cx - w * 0.16, top + h * 0.28); c.lineTo(cx - w * 0.05, top + h * 0.22); c.lineTo(cx + 4, top + h * 0.32); c.lineTo(cx + w * 0.16, top + h * 0.28); c.closePath(); c.fill();
      for (let k = 0; k < 6; k++) {
        const p = (t * 0.5 + k / 6 + i * 0.13) % 1;
        c.fillStyle = `rgba(255,255,255,${0.5 * (1 - p)})`; c.beginPath(); c.arc(cx + p * 160, top + 10 - p * 30 + Math.sin(p * 9) * 6, 3, 0, TAU); c.fill();
      }
    }
  });
}

// A river winding down the frame from top-left to bottom-right, with flowing highlights.
export function river(c, t, col = '#3D8FD8', w = 120) {
  const pts = [[-100, 260], [400, 380], [800, 300], [1200, 520], [1600, 600], [2100, 820]];
  const path = () => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; c.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); } c.lineTo(pts.at(-1)[0], pts.at(-1)[1]); };
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = '#2A5A3A'; c.lineWidth = w + 50; path(); c.stroke();
  c.strokeStyle = col; c.lineWidth = w; path(); c.stroke();
  c.strokeStyle = 'rgba(220,240,255,0.55)'; c.lineWidth = 6; c.setLineDash([40, 70]); c.lineDashOffset = -t * 160; path(); c.stroke();
  c.setLineDash([12, 90]); c.lineDashOffset = -t * 120 + 30; c.lineWidth = 4; path(); c.stroke();
  c.restore();
}

// A jamun tree heavy with purple fruit; fruit keeps dropping.
export function jamunTree(c, x, y, s, t) {
  tree(c, x, y, s, t, '#2E5A3A');
  c.save(); c.translate(x, y); c.scale(s, s);
  for (let i = 0; i < 28; i++) {
    const a = hash(i, 21) * TAU, r = 60 + hash(i, 22) * 120;
    c.fillStyle = '#4A1A5A'; c.beginPath(); c.ellipse(Math.cos(a) * r, -300 + Math.sin(a) * r * 0.6, 11, 14, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.arc(Math.cos(a) * r - 3, -305 + Math.sin(a) * r * 0.6, 3, 0, TAU); c.fill();
  }
  for (let i = 0; i < 6; i++) {
    const p = (t * 0.6 + i / 6) % 1;
    c.fillStyle = '#5A1A6A'; c.beginPath(); c.ellipse(-150 + i * 60, -220 + p * 240, 11, 14, 0, 0, TAU); c.fill();
  }
  c.restore();
}

// A small tribal camp: round huts, a fire with sparks, a banner on a pole.
export function camp(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  for (const [hx, hs] of [[-320, 1], [-120, 0.8], [260, 0.9]]) {
    c.save(); c.translate(hx, 0); c.scale(hs, hs);
    c.fillStyle = '#8A5A2A'; c.beginPath(); c.moveTo(-120, 0); c.quadraticCurveTo(0, -260, 120, 0); c.closePath(); c.fill();
    c.fillStyle = '#C99A5A'; c.beginPath(); c.moveTo(-120, 0); c.quadraticCurveTo(0, -200, 0, -230); c.lineTo(0, 0); c.closePath(); c.fill();
    c.fillStyle = '#2A1A10'; rr(c, -26, -80, 52, 80, 26);
    c.restore();
  }
  glowAt(c, 60, -40, 200, `rgba(255,160,60,${0.45 + 0.1 * Math.sin(t * 9)})`);
  c.fillStyle = '#FF8A3D'; c.beginPath(); c.moveTo(20, 0); c.quadraticCurveTo(60, -110 - Math.sin(t * 11) * 14, 100, 0); c.fill();
  c.fillStyle = '#FFD23F'; c.beginPath(); c.moveTo(40, 0); c.quadraticCurveTo(60, -60 - Math.sin(t * 13) * 8, 80, 0); c.fill();
  for (let i = 0; i < 8; i++) { const p = (t * 0.8 + i / 8) % 1; c.fillStyle = `rgba(255,200,90,${1 - p})`; c.beginPath(); c.arc(60 + Math.sin(p * 8 + i) * 30, -60 - p * 220, 3, 0, TAU); c.fill(); }
  c.strokeStyle = '#3A2414'; c.lineWidth = 8; c.beginPath(); c.moveTo(420, 0); c.lineTo(420, -320); c.stroke();
  c.fillStyle = C.saffron; c.beginPath(); c.moveTo(424, -320); c.quadraticCurveTo(500, -300 + Math.sin(t * 4) * 12, 560, -290); c.lineTo(424, -250); c.closePath(); c.fill();
  c.restore();
}

// Headgear on top of person(); kind: greek | arab | persian | english | scholar.
export function headgear(c, x, y, s, kind) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (kind === 'greek') { c.fillStyle = '#C9A24A'; c.beginPath(); c.arc(0, -300, 44, Math.PI, TAU); c.fill(); c.fillStyle = '#C0392B'; c.beginPath(); c.moveTo(-50, -340); c.quadraticCurveTo(0, -420, 50, -340); c.quadraticCurveTo(0, -380, -50, -340); c.fill(); }
  if (kind === 'arab') { c.fillStyle = '#F2EDE2'; c.beginPath(); c.moveTo(-50, -330); c.quadraticCurveTo(0, -360, 50, -330); c.lineTo(60, -230); c.lineTo(-60, -230); c.closePath(); c.fill(); c.fillStyle = '#2A2A2A'; c.fillRect(-46, -334, 92, 10); }
  if (kind === 'persian') { c.fillStyle = '#7A2A4A'; c.beginPath(); c.moveTo(-40, -318); c.lineTo(-30, -380); c.lineTo(30, -380); c.lineTo(40, -318); c.closePath(); c.fill(); c.fillStyle = C.gold; c.fillRect(-40, -326, 80, 8); }
  if (kind === 'english') { c.fillStyle = '#1A1A1A'; c.fillRect(-60, -322, 120, 10); c.fillRect(-36, -392, 72, 72); }
  if (kind === 'scholar') { c.fillStyle = '#EDE6D8'; c.beginPath(); c.arc(-34, -290, 30, 0, TAU); c.arc(34, -290, 30, 0, TAU); c.arc(0, -320, 38, Math.PI, TAU); c.fill(); }
  c.restore();
}

// The Ashoka pillar: a polished column with a capital of four lions (simplified).
export function lionPillar(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  glowAt(c, 0, -520, 260, 'rgba(255,220,150,0.35)');
  const g = c.createLinearGradient(-40, 0, 40, 0);
  g.addColorStop(0, '#9A8A6A'); g.addColorStop(0.5, '#E8DCC0'); g.addColorStop(1, '#8A7A5A');
  c.fillStyle = g; c.beginPath(); c.moveTo(-40, 0); c.lineTo(-30, -440); c.lineTo(30, -440); c.lineTo(40, 0); c.closePath(); c.fill();
  c.fillStyle = '#D8CBAA'; c.beginPath(); c.moveTo(-70, -440); c.quadraticCurveTo(0, -520, 70, -440); c.closePath(); c.fill(); // bell
  c.fillRect(-80, -500, 160, 26); // abacus
  c.fillStyle = '#E2D6B6';
  for (const lx of [-50, 0, 50]) { c.beginPath(); c.ellipse(lx, -540, 30, 34, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(lx, -585, 26, 0, TAU); c.fill(); }
  c.fillStyle = '#C9B88E'; for (const lx of [-50, 0, 50]) { c.beginPath(); c.arc(lx, -585, 34, Math.PI * 0.9, Math.PI * 2.1); c.fill(); }
  c.restore();
}

// A waving flag on a pole. (x, y) is the foot of the pole.
export function flag(c, x, y, s, t, col = C.saffron) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.strokeStyle = '#E8DCC0'; c.lineWidth = 8; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -300); c.stroke();
  c.fillStyle = col; c.beginPath(); c.moveTo(4, -300);
  for (let i = 0; i <= 10; i++) c.lineTo(4 + i * 20, -300 + Math.sin(t * 5 - i * 0.7) * 10 + i * 2);
  for (let i = 10; i >= 0; i--) c.lineTo(4 + i * 20, -210 + Math.sin(t * 5 - i * 0.7) * 10 - i * 2);
  c.closePath(); c.fill();
  c.restore();
}

// A letter that glitches and swaps into another (k 0..1 over the swap).
export function letterMorph(c, a, b, x, y, size, k, t) {
  const sw = clamp01(k);
  c.save(); c.font = `800 ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  const glitch = sw > 0 && sw < 1;
  const ch = sw < 0.5 ? a : b;
  if (glitch) for (const [dx, col] of [[-14, 'rgba(255,60,120,0.7)'], [14, 'rgba(60,220,255,0.7)']]) { c.fillStyle = col; c.fillText(ch, x + dx + Math.sin(t * 90) * 8, y); }
  c.lineWidth = size * 0.1; c.strokeStyle = C.ink; c.strokeText(ch, x, y);
  c.fillStyle = sw < 0.5 ? C.cream : C.saffron; c.fillText(ch, x, y);
  if (glitch) for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(14,10,26,0.9)'; c.fillRect(x - size * 0.6, y - size * 0.5 + hash(i + Math.floor(t * 30), 3) * size, size * 1.2, 6 + hash(i, 4) * 10); }
  c.restore();
}

// ---------- added for Ep 3 (ऋग्वेद) ----------

// A square brick fire altar (yajna kund) with a live fire, sparks and smoke.
export function yajna(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  glowAt(c, 0, -80, 340, `rgba(255,150,60,${0.45 + 0.1 * Math.sin(t * 9)})`);
  for (let r = 0; r < 3; r++) { c.fillStyle = r % 2 ? '#9A4A2A' : '#B85A32'; c.fillRect(-150 + r * 20, -r * 34, 300 - r * 40, 34); }
  c.strokeStyle = 'rgba(40,16,8,0.5)'; c.lineWidth = 3;
  for (let r = 0; r < 3; r++) for (let b = 0; b < 6; b++) c.strokeRect(-150 + r * 20 + b * (300 - r * 40) / 6, -r * 34, (300 - r * 40) / 6, 34);
  const f = (w, h, col, sp) => { c.fillStyle = col; c.beginPath(); c.moveTo(-w, -96); c.quadraticCurveTo(-w * 0.6, -96 - h * 0.6, Math.sin(t * sp) * 14, -96 - h - Math.sin(t * sp * 1.3) * 18); c.quadraticCurveTo(w * 0.6, -96 - h * 0.6, w, -96); c.closePath(); c.fill(); };
  f(90, 200, '#FF6A2A', 9); f(64, 150, '#FF9A3D', 11); f(36, 90, '#FFE07A', 13);
  for (let i = 0; i < 12; i++) { const p = (t * 0.7 + hash(i, 41)) % 1; c.fillStyle = `rgba(255,210,110,${1 - p})`; c.beginPath(); c.arc((hash(i, 42) - 0.5) * 160 + Math.sin(p * 7 + i) * 20, -120 - p * 360, 3 + hash(i, 43) * 3, 0, TAU); c.fill(); }
  c.restore();
}

// A rising sun disc with turning rays.
export function sunDisc(c, x, y, r, t) {
  glowAt(c, x, y, r * 3.2, 'rgba(255,190,90,0.5)');
  c.save(); c.translate(x, y); c.rotate(t * 0.15);
  c.fillStyle = 'rgba(255,214,120,0.55)';
  for (let i = 0; i < 16; i++) { c.rotate(TAU / 16); c.beginPath(); c.moveTo(-r * 0.12, -r * 1.15); c.lineTo(0, -r * (1.6 + 0.12 * Math.sin(t * 3 + i))); c.lineTo(r * 0.12, -r * 1.15); c.closePath(); c.fill(); }
  c.restore();
  const g = c.createRadialGradient(x, y, 4, x, y, r);
  g.addColorStop(0, '#FFF6C8'); g.addColorStop(0.6, '#FFD23F'); g.addColorStop(1, '#FF9A3D');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
}

// Soma: a bowl with the pressed juice glowing, and a sprig of the plant beside it.
export function somaCup(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  glowAt(c, 0, -60, 260, `rgba(200,170,255,${0.35 + 0.1 * Math.sin(t * 3)})`);
  c.strokeStyle = '#3A6A3A'; c.lineWidth = 10; c.lineCap = 'round';
  for (let i = 0; i < 3; i++) { const sw = Math.sin(t * 1.5 + i) * 0.08; c.beginPath(); c.moveTo(150 + i * 30, 40); c.quadraticCurveTo(160 + i * 30, -100, 140 + i * 40 + sw * 200, -220 + i * 30); c.stroke(); c.fillStyle = '#5A9A4A'; for (let l = 0; l < 4; l++) { c.beginPath(); c.ellipse(150 + i * 30 + l * 4, -40 - l * 45, 26, 10, -0.6 + (l % 2) * 1.2, 0, TAU); c.fill(); } }
  c.fillStyle = '#B07A3A'; c.beginPath(); c.moveTo(-150, -40); c.quadraticCurveTo(-140, 70, 0, 80); c.quadraticCurveTo(140, 70, 150, -40); c.closePath(); c.fill();
  c.fillStyle = '#D8C8FF'; c.beginPath(); c.ellipse(0, -40, 150, 30, 0, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(-40 + Math.sin(t * 2) * 30, -44, 40, 8, 0, 0, TAU); c.fill();
  c.restore();
}

// The cosmic person of the Purushasukta as an abstract figure of light (no face).
// k 0..1 draws the outline in.
export function cosmicFigure(c, x, y, s, t, k = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  glowAt(c, 0, -300, 520, 'rgba(160,190,255,0.3)');
  const q = smooth(k);
  c.strokeStyle = `rgba(220,230,255,${0.9 * q})`; c.lineWidth = 10; c.lineCap = 'round'; c.lineJoin = 'round';
  c.save(); c.globalAlpha = 0.35 * q;
  const body = c.createLinearGradient(0, -640, 0, 60); body.addColorStop(0, 'rgba(200,215,255,0.9)'); body.addColorStop(1, 'rgba(90,110,220,0.2)');
  c.fillStyle = body; c.beginPath(); c.arc(0, -560, 80, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(-60, -470); c.lineTo(-250, -320); c.lineTo(-215, -280); c.lineTo(-70, -380); c.lineTo(-80, -200); c.lineTo(-160, 40); c.lineTo(-100, 40); c.lineTo(0, -170); c.lineTo(100, 40); c.lineTo(160, 40); c.lineTo(80, -200); c.lineTo(70, -380); c.lineTo(215, -280); c.lineTo(250, -320); c.lineTo(60, -470); c.closePath(); c.fill();
  c.restore();
  c.shadowColor = 'rgba(160,190,255,0.9)'; c.shadowBlur = 30;
  c.beginPath(); c.arc(0, -560, 70, -Math.PI / 2, -Math.PI / 2 + TAU * q); c.stroke();
  const seg = (pts, from) => { const p = clamp01((q - from) / 0.4); if (p <= 0) return; c.beginPath(); c.moveTo(...pts[0]); c.lineTo(pts[0][0] + (pts[1][0] - pts[0][0]) * p, pts[0][1] + (pts[1][1] - pts[0][1]) * p); c.stroke(); };
  seg([[0, -480], [0, -200]], 0.1);
  seg([[0, -440], [-230, -300 + Math.sin(t) * 10]], 0.3); seg([[0, -440], [230, -300 - Math.sin(t) * 10]], 0.3);
  seg([[0, -200], [-130, 40]], 0.5); seg([[0, -200], [130, 40]], 0.5);
  c.shadowBlur = 0;
  for (const [jx, jy] of [[0, -480], [0, -440], [-230, -300], [230, -300], [0, -200], [-130, 40], [130, 40]]) { glowAt(c, jx, jy, 40 * q, 'rgba(255,255,255,0.8)'); c.fillStyle = `rgba(255,255,255,${q})`; c.beginPath(); c.arc(jx, jy, 7, 0, TAU); c.fill(); }
  for (let i = 0; i < 40; i++) { const a = hash(i, 51) * TAU, r = 200 + hash(i, 52) * 300; c.fillStyle = `rgba(220,230,255,${(0.2 + 0.6 * Math.abs(Math.sin(t * 2 + i))) * q})`; c.beginPath(); c.arc(Math.cos(a + t * 0.05) * r, -300 + Math.sin(a + t * 0.05) * r, 2.5, 0, TAU); c.fill(); }
  c.restore();
}

// A gentle cow (side view) with a hump, breathing and flicking its tail.
export function cow(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const br = Math.sin(t * 1.6) * 3;
  c.strokeStyle = '#E8E0D0'; c.lineWidth = 22; c.lineCap = 'round';
  for (const lx of [-120, -80, 90, 130]) { c.beginPath(); c.moveTo(lx, -90); c.lineTo(lx, 0); c.stroke(); }
  c.fillStyle = '#F2EBDD';
  c.beginPath(); c.ellipse(0, -150 - br, 190, 85, 0, 0, TAU); c.fill();
  c.beginPath(); c.ellipse(130, -225 - br, 46, 34, 0, 0, TAU); c.fill(); // hump
  c.beginPath(); c.moveTo(160, -190); c.quadraticCurveTo(230, -220, 270, -180); c.lineTo(290, -120); c.quadraticCurveTo(250, -100, 220, -130); c.closePath(); c.fill(); // head
  c.fillStyle = '#3A2A20'; c.beginPath(); c.arc(258, -168, 6, 0, TAU); c.fill();
  c.strokeStyle = '#C9B48A'; c.lineWidth = 10; c.beginPath(); c.moveTo(240, -205); c.quadraticCurveTo(250, -250, 230, -270); c.stroke(); c.beginPath(); c.moveTo(255, -200); c.quadraticCurveTo(285, -240, 280, -265); c.stroke();
  c.strokeStyle = '#F2EBDD'; c.lineWidth = 8; const tl = Math.sin(t * 2.4) * 30;
  c.beginPath(); c.moveTo(-185, -170); c.quadraticCurveTo(-230, -100, -215 + tl * 0.4, -40); c.stroke();
  c.strokeStyle = C.rim; c.lineWidth = 4; c.beginPath(); c.ellipse(0, -150 - br, 192, 87, 0, Math.PI * 1.1, Math.PI * 1.8); c.stroke();
  c.restore();
}

// A glowing footprint, `rot` radians; k 0..1 stamps it in.
export function footprint(c, x, y, s, rot, k = 1) {
  if (k <= 0) return;
  const q = pop(k);
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s * q, s * q);
  glowAt(c, 0, 0, 160, 'rgba(255,214,140,0.45)');
  c.fillStyle = C.gold;
  c.beginPath(); c.ellipse(0, 20, 46, 80, 0, 0, TAU); c.fill();
  for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(-36 + i * 18, -78 + Math.abs(i - 1) * 6, 12 - i * 1.2, 0, TAU); c.fill(); }
  c.restore();
}

// Indra's vajra (thunderbolt) as a symbol: a central grip with a three-pronged head at each end.
export function vajra(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.rotate(0.5 + Math.sin(t * 1.2) * 0.08); c.scale(s, s);
  glowAt(c, 0, 0, 240, `rgba(127,200,255,${0.4 + 0.2 * Math.abs(Math.sin(t * 7))})`);
  c.strokeStyle = C.gold; c.fillStyle = C.gold; c.lineCap = 'round'; c.lineJoin = 'round';
  c.lineWidth = 26; c.beginPath(); c.moveTo(0, -70); c.lineTo(0, 70); c.stroke(); // grip
  c.beginPath(); c.arc(0, 0, 30, 0, TAU); c.fill();
  for (const d of [-1, 1]) {
    c.beginPath(); c.ellipse(0, d * 80, 40, 16, 0, 0, TAU); c.fill(); // lotus collar
    c.lineWidth = 14;
    c.beginPath(); c.moveTo(0, d * 90); c.lineTo(0, d * 210); c.stroke(); // middle prong
    for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * 24, d * 92); c.bezierCurveTo(sx * 90, d * 130, sx * 70, d * 190, 0, d * 210); c.stroke(); }
    c.beginPath(); c.arc(0, d * 216, 12, 0, TAU); c.fill();
  }
  c.strokeStyle = 'rgba(200,235,255,0.9)'; c.lineWidth = 4;
  for (let i = 0; i < 3; i++) { const a = t * 4 + i * 2.1; c.beginPath(); c.moveTo(Math.cos(a) * 80, Math.sin(a) * 80); c.lineTo(Math.cos(a + 0.3) * 140, Math.sin(a + 0.2) * 130); c.lineTo(Math.cos(a + 0.1) * 190, Math.sin(a + 0.4) * 180); c.stroke(); }
  c.restore();
}

// A single flame icon (Agni as a symbol).
export function flameIcon(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  glowAt(c, 0, -40, 200, 'rgba(255,140,60,0.5)');
  const f = (w, h, col, sp) => { c.fillStyle = col; c.beginPath(); c.moveTo(-w, 60); c.quadraticCurveTo(-w * 1.1, -h * 0.4, Math.sin(t * sp) * 12, -h - Math.sin(t * sp * 1.3) * 14); c.quadraticCurveTo(w * 1.1, -h * 0.4, w, 60); c.quadraticCurveTo(0, 100, -w, 60); c.fill(); };
  f(80, 170, '#FF6A2A', 8); f(54, 120, '#FF9A3D', 10); f(28, 70, '#FFE07A', 12);
  c.restore();
}

// A Bodhi (peepal) leaf as the symbol for the Buddha.
export function bodhiLeaf(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.rotate(Math.sin(t * 1.1) * 0.06); c.scale(s, s);
  glowAt(c, 0, 0, 240, 'rgba(140,230,160,0.35)');
  c.fillStyle = '#4FA36B';
  c.beginPath(); c.moveTo(0, 150); c.bezierCurveTo(-170, 60, -150, -110, 0, -120); c.bezierCurveTo(150, -110, 170, 60, 0, 150); c.fill();
  c.beginPath(); c.moveTo(-6, -116); c.quadraticCurveTo(0, -200, 30, -250); c.lineTo(10, -118); c.fill();
  c.strokeStyle = '#B5F28B'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 140); c.lineTo(0, -110); c.stroke();
  for (let i = 0; i < 5; i++) { const yy = 90 - i * 40; c.beginPath(); c.moveTo(0, yy); c.quadraticCurveTo(-50, yy - 30, -90 + i * 10, yy - 50); c.moveTo(0, yy); c.quadraticCurveTo(50, yy - 30, 90 - i * 10, yy - 50); c.stroke(); }
  c.restore();
}

// ---------- added for Ep 6 v2 (memory-first episodes) ----------

// Soft out-of-focus light circles drifting upward: a warm, feel-good layer.
export function bokeh(c, t, n = 22, col = '255,230,180') {
  for (let i = 0; i < n; i++) {
    const r = 20 + hash(i, 61) * 60;
    const x = (hash(i, 62) * W + Math.sin(t * 0.3 + i) * 50 + W) % W;
    const y = ((hash(i, 63) * H - t * (8 + hash(i, 64) * 14)) % H + H) % H;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    const a = 0.08 + 0.12 * Math.abs(Math.sin(t * 0.6 + i));
    g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`);
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  }
}

// A "पहचान पत्र" (ID card) that fills one row at a time: the memory anchor of an episode.
// rows: [{ k: 'नाम', v: 'साम = गान', at }] (a row shows once t >= at); o.focus = index to glow,
// o.done = time to stamp "याद!", o.scale for size. (x, y) is the top-left corner, w the width.
export function idCard(c, x, y, w, title, rows, t, o = {}) {
  const rh = o.rowH || 104, h = 120 + rows.length * rh + 24;
  c.save(); c.translate(x, y); if (o.scale) c.scale(o.scale, o.scale);
  c.fillStyle = 'rgba(0,0,0,0.25)'; rr(c, 10, 14, w, h, 30);
  c.fillStyle = '#FFF6E6'; rr(c, 0, 0, w, h, 30);
  c.fillStyle = o.accent || '#0F5E5A'; c.beginPath(); c.roundRect(0, 0, w, 104, [30, 30, 0, 0]); c.fill();
  c.fillStyle = '#FFE08A'; c.font = `800 26px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillText(o.kicker || 'पहचान पत्र', 34, 34);
  c.fillStyle = '#fff'; c.font = `800 46px ${FONT}`; c.fillText(title, 34, 74);
  rows.forEach((r, i) => {
    const ry = 120 + i * rh, on = t >= r.at, k = on ? clamp01((t - r.at) / 0.35) : 0;
    if (o.focus === i) { c.fillStyle = 'rgba(255,214,90,0.35)'; rr(c, 14, ry - 6, w - 28, rh - 8, 18); }
    c.fillStyle = on ? (o.accent || '#0F5E5A') : 'rgba(15,94,90,0.18)';
    c.beginPath(); c.arc(54, ry + rh / 2 - 6, 26, 0, TAU); c.fill();
    c.fillStyle = '#fff'; c.font = `800 28px ${FONT}`; c.textAlign = 'center'; c.fillText(String(i + 1), 54, ry + rh / 2 - 4);
    c.textAlign = 'left';
    if (!on) { c.fillStyle = 'rgba(15,94,90,0.15)'; rr(c, 100, ry + rh / 2 - 16, w - 150, 20, 10); return; }
    c.save(); c.globalAlpha = k; c.translate((1 - k) * 30, 0);
    c.fillStyle = '#5A6A6A'; c.font = `700 26px ${FONT}`; c.fillText(r.k, 100, ry + rh / 2 - 26);
    c.fillStyle = '#14201F'; c.font = `800 ${o.valueSize || 38}px ${FONT}`; c.fillText(r.v, 100, ry + rh / 2 + 14);
    c.restore();
  });
  if (o.done !== undefined && t >= o.done) {
    const q = pop((t - o.done) / 0.4);
    c.save(); c.translate(w - 110, h - 70); c.rotate(-0.18); c.scale(q, q);
    c.strokeStyle = '#2FA86A'; c.lineWidth = 8; c.beginPath(); c.roundRect(-90, -42, 180, 84, 16); c.stroke();
    c.fillStyle = '#2FA86A'; c.font = `800 48px ${FONT}`; c.textAlign = 'center'; c.fillText('याद! ✓', 0, 4);
    c.restore();
  }
  c.restore();
  return h;
}

// ---------- added for Ep 10 v2 (real pictures beside the motion graphics) ----------

// A real picture as a tilted photo card: white border, caption strip, slow zoom inside, a soft
// sway. (x, y) is the centre, w the picture width; o.h crops to that height (default: the
// picture's own aspect). o.rot tilt, o.caption, o.credit, o.tear = 0..1 tears the right part away.
export function photoCard(c, img, x, y, w, k, t, o = {}) {
  if (k < 0 || !img) return;
  const h = o.h || w * img.height / img.width, pad = 14, cap = o.caption ? 64 : 0;
  const q = pop(k / 0.45);
  c.save(); c.translate(x, y); c.rotate((o.rot || 0) + Math.sin(t * 0.8 + x) * 0.012); c.scale(q, q);
  const fw = w + pad * 2, fh = h + pad * 2 + cap;
  c.save();
  if (o.tear) {
    // a jagged diagonal edge: everything to its right is gone
    const cut = fw * (1 - 0.45 * o.tear);
    c.beginPath(); c.moveTo(-fw / 2 - 20, -fh / 2 - 20);
    for (let i = 0; i <= 12; i++) { const yy = -fh / 2 - 20 + (fh + 40) * i / 12; c.lineTo(-fw / 2 + cut - i * 6 + (i % 2 ? 18 : -10), yy); }
    c.lineTo(-fw / 2 - 20, fh / 2 + 20); c.closePath(); c.clip();
  }
  c.fillStyle = 'rgba(0,0,0,0.22)'; rr(c, -fw / 2 + 12, -fh / 2 + 16, fw, fh, 10);
  c.fillStyle = '#FFFDF7'; rr(c, -fw / 2, -fh / 2, fw, fh, 10);
  c.save(); c.beginPath(); c.rect(-w / 2, -fh / 2 + pad, w, h); c.clip();
  const z = 1 + 0.06 * clamp01(k / 8), iw = w * z, ih = Math.max(h, w * img.height / img.width) * z;
  c.drawImage(img, -iw / 2, -fh / 2 + pad + (h - ih) / 2, iw, ih);
  c.restore();
  if (o.caption) {
    c.fillStyle = '#2A2230'; c.font = `700 30px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(o.caption, 0, fh / 2 - cap / 2 - 4);
  }
  c.restore();
  if (o.credit) { c.fillStyle = 'rgba(255,255,255,0.85)'; c.font = `600 18px ${FONT}`; c.textAlign = 'right'; c.textBaseline = 'top'; c.fillText(o.credit, fw / 2, fh / 2 + 8); }
  c.restore();
}

// A crow (cartoon), optionally with a crown and singing (beak opening on a beat).
export function crow(c, x, y, s, t, o = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const bob = Math.sin(t * 4) * 6, sing = o.sing ? Math.abs(Math.sin(t * 7)) : 0;
  c.translate(0, bob);
  c.fillStyle = '#23202E';
  c.beginPath(); c.ellipse(0, 0, 110, 80, -0.15, 0, TAU); c.fill(); // body
  c.beginPath(); c.moveTo(80, 20); c.lineTo(190, 70); c.lineTo(170, 10); c.closePath(); c.fill(); // tail
  c.fillStyle = '#3A3550'; c.beginPath(); c.ellipse(20, 0, 70, 44, -0.4 + Math.sin(t * 5) * 0.08, 0, TAU); c.fill(); // wing
  c.fillStyle = '#23202E'; c.beginPath(); c.arc(-90, -70, 56, 0, TAU); c.fill(); // head
  c.fillStyle = '#F2B23A';
  c.beginPath(); c.moveTo(-138, -82); c.lineTo(-210, -74 - sing * 14); c.lineTo(-140, -64); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(-138, -62); c.lineTo(-200, -50 + sing * 16); c.lineTo(-136, -54); c.closePath(); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(-104, -84, 14, 0, TAU); c.fill();
  c.fillStyle = '#111'; c.beginPath(); c.arc(-108, -84, 7, 0, TAU); c.fill();
  c.strokeStyle = '#F2B23A'; c.lineWidth = 8; c.lineCap = 'round';
  [[-20, 70], [20, 70]].forEach(([lx, ly]) => { c.beginPath(); c.moveTo(lx, ly); c.lineTo(lx, ly + 50); c.stroke(); });
  if (o.crown) {
    c.fillStyle = C.gold; c.beginPath(); c.moveTo(-126, -116); c.lineTo(-126, -160); c.lineTo(-108, -136); c.lineTo(-90, -168); c.lineTo(-72, -136); c.lineTo(-54, -160); c.lineTo(-54, -116); c.closePath(); c.fill();
    c.fillStyle = C.rose; c.beginPath(); c.arc(-90, -128, 7, 0, TAU); c.fill();
  }
  c.restore();
}
