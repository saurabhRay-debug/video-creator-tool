// Science series kit (videos/bio-ch8): props for the 3D cartoon world
// (engine/cartoon.js) and the 2D layer drawn over it at 1920x1080:
// HUD with the "बात n/5" tracker, captions with a speaker tag, term chips,
// title slam, quiz card with a timer, next-episode card.
// Like every engine file, a frame depends only on `t`.
import { clamp, hash, lerp, outBack, outCubic, win } from './core.js';
import { THREE, part, toon, box, ball, cyl, cone, lathe, canvasTex, W, H, F } from './cartoon.js';

export const FONT = (w, s) => `${w} ${s}px "Baloo 2", "Noto Sans Devanagari", sans-serif`;
export const COL = { ink: '#1E1517', pink: '#FF4F8B', teal: '#18B8A6', yellow: '#FFD23F', orange: '#FF8A2A', violet: '#7C5CFF', paper: '#FFF8EC', green: '#2DC26B', red: '#F0453A' };
const pop = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : Math.max(0, outBack(k)));

// ---------------------------------------------------------------- 3D props

export function glass(color = '#BFE8FF', op = 0.28) {
  const m = new THREE.MeshPhysicalMaterial({ color, transparent: true, opacity: op, roughness: 0.05, metalness: 0, clearcoat: 1, depthWrite: false });
  return m;
}

// Microscope: base, curved arm, tube with eyepiece, stage. ~1.1 tall.
export function microscope(parent, x, y, z, s = 1, rot = 0) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); g.rotation.y = rot; parent.add(g);
  part(box(0.6, 0.1, 0.45, 0.04), '#2F3A56', g, 0, 0.05, 0);
  part(new THREE.TorusGeometry(0.32, 0.06, 12, 30, Math.PI * 0.9), '#3E4C70', g, 0.05, 0.45, -0.1, { r: [0, 0, -0.2] });
  part(box(0.36, 0.04, 0.32, 0.02), '#2F3A56', g, 0, 0.42, 0.05);
  const tube = new THREE.Group(); tube.position.set(-0.06, 0.78, 0.04); tube.rotation.z = 0.35; g.add(tube);
  part(cyl(0.07, 0.07, 0.5, 20), '#E9EEF6', tube, 0, 0, 0);
  part(cyl(0.05, 0.05, 0.14, 16), '#2F3A56', tube, 0, 0.3, 0);
  part(cyl(0.035, 0.05, 0.12, 16), '#C9A13B', tube, 0, -0.3, 0);
  part(ball(0.03, 10, 8), '#9DE8FF', g, -0.02, 0.45, 0.05, { glow: 1.5, ink: 0 });
  return g;
}

// Beaker or flask with a glowing liquid and rising bubbles. `update(t)`.
export function beaker(parent, x, y, z, color = '#38E0B0', s = 1, kind = 'beaker') {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
  const pts = kind === 'flask' ? [[0, 0], [0.22, 0], [0.24, 0.05], [0.24, 0.16], [0.08, 0.38], [0.07, 0.52], [0.08, 0.54]] : [[0, 0], [0.16, 0], [0.17, 0.04], [0.17, 0.42], [0.19, 0.44]];
  const shell = new THREE.Mesh(lathe(`glass${kind}`, pts, 32), glass());
  g.add(shell);
  const liq = kind === 'flask' ? [[0, 0.01], [0.21, 0.01], [0.225, 0.05], [0.22, 0.15], [0.12, 0.27], [0, 0.27]] : [[0, 0.01], [0.155, 0.01], [0.155, 0.26], [0, 0.26]];
  part(lathe(`liq${kind}`, liq, 32), color, g, 0, 0, 0, { glow: 0.55, ink: 0, shadow: false });
  const bubbles = [];
  for (let i = 0; i < 5; i++) {
    const b = new THREE.Mesh(ball(0.025, 10, 8), toon('#FFFFFF', { glow: 0.6 }));
    g.add(b); bubbles.push(b);
  }
  g.update = (t) => bubbles.forEach((b, i) => {
    const ph = (t * 0.6 + hash(i, 3)) % 1;
    b.position.set((hash(i, 4) - 0.5) * 0.14, 0.03 + ph * 0.25, (hash(i, 5) - 0.5) * 0.12);
    b.scale.setScalar(0.5 + ph);
  });
  return g;
}

// A double helix of beads on a stand that turns.
export function dna(parent, x, y, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
  part(cyl(0.25, 0.3, 0.08, 24), '#2F3A56', g, 0, 0.04, 0);
  part(cyl(0.02, 0.02, 1.6, 8), '#9AA3B0', g, 0, 0.85, 0, { ink: 0 });
  const helix = new THREE.Group(); helix.position.y = 0.15; g.add(helix);
  for (let i = 0; i < 16; i++) {
    const a = i * 0.55, y = i * 0.09;
    part(ball(0.06, 12, 10), COL.pink, helix, Math.cos(a) * 0.24, y, Math.sin(a) * 0.24, { glow: 0.25, ink: 0.008 });
    part(ball(0.06, 12, 10), COL.teal, helix, -Math.cos(a) * 0.24, y, -Math.sin(a) * 0.24, { glow: 0.25, ink: 0.008 });
    const rung = part(cyl(0.015, 0.015, 0.48, 6), '#F4F1E8', helix, 0, y, 0, { r: [0, -a, Math.PI / 2], ink: 0 });
    rung.castShadow = false;
  }
  g.update = (t) => { helix.rotation.y = t * 0.8; };
  return g;
}

// Goldfish: body, tail fin, two eyes. Swims along `path(t)` when updated by the caller.
export function goldfish(parent, s = 1, color = '#FF8A2A') {
  const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g);
  part(ball(0.2, 20, 14), color, g, 0, 0, 0, { s: [1.4, 1, 0.75], ink: 0.012 });
  const tail = new THREE.Group(); tail.position.x = -0.26; g.add(tail);
  part(cone(0.16, 0.24, 3), color, tail, -0.08, 0, 0, { r: [0, 0, Math.PI / 2], s: [1, 1, 0.3], ink: 0.01 });
  for (const s2 of [-1, 1]) {
    part(ball(0.05, 10, 8), '#FFFFFF', g, 0.17, 0.05, s2 * 0.11, { ink: 0.006 });
    part(ball(0.025, 8, 6), COL.ink, g, 0.2, 0.05, s2 * 0.14, { ink: 0 });
  }
  g.userData.tail = tail;
  return g;
}

export function fishbowl(parent, x, y, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.42, 32, 20, 0, Math.PI * 2, 0.35, Math.PI - 0.35), glass('#CFF3FF', 0.25));
  bowl.position.y = 0.4; g.add(bowl);
  part(new THREE.SphereGeometry(0.39, 32, 16, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.58 - 0.38), '#4FC3F7', g, 0, 0.4, 0, { op: 0.5, ink: 0, shadow: false });
  const fish = goldfish(g, 0.55);
  g.update = (t) => {
    const a = t * 0.9;
    fish.position.set(Math.cos(a) * 0.16, 0.36 + Math.sin(t * 1.7) * 0.03, Math.sin(a) * 0.16);
    fish.rotation.y = -a - Math.PI / 2;
    fish.userData.tail.rotation.y = Math.sin(t * 9) * 0.5;
  };
  return g;
}

// Potted tulsi: a clay pot with a bushy stack of small leaves.
export function tulsi(parent, x, y, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
  part(lathe('tpot', [[0, 0], [0.18, 0], [0.24, 0.3], [0.27, 0.33], [0, 0.33]], 20), '#C25A33', g, 0, 0, 0);
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4, r = 0.06 + (i % 5) * 0.03, yy = 0.38 + (i / 14) * 0.45;
    part(ball(0.07, 10, 8), i % 2 ? '#3E9A4A' : '#5BB45A', g, Math.cos(a) * r, yy, Math.sin(a) * r, { s: [1, 0.6, 1.4], ink: 0.008 });
  }
  return g;
}

// Shelf with labelled specimen jars.
export function jarShelf(parent, x, y, z, w = 2.4) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  for (const yy of [0, 0.7]) part(box(w, 0.06, 0.4, 0.02), '#8A5A36', g, 0, yy, 0);
  const cols = ['#9BE15D', '#FF8FB1', '#7FD6FF', '#FFD23F', '#C59BFF', '#FFB36B'];
  for (let i = 0; i < 9; i++) {
    const row = i < 5 ? 0 : 1, k = row ? i - 5 : i, n = row ? 4 : 5;
    const xx = (k - (n - 1) / 2) * (w / n), h = 0.28 + hash(i, 2) * 0.18;
    const jar = new THREE.Mesh(cyl(0.11, 0.11, h, 18), glass('#E6F7FF', 0.3)); jar.position.set(xx, row * 0.7 + 0.03 + h / 2, 0); g.add(jar);
    part(cyl(0.095, 0.095, h * 0.7, 18), cols[i % 6], g, xx, row * 0.7 + 0.03 + h * 0.35, 0, { op: 0.75, glow: 0.2, ink: 0, shadow: false });
    part(cyl(0.12, 0.12, 0.05, 18), '#3E4C70', g, xx, row * 0.7 + 0.06 + h, 0, { ink: 0.006 });
  }
  return g;
}

// A screen/board whose face is a live canvas: `draw(paint)` repaints it.
export function board(parent, x, y, z, w, h, o = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z); if (o.rot) g.rotation.y = o.rot; parent.add(g);
  part(box(w + 0.16, h + 0.16, 0.08, 0.04), o.frame || '#7A4E30', g, 0, 0, -0.05);
  const c = document.createElement('canvas'); c.width = Math.round(512 * w / h); c.height = 512;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  m.position.z = 0.0; g.add(m);
  let last = null;
  g.draw = (key, paint) => {
    if (key === last) return;
    last = key;
    const x2 = c.getContext('2d');
    paint(x2, c.width, c.height);
    tex.needsUpdate = true;
  };
  return g;
}

// Lab table: top + legs.
export function table(parent, x, z, w = 2.4, d = 1.0, color = '#E9EEF6') {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  part(box(w, 0.1, d, 0.04), color, g, 0, 0.95, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) part(cyl(0.04, 0.04, 0.9, 10), '#9AA3B0', g, sx * (w / 2 - 0.12), 0.45, sz * (d / 2 - 0.1), { ink: 0.008 });
  return g;
}

// ---- creatures (cold open, teaser)

export function ant(parent, s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g);
  const c = '#5A2E1E';
  part(ball(0.16, 16, 12), c, g, -0.32, 0.25, 0, { s: [1.3, 1, 1] });
  part(ball(0.1, 14, 10), c, g, -0.06, 0.25, 0);
  part(ball(0.13, 16, 12), c, g, 0.18, 0.3, 0);
  for (const sz of [-1, 1]) {
    part(ball(0.04, 8, 6), '#FFFFFF', g, 0.27, 0.36, sz * 0.07, { ink: 0.005 });
    part(cyl(0.012, 0.012, 0.26, 6), c, g, 0.3, 0.48, sz * 0.06, { r: [sz * 0.4, 0, -0.5], ink: 0.004 });
    for (let k = -1; k <= 1; k++) part(cyl(0.014, 0.014, 0.32, 6), c, g, -0.06 + k * 0.1, 0.12, sz * 0.12, { r: [sz * 0.9, 0, k * 0.3], ink: 0.004 });
  }
  return g;
}
export function bee(parent, s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g);
  // Stripes are latitude bands; the body lies on its side so they ring the abdomen.
  const stripes = canvasTex(64, 256, (c, w, h) => { c.fillStyle = '#FFC531'; c.fillRect(0, 0, w, h); c.fillStyle = '#2A1C14'; for (let i = 0; i < 3; i++) c.fillRect(0, 60 + i * 56, w, 26); });
  part(ball(0.22, 20, 14), '#FFFFFF', g, 0, 0, 0, { s: [1, 1.4, 1], r: [0, 0, Math.PI / 2], map: stripes });
  part(ball(0.13, 14, 10), '#2A1C14', g, 0.32, 0.03, 0);
  for (const sz of [-1, 1]) part(ball(0.035, 8, 6), '#FFFFFF', g, 0.4, 0.08, sz * 0.07, { ink: 0.004 });
  const wings = [-1, 1].map((sz) => {
    const w = new THREE.Group(); w.position.set(0, 0.18, sz * 0.08); g.add(w);
    const m = new THREE.Mesh(ball(0.16, 12, 8), toon('#EAF6FF', { op: 0.7 })); m.scale.set(1, 0.15, 0.6); m.position.z = sz * 0.12; w.add(m);
    return w;
  });
  g.update = (t) => wings.forEach((w, i) => { w.rotation.x = (i ? 1 : -1) * Math.sin(t * 60) * 0.5; });
  return g;
}
export function snake(parent, s = 1, color = '#4DB04A') {
  const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g);
  const pts = []; for (let i = 0; i <= 24; i++) pts.push(new THREE.Vector3(i * 0.12 - 1.4, 0.1, Math.sin(i * 0.5) * 0.3));
  pts.push(new THREE.Vector3(1.55, 0.35, 0.1));
  part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.08, 10), color, g, 0, 0, 0, { ink: 0.012 });
  part(ball(0.15, 16, 12), color, g, 1.6, 0.4, 0.1, { s: [1.3, 0.8, 1] });
  for (const sz of [-1, 1]) { part(ball(0.045, 8, 6), '#FFFFFF', g, 1.7, 0.5, 0.1 + sz * 0.07, { ink: 0.004 }); part(ball(0.02, 6, 6), COL.ink, g, 1.73, 0.51, 0.1 + sz * 0.08, { ink: 0 }); }
  part(box(0.14, 0.012, 0.03, 0.005), COL.red, g, 1.82, 0.36, 0.1, { ink: 0 });
  return g;
}
// Plant in a water jar with visible roots (no soil).
export function hydroJar(parent, s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g);
  const jar = new THREE.Mesh(cyl(0.3, 0.3, 0.7, 28), glass('#CFF3FF', 0.28)); jar.position.y = 0.35; g.add(jar);
  part(cyl(0.28, 0.28, 0.5, 28), '#6FD0F5', g, 0, 0.26, 0, { op: 0.55, ink: 0, shadow: false });
  for (let i = 0; i < 7; i++) part(cyl(0.008, 0.004, 0.45, 5), '#F5F0DC', g, (hash(i, 1) - 0.5) * 0.25, 0.48, (hash(i, 2) - 0.5) * 0.2, { r: [(hash(i, 3) - 0.5) * 0.5, 0, (hash(i, 4) - 0.5) * 0.5], ink: 0 });
  part(cyl(0.03, 0.03, 0.5, 8), '#4E9A48', g, 0, 0.95, 0);
  for (let i = 0; i < 6; i++) part(ball(0.12, 12, 8), i % 2 ? '#3E9A4A' : '#62AE52', g, Math.cos(i) * 0.15, 1.05 + i * 0.06, Math.sin(i) * 0.15, { s: [1.4, 0.4, 0.8], r: [0, i, 0.3], ink: 0.008 });
  return g;
}
// A gold crown with spikes and gems, ~0.5 wide.
export function crown(parent, gem = COL.pink) {
  const g = new THREE.Group(); parent.add(g);
  part(cyl(0.26, 0.24, 0.16, 28), '#F5C531', g, 0, 0.08, 0, { glow: 0.3 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    part(cone(0.06, 0.18, 8), '#F5C531', g, Math.cos(a) * 0.23, 0.24, Math.sin(a) * 0.23, { glow: 0.3, ink: 0.008 });
    part(ball(0.035, 8, 6), '#FFF3B0', g, Math.cos(a) * 0.23, 0.34, Math.sin(a) * 0.23, { glow: 1, ink: 0 });
  }
  part(ball(0.06, 10, 8), gem, g, 0, 0.08, 0.25, { glow: 0.8, ink: 0.006 });
  return g;
}

// ---- Greece

export function column(parent, x, z, h = 3.2, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
  part(box(0.62, 0.16, 0.62, 0.03), '#F1E6D2', g, 0, 0.08, 0);
  part(cyl(0.22, 0.25, h, 16), '#F4EBDA', g, 0, h / 2 + 0.16, 0);
  part(box(0.62, 0.16, 0.62, 0.03), '#F1E6D2', g, 0, h + 0.24, 0);
  return g;
}
export function temple(parent, x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
  for (let i = 0; i < 3; i++) part(box(7.2 - i * 0.4, 0.2, 3.4 - i * 0.4, 0.03), '#E9DCC4', g, 0, 0.1 + i * 0.2, 0);
  for (let i = 0; i < 6; i++) column(g, -2.8 + i * 1.12, 1.0, 3.2, 1).position.y = 0.6;
  for (let i = 0; i < 6; i++) column(g, -2.8 + i * 1.12, -1.0, 3.2, 1).position.y = 0.6;
  part(box(7.0, 0.35, 2.9, 0.03), '#EDE2CC', g, 0, 4.3, 0);
  const sh = new THREE.Shape(); sh.moveTo(-3.6, 0); sh.lineTo(3.6, 0); sh.lineTo(0, 1.1); sh.closePath();
  const ped = new THREE.ExtrudeGeometry(sh, { depth: 2.9, bevelEnabled: false }); ped.translate(0, 0, -1.45); ped.computeVertexNormals();
  part(ped, '#F1E6D2', g, 0, 4.47, 0, { ink: 0 });
  return g;
}
export function olive(parent, x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
  part(cyl(0.1, 0.16, 1.3, 10), '#7B6450', g, 0, 0.65, 0, { r: [0, 0, 0.12] });
  for (let i = 0; i < 6; i++) part(ball(0.42, 16, 12), i % 2 ? '#8FAE6A' : '#7A9C58', g, Math.cos(i * 1.1) * 0.4 + 0.1, 1.5 + (i % 3) * 0.2, Math.sin(i * 1.1) * 0.35, { s: [1.2, 0.75, 1] });
  return g;
}
export function scroll(parent, w = 0.5) {
  const g = new THREE.Group(); parent.add(g);
  part(box(w, 0.36, 0.01, 0.005), '#F5E6C3', g, 0, 0, 0, { ink: 0.004 });
  for (const s of [-1, 1]) part(cyl(0.035, 0.035, 0.42, 10), '#C9A36A', g, s * w / 2, 0, 0, { ink: 0.006 });
  return g;
}

// ---------------------------------------------------------------- 2D layer

// Rounded pill with text.
function pill(ctx, x, y, text, o = {}) {
  ctx.font = FONT(o.w || 800, o.size || 34);
  const tw = ctx.measureText(text).width, pw = tw + (o.pad || 34) * 2, ph = (o.size || 34) * 1.55;
  const ax = o.align === 'right' ? x - pw : o.align === 'center' ? x - pw / 2 : x;
  ctx.fillStyle = o.bg || 'rgba(20,14,24,0.72)';
  ctx.beginPath(); ctx.roundRect(ax, y - ph / 2, pw, ph, ph / 2); ctx.fill();
  if (o.stroke) { ctx.strokeStyle = o.stroke; ctx.lineWidth = 3; ctx.stroke(); }
  ctx.fillStyle = o.fg || '#FFFFFF'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(text, ax + (o.pad || 34), y + 2);
  return { x: ax, w: pw, h: ph };
}

// Top bar: progress line, series chip, and the five-fact tracker.
// `facts`: [{ at, icon }]; a slot fills (pops) when t passes its `at`.
export function hud(ctx, t, dur, o) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, 0, W, 8);
  const gr = ctx.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, COL.teal); gr.addColorStop(1, COL.pink);
  ctx.fillStyle = gr; ctx.fillRect(0, 0, W * clamp(t / dur), 8);
  const k = o.show ?? 1;
  if (k <= 0) { ctx.restore(); return; }
  ctx.globalAlpha = k;
  pill(ctx, 40, 58, o.chip, { size: 30, bg: 'rgba(255,255,255,0.92)', fg: COL.ink });
  if (o.facts) {
    const n = o.facts.length, r = 30, gap = 74, x0 = W - 52 - (n - 1) * gap;
    const done = o.facts.filter((f) => t >= f.at).length;
    ctx.font = FONT(800, 28); ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 6;
    const label = `बात ${done}/${n}`;
    ctx.strokeText(label, x0 - r - 22, 60); ctx.fillText(label, x0 - r - 22, 60);
    o.facts.forEach((f, i) => {
      const x = x0 + i * gap, kk = pop(clamp((t - f.at) / (8 * F)));
      ctx.fillStyle = 'rgba(20,14,24,0.55)'; ctx.beginPath(); ctx.arc(x, 60, r, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3; ctx.stroke();
      if (kk > 0) {
        ctx.save(); ctx.translate(x, 60); ctx.scale(kk, kk);
        ctx.fillStyle = [COL.teal, COL.pink, COL.yellow, COL.violet, COL.orange][i % 5];
        ctx.beginPath(); ctx.arc(0, 0, r - 4, 0, 7); ctx.fill();
        ctx.fillStyle = COL.ink; ctx.font = FONT(800, 30); ctx.textAlign = 'center'; ctx.fillText(f.icon || String(i + 1), 0, 3);
        ctx.restore();
        // A ring burst on the moment it fills.
        const b = clamp((t - f.at) / 0.4);
        if (b < 1) { ctx.strokeStyle = `rgba(255,255,255,${1 - b})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, 60, r + b * 40, 0, 7); ctx.stroke(); }
      }
    });
  }
  ctx.restore();
}

// Captions: a group of up to `max` words on one line at the bottom; the
// spoken word is yellow and slightly bigger; `keys` words are pink. A speaker
// tag sits above the line in the speaker's colour.
export function captions(ctx, words, beats, speakers, t, o = {}) {
  const max = o.max || 5;
  const i = words.findLastIndex((w) => t >= w.start - 0.03);
  if (i < 0) return;
  if (t > words[i].end + 0.6 && (!words[i + 1] || t < words[i + 1].start - 0.03)) return;
  // Groups never cross a beat or a full stop.
  const beatOf = (j) => beats.findLastIndex((b) => words[j].start >= b.start - 0.01);
  let a = i;
  while (a > 0 && i - a < max - 1 && beatOf(a - 1) === beatOf(i) && !/[।?!.]$/.test(words[a - 1].word)) a--;
  a = i - ((i - a) % max);
  let b = a;
  while (b < words.length - 1 && b - a < max - 1 && beatOf(b + 1) === beatOf(a) && !/[।?!.]$/.test(words[b].word)) b++;
  const bi = beatOf(i), who = speakers[bi];
  const y = o.y || H - 120;
  ctx.save();
  ctx.font = FONT(800, o.size || 62);
  const sp = 18;
  const parts = [];
  for (let j = a; j <= b; j++) parts.push({ j, text: words[j].word.replace(/[।]/g, ''), w: ctx.measureText(words[j].word.replace(/[।]/g, '')).width });
  const total = parts.reduce((s, p) => s + p.w, 0) + sp * (parts.length - 1);
  let x = W / 2 - total / 2;
  const tag = o.tags?.[who];
  if (tag) {
    const k = pop(clamp((t - words[a].start + 0.1) / 0.25));
    ctx.save(); ctx.globalAlpha = k;
    pill(ctx, W / 2 - total / 2, y - 78, tag.name, { size: 26, bg: tag.color, fg: tag.fg || COL.ink, pad: 18 });
    ctx.restore();
  }
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.lineJoin = 'round';
  for (const p of parts) {
    const on = p.j === i, past = p.j < i;
    const appear = clamp((t - words[p.j].start + 0.04) / 0.12);
    if (p.j > i) { x += p.w + sp; continue; }
    const s = on ? 1 + 0.1 * (1 - clamp((t - words[p.j].start) / 0.25)) : 1;
    ctx.save();
    ctx.translate(x + p.w / 2, y); ctx.scale(s * (0.8 + 0.2 * appear), s * (0.8 + 0.2 * appear));
    ctx.globalAlpha = appear;
    ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4;
    ctx.strokeStyle = 'rgba(16,10,18,0.95)'; ctx.lineWidth = 9; ctx.strokeText(p.text, -p.w / 2, 0);
    ctx.shadowColor = 'transparent';
    const key = o.keys && o.keys.some((kw) => p.text.includes(kw));
    ctx.fillStyle = on ? COL.yellow : key ? '#FF7FAE' : past ? '#FFFFFF' : '#FFFFFF';
    ctx.fillText(p.text, -p.w / 2, 0);
    ctx.restore();
    x += p.w + sp;
  }
  ctx.restore();
}

// A term chip: big Hindi word on a coloured card, English below. Pops in at
// `a`, out at `b`. (x, y) is the card centre.
export function termChip(ctx, t, a, b, x, y, hi, en, color = COL.teal, o = {}) {
  const k = pop(clamp((t - a) / (7 * F))) * (1 - win(t, b - 5 * F, b));
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate((o.tilt ?? -0.03) * (1 - k)); ctx.scale(k, k);
  ctx.font = FONT(800, o.size || 78);
  const w1 = ctx.measureText(hi).width; ctx.font = FONT(700, (o.size || 78) * 0.48);
  const w2 = en ? ctx.measureText(en).width : 0;
  const w = Math.max(w1, w2) + 90, h = en ? (o.size || 78) * 2.05 : (o.size || 78) * 1.45;
  ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
  ctx.fillStyle = COL.paper; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 28); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, 16, h, [28, 0, 0, 28]); ctx.fill();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = COL.ink; ctx.font = FONT(800, o.size || 78);
  ctx.fillText(hi, 8, en ? -h * 0.17 : 4);
  if (en) { ctx.fillStyle = color; ctx.font = FONT(700, (o.size || 78) * 0.48); ctx.fillText(en, 8, h * 0.26); }
  ctx.restore();
}

// Title slam: letters-as-a-word scale from 2.2 → 1 with a flash and a shake value returned.
export function titleSlam(ctx, t, a, b, title, sub) {
  if (t < a || t > b) return 0;
  const k = clamp((t - a) / (5 * F));
  const out = win(t, b - 8 * F, b);
  ctx.save();
  ctx.fillStyle = `rgba(10,6,16,${0.55 * (1 - out)})`; ctx.fillRect(0, 0, W, H);
  const flash = Math.max(0, 1 - (t - a - 5 * F) / 0.25);
  if (t > a + 4 * F && flash > 0) { ctx.fillStyle = `rgba(255,255,255,${0.5 * flash})`; ctx.fillRect(0, 0, W, H); }
  ctx.translate(W / 2, H / 2 - 30);
  const s = lerp(2.4, 1, outCubic(k)) * (1 - out * 0.3);
  ctx.scale(s, s); ctx.globalAlpha = k * (1 - out);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.font = FONT(800, 190);
  ctx.strokeStyle = COL.ink; ctx.lineWidth = 26; ctx.strokeText(title, 0, 0);
  const g = ctx.createLinearGradient(0, -90, 0, 90); g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, '#BFF7EC');
  ctx.fillStyle = g; ctx.fillText(title, 0, 0);
  if (sub) {
    const ks = clamp((t - a - 0.35) / 0.25);
    ctx.globalAlpha = ks * (1 - out);
    pill(ctx, 0, 150, sub, { size: 44, bg: COL.pink, fg: '#FFFFFF', align: 'center' });
  }
  ctx.restore();
  return Math.exp(-(t - a - 5 * F) * 8) * (t > a + 5 * F ? 1 : 0);
}

// Quiz card: question at `ask`, a timer ring that runs until `ans`, then the
// right option turns green with a tick. `n`/`of` shows "सवाल n/5".
export function quizCard(ctx, t, q, opts, right, ask, ans, end, n, of, cxo) {
  const k = pop(clamp((t - ask) / (8 * F))) * (1 - win(t, end - 6 * F, end));
  if (k <= 0) return;
  const cx = cxo ?? W - 560, cy = H / 2 - 30, w = 1000, h = 620;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
  ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16;
  ctx.fillStyle = COL.paper; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 36); ctx.fill();
  ctx.shadowColor = 'transparent';
  pill(ctx, -w / 2 + 40, -h / 2 + 56, `सवाल ${n}/${of}`, { size: 30, bg: COL.violet, fg: '#FFFFFF' });
  ctx.fillStyle = COL.ink; ctx.font = FONT(800, 54); ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.font = FONT(800, 50);
  wrap(ctx, q, -w / 2 + 50, -h / 2 + 150, w - 230, 62);
  // Timer ring (top right).
  const tr = clamp((t - ask) / (ans - ask));
  ctx.save(); ctx.translate(w / 2 - 90, -h / 2 + 90);
  ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.beginPath(); ctx.arc(0, 0, 50, 0, 7); ctx.stroke();
  ctx.strokeStyle = t >= ans ? COL.green : tr > 0.75 ? COL.red : COL.orange;
  ctx.beginPath(); ctx.arc(0, 0, 50, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (t >= ans ? 1 : tr)); ctx.stroke();
  ctx.fillStyle = COL.ink; ctx.font = FONT(800, 44); ctx.textAlign = 'center';
  ctx.fillText(t >= ans ? '✓' : String(Math.max(1, Math.ceil((ans - t)))), 0, 4);
  ctx.restore();
  // Options 2x2, popping in one after another.
  opts.forEach((op, i) => {
    const ko = pop(clamp((t - ask - 0.25 - i * 4 * F) / (6 * F)));
    if (ko <= 0) return;
    const ox = -w / 2 + 50 + (i % 2) * (w / 2 - 25), oy = 40 + Math.floor(i / 2) * 130, ow = w / 2 - 75, oh = 104;
    const isR = i === right && t >= ans, dim = t >= ans && i !== right;
    ctx.save(); ctx.translate(ox + ow / 2, oy + oh / 2);
    const bump = isR ? 1 + 0.08 * Math.exp(-(t - ans) * 6) : 1;
    ctx.scale(ko * bump, ko * bump);
    ctx.globalAlpha = dim ? 0.4 : 1;
    ctx.fillStyle = isR ? COL.green : '#FFFFFF'; ctx.strokeStyle = isR ? COL.green : 'rgba(30,21,23,0.18)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(-ow / 2, -oh / 2, ow, oh, 24); ctx.fill(); ctx.stroke();
    ctx.fillStyle = isR ? '#FFFFFF' : COL.violet; ctx.beginPath(); ctx.arc(-ow / 2 + 52, 0, 30, 0, 7); ctx.fill();
    ctx.fillStyle = isR ? COL.green : '#FFFFFF'; ctx.font = FONT(800, 34); ctx.textAlign = 'center';
    ctx.fillText('ABCD'[i], -ow / 2 + 52, 3);
    ctx.fillStyle = isR ? '#FFFFFF' : COL.ink; ctx.font = FONT(700, op.length > 14 ? 32 : 40); ctx.textAlign = 'left';
    ctx.fillText(op, -ow / 2 + 104, 4);
    ctx.restore();
  });
  ctx.restore();
}

function wrap(ctx, text, x, y, maxW, lh) {
  const words = text.split(' ');
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, y); line = w; y += lh; } else line = test;
  }
  ctx.fillText(line, x, y);
}

// Recap board: five numbered cards that fill one by one at `ats`.
export function recap(ctx, t, a, b, items, ats) {
  const k = clamp((t - a) / (8 * F)) * (1 - win(t, b - 6 * F, b));
  if (k <= 0) return;
  ctx.save();
  ctx.globalAlpha = k;
  const x0 = W / 2 - 250, y0 = 190, rowH = 132, w = 1020;
  items.forEach((it, i) => {
    const kk = pop(clamp((t - ats[i]) / (7 * F)));
    if (kk <= 0) return;
    ctx.save(); ctx.translate(x0 + w / 2, y0 + i * rowH + 50); ctx.scale(kk, kk);
    ctx.shadowColor = 'rgba(0,0,0,0.3)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
    ctx.fillStyle = COL.paper; ctx.beginPath(); ctx.roundRect(-w / 2, -52, w, 108, 26); ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = [COL.teal, COL.pink, COL.yellow, COL.violet, COL.orange][i];
    ctx.beginPath(); ctx.arc(-w / 2 + 58, 2, 36, 0, 7); ctx.fill();
    ctx.fillStyle = COL.ink; ctx.font = FONT(800, 42); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(i + 1), -w / 2 + 58, 4);
    ctx.textAlign = 'left'; ctx.font = FONT(800, 44); ctx.fillText(it, -w / 2 + 118, 4);
    ctx.restore();
  });
  ctx.restore();
}

// Next-episode card + follow button.
export function nextCard(ctx, t, a, b, title) {
  const k = pop(clamp((t - a) / (8 * F))) * (1 - win(t, b - 6 * F, b));
  if (k <= 0) return;
  ctx.save(); ctx.translate(W / 2, H / 2 - 40); ctx.scale(k, k);
  pill(ctx, 0, -150, 'अगला भाग', { size: 40, bg: COL.pink, fg: '#FFFFFF', align: 'center' });
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.font = FONT(800, 104); const fs = Math.min(104, 104 * (W - 200) / ctx.measureText(title).width); ctx.font = FONT(800, fs);
  ctx.strokeStyle = COL.ink; ctx.lineWidth = 20; ctx.strokeText(title, 0, -10);
  ctx.fillStyle = '#FFFFFF'; ctx.fillText(title, 0, -10);
  const kb = pop(clamp((t - a - 0.6) / (8 * F)));
  ctx.scale(kb, kb);
  const pulse = 1 + 0.04 * Math.sin(t * 6);
  ctx.scale(pulse, pulse);
  pill(ctx, 0, 150, '+ फ़ॉलो करें', { size: 50, bg: COL.red, fg: '#FFFFFF', align: 'center', pad: 50 });
  ctx.restore();
}

// Sparkle stars around a point (screen space), additive.
export function sparkles(ctx, t, x, y, k, n = 9, r0 = 60) {
  if (k <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const a = i * 0.7 + t * 0.6, r = r0 + 120 * outCubic(k) + 20 * Math.sin(t * 5 + i);
    const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 0.8, s = (10 + 8 * hash(i, 3)) * (0.6 + 0.4 * Math.sin(t * 9 + i * 2)) * (1 - 0.5 * k);
    ctx.fillStyle = 'rgba(255,246,200,0.95)';
    ctx.beginPath(); ctx.moveTo(px, py - s * 2); ctx.lineTo(px + s * 0.4, py); ctx.lineTo(px, py + s * 2); ctx.lineTo(px - s * 0.4, py); ctx.fill();
    ctx.beginPath(); ctx.moveTo(px - s * 2, py); ctx.lineTo(px, py + s * 0.4); ctx.lineTo(px + s * 2, py); ctx.lineTo(px, py - s * 0.4); ctx.fill();
  }
  ctx.restore();
}

// ---------------------------------------------------------------- garden props

export function flower(parent, x, z, color = COL.pink, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
  part(cyl(0.025, 0.03, 0.6, 6), '#4E9A48', g, 0, 0.3, 0, { ink: 0.006 });
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; part(ball(0.09, 10, 8), color, g, Math.cos(a) * 0.1, 0.64, Math.sin(a) * 0.1, { s: [1, 0.5, 1], ink: 0.006 }); }
  part(ball(0.06, 10, 8), COL.yellow, g, 0, 0.66, 0, { ink: 0.006 });
  part(ball(0.08, 8, 6), '#62AE52', g, 0.06, 0.25, 0, { s: [1.4, 0.4, 0.7], r: [0, 0, 0.5], ink: 0.004 });
  return g;
}
export function cloud(parent, x, y, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
  for (const [dx, dy, r] of [[0, 0, 0.8], [0.8, -0.15, 0.6], [-0.8, -0.2, 0.55], [0.35, 0.35, 0.55]]) part(ball(r, 18, 12), '#FFFFFF', g, dx, dy, 0, { lift: 0.25, ink: 0.02, shadow: false });
  return g;
}
// Bird: body, head, beak, two flapping wings. `update(t)` flaps.
export function bird(parent, color = '#4FA3F7', s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g);
  part(ball(0.22, 16, 12), color, g, 0, 0, 0, { s: [1.4, 1, 1] });
  part(ball(0.15, 14, 10), color, g, 0.3, 0.12, 0);
  part(cone(0.05, 0.14, 8), COL.orange, g, 0.47, 0.1, 0, { r: [0, 0, -Math.PI / 2], ink: 0.004 });
  for (const sz of [-1, 1]) { part(ball(0.04, 8, 6), '#FFFFFF', g, 0.38, 0.18, sz * 0.09, { ink: 0.004 }); part(ball(0.02, 6, 6), COL.ink, g, 0.4, 0.18, sz * 0.11, { ink: 0 }); }
  part(cone(0.12, 0.3, 4), color, g, -0.38, 0.05, 0, { r: [0, 0, Math.PI / 2], s: [1, 1, 0.3], ink: 0.006 });
  const wings = [-1, 1].map((sz) => { const w = new THREE.Group(); w.position.set(0, 0.1, sz * 0.12); g.add(w); part(box(0.32, 0.03, 0.5, 0.012), color, w, 0, 0, sz * 0.25, { ink: 0.008 }); return w; });
  g.update = (t) => wings.forEach((w, i) => { w.rotation.x = (i ? 1 : -1) * Math.sin(t * 14) * 0.7; });
  return g;
}
export function butterfly(parent, c1 = COL.violet, s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g);
  part(cyl(0.025, 0.02, 0.26, 6), COL.ink, g, 0, 0, 0, { r: [Math.PI / 2, 0, 0], ink: 0 });
  const wings = [-1, 1].map((sx) => { const w = new THREE.Group(); g.add(w); part(ball(0.13, 12, 8), c1, w, sx * 0.13, 0, -0.03, { s: [1, 0.12, 1.1], ink: 0.006 }); part(ball(0.09, 10, 8), COL.yellow, w, sx * 0.1, 0, 0.1, { s: [1, 0.12, 1], ink: 0.004 }); return w; });
  g.update = (t) => wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * (0.2 + Math.abs(Math.sin(t * 11)) * 1.0); });
  return g;
}

// ---------------------------------------------------------------- documentary 2D

// Classic episode intro: thin lines grow, a small series line, an episode pill,
// then the title wipes in left to right (whole word, no letter splitting).
export function introCard(ctx, t, a, b, ep, title, series) {
  if (t < a || t > b) return;
  const k = win(t, a, a + 0.5), out = win(t, b - 0.5, b);
  ctx.save();
  ctx.globalAlpha = 1 - out;
  const v = ctx.createRadialGradient(W / 2, H / 2, 80, W / 2, H / 2, W * 0.7);
  v.addColorStop(0, 'rgba(12,8,30,0.45)'); v.addColorStop(1, 'rgba(12,8,30,0.85)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  const cy = H / 2 + 10;
  // Lines.
  const lk = outCubic(win(t, a + 0.1, a + 0.9));
  ctx.strokeStyle = 'rgba(255,214,120,0.9)'; ctx.lineWidth = 3;
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(W / 2 + s * 190, cy - 220); ctx.lineTo(W / 2 + s * (190 + 450 * lk), cy - 220); ctx.stroke(); ctx.beginPath(); ctx.moveTo(W / 2 - s * 40, cy + 165); ctx.lineTo(W / 2 - s * (40 + 600 * lk), cy + 165); ctx.stroke(); }
  // Series line.
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.globalAlpha = (1 - out) * win(t, a + 0.2, a + 0.7);
  ctx.fillStyle = '#FFE3A0'; ctx.font = FONT(700, 36); ctx.fillText(series, W / 2, cy - 220);
  // Episode pill.
  const kp = pop(clamp((t - a - 0.5) / (8 * F)));
  if (kp > 0) { ctx.save(); ctx.translate(W / 2, cy - 140); ctx.scale(kp, kp); ctx.globalAlpha = 1 - out; pill(ctx, 0, 0, ep, { size: 40, bg: COL.pink, fg: '#FFFFFF', align: 'center', pad: 36 }); ctx.restore(); }
  // Title wipe.
  const kt = outCubic(win(t, a + 0.9, a + 1.6));
  ctx.globalAlpha = 1 - out;
  ctx.font = FONT(800, 170);
  // Long titles shrink to fit the frame.
  const fsz = Math.min(170, 170 * (W - 240) / ctx.measureText(title).width);
  ctx.font = FONT(800, fsz);
  const tw = ctx.measureText(title).width;
  ctx.save();
  ctx.beginPath(); ctx.rect(W / 2 - tw / 2 - 20, cy - 70, (tw + 40) * kt, 230); ctx.clip();
  ctx.shadowColor = 'rgba(255,200,90,0.7)'; ctx.shadowBlur = 40;
  const g = ctx.createLinearGradient(0, cy - 60, 0, cy + 90); g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, '#FFE3A0');
  ctx.fillStyle = g; ctx.fillText(title, W / 2, cy + 50);
  ctx.restore();
  // A light sweep across the title.
  const sw = win(t, a + 1.7, a + 2.5);
  if (sw > 0 && sw < 1) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const x = W / 2 - tw / 2 + (tw + 200) * sw - 100;
    const lg = ctx.createLinearGradient(x - 80, 0, x + 80, 0); lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(0.5, 'rgba(255,255,255,0.45)'); lg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = lg; ctx.fillRect(x - 80, cy - 60, 160, 220); ctx.restore();
  }
  ctx.restore();
}

// The "आज के 5 पॉइंट" checklist. points: [{ q, a, at }] (at = moment it is clear).
// mode: 'big' centre panel, 'side' panel on the right; `k` 0..1 slides it in/out;
// `focus` highlights one row (recap).
export function checklist(ctx, t, points, k, o = {}) {
  if (k <= 0) return;
  const big = o.mode === 'big';
  const w = big ? 1100 : 760, rowH = big ? 118 : 104, h = 120 + rowH * points.length;
  const x = big ? W / 2 - w / 2 : W - w - 60 + (1 - outCubic(k)) * (w + 120), y = big ? H / 2 - h / 2 + 20 : 150;
  ctx.save();
  if (big) ctx.globalAlpha = k;
  ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 14;
  ctx.fillStyle = 'rgba(255,250,240,0.97)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 34); ctx.fill();
  ctx.shadowColor = 'transparent';
  const hg = ctx.createLinearGradient(x, 0, x + w, 0); hg.addColorStop(0, COL.teal); hg.addColorStop(1, COL.violet);
  ctx.fillStyle = hg; ctx.beginPath(); ctx.roundRect(x, y, w, 92, [34, 34, 0, 0]); ctx.fill();
  const done = points.filter((p) => t >= p.at).length;
  ctx.fillStyle = '#FFFFFF'; ctx.font = FONT(800, big ? 50 : 42); ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('आज के 5 पॉइंट', x + 40, y + 48);
  ctx.textAlign = 'right'; ctx.font = FONT(800, big ? 40 : 34); ctx.fillText(`${done}/5 क्लियर`, x + w - 36, y + 48);
  points.forEach((p, i) => {
    const ry = y + 92 + 14 + i * rowH, appear = o.appear ? pop(clamp((t - o.appear[i]) / (7 * F))) : 1;
    if (appear <= 0) return;
    const clear = t >= p.at, kc = pop(clamp((t - p.at) / (8 * F)));
    ctx.save(); ctx.translate(x + 40, ry + rowH / 2 - 6); ctx.scale(1, appear);
    if (o.focus === i) { ctx.fillStyle = 'rgba(255,210,63,0.35)'; ctx.beginPath(); ctx.roundRect(-20, -rowH / 2 + 4, w - 40, rowH - 8, 20); ctx.fill(); }
    const col = [COL.teal, COL.pink, COL.orange, COL.violet, COL.green][i];
    ctx.fillStyle = clear ? col : 'rgba(30,21,23,0.1)'; ctx.beginPath(); ctx.arc(34, 0, 34, 0, 7); ctx.fill();
    ctx.fillStyle = clear ? '#FFFFFF' : 'rgba(30,21,23,0.45)'; ctx.font = FONT(800, 38); ctx.textAlign = 'center';
    if (!clear) ctx.fillText(String(i + 1), 34, 3);
    else if (kc > 0) { ctx.save(); ctx.translate(34, 0); ctx.scale(kc, kc); ctx.fillText('✓', 0, 3); ctx.restore(); }
    ctx.textAlign = 'left';
    ctx.fillStyle = clear ? COL.ink : 'rgba(30,21,23,0.55)'; ctx.font = FONT(800, big ? 42 : 36);
    ctx.fillText(p.q, 94, clear && p.a ? -16 : 2);
    if (clear && p.a) { ctx.fillStyle = col; ctx.font = FONT(800, big ? 34 : 29); ctx.fillText(p.a, 94, 26); }
    // Burst ring at the tick moment.
    const bk = clamp((t - p.at) / 0.45);
    if (bk > 0 && bk < 1) { ctx.strokeStyle = `rgba(45,194,107,${1 - bk})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(34, 0, 34 + bk * 50, 0, 7); ctx.stroke(); }
    ctx.restore();
  });
  ctx.restore();
}

// A small name tag that follows a speaking character (screen point p).
export function speakerTag(ctx, t, a, b, p, name, sub, color) {
  const k = pop(clamp((t - a) / (6 * F))) * (1 - win(t, b - 5 * F, b));
  if (k <= 0) return;
  ctx.save(); ctx.translate(p.x, p.y - 40); ctx.scale(k, k);
  ctx.font = FONT(800, 40); const w1 = ctx.measureText(name).width; ctx.font = FONT(700, 26); const w2 = sub ? ctx.measureText(sub).width : 0;
  const w = Math.max(w1, w2) + 56, h = sub ? 96 : 64;
  ctx.shadowColor = 'rgba(0,0,0,0.3)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(-w / 2, -h, w, h, 22); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(14, 0); ctx.lineTo(0, 18); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = FONT(800, 40); ctx.fillText(name, 0, sub ? -h + 34 : -h / 2 + 2);
  if (sub) { ctx.font = FONT(700, 26); ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fillText(sub, 0, -26); }
  ctx.restore();
}

// ---------------------------------------------------------------- Ep 2 props (branches of biology)

// A wooden bee box (apiary hive) with frames on top.
export function hiveBox(parent, x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
  part(box(0.9, 0.3, 0.7, 0.03), '#8A5A36', g, 0, 0.15, 0);
  for (let i = 0; i < 2; i++) part(box(0.8, 0.32, 0.62, 0.03), i ? '#F2C14E' : '#E9A23B', g, 0, 0.47 + i * 0.33, 0);
  part(box(0.95, 0.08, 0.75, 0.03), '#B4413A', g, 0, 1.02, 0);
  part(box(0.3, 0.04, 0.02, 0.01), '#2A1C14', g, 0, 0.4, 0.32, { ink: 0 });
  return g;
}
// Silkworm: a soft segmented caterpillar on a leaf.
export function silkworm(parent, s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g);
  const segs = [];
  for (let i = 0; i < 6; i++) segs.push(part(ball(0.09 - i * 0.006, 12, 10), '#F3F0E2', g, -i * 0.12, 0.09, 0, { ink: 0.008 }));
  for (const sz of [-1, 1]) part(ball(0.022, 6, 6), COL.ink, g, 0.06, 0.13, sz * 0.05, { ink: 0 });
  g.update = (t) => segs.forEach((m, i) => { m.position.y = 0.09 + Math.max(0, Math.sin(t * 4 - i * 0.9)) * 0.05; });
  return g;
}
export function cocoon(parent, x, y, z, s = 1) { return part(ball(0.12, 14, 10), '#FFF8E8', parent, x, y, z, { s: [s, s * 1.5, s], ink: 0.008 }); }
// A bright saree drying on a line between two poles.
export function sareeLine(parent, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  for (const sx of [-1.4, 1.4]) part(cyl(0.04, 0.05, 2.2, 8), '#7A5034', g, sx, 1.1, 0);
  part(cyl(0.01, 0.01, 2.8, 4), '#5A4030', g, 0, 2.1, 0, { r: [0, 0, Math.PI / 2], ink: 0 });
  const tex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#E0306A'; c.fillRect(0, 0, w, h); c.fillStyle = '#F5C531'; c.fillRect(0, h - 50, w, 30); for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(30 + (i % 4) * 60, 40 + Math.floor(i / 4) * 70, 10, 0, 7); c.fill(); } });
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.3, 12, 1), new THREE.MeshToonMaterial({ map: tex, side: THREE.DoubleSide }));
  cloth.position.set(0, 1.45, 0); g.add(cloth);
  g.update = (t) => { const p = cloth.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 2 + t * 2) * 0.06); p.needsUpdate = true; };
  return g;
}
// Ant: reuse the cold-open ant; lizard: flat body, four legs, long tail.
export function lizard(parent, s = 1, color = '#7BC043') {
  const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g);
  part(ball(0.18, 14, 10), color, g, 0, 0.1, 0, { s: [1.8, 0.5, 0.9] });
  part(ball(0.12, 12, 10), color, g, 0.36, 0.12, 0, { s: [1.4, 0.7, 1] });
  part(cone(0.07, 0.6, 8), color, g, -0.55, 0.08, 0, { r: [0, 0, Math.PI / 2] });
  for (const [x, z] of [[0.18, 1], [0.18, -1], [-0.16, 1], [-0.16, -1]]) part(cyl(0.025, 0.02, 0.18, 6), color, g, x, 0.05, z * 0.16, { r: [z * 1.0, 0, 0], ink: 0.004 });
  for (const sz of [-1, 1]) { part(ball(0.035, 8, 6), '#FFFFFF', g, 0.42, 0.18, sz * 0.06, { ink: 0.004 }); part(ball(0.018, 6, 6), COL.ink, g, 0.45, 0.19, sz * 0.07, { ink: 0 }); }
  return g;
}
export function mushroom(parent, x, z, s = 1, cap = '#E8443A') {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
  part(cyl(0.08, 0.1, 0.35, 12), '#F6EEDC', g, 0, 0.17, 0);
  part(new THREE.SphereGeometry(0.28, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), cap, g, 0, 0.32, 0, { s: [1, 0.75, 1] });
  for (let i = 0; i < 5; i++) part(ball(0.035, 6, 6), '#FFFFFF', g, Math.cos(i * 1.3) * 0.16, 0.48 - (i % 2) * 0.05, Math.sin(i * 1.3) * 0.16, { ink: 0 });
  return g;
}
export function fruit(parent, x, y, z, kind = 'apple', s = 1) {
  const c = { apple: '#E23B3B', pomegranate: '#B8243A', mango: '#FFB020', banana: '#FFE14D' }[kind];
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
  part(ball(0.16, 14, 10), c, g, 0, 0, 0, { s: kind === 'mango' ? [0.9, 1.2, 0.8] : [1, 0.92, 1] });
  if (kind === 'pomegranate') part(cone(0.06, 0.08, 6), c, g, 0, 0.16, 0, { ink: 0.004 });
  else part(cyl(0.012, 0.012, 0.08, 4), '#5A3A22', g, 0, 0.17, 0, { ink: 0 });
  return g;
}
export function logPile(parent, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 3 - r; i++) part(cyl(0.16, 0.16, 1.4, 14), '#9A6A44', g, (i - (2 - r) / 2) * 0.34, 0.16 + r * 0.29, 0, { r: [Math.PI / 2, 0, 0], ink: 0.01 });
  return g;
}
export function fence(parent, x, z, n = 6, rot = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; parent.add(g);
  for (let i = 0; i < n; i++) part(box(0.1, 0.7, 0.06, 0.02), '#FFFFFF', g, i * 0.4, 0.35, 0, { ink: 0.006 });
  for (const y of [0.25, 0.55]) part(box(n * 0.4, 0.06, 0.04, 0.01), '#FFFFFF', g, (n - 1) * 0.2, y, 0.03, { ink: 0.004 });
  return g;
}
// Magnifying glass: the "logy = study" sign, hovering over what is studied.
export function magnifier(parent, s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g);
  part(new THREE.TorusGeometry(0.42, 0.06, 12, 40), '#2F3A56', g, 0, 0, 0, { ink: 0.01 });
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.4, 32), glass('#CFF3FF', 0.25)); g.add(lens);
  part(cyl(0.05, 0.06, 0.6, 10), '#C9733A', g, 0.42, -0.42, 0, { r: [0, 0, Math.PI / 4], ink: 0.01 });
  return g;
}
// A golden key (the episode's "चाबी").
export function key3d(parent, s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g);
  part(new THREE.TorusGeometry(0.3, 0.08, 12, 32), '#F5C531', g, -0.55, 0, 0, { glow: 0.4, ink: 0.01 });
  part(cyl(0.06, 0.06, 1.0, 12), '#F5C531', g, 0.2, 0, 0, { r: [0, 0, Math.PI / 2], glow: 0.4, ink: 0.01 });
  for (const x of [0.5, 0.66]) part(box(0.08, 0.22, 0.08, 0.02), '#F5C531', g, x, -0.12, 0, { glow: 0.4, ink: 0.008 });
  return g;
}
// Hydroponic rack: two pipes with plants and water.
export function hydroRack(parent, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  for (const sx of [-1.2, 1.2]) part(box(0.08, 1.4, 0.08, 0.02), '#E9EEF6', g, sx, 0.7, 0);
  for (const y of [0.6, 1.25]) {
    part(cyl(0.14, 0.14, 2.6, 16), '#FFFFFF', g, 0, y, 0, { r: [0, 0, Math.PI / 2] });
    for (let i = 0; i < 5; i++) {
      part(cyl(0.07, 0.06, 0.1, 10), '#3E4C70', g, -1 + i * 0.5, y + 0.14, 0, { ink: 0.004 });
      for (let k = 0; k < 4; k++) part(ball(0.08, 8, 6), k % 2 ? '#5BB45A' : '#3E9A4A', g, -1 + i * 0.5 + Math.cos(k * 1.6) * 0.07, y + 0.26 + k * 0.03, Math.sin(k * 1.6) * 0.07, { s: [1.3, 0.5, 0.8], ink: 0.004 });
    }
  }
  return g;
}
export function peaPod(parent, s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g);
  part(ball(0.3, 16, 10), '#6CC04A', g, 0, 0, 0, { s: [2.4, 0.55, 0.9] });
  for (let i = 0; i < 4; i++) part(ball(0.12, 12, 10), '#9BE15D', g, -0.45 + i * 0.3, 0.12, 0, { glow: 0.2, ink: 0.006 });
  return g;
}
export function ship(parent, s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g);
  part(box(1.8, 0.4, 0.6, 0.15), '#8A5A36', g, 0, 0.2, 0);
  for (const x of [-0.4, 0.4]) { part(cyl(0.03, 0.03, 1.4, 6), '#5A3A22', g, x, 1.0, 0); part(box(0.6, 0.6, 0.02, 0.01), '#F4EEDF', g, x, 1.1, 0.04, { ink: 0.006 }); }
  return g;
}
// A tree whose branches carry round signs. signs: [{ en, hi, color }]; `show(i, k)` pops sign i.
export function branchTree(parent, x, z, signs, o = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  part(cyl(0.45, 0.7, 3.2, 16), '#8A5A36', g, 0, 1.6, 0);
  // A wide canopy behind three rows of six signs, each on its own branch.
  part(ball(3, 28, 18), '#4FAE4E', g, 0, 4.2, -1.4, { s: [2.0, 1.15, 0.8] });
  const items = [];
  signs.forEach((sg, i) => {
    const row = Math.floor(i / 6), col = i % 6;
    const ex = (col - 2.5) * 2.2, ey = 2.2 + row * 1.35;
    const from = new THREE.Vector3(Math.sign(ex) * 0.3, ey - 0.5, 0.2), end = new THREE.Vector3(ex, ey, 1.5);
    const dir = end.clone().sub(from), len = dir.length(); dir.normalize();
    const br = part(cyl(0.06, 0.12, len, 8), '#7A4E30', g, 0, 0, 0, { ink: 0.01 });
    br.position.copy(from).addScaledVector(dir, len / 2); br.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    const leaf = part(ball(0.3, 12, 8), i % 2 ? '#5BB45A' : '#3E9A4A', g, end.x, end.y + 0.35, end.z - 0.1, { ink: 0.01 });
    const tex = canvasTex(420, 220, (c, w, h) => {
      c.fillStyle = '#FFF8EC'; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 40); c.fill();
      c.fillStyle = sg.color; c.fillRect(4, 4, w - 8, 18);
      c.fillStyle = COL.ink; c.font = FONT(800, 54); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(sg.en, w / 2, 90);
      c.fillStyle = sg.color; c.font = FONT(800, 46); c.fillText(sg.hi, w / 2, 160);
    });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 1.02), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }));
    sign.position.copy(end).add(new THREE.Vector3(0, -0.1, 0.45)); g.add(sign);
    items.push({ sign, leaf, br });
  });
  g.show = (i, k, cam) => {
    const it = items[i];
    it.sign.visible = k > 0.01; it.sign.scale.setScalar(Math.max(0.01, pop(k)));
    if (cam) it.sign.quaternion.copy(cam.quaternion);
    it.leaf.scale.setScalar(0.6 + 0.4 * pop(k));
  };
  return g;
}

// ---------------------------------------------------------------- Ep 2 motion graphics

// A word tile that splits into prefix + ending, each with its Hindi meaning.
// kind: 'logy' (study, teal) or 'culture' (rearing/farming, orange) or 'other'.
export function wordSplit(ctx, t, a, b, pre, suf, preHi, sufHi, kind, o = {}) {
  const kIn = pop(clamp((t - a) / (7 * F))) * (1 - win(t, b - 6 * F, b));
  if (kIn <= 0) return;
  const split = outBack(clamp((t - a - (o.splitAt ?? 0.55)) / (9 * F)));
  const cx = o.x ?? W / 2, cy = o.y ?? 190;
  const sc = kind === 'logy' ? COL.teal : kind === 'culture' ? COL.orange : COL.violet;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(kIn, kIn);
  ctx.font = FONT(800, 96); const pw = ctx.measureText(pre).width, sw = ctx.measureText(suf).width;
  const gap = 30 + 90 * split;
  const tile = (txt, x, w, color, fg) => {
    ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x, -64, w, 128, 26); ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = fg; ctx.font = FONT(800, 96); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, x + w / 2, 6);
  };
  const W1 = pw + 60, W2 = sw + 60, total = W1 + W2 + gap;
  tile(pre, -total / 2, W1, '#FFF8EC', COL.ink);
  tile(suf, -total / 2 + W1 + gap, W2, sc, '#FFFFFF');
  if (split > 0.05) {
    ctx.globalAlpha = clamp(split);
    ctx.font = FONT(800, 50); ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = 'rgba(16,10,18,0.9)'; ctx.lineWidth = 10; ctx.lineJoin = 'round';
    ctx.strokeText(preHi, -total / 2 + W1 / 2, 112); ctx.fillText(preHi, -total / 2 + W1 / 2, 112);
    ctx.fillStyle = kind === 'logy' ? '#9FFFEF' : kind === 'culture' ? '#FFD39A' : '#D9CCFF';
    ctx.strokeText(sufHi, -total / 2 + W1 + gap + W2 / 2, 112); ctx.fillText(sufHi, -total / 2 + W1 + gap + W2 / 2, 112);
    ctx.fillStyle = '#FFFFFF'; ctx.font = FONT(800, 70); ctx.strokeText('+', -total / 2 + W1 + gap / 2, 6); ctx.fillText('+', -total / 2 + W1 + gap / 2, 6);
  }
  ctx.restore();
  // The memory trick pops in under it.
  if (o.hook) {
    const kh = pop(clamp((t - (o.hookAt ?? a + 1.2)) / (7 * F))) * (1 - win(t, b - 6 * F, b));
    if (kh > 0) { ctx.save(); ctx.translate(cx, cy + 205); ctx.scale(kh, kh); pill(ctx, 0, 0, o.hook, { size: 40, bg: COL.yellow, fg: COL.ink, align: 'center', pad: 30 }); ctx.restore(); }
  }
}

// "A vs B" trap card: two halves that slam together.
export function vsCard(ctx, t, a, b, left, right) {
  const k = clamp((t - a) / (8 * F)), out = win(t, b - 6 * F, b);
  if (k <= 0 || out >= 1) return;
  const e = outBack(k);
  ctx.save(); ctx.globalAlpha = 1 - out;
  const cy = H / 2 - 40, w = 700, h = 330;
  [[left, -1, COL.orange], [right, 1, COL.teal]].forEach(([s, side, col]) => {
    const x = W / 2 + side * (w / 2 + 30) + side * (1 - e) * 700;
    ctx.save(); ctx.translate(x, cy);
    ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    ctx.fillStyle = COL.paper; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 34); ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, 80, [34, 34, 0, 0]); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.font = FONT(800, 44); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s.tag, 0, -h / 2 + 42);
    ctx.fillStyle = COL.ink; ctx.font = FONT(800, 72); ctx.fillText(s.en, 0, 10);
    ctx.fillStyle = col; ctx.font = FONT(800, 50); ctx.fillText(s.hi, 0, 100);
    ctx.restore();
  });
  const kv = pop(clamp((t - a - 6 * F) / (6 * F)));
  ctx.save(); ctx.translate(W / 2, cy); ctx.scale(kv, kv);
  ctx.fillStyle = COL.red; ctx.beginPath(); ctx.arc(0, 0, 62, 0, 7); ctx.fill();
  ctx.fillStyle = '#FFFFFF'; ctx.font = FONT(800, 56); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('VS', 0, 4);
  ctx.restore();
  ctx.restore();
}

// Recap board: two columns (culture | logy) of chips that light up in order.
export function branchBoard(ctx, t, a, b, cols, ats) {
  const k = win(t, a, a + 0.4) * (1 - win(t, b - 0.4, b));
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha = k;
  ctx.fillStyle = 'rgba(12,8,30,0.55)'; ctx.fillRect(0, 0, W, H);
  cols.forEach((col, ci) => {
    const x0 = ci === 0 ? 120 : 760, w = ci === 0 ? 560 : 1040;
    const n = col.items.length, perCol = ci === 0 ? n : Math.ceil(n / 2);
    ctx.fillStyle = col.color; ctx.beginPath(); ctx.roundRect(x0, 130, w, 80, 24); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.font = FONT(800, 46); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(col.title, x0 + 30, 172);
    col.items.forEach((it, i) => {
      const at = ats[ci][i], kk = pop(clamp((t - at) / (6 * F)));
      if (kk <= 0) return;
      const cx = x0 + (ci === 0 ? 0 : (i >= perCol ? w / 2 + 10 : 0)), cy = 250 + (i % perCol) * 108;
      ctx.save(); ctx.translate(cx + (ci === 0 ? w : w / 2 - 10) / 2, cy + 46); ctx.scale(kk, kk);
      const ww = ci === 0 ? w : w / 2 - 10;
      ctx.fillStyle = COL.paper; ctx.beginPath(); ctx.roundRect(-ww / 2, -44, ww, 92, 20); ctx.fill();
      ctx.fillStyle = COL.ink; ctx.font = FONT(800, 40); ctx.textAlign = 'left'; ctx.fillText(it.en, -ww / 2 + 22, 4);
      ctx.fillStyle = col.color; ctx.textAlign = 'right'; ctx.font = FONT(800, 38); ctx.fillText(it.hi, ww / 2 - 22, 4);
      ctx.restore();
    });
  });
  ctx.restore();
}

// ---------------------------------------------------------------- Ep 3 props (pioneers of biology)

// Giraffe with a neck that can stretch: `g.setNeck(k)` 0..1 grows the neck.
export function giraffe(parent, s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g);
  const spots = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#F2C14E'; c.fillRect(0, 0, w, h); c.fillStyle = '#B5722E'; for (let i = 0; i < 26; i++) { c.beginPath(); c.ellipse(hash(i, 1) * w, hash(i, 2) * h, 12 + hash(i, 3) * 12, 9 + hash(i, 4) * 10, hash(i, 5) * 3, 0, 7); c.fill(); } });
  const skin = toon('#FFFFFF', { map: spots });
  part(ball(0.6, 20, 14), '#FFFFFF', g, 0, 1.75, 0, { s: [1.5, 0.85, 0.8], material: skin });
  for (const [x, z] of [[0.6, 0.25], [0.6, -0.25], [-0.6, 0.25], [-0.6, -0.25]]) part(cyl(0.07, 0.06, 1.45, 8), '#F2C14E', g, x, 0.73, z, { ink: 0.008 });
  const neck = new THREE.Group(); neck.position.set(0.75, 2.0, 0); neck.rotation.z = -0.25; g.add(neck);
  const nm = part(cyl(0.15, 0.22, 1.0, 12), '#FFFFFF', neck, 0, 0.5, 0, { material: skin });
  const head = new THREE.Group(); neck.add(head);
  part(ball(0.28, 14, 10), '#F2C14E', head, 0.16, 0.05, 0, { s: [1.6, 0.9, 0.9] });
  for (const sz of [-1, 1]) { part(cyl(0.025, 0.025, 0.16, 6), '#8A5A36', head, -0.02, 0.24, sz * 0.07, { ink: 0.004 }); part(ball(0.04, 8, 6), '#FFFFFF', head, 0.12, 0.1, sz * 0.14, { ink: 0.004 }); part(ball(0.02, 6, 6), COL.ink, head, 0.14, 0.1, sz * 0.17, { ink: 0 }); }
  g.setNeck = (k) => { const L = 1.3 + 1.7 * k; nm.scale.y = L; nm.position.y = 0.5 * L; head.position.y = L + 0.1; };
  g.setNeck(0);
  return g;
}
// A cell model cut open: wall shell, cytoplasm, a nucleus and some organelles.
export function cellModel(parent, s = 1, wall = '#8FD16A') {
  const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g);
  part(new THREE.SphereGeometry(1, 32, 20, 0, Math.PI * 1.5), wall, g, 0, 0, 0, { s: [1.3, 1, 1], ink: 0.02, material: toon(wall, { op: 1 }) }).material.side = THREE.DoubleSide;
  part(ball(0.92, 28, 18), '#C9F2B0', g, 0, 0, 0, { s: [1.28, 0.97, 0.97], op: 0.55, ink: 0, shadow: false });
  part(ball(0.32, 20, 14), '#8A5CC8', g, 0.25, 0.05, 0.25, { glow: 0.2, ink: 0.01 });
  part(ball(0.12, 12, 10), '#5A3A9A', g, 0.3, 0.1, 0.42, { ink: 0.006 });
  for (let i = 0; i < 8; i++) part(ball(0.07 + hash(i, 1) * 0.05, 10, 8), ['#FF8A2A', '#FF6FA5', '#38E0B0'][i % 3], g, (hash(i, 2) - 0.5) * 1.6, (hash(i, 3) - 0.5) * 1.2, (hash(i, 4) - 0.2) * 0.8, { s: [1.6, 0.7, 0.8], ink: 0.004 });
  return g;
}
// A wobbling blob of protoplasm in a glass dish. `update(t)`.
export function protoBlob(parent, s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g);
  part(cyl(0.9, 0.8, 0.25, 32), '#E6F7FF', g, 0, 0.12, 0, { op: 0.45, ink: 0.01 });
  const blob = part(ball(0.6, 24, 16), '#9BE15D', g, 0, 0.45, 0, { glow: 0.25, op: 0.85, ink: 0.012 });
  const dots = [0, 1, 2, 3, 4].map((i) => part(ball(0.06, 8, 6), '#FFFFFF', g, 0, 0.5, 0, { glow: 0.6, ink: 0 }));
  g.update = (t) => {
    blob.scale.set(1.15 + 0.08 * Math.sin(t * 3), 0.7 + 0.06 * Math.sin(t * 3 + 1.5), 1.05 + 0.07 * Math.cos(t * 2.4));
    dots.forEach((d, i) => d.position.set(Math.cos(t * 0.8 + i * 1.3) * 0.35, 0.45 + Math.sin(t * 1.1 + i) * 0.12, Math.sin(t * 0.8 + i * 1.3) * 0.3));
  };
  return g;
}
// A glass jar with fruit flies buzzing inside. `update(t)`.
export function flyJar(parent, s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g);
  const jar = new THREE.Mesh(cyl(0.45, 0.45, 1.1, 24), glass('#E6F7FF', 0.25)); jar.position.y = 0.55; g.add(jar);
  part(cyl(0.48, 0.48, 0.08, 24), '#C9733A', g, 0, 1.13, 0, { ink: 0.006 });
  part(ball(0.18, 10, 8), '#FFB020', g, 0, 0.12, 0, { s: [1.4, 0.5, 1.4], ink: 0.004 });
  const flies = Array.from({ length: 9 }, () => {
    const f = new THREE.Group(); g.add(f);
    part(ball(0.035, 8, 6), '#3A2A1A', f, 0, 0, 0, { s: [1.5, 1, 1], ink: 0 });
    part(ball(0.012, 6, 6), '#E23B3B', f, 0.04, 0.01, 0, { ink: 0 });
    for (const sz of [-1, 1]) part(ball(0.04, 6, 4), '#FFFFFF', f, -0.01, 0.025, sz * 0.03, { s: [1, 0.2, 0.6], op: 0.7, ink: 0 });
    return f;
  });
  g.update = (t) => flies.forEach((f, i) => { const a = t * (1.5 + hash(i, 1)) + i; f.position.set(Math.cos(a) * 0.3 * hash(i, 2) + 0.05, 0.3 + ((t * 0.3 + hash(i, 3)) % 1) * 0.7, Math.sin(a * 1.3) * 0.28); f.rotation.y = -a; });
  return g;
}
// A pea plant: stem, leaves, white flowers and pods. tall=false makes it a dwarf.
export function peaPlant(parent, x, z, tall = true, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
  const h = tall ? 1.6 : 0.6;
  part(cyl(0.03, 0.04, h, 6), '#4E9A48', g, 0, h / 2, 0, { ink: 0.006 });
  for (let i = 0; i < (tall ? 6 : 3); i++) {
    const y = 0.2 + i * (h - 0.2) / (tall ? 6 : 3), sd = i % 2 ? 1 : -1;
    part(ball(0.1, 8, 6), '#62AE52', g, sd * 0.12, y, 0, { s: [1.4, 0.4, 0.9], ink: 0.004 });
    if (i % 2 === 0) part(ball(0.06, 8, 6), '#FFFFFF', g, -sd * 0.08, y + 0.05, 0.05, { ink: 0.004 });
    else part(ball(0.06, 8, 6), '#7ACB55', g, -sd * 0.1, y - 0.05, 0.04, { s: [2.2, 0.8, 0.8], ink: 0.004 });
  }
  return g;
}
// A wall plaque for a museum exhibit: big Hindi line + small English line.
export function plaque(parent, x, y, z, hi, en, color = COL.teal, w = 3.4) {
  const tex = canvasTex(1024, 340, (c, cw, ch) => {
    c.fillStyle = '#FFF8EC'; c.beginPath(); c.roundRect(0, 0, cw, ch, 40); c.fill();
    c.fillStyle = color; c.beginPath(); c.roundRect(0, 0, cw, 44, [40, 40, 0, 0]); c.fill();
    c.fillStyle = COL.ink; c.font = FONT(800, 112); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(hi, cw / 2, 165);
    c.fillStyle = color; c.font = FONT(800, 64); c.fillText(en, cw / 2, 275);
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 340 / 1024), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  m.position.set(x, y, z); parent.add(m);
  return m;
}

// Recap: discoveries on the left, pioneers on the right, a line joins each pair on its word.
export function matchBoard(ctx, t, a, b, pairs, ats) {
  const k = win(t, a, a + 0.4) * (1 - win(t, b - 0.4, b));
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha = k;
  ctx.fillStyle = 'rgba(12,8,30,0.6)'; ctx.fillRect(0, 0, W, H);
  ctx.font = FONT(800, 44); ctx.textBaseline = 'middle';
  ctx.fillStyle = COL.yellow; ctx.textAlign = 'center';
  ctx.fillText('सिद्धान्त / नियम', 470, 140); ctx.fillText('प्रवर्तक', 1450, 140);
  const rowH = 94;
  pairs.forEach((p, i) => {
    const y = 205 + i * rowH, on = t >= ats[i] - 0.1, kk = pop(clamp((t - ats[i] + 0.1) / (7 * F)));
    const col = p.color;
    ctx.globalAlpha = k * (on ? 1 : 0.45);
    ctx.fillStyle = COL.paper; ctx.beginPath(); ctx.roundRect(120, y - 38, 700, 76, 18); ctx.fill();
    ctx.fillStyle = col; ctx.fillRect(120, y - 38, 12, 76);
    ctx.fillStyle = COL.ink; ctx.font = FONT(800, 38); ctx.textAlign = 'left'; ctx.fillText(p.what, 150, y + 2);
    if (kk > 0) {
      ctx.globalAlpha = k;
      ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(820, y); ctx.lineTo(820 + 280 * kk, y); ctx.stroke();
      ctx.save(); ctx.translate(1450, y); ctx.scale(kk, kk);
      ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(-350, -38, 700, 76, 18); ctx.fill();
      ctx.fillStyle = '#FFFFFF'; ctx.font = FONT(800, 40); ctx.textAlign = 'center'; ctx.fillText(p.who, 0, 2);
      ctx.restore();
    }
  });
  ctx.restore();
}
