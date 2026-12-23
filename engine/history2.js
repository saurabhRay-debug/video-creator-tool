// History series v2 kit: paper question cards (handwritten Kalam on ruled
// paper), the navigator's time-watch era dial, the answer note, a time
// portal, birds, camels, elephants and an army for "action" shots.
// Like every engine file, a frame depends only on `t`.
import * as THREE from 'three';
import { clamp, hash, outBack, outCubic, win } from './core.js';
import { W, H } from './diorama.js';
import { toonMat as M } from './toon.js';

export const PEN = (w, s) => `${w} ${s}px "Kalam", "Baloo 2", sans-serif`;
export const BALOO = (w, s) => `${w} ${s}px "Baloo 2", "Noto Sans Devanagari", sans-serif`;
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };

// Ruled paper sheet with a red margin, a strip of tape and a soft shadow.
function paper(c, x, y, w, h, t, seed = 1) {
  c.save();
  c.shadowColor = 'rgba(0,0,0,0.45)'; c.shadowBlur = 40; c.shadowOffsetY = 18;
  c.fillStyle = '#FBF6E9';
  c.beginPath();
  // Slightly wavy bottom edge, like a torn notebook page.
  c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w, y + h);
  for (let i = 0; i <= 24; i++) c.lineTo(x + w - (w * i) / 24, y + h + (hash(i, seed) - 0.5) * 10);
  c.closePath(); c.fill();
  c.shadowColor = 'transparent';
  c.save(); c.clip();
  const g = c.createLinearGradient(x, y, x, y + h); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(180,150,100,0.12)');
  c.fillStyle = g; c.fillRect(x, y, w, h + 10);
  c.strokeStyle = 'rgba(70,120,200,0.22)'; c.lineWidth = 2;
  for (let ly = y + 110; ly < y + h; ly += 58) { c.beginPath(); c.moveTo(x, ly); c.lineTo(x + w, ly); c.stroke(); }
  c.strokeStyle = 'rgba(220,60,60,0.45)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 90, y); c.lineTo(x + 90, y + h + 10); c.stroke();
  c.restore();
  c.save(); c.translate(x + w / 2, y - 6); c.rotate(-0.04);
  c.fillStyle = 'rgba(240,220,160,0.75)'; c.fillRect(-90, -18, 180, 40);
  c.restore();
  c.restore();
}

// A question on paper: label, question, 2x2 options with checkboxes. Modes:
// curiosity ("सोचिए!" then a "चलो, जानते हैं!" stamp at `go`) or quiz (a pencil
// countdown ring, then a red tick + highlighter on the answer at `reveal`).
export function paperQuestion(ctx, t, o) {
  const { at, out } = o;
  const k = win(t, at, at + 0.5) * (1 - win(t, out - 0.35, out));
  if (k <= 0) return;
  const s = outCubic(clamp(k));
  const w = 1380, h = o.options ? 600 : 330;
  ctx.save();
  ctx.globalAlpha = clamp(k * 1.4);
  if (o.mini) {
    // Lakshmi's notebook page: slides in at the side, no dimming, the scene keeps playing.
    ctx.translate(W * 0.745 + (1 - s) * 700, H * 0.4); ctx.rotate(0.035 + (1 - s) * 0.2); ctx.scale(0.62, 0.62);
  } else {
    ctx.fillStyle = `rgba(8,4,8,${0.42 * clamp(k)})`; ctx.fillRect(0, 0, W, H);
    ctx.translate(W / 2, H * 0.45 + (1 - s) * 700); ctx.rotate((1 - s) * 0.18 - 0.015);
  }
  paper(ctx, -w / 2, -h / 2, w, h, t, o.seed || 3);
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#C62828'; ctx.font = PEN(700, 44); ctx.textAlign = 'left';
  ctx.fillText(o.label || 'सोचिए!', -w / 2 + 120, -h / 2 + 62);
  ctx.fillStyle = '#1E2A55'; ctx.font = PEN(700, 56); ctx.textAlign = 'left';
  wrap(ctx, o.q, -w / 2 + 120, -h / 2 + 150, w - 220, 62);
  const rv = o.reveal != null ? win(t, o.reveal, o.reveal + 0.35) : 0;
  if (o.options) o.options.forEach((op, i) => {
    const ok = o.answers ? o.answers.includes(i) : i === o.answer;
    const x = -w / 2 + 130 + (i % 2) * 610, y = -h / 2 + 320 + Math.floor(i / 2) * 120;
    const ok2 = ok && rv > 0;
    const ak = win(t, (o.optAt?.[i] ?? at + 0.2 + i * 0.12), (o.optAt?.[i] ?? at + 0.2 + i * 0.12) + 0.25);
    if (ak <= 0) return;
    ctx.save(); ctx.globalAlpha *= ak; ctx.translate(x, y);
    if (ok2) { ctx.fillStyle = 'rgba(255,230,60,0.6)'; ctx.fillRect(-14, -36, 560 * clamp(rv * 1.5), 72); }
    ctx.strokeStyle = '#1E2A55'; ctx.lineWidth = 4; ctx.strokeRect(0, -26, 52, 52);
    ctx.fillStyle = rv > 0 && !ok ? 'rgba(30,42,85,0.35)' : '#1E2A55'; ctx.font = PEN(700, 48);
    ctx.fillText(`${'ABCD'[i]}. ${op}`, 76, 2);
    if (ok2) { // red tick in the box
      ctx.strokeStyle = '#D32F2F'; ctx.lineWidth = 9; ctx.lineCap = 'round';
      const p = clamp(rv * 1.4);
      ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(6 + 16 * Math.min(1, p * 2), 18 * Math.min(1, p * 2));
      if (p > 0.5) ctx.lineTo(22 + 44 * (p - 0.5) * 2, 18 - 58 * (p - 0.5) * 2);
      ctx.stroke();
    }
    ctx.restore();
  });
  // Curiosity: the "चलो, जानते हैं!" stamp.
  if (o.go != null) {
    const gk = win(t, o.go, o.go + 0.25);
    if (gk > 0) {
      ctx.save(); ctx.translate(w / 2 - 250, h / 2 - 70); ctx.rotate(-0.12); const ss = 1.6 - 0.6 * outBack(gk); ctx.scale(ss, ss); ctx.globalAlpha *= gk;
      ctx.strokeStyle = '#2E7D32'; ctx.lineWidth = 6; rr(ctx, -210, -48, 420, 96, 14); ctx.stroke();
      ctx.fillStyle = '#2E7D32'; ctx.font = PEN(700, 52); ctx.textAlign = 'center'; ctx.fillText('चलो, जानते हैं!', 0, 4);
      ctx.restore();
    }
  }
  // Quiz: pencil countdown ring.
  if (o.timerFrom != null && o.reveal != null && t < o.reveal + 0.3) {
    const p = clamp((t - o.timerFrom) / (o.reveal - o.timerFrom));
    ctx.save(); ctx.translate(w / 2 - 100, -h / 2 + 80);
    ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(30,42,85,0.15)'; ctx.beginPath(); ctx.arc(0, 0, 46, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = p > 0.7 ? '#D32F2F' : '#1E2A55'; ctx.beginPath(); ctx.arc(0, 0, 46, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - p)); ctx.stroke();
    ctx.fillStyle = '#1E2A55'; ctx.font = PEN(700, 46); ctx.textAlign = 'center'; ctx.fillText(String(Math.max(0, Math.ceil(o.reveal - t))), 0, 4);
    ctx.restore();
  }
  ctx.restore();
}

function wrap(ctx, text, x, y, maxW, lh) {
  const words = String(text).split(' ');
  let line = '', yy = y;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, yy); line = w; yy += lh; } else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
}

// A small sticky note with the answer to a curiosity question.
export function answerNote(ctx, t, at, out, text, o = {}) {
  const k = win(t, at, at + 0.35) * (1 - win(t, out - 0.3, out));
  if (k <= 0) return;
  const s = outBack(clamp(k));
  ctx.save(); ctx.translate(o.x ?? W - 330, o.y ?? H * 0.3); ctx.rotate(0.05); ctx.scale(s, s);
  ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
  ctx.fillStyle = '#FFF176'; ctx.fillRect(-250, -110, 500, 220);
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#C62828'; ctx.font = PEN(700, 38); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(o.label || 'जवाब ✓', 0, -58);
  ctx.fillStyle = '#1E2A55'; ctx.font = PEN(700, 54); ctx.fillText(text, 0, 22);
  ctx.restore();
}

// The navigator's time-watch: a glowing dial with the current era.
export function eraWatch(ctx, t, era, at = 0) {
  if (!era) return;
  const k = win(t, at, at + 0.4);
  ctx.save(); ctx.translate(W - 190, 150); ctx.scale(0.85 + 0.15 * outBack(k), 0.85 + 0.15 * outBack(k));
  ctx.fillStyle = 'rgba(10,20,30,0.75)'; ctx.beginPath(); ctx.arc(0, 0, 92, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#4FE3FF'; ctx.lineWidth = 5; ctx.shadowColor = '#4FE3FF'; ctx.shadowBlur = 20;
  ctx.beginPath(); ctx.arc(0, 0, 92, 0, Math.PI * 2); ctx.stroke();
  ctx.shadowBlur = 0; ctx.lineWidth = 3;
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 78, Math.sin(a) * 78); ctx.lineTo(Math.cos(a) * 88, Math.sin(a) * 88); ctx.stroke(); }
  const a = -Math.PI / 2 + t * 1.5 + (1 - k) * 8;
  ctx.strokeStyle = '#FFE08A'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 60, Math.sin(a) * 60); ctx.stroke();
  ctx.fillStyle = '#4FE3FF'; ctx.font = BALOO(700, 20); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('TIME-WATCH', 0, -34);
  ctx.fillStyle = '#FFFFFF'; ctx.font = BALOO(800, era.length > 10 ? 24 : 30); ctx.fillText(era, 0, 30);
  ctx.restore();
}

// ---------------------------------------------------------------- 3D props

// Swirling time portal ring (k 0..1 opens it).
export function portal(color = '#4FE3FF') {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.14, 16, 64), M(color, { em: 1.6 }));
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1.55, 64), new THREE.MeshBasicMaterial({ color: '#BFF6FF', transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  const swirl = new THREE.Mesh(new THREE.RingGeometry(0.3, 1.5, 64, 1, 0, Math.PI * 1.4), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  const light = new THREE.PointLight(color, 0, 12, 1.5);
  g.add(ring, disc, swirl, light);
  g.userData.set = (t, k) => { g.visible = k > 0; const s = Math.max(0.001, outBack(clamp(k))); g.scale.setScalar(s); swirl.rotation.z = -t * 4; disc.material.opacity = 0.35 + 0.2 * Math.sin(t * 6); light.intensity = 25 * k; };
  return g;
}

// A flock of flapping birds crossing the sky.
export function birds(n = 8, o = {}) {
  const g = new THREE.Group();
  const m = M(o.color || '#2A1A20');
  const list = Array.from({ length: n }, (_, i) => {
    const b = new THREE.Group();
    const wl = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.04, 0.18), m); wl.position.x = -0.3;
    const wr = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.04, 0.18), m); wr.position.x = 0.3;
    const pl = new THREE.Group(); pl.add(wl); const pr = new THREE.Group(); pr.add(wr);
    b.add(pl, pr, new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), m));
    g.add(b); return { b, pl, pr, i };
  });
  g.userData.update = (t) => list.forEach(({ b, pl, pr, i }) => {
    const sp = o.speed ?? 2.2, span = o.span ?? 60;
    const x = ((t * sp + hash(i, 1) * span) % span) - span / 2;
    b.position.set(x, (o.y ?? 10) + Math.sin(t * 1.3 + i) * 0.6 + hash(i, 2) * 3, (o.z ?? -10) + hash(i, 3) * 4);
    const f = Math.sin(t * 9 + i * 1.7) * 0.6; pl.rotation.z = f; pr.rotation.z = -f;
  });
  return g;
}

export function camel(color = '#C9A06A') {
  const g = new THREE.Group(); const m = M(color, { rough: 0.85 });
  const add = (geo, x, y, z, s, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); if (s) o.scale.set(...s); o.rotation.z = rz; o.castShadow = true; g.add(o); return o; };
  add(new THREE.SphereGeometry(1, 20, 14), 0, 2.0, 0, [1.1, 0.55, 0.5]);
  add(new THREE.SphereGeometry(1, 20, 14), -0.1, 2.55, 0, [0.45, 0.45, 0.4]);
  for (const [x, z] of [[-0.7, -0.25], [-0.7, 0.25], [0.7, -0.25], [0.7, 0.25]]) add(new THREE.CapsuleGeometry(0.1, 1.5, 6, 10), x, 0.9, z);
  add(new THREE.CapsuleGeometry(0.14, 0.9, 6, 10), 1.25, 2.6, 0, null, -0.6);
  add(new THREE.SphereGeometry(1, 16, 12), 1.6, 3.05, 0, [0.35, 0.2, 0.2]);
  g.userData.legs = g.children.slice(2, 6);
  return g;
}

export function elephant(color = '#8A8A92') {
  const g = new THREE.Group(); const m = M(color, { rough: 0.8 });
  const add = (geo, x, y, z, s, mat = m) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); if (s) o.scale.set(...s); o.castShadow = true; g.add(o); return o; };
  add(new THREE.SphereGeometry(1, 24, 18), 0, 2.2, 0, [1.5, 1.0, 0.95]);
  add(new THREE.SphereGeometry(0.8, 20, 16), 1.5, 2.6, 0);
  for (const sz of [-1, 1]) add(new THREE.SphereGeometry(1, 16, 12), 1.2, 2.7, sz * 0.75, [0.15, 0.6, 0.5]);
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(2.1, 2.4, 0), new THREE.Vector3(2.5, 1.7, 0), new THREE.Vector3(2.45, 0.9, 0), new THREE.Vector3(2.7, 0.6, 0)]), 20, 0.18, 10), m); trunk.castShadow = true; g.add(trunk);
  for (const sz of [-1, 1]) { const tk = add(new THREE.ConeGeometry(0.08, 0.7, 10), 2.1, 2.05, sz * 0.35, null, M('#F2EEE6')); tk.rotation.z = -2.2; }
  const legs = [[-0.8, -0.45], [-0.8, 0.45], [0.8, -0.45], [0.8, 0.45]].map(([x, z]) => add(new THREE.CylinderGeometry(0.3, 0.33, 1.6, 14), x, 0.8, z));
  add(new THREE.BoxGeometry(1.6, 0.12, 1.6), 0, 3.15, 0, null, M('#8E2420', { rough: 0.8 }));
  g.userData.legs = legs; g.userData.trunk = trunk;
  return g;
}

// A marching army: soldiers (toon pawns) in rows, made once and moved together.
export function army(makeSoldier, rows = 3, cols = 6, gap = 1.6) {
  const g = new THREE.Group(), men = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const s = makeSoldier(r * cols + c); s.position.set(c * gap - (cols - 1) * gap / 2, 0, r * gap); s.scale.setScalar(0.8); g.add(s); men.push(s);
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.2, 6), M('#6B4423')); sp.position.set(0.45, 1.8, 0); s.add(sp);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.3, 8), M('#C9CED6', { metal: 0.7 })); tip.position.set(0.45, 3.5, 0); s.add(tip);
  }
  g.userData.update = (t, walk = 1) => men.forEach((m, i) => m.userData.update(t + i * 0.07, { walk, lift: [0.1, 0.35], fwd: [0, 0.2], mood: 'serious' }));
  return g;
}

// The glowing relay baton that carries the country's name.
export function baton() {
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.0, 16), M('#F5C75D', { metal: 0.6, rough: 0.25, em: 0.6 }));
  b.rotation.z = Math.PI / 2; g.add(b);
  const l = new THREE.PointLight('#FFD27A', 10, 6, 1.5); g.add(l);
  return g;
}
