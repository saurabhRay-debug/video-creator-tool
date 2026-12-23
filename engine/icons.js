// Line-art icons and silhouettes. Every function draws around (0, 0) at a
// size near 100 px, so callers place it with `at(ctx, x, y, scale, fn)`.
// No faces: people are dark shapes only.
import { hash, noise1 } from './core.js';

export function at(ctx, x, y, s, fn, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.globalAlpha *= alpha;
  fn(ctx);
  ctx.restore();
}

const path = (ctx, pts, close = false) => {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  if (close) ctx.closePath();
};

// A standing person. `o.hat`: 'turban' | 'shako' | 'cap'. `o.hold`: 'musket' | 'sword' | 'flag'.
export function figure(ctx, o = {}) {
  ctx.fillStyle = o.color || '#1E1712';
  ctx.strokeStyle = o.color || '#1E1712';
  // head
  ctx.beginPath(); ctx.arc(0, -78, 11, 0, Math.PI * 2); ctx.fill();
  if (o.hat === 'turban') {
    ctx.beginPath(); ctx.ellipse(0, -88, 14, 9, 0, 0, Math.PI * 2); ctx.fill();
  } else if (o.hat === 'shako') {
    ctx.fillRect(-9, -104, 18, 18);
  } else if (o.hat === 'crown') {
    path(ctx, [[-12, -88], [-12, -100], [-6, -94], [0, -104], [6, -94], [12, -100], [12, -88]], true); ctx.fill();
  }
  // body, a long coat
  path(ctx, [[-13, -66], [13, -66], [20, -6], [-20, -6]], true); ctx.fill();
  // legs
  ctx.lineWidth = 8; ctx.lineCap = 'round';
  path(ctx, [[-8, -8], [-10, 30]]); ctx.stroke();
  path(ctx, [[8, -8], [10, 30]]); ctx.stroke();
  // arms
  ctx.lineWidth = 7;
  path(ctx, [[-12, -60], [-24, -28]]); ctx.stroke();
  path(ctx, [[12, -60], [26, -40]]); ctx.stroke();
  ctx.lineWidth = 4;
  if (o.hold === 'musket') {
    path(ctx, [[30, 22], [22, -110]]); ctx.stroke();
  } else if (o.hold === 'sword') {
    path(ctx, [[26, -40], [56, -96]]); ctx.stroke();
    ctx.lineWidth = 6; path(ctx, [[22, -48], [32, -34]]); ctx.stroke();
  } else if (o.hold === 'flag') {
    path(ctx, [[28, 24], [28, -130]]); ctx.stroke();
    ctx.fillStyle = o.flagColor || '#B3261E';
    path(ctx, [[28, -130], [78, -118], [28, -100]], true); ctx.fill();
  }
}

// Horse and rider, facing right. `o.sword` raises a sword. `o.gallop` is a
// phase (seconds) that moves the legs.
export function rider(ctx, o = {}) {
  ctx.fillStyle = o.color || '#1E1712';
  ctx.strokeStyle = o.color || '#1E1712';
  const g = o.gallop ?? 0;
  const leg = (x, ph) => {
    const a = Math.sin(g * 9 + ph) * 0.5;
    ctx.lineWidth = 7; ctx.lineCap = 'round';
    path(ctx, [[x, 8], [x + Math.sin(a) * 22, 46]]); ctx.stroke();
  };
  leg(-38, 0); leg(-26, 2); leg(30, 1); leg(42, 3);
  // body
  ctx.beginPath(); ctx.ellipse(0, 0, 52, 22, 0, 0, Math.PI * 2); ctx.fill();
  // neck and head
  path(ctx, [[34, -10], [58, -48], [80, -44], [70, -30], [50, 4]], true); ctx.fill();
  // tail
  ctx.lineWidth = 6; path(ctx, [[-50, -6], [-74, 14 + Math.sin(g * 6) * 4]]); ctx.stroke();
  // rider
  path(ctx, [[-8, -18], [12, -18], [10, -60], [-4, -60]], true); ctx.fill();
  ctx.beginPath(); ctx.arc(4, -72, 10, 0, Math.PI * 2); ctx.fill();
  if (o.child) {
    ctx.beginPath(); ctx.arc(-12, -54, 7, 0, Math.PI * 2); ctx.fill();
  }
  ctx.lineWidth = 5;
  if (o.sword) {
    path(ctx, [[8, -52], [34, -66]]); ctx.stroke();
    ctx.lineWidth = 3; path(ctx, [[34, -66], [62, -112]]); ctx.stroke();
  }
}

export function ship(ctx, t = 0) {
  ctx.fillStyle = '#1E1712'; ctx.strokeStyle = '#1E1712';
  path(ctx, [[-90, 0], [90, 0], [66, 28], [-70, 28]], true); ctx.fill();
  ctx.lineWidth = 4; path(ctx, [[0, 0], [0, -120]]); ctx.stroke();
  path(ctx, [[-40, 0], [-40, -90]]); ctx.stroke();
  ctx.globalAlpha *= 0.85;
  path(ctx, [[4, -114], [60, -40], [4, -20]], true); ctx.fill();
  path(ctx, [[-36, -86], [-4, -36], [-36, -24]], true); ctx.fill();
  ctx.globalAlpha /= 0.85;
  ctx.lineWidth = 3;
  for (let k = 0; k < 3; k++) {
    ctx.beginPath();
    for (let x = -160; x <= 160; x += 8) {
      const y = 44 + k * 18 + Math.sin(x / 22 + t * 2 + k) * 5;
      x === -160 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

export function rifle(ctx) {
  ctx.fillStyle = '#5A3A1E'; ctx.strokeStyle = '#1E1712';
  // stock
  path(ctx, [[-170, 10], [-110, -8], [-30, -8], [-30, 8], [-110, 14], [-170, 34]], true); ctx.fill();
  // barrel
  ctx.lineWidth = 7; path(ctx, [[-40, -6], [170, -6]]); ctx.stroke();
  ctx.lineWidth = 3; path(ctx, [[-30, 6], [140, 6]]); ctx.stroke();
  // lock and trigger
  ctx.fillStyle = '#1E1712'; ctx.fillRect(-48, -14, 20, 16);
  ctx.beginPath(); ctx.arc(-44, 14, 8, 0, Math.PI); ctx.stroke();
  // bayonet lugs
  ctx.lineWidth = 3; path(ctx, [[120, -10], [120, 10]]); ctx.stroke();
}

export function cartridge(ctx, bite = 0) {
  ctx.fillStyle = '#EFE3C6'; ctx.strokeStyle = '#1E1712'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(-30, -90, 60, 170, 8); ctx.fill(); ctx.stroke();
  // twisted paper top, partly torn when `bite` > 0
  path(ctx, [[-30, -90], [-8, -118 + bite * 14], [8, -118 + bite * 14], [30, -90]]); ctx.stroke();
  ctx.fillStyle = '#7A5A2A'; ctx.globalAlpha *= 0.5;
  ctx.fillRect(-30, -40, 60, 30);
  ctx.globalAlpha /= 0.5;
  ctx.fillStyle = '#1E1712';
  ctx.beginPath(); ctx.arc(0, 60, 14, 0, Math.PI * 2); ctx.fill();
}

export function crown(ctx, color = '#C9A227') {
  ctx.fillStyle = color; ctx.strokeStyle = '#1E1712'; ctx.lineWidth = 3;
  path(ctx, [[-60, 30], [-66, -20], [-34, 0], [0, -46], [34, 0], [66, -20], [60, 30]], true);
  ctx.fill(); ctx.stroke();
  ctx.fillRect(-62, 30, 124, 16); ctx.strokeRect(-62, 30, 124, 16);
  for (const x of [-66, 0, 66]) {
    ctx.beginPath(); ctx.arc(x, x === 0 ? -52 : -26, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
}

// A fort gate with a pointed arch. `open` (0..1) swings the doors.
export function fortGate(ctx, open = 0, color = '#7A2E1E') {
  ctx.fillStyle = color; ctx.strokeStyle = '#1E1712'; ctx.lineWidth = 3;
  ctx.fillRect(-170, -120, 340, 200); ctx.strokeRect(-170, -120, 340, 200);
  for (let x = -170; x < 170; x += 34) { ctx.fillRect(x, -144, 20, 24); ctx.strokeRect(x, -144, 20, 24); }
  // towers
  for (const x of [-200, 170]) { ctx.fillRect(x, -170, 30, 250); ctx.strokeRect(x, -170, 30, 250); }
  ctx.fillStyle = '#1E1712';
  path(ctx, [[-60, 80], [-60, -20], [0, -80], [60, -20], [60, 80]], true); ctx.fill();
  // doors
  ctx.fillStyle = '#5A3A1E';
  const w = 60 * (1 - open);
  ctx.fillRect(-60, -10, w, 90); ctx.fillRect(60 - w, -10, w, 90);
}

export function gallows(ctx) {
  ctx.strokeStyle = '#1E1712'; ctx.lineWidth = 10; ctx.lineCap = 'square';
  path(ctx, [[-60, 110], [-60, -110], [50, -110]]); ctx.stroke();
  ctx.lineWidth = 6; path(ctx, [[-60, -70], [-20, -110]]); ctx.stroke();
  ctx.lineWidth = 3; path(ctx, [[40, -110], [40, -40]]); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(40, -30, 10, 13, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 10; path(ctx, [[-100, 110], [100, 110]]); ctx.stroke();
}

export function dome(ctx, color = '#7A3B2A') {
  ctx.fillStyle = color; ctx.strokeStyle = '#1E1712'; ctx.lineWidth = 3;
  ctx.fillRect(-200, 20, 400, 80); ctx.strokeRect(-200, 20, 400, 80);
  for (let x = -170; x <= 150; x += 64) {
    ctx.fillStyle = '#1E1712';
    ctx.beginPath(); ctx.moveTo(x, 100); ctx.lineTo(x, 50); ctx.arc(x + 16, 50, 16, Math.PI, 0); ctx.lineTo(x + 32, 100); ctx.fill();
  }
  ctx.fillStyle = '#EDE3CF';
  ctx.fillRect(-90, -30, 180, 50); ctx.strokeRect(-90, -30, 180, 50);
  ctx.beginPath(); ctx.ellipse(0, -30, 92, 100, 0, Math.PI, 0); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 4; path(ctx, [[0, -130], [0, -160]]); ctx.stroke();
  for (const x of [-150, 150]) {
    ctx.beginPath(); ctx.ellipse(x, 20, 24, 30, 0, Math.PI, 0); ctx.fill(); ctx.stroke();
  }
}

// East India Company flag: red and white stripes with a small union in the corner.
export function companyFlag(ctx, tear = 0) {
  ctx.strokeStyle = '#1E1712'; ctx.lineWidth = 5;
  path(ctx, [[-110, 160], [-110, -110]]); ctx.stroke();
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 2 ? '#F2ECDF' : '#9E2A22';
    const rip = i > 4 ? tear * (i - 4) * 18 : 0;
    ctx.fillRect(-106, -110 + i * 14 + rip, 200 - rip * 1.4, 14);
  }
  ctx.fillStyle = '#23345E'; ctx.fillRect(-106, -110, 80, 56);
  ctx.strokeStyle = '#F2ECDF'; ctx.lineWidth = 6;
  path(ctx, [[-106, -110], [-26, -54]]); ctx.stroke();
  path(ctx, [[-26, -110], [-106, -54]]); ctx.stroke();
  ctx.strokeStyle = '#B3261E'; ctx.lineWidth = 8;
  path(ctx, [[-66, -110], [-66, -54]]); ctx.stroke();
  path(ctx, [[-106, -82], [-26, -82]]); ctx.stroke();
}

export function boat(ctx, t = 0) {
  ctx.fillStyle = '#1E1712';
  ctx.beginPath(); ctx.moveTo(-80, 0); ctx.quadraticCurveTo(0, 40, 80, 0); ctx.lineTo(60, 0); ctx.quadraticCurveTo(0, 20, -60, 0); ctx.closePath(); ctx.fill();
  ctx.fillRect(-30, -40, 60, 34);
  ctx.strokeStyle = '#1E1712'; ctx.lineWidth = 2;
  for (let k = 0; k < 2; k++) {
    ctx.beginPath();
    for (let x = -120; x <= 120; x += 8) {
      const y = 30 + k * 14 + Math.sin(x / 18 + t * 2 + k) * 3;
      x === -120 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

// A brick well seen from a little above: a stone wall, a dark opening.
export function well(ctx) {
  ctx.strokeStyle = '#1E1712'; ctx.lineWidth = 3;
  // wall: front face below the rim
  ctx.fillStyle = '#7A6248';
  ctx.beginPath(); ctx.moveTo(-110, 0); ctx.lineTo(-110, 90); ctx.ellipse(0, 90, 110, 36, 0, Math.PI, 0, true); ctx.lineTo(110, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  // brick rows on the wall
  ctx.lineWidth = 1.5;
  for (let r = 0; r < 4; r++) {
    const y = 20 + r * 22;
    ctx.beginPath(); ctx.ellipse(0, y, 110, 36, 0, 0, Math.PI); ctx.stroke();
    for (let b = -4; b <= 4; b++) {
      const x = b * 24 + (r % 2) * 12;
      const yy = y + 36 * Math.sqrt(Math.max(0, 1 - (x / 110) ** 2));
      ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x, yy + 20); ctx.stroke();
    }
  }
  // rim and dark opening
  ctx.lineWidth = 3;
  ctx.fillStyle = '#9A8064';
  ctx.beginPath(); ctx.ellipse(0, 0, 110, 36, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#0E0A08';
  ctx.beginPath(); ctx.ellipse(0, 0, 86, 26, 0, 0, Math.PI * 2); ctx.fill();
}

export function diya(ctx, t = 0) {
  ctx.fillStyle = '#8A4A22'; ctx.strokeStyle = '#1E1712'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-60, 0); ctx.quadraticCurveTo(0, 60, 60, 0); ctx.quadraticCurveTo(70, -6, 80, -14); ctx.lineTo(40, -6); ctx.closePath(); ctx.fill(); ctx.stroke();
  const f = 1 + (noise1(t * 6, 3) - 0.5) * 0.25;
  const g = ctx.createRadialGradient(66, -40, 2, 66, -40, 90);
  g.addColorStop(0, 'rgba(255, 190, 90, 0.55)');
  g.addColorStop(1, 'rgba(255, 190, 90, 0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(66, -40, 90, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#F2A33A';
  ctx.beginPath(); ctx.moveTo(60, -16); ctx.quadraticCurveTo(52, -40 * f, 66, -64 * f); ctx.quadraticCurveTo(80, -40 * f, 72, -16); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#FFF0C0';
  ctx.beginPath(); ctx.ellipse(66, -30 * f, 4, 10 * f, 0, 0, Math.PI * 2); ctx.fill();
}

export function shackles(ctx, close = 1) {
  ctx.strokeStyle = '#2E2A26'; ctx.lineWidth = 9;
  const gap = (1 - close) * 30;
  ctx.beginPath(); ctx.arc(-60 - gap, 0, 34, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(60 + gap, 0, 34, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 6;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.ellipse(i * 14, 0, 9, 6, 0, 0, Math.PI * 2); ctx.stroke();
  }
}

export function barrel(ctx) {
  ctx.fillStyle = '#5A3A1E'; ctx.strokeStyle = '#1E1712'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(0, -60, 50, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-50, -60); ctx.quadraticCurveTo(-64, 0, -50, 60); ctx.lineTo(50, 60); ctx.quadraticCurveTo(64, 0, 50, -60); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 5;
  for (const y of [-34, 34]) { ctx.beginPath(); ctx.moveTo(-58, y); ctx.lineTo(58, y); ctx.stroke(); }
}

// Sparks that rise from (0,0). `n` sparks, `t` seconds, `seed` for variety.
export function sparks(ctx, t, n = 30, seed = 1, spread = 200) {
  for (let i = 0; i < n; i++) {
    const life = 1.4 + hash(i, seed) * 1.6;
    const ph = (t + hash(i, seed + 1) * life) % life;
    const k = ph / life;
    const x = (hash(i, seed + 2) - 0.5) * spread + Math.sin(ph * 3 + i) * 14;
    const y = -k * (160 + hash(i, seed + 3) * 220);
    ctx.globalAlpha = (1 - k) * 0.9;
    ctx.fillStyle = k < 0.4 ? '#FFD27A' : '#E8772E';
    ctx.beginPath(); ctx.arc(x, y, 2 + (1 - k) * 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// A band of flames along y = 0, `w` wide, height grows with `h`.
export function flames(ctx, t, w = 1080, h = 1, seed = 5) {
  for (let i = 0; i < 70; i++) {
    const x = (i / 69 - 0.5) * w;
    const fh = h * (60 + noise1(t * 2.2 + i * 0.37, seed) * 220 + hash(i, seed) * 80);
    const g = ctx.createLinearGradient(x, 0, x, -fh);
    g.addColorStop(0, 'rgba(179, 38, 30, 0.85)');
    g.addColorStop(0.5, 'rgba(232, 119, 46, 0.6)');
    g.addColorStop(1, 'rgba(255, 210, 122, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x - 26, 0);
    ctx.quadraticCurveTo(x - 10 + Math.sin(t * 5 + i) * 8, -fh * 0.6, x + Math.sin(t * 4 + i) * 10, -fh);
    ctx.quadraticCurveTo(x + 14, -fh * 0.5, x + 26, 0);
    ctx.fill();
  }
}

// A rubber stamp mark. `p` (0..1) is the slam: big and faint → normal size.
export function stamp(ctx, text, p = 1, color = '#B3261E', fontCss) {
  const s = 1 + (1 - p) * 0.6;
  ctx.save();
  ctx.scale(s, s);
  ctx.rotate(-0.16);
  ctx.globalAlpha *= Math.min(1, p * 1.4);
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 6;
  ctx.font = fontCss;
  const w = ctx.measureText(text).width + 50;
  ctx.strokeRect(-w / 2, -44, w, 88);
  ctx.lineWidth = 2; ctx.strokeRect(-w / 2 + 8, -36, w - 16, 72);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 4);
  ctx.restore();
}
