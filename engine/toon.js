// 3D cartoon characters for the history series (v2, "feature-animation" look).
// Smooth lathe-built bodies (no toy segments), tapered limbs with hidden joints,
// hands with fingers, an expressive head (jaw, nose bridge, big glossy eyes with
// lashes, crease and brows, shaped lips), sculpted hair, and clothes with folds.
// Skin uses a soft physical material with sheen so it reads warm, not plastic.
// Origin between the feet, about 3.4 units tall.
//
//   const p = toon({ skin, top, lower: 'dhoti'|'pants'|'robe'|'skirt', ... });
//   p.userData.update(t, { talk, lift:[l,r], fwd:[l,r], bend:[l,r], wave, waveArm,
//                          look, nod, mood: 'happy'|'shock'|'serious'|'calm', walk, hop, lids });
// Like every engine file, a frame depends only on `t`.
import * as THREE from 'three';
import { clamp, hash } from './core.js';

const cache = new Map();
function M(color, o = {}) {
  const key = `${color}|${o.rough ?? 0.6}|${o.metal ?? 0}|${o.em ?? 0}|${o.cc ?? 0}|${o.op ?? 1}|${o.skin ? 1 : 0}|${o.side || ''}`;
  if (!cache.has(key)) {
    let m;
    if (o.skin) m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.5, sheen: 0.6, sheenRoughness: 0.5, sheenColor: new THREE.Color('#FFC8A8'), clearcoat: 0.08, clearcoatRoughness: 0.6 });
    else if (o.cc) m = new THREE.MeshPhysicalMaterial({ color, roughness: o.rough ?? 0.12, clearcoat: o.cc, clearcoatRoughness: 0.05 });
    else if (o.cloth) m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.85, sheen: 0.8, sheenRoughness: 0.7, sheenColor: new THREE.Color('#FFFFFF') });
    else m = new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? 0.6, metalness: o.metal ?? 0, emissive: o.em ? color : '#000000', emissiveIntensity: o.em ?? 0, transparent: (o.op ?? 1) < 1, opacity: o.op ?? 1 });
    if (o.side === 'double') m.side = THREE.DoubleSide;
    cache.set(key, m);
  }
  return cache.get(key);
}
export const toonMat = M;
const C = (c) => M(c, { cloth: true, side: 'double' });

const geo = {};
const G = (k, f) => (geo[k] ??= f());
const sphere = (r = 1, w = 32, h = 22) => G(`s${r}|${w}|${h}`, () => new THREE.SphereGeometry(r, w, h));
const capsule = (r, l) => G(`c${r}|${l}`, () => new THREE.CapsuleGeometry(r, l, 10, 18));
const cyl = (a, b, h, seg = 28, open = false) => G(`y${a}|${b}|${h}|${seg}|${open}`, () => new THREE.CylinderGeometry(a, b, h, seg, 4, open));
// Lathe from [r, y] pairs; `folds` adds vertical cloth ripples, `flat` squashes depth.
function lathe(key, pts, o = {}) {
  return G(`L${key}`, () => {
    const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), o.seg ?? 48);
    if (o.folds) {
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), z = p.getZ(i), y = p.getY(i), a = Math.atan2(z, x);
        const k = 1 + o.folds * Math.sin(a * (o.n ?? 14)) * (o.grow ? clamp((o.grow - y) / o.grow) : 1);
        p.setX(i, x * k); p.setZ(i, z * k);
      }
    }
    g.computeVertexNormals();
    return g;
  });
}
function mesh(g, m, parent, x = 0, y = 0, z = 0, s) {
  const o = new THREE.Mesh(g, m);
  o.position.set(x, y, z);
  if (s) Array.isArray(s) ? o.scale.set(...s) : o.scale.setScalar(s);
  o.castShadow = true; o.receiveShadow = true;
  parent.add(o);
  return o;
}
const grp = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };

let checkTex = null;
function checks() {
  if (checkTex) return checkTex;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d');
  x.fillStyle = '#C62828'; x.fillRect(0, 0, 64, 64);
  x.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 64; i += 16) { x.fillRect(i, 0, 5, 64); x.fillRect(0, i, 64, 5); }
  checkTex = new THREE.CanvasTexture(c); checkTex.colorSpace = THREE.SRGBColorSpace;
  checkTex.wrapS = checkTex.wrapT = THREE.RepeatWrapping; checkTex.repeat.set(3, 3);
  return checkTex;
}

// A tapered limb segment from (0,0) down to (0,-len), radii r0 → r1.
const limb = (r0, r1, len) => G(`limb${r0}|${r1}|${len}`, () => { const g = new THREE.CylinderGeometry(r0, r1, len, 20, 3); g.translate(0, -len / 2, 0); return g; });

export function toon(o = {}) {
  const root = new THREE.Group();
  const fem = !!o.female || !!o.lashes;
  const skin = M(o.skin || '#D49A6A', { skin: true });
  const skinD = M(new THREE.Color(o.skin || '#D49A6A').multiplyScalar(0.82).getStyle(), { skin: true });
  const top = o.top ? C(o.top) : skin;
  const low = C(o.low || '#E8DFCC');
  const dark = M('#1B120D', { rough: 0.7 });
  const hairM = M(o.hair || '#1B120D', { rough: 0.55 });
  const body = grp(root);
  const W = o.wide ?? 1;

  // ---- legs (tapered, swing when walking)
  const legs = [-1, 1].map((sx) => {
    const L = grp(body, sx * 0.15, 1.04, 0);
    const legM = o.lower === 'pants' || o.lower === 'robe' || o.lower === 'skirt' ? low : skin;
    mesh(limb(0.14, 0.1, 0.55), legM, L, 0, 0, 0);
    mesh(sphere(0.105), legM, L, 0, -0.55, 0);
    mesh(limb(0.105, 0.075, 0.42), legM, L, 0, -0.55, 0);
    const shoe = M(o.shoe || '#5A3420', { rough: 0.5 });
    mesh(sphere(1), shoe, L, 0, -0.99, 0.08, [0.13, 0.08, 0.24]);
    mesh(sphere(1), shoe, L, 0, -1.0, 0.0, [0.12, 0.05, 0.16]);
    return L;
  });
  // ---- lower garment (lathe with folds)
  if (o.lower === 'dhoti' || !o.lower) {
    mesh(lathe(`dhoti${W}`, [[0.33 * W, 1.18], [0.38 * W, 1.0], [0.41 * W, 0.78], [0.38 * W, 0.58], [0.3 * W, 0.5]], { folds: 0.05, n: 16 }), low, body);
    if (o.patka) mesh(G('patka', () => { const g = new THREE.PlaneGeometry(0.17, 0.62, 1, 6); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getY(i) * 9) * 0.015); g.computeVertexNormals(); return g; }), C(o.patka), body, 0, 0.8, 0.41 * W);
  } else if (o.lower === 'robe') {
    mesh(lathe(`robe${W}`, [[0.34 * W, 1.2], [0.4 * W, 0.95], [0.48 * W, 0.4], [0.53 * W, 0.08], [0.5 * W, 0.04]], { folds: 0.045, n: 18, grow: 1.2 }), low, body);
  } else if (o.lower === 'skirt') {
    mesh(lathe('skirt', [[0.3, 1.2], [0.36, 1.0], [0.5, 0.55], [0.62, 0.12], [0.6, 0.08]], { folds: 0.07, n: 20, grow: 1.2 }), low, body);
    if (o.hem) mesh(G('hem', () => new THREE.TorusGeometry(0.62, 0.03, 8, 48)), M(o.hem, { metal: 0.5, rough: 0.3 }), body, 0, 0.12, 0).rotation.x = Math.PI / 2;
  } else if (o.lower === 'pants') {
    mesh(lathe(`pants${W}`, [[0.33 * W, 1.2], [0.36 * W, 1.02], [0.3 * W, 0.92]]), low, body);
  }

  // ---- torso: one smooth lathe (hips → waist → chest → shoulders → neck)
  const torso = grp(body, 0, 1.12, 0);
  const prof = fem
    ? [[0.001, -0.02], [0.32, 0.0], [0.27, 0.28], [0.35, 0.55], [0.36, 0.72], [0.3, 0.86], [0.14, 0.97], [0.1, 1.02]]
    : [[0.001, -0.02], [0.34 * W, 0.0], [0.34 * W, 0.26], [0.42 * W, 0.56], [0.44, 0.74], [0.36, 0.9], [0.15, 0.99], [0.11, 1.04]];
  const chestG = lathe(`torso${fem}${W}`, prof);
  const chest = mesh(chestG, top, torso, 0, 0, 0, [1, 1, 0.78]);
  if (o.top && !o.noCollar) mesh(G('collar', () => new THREE.TorusGeometry(0.135, 0.025, 8, 28)), top, torso, 0, 0.97, 0.02, [1, 1, 0.8]).rotation.x = Math.PI / 2 - 0.25;
  if (o.top && o.buttons !== false && !fem) for (let i = 0; i < 3; i++) mesh(sphere(0.018), M('#E5C77A', { metal: 0.6, rough: 0.3 }), torso, 0, 0.85 - i * 0.12, 0.31 - i * 0.012);
  if (o.topLong) mesh(lathe(`kurta${fem}${W}`, [[0.35 * W, 0.05], [0.4 * W, -0.25], [0.45 * W, -0.62], [0.44 * W, -0.66]], { folds: 0.04, n: 16 }), top, torso, 0, 0, 0, [1, 1, 0.86]);
  if (o.sash) mesh(G('sash', () => new THREE.TorusGeometry(0.35, 0.05, 10, 40)), M(o.sash, { metal: 0.35, rough: 0.4 }), torso, 0, 0.04, 0, [W, 1, 0.8]).rotation.x = Math.PI / 2;
  if (o.dupatta) {
    // A draped sash from the right shoulder across the chest to the left hip.
    const d = mesh(capsule(0.06, 0.95), C(o.dupatta), torso, 0.02, 0.48, 0.26, [1, 1, 0.45]); d.rotation.set(0.12, 0, -0.62);
    const d2 = mesh(capsule(0.06, 0.6), C(o.dupatta), torso, 0.25, 0.55, -0.22, [1, 1, 0.45]); d2.rotation.set(-0.1, 0, 0.25);
  }
  if (o.gamchha) {
    const gm = new THREE.MeshStandardMaterial({ map: checks(), roughness: 0.85 });
    mesh(G('gam', () => new THREE.TorusGeometry(0.17, 0.055, 10, 24)), gm, torso, 0, 0.98, 0, [1.3, 1, 1.05]).rotation.x = Math.PI / 2;
    mesh(G('gam2', () => new THREE.BoxGeometry(0.17, 0.62, 0.04)), gm, torso, 0.15, 0.7, 0.3).rotation.z = 0.15;
  }
  if (o.janeu) mesh(G('jan', () => new THREE.TorusGeometry(0.42, 0.01, 6, 48)), M('#F5F0E6'), torso, 0, 0.5, 0, [1, 1.25, 0.8]).rotation.set(0, 0, 0.75);
  if (o.beads) mesh(G('beads', () => new THREE.TorusGeometry(0.17, 0.03, 8, 24)), M(o.beads, { rough: 0.35 }), torso, 0, 0.9, 0.15, [1.1, 1, 1]).rotation.x = 1.25;
  if (o.satchel) {
    mesh(G('sat', () => new THREE.BoxGeometry(0.4, 0.32, 0.13)), M('#7A4A2A', { rough: 0.6 }), torso, -0.27, 0.05, 0.28).rotation.z = 0.1;
    mesh(G('strap', () => new THREE.TorusGeometry(0.45, 0.02, 6, 30)), M('#5A3A22'), torso, 0, 0.5, 0, [0.95, 1.2, 0.8]).rotation.set(0, 0, -0.7);
  }
  if (o.collar) for (const sx of [-1, 1]) mesh(G('band', () => new THREE.BoxGeometry(0.07, 0.17, 0.03)), M('#FFFFFF'), torso, sx * 0.04, 0.92, 0.25);

  // ---- neck + head
  mesh(limb(0.095, 0.11, 0.2), skin, torso, 0, 1.17, 0);
  const head = grp(torso, 0, fem ? 1.04 : 1.1, 0);
  const HR = 0.44;
  mesh(sphere(HR, 40, 30), skin, head, 0, 0.52, 0, [1, 1.04, 0.96]);
  mesh(sphere(1, 32, 22), skin, head, 0, 0.3, 0.07, [fem ? 0.3 : 0.34, 0.24, 0.32]);            // jaw/cheeks
  for (const sx of [-1, 1]) {
    mesh(sphere(1), skin, head, sx * 0.43, 0.48, 0, [0.07, 0.11, 0.05]);                        // ears
    mesh(sphere(1), skinD, head, sx * 0.44, 0.48, 0.02, [0.035, 0.06, 0.03]);
  }
  // Nose: bridge + rounded tip + nostrils.
  const noseM = M(o.nose || o.skin || '#D49A6A', { skin: true });
  mesh(capsule(0.035, 0.1), noseM, head, 0, 0.5, 0.42).rotation.x = 0.35;
  mesh(sphere(1), noseM, head, 0, 0.42, 0.46, [0.06, 0.05, 0.055]);
  for (const sx of [-1, 1]) mesh(sphere(1), noseM, head, sx * 0.04, 0.41, 0.44, [0.03, 0.025, 0.03]);
  // Eyes.
  const sclera = M('#FBF7F0', { cc: 1, rough: 0.1 }), irisM = M(o.eye || '#4A2A14', { cc: 1, rough: 0.12 }), ringM = M('#2A160A', { cc: 1 }), pupilM = M('#0A0604', { cc: 1 }), glintM = M('#FFFFFF', { em: 1.2 });
  const lashM = M(o.lashColor || '#140C08', { rough: 0.6 });
  const eyes = [-1, 1].map((sx) => {
    const e = grp(head, sx * 0.155, 0.56, 0.36);
    e.scale.setScalar(0.88 * (o.eyeScale ?? 1));
    mesh(sphere(0.105), sclera, e, 0, 0, 0, [1, 1.12, 0.72]);
    const iris = grp(e, 0, -0.005, 0.06);
    mesh(sphere(0.068), ringM, iris, 0, 0, 0, [1, 1.05, 0.45]);
    mesh(sphere(0.058), irisM, iris, 0, 0, 0.004, [1, 1.05, 0.45]);
    mesh(sphere(0.03), pupilM, iris, 0, 0, 0.016, [1, 1, 0.5]);
    mesh(sphere(0.016), glintM, iris, -0.022, 0.026, 0.03);
    mesh(sphere(0.007), glintM, iris, 0.02, -0.018, 0.03);
    const lid = grp(e, 0, 0.12, 0.0);
    mesh(sphere(0.118), skin, lid, 0, -0.12, 0.004, [1, 1.12, 0.78]);
    lid.scale.y = 0.02;
    // Upper lash line and a crease above it.
    const lash = mesh(G(`lash${fem}`, () => new THREE.TorusGeometry(0.1, fem ? 0.014 : 0.009, 6, 20, Math.PI)), lashM, e, 0, 0.015, 0.02, [1, 0.95, 1]);
    lash.rotation.z = 0;
    if (fem) for (const k of [-1, 1]) mesh(capsule(0.006, 0.035), lashM, e, sx * k > 0 ? 0.095 : -0.095, 0.075, 0.03).rotation.z = (sx * k > 0 ? -0.9 : 0.9);
    mesh(G('crease', () => new THREE.TorusGeometry(0.11, 0.004, 4, 20, Math.PI * 0.8)), skinD, e, 0, 0.04, 0.0).rotation.z = Math.PI * 0.1;
    const brow = grp(head, sx * 0.16, 0.73, 0.4);
    const bw = mesh(capsule(o.thinBrow || fem ? 0.017 : 0.026, 0.13), M(o.browColor || o.hair || '#1B120D'), brow, 0, 0, 0);
    bw.rotation.z = Math.PI / 2 + sx * 0.12; bw.scale.set(1, 1, 0.7);
    return { e, iris, lid, brow, sx };
  });
  // Mouth: lips, an open mouth with teeth and tongue.
  const mouth = grp(head, 0, 0.29, 0.4);
  const lipM = M(o.lip || (fem ? '#B5505A' : '#8A4A3A'), { rough: 0.4 });
  const smile = mesh(G('smile', () => new THREE.TorusGeometry(0.075, 0.016, 8, 24, Math.PI)), lipM, mouth, 0, 0.025, 0.01);
  smile.rotation.z = Math.PI;
  const upper = mesh(capsule(0.014, 0.08), lipM, mouth, 0, 0.03, 0.012); upper.rotation.z = Math.PI / 2;
  const open = mesh(sphere(1), M('#3A0E0C', { rough: 0.6 }), mouth, 0, 0, 0, [0.08, 0.05, 0.04]);
  const teeth = mesh(sphere(1), M('#FFFFFF', { rough: 0.3 }), mouth, 0, 0.022, 0.018, [0.06, 0.016, 0.02]);
  const tongue = mesh(sphere(1), M(o.tongue || '#D9667A'), mouth, 0, -0.025, 0.015, [0.05, 0.025, 0.02]);
  if (o.blush !== false) for (const sx of [-1, 1]) mesh(sphere(1), M('#F08A80', { op: 0.32 }), head, sx * 0.27, 0.36, 0.33, [0.08, 0.045, 0.03]).castShadow = false;
  // Hair: a sculpted cap with a front swoop and side volume.
  if (o.hairStyle !== 'bald') {
    const cap = mesh(G('hairc', () => new THREE.SphereGeometry(0.47, 36, 20, 0, Math.PI * 2, 0, 1.2)), hairM, head, 0, 0.55, -0.03);
    cap.rotation.x = -0.32;
    mesh(sphere(1), hairM, head, -0.12, 0.9, 0.22, [0.26, 0.11, 0.18]).rotation.z = 0.35;        // front swoop
    for (const sx of [-1, 1]) mesh(sphere(1), hairM, head, sx * 0.38, 0.62, -0.05, [0.1, 0.2, 0.22]); // sides
    if (!fem) for (const sx of [-1, 1]) mesh(capsule(0.025, 0.08), hairM, head, sx * 0.41, 0.46, 0.08);  // sideburns
  }
  if (o.braid) { for (let i = 0; i < 8; i++) mesh(sphere(0.075 - i * 0.004), hairM, head, 0.18 + i * 0.012, 0.32 - i * 0.13, -0.33 - i * 0.01, [1, 1.15, 1]); mesh(sphere(0.05), M('#E0457B'), head, 0.27, -0.75, -0.42); }
  if (o.bun) mesh(sphere(o.bunR ?? 0.18), hairM, head, 0, 1.02, -0.14);
  if (o.shikha) mesh(capsule(0.028, 0.2), hairM, head, 0, 1.0, -0.2).rotation.x = -0.7;
  if (o.mustache) for (const sx of [-1, 1]) { const m2 = mesh(capsule(0.032, 0.11), M(o.mustache), head, sx * 0.07, 0.355, 0.44, [1, 1, 0.8]); m2.rotation.z = sx * (Math.PI / 2 - 0.4); }
  if (o.beard) {
    const bl = o.beardLen ?? 0;
    mesh(sphere(1, 28, 20), M(o.beard, { rough: 0.85 }), head, 0, 0.18 - bl * 0.35, 0.22, [0.34, 0.2 + bl, 0.26]).rotation.x = 0.3;
    for (const sx of [-1, 1]) mesh(sphere(1), M(o.beard, { rough: 0.85 }), head, sx * 0.3, 0.33, 0.12, [0.1, 0.16, 0.14]);
  }
  if (o.bindi) mesh(sphere(0.022), M(o.bindi, { em: 0.25 }), head, 0, 0.68, 0.43);
  if (o.tilak) mesh(capsule(0.014, 0.1), M(o.tilak, { em: 0.25 }), head, 0, 0.74, 0.42);
  if (o.earrings) for (const sx of [-1, 1]) mesh(G('ring', () => new THREE.TorusGeometry(0.045, 0.011, 6, 18)), M('#F5C75D', { metal: 0.8, rough: 0.25 }), head, sx * 0.44, 0.36, 0.02);
  if (o.turban) {
    const tc = C(o.turban);
    for (let i = 0; i < 4; i++) mesh(G(`tb${i}`, () => new THREE.TorusGeometry(0.4 - i * 0.07, 0.1, 12, 32)), tc, head, 0, 0.86 + i * 0.09, -0.03, [1, 1, 0.95]).rotation.x = Math.PI / 2 - 0.15;
    mesh(sphere(0.2), tc, head, 0, 1.16, -0.05);
    if (o.jewel) mesh(sphere(0.065), M(o.jewel, { metal: 0.5, rough: 0.2, em: 0.3 }), head, 0, 0.94, 0.43);
    if (o.plume) mesh(capsule(0.028, 0.32), M(o.plume), head, 0.06, 1.26, 0.28).rotation.z = -0.3;
  }
  if (o.crown) {
    const cm = M(o.crown, { metal: 0.8, rough: 0.22 });
    mesh(cyl(0.42, 0.38, 0.26, 32, true), cm, head, 0, 0.96, -0.02).material.side = THREE.DoubleSide;
    for (let i = 0; i < 7; i++) { const a = -1.3 + (i / 6) * 2.6; mesh(G('spike', () => new THREE.ConeGeometry(0.055, 0.22, 10)), cm, head, Math.sin(a) * 0.4, 1.2, Math.cos(a) * 0.4 - 0.02); }
    mesh(sphere(0.065), M('#C0392B', { em: 0.3, rough: 0.2 }), head, 0, 0.98, 0.41);
  }
  if (o.felt) { mesh(cyl(0.34, 0.42, 0.66, 28), C(o.felt), head, 0, 1.12, -0.03); mesh(sphere(0.34), C(o.felt), head, 0, 1.45, -0.03, [1, 0.45, 1]); }
  if (o.helmet) {
    const hm = M(o.helmet, { metal: 0.75, rough: 0.28 });
    mesh(G('helm', () => new THREE.SphereGeometry(0.5, 32, 18, 0, Math.PI * 2, 0, 1.6)), hm, head, 0, 0.52, -0.02);
    const crest = mesh(G('crest', () => new THREE.TorusGeometry(0.4, 0.075, 8, 24, Math.PI)), C(o.crest || '#B22222'), head, 0, 0.95, -0.05);
    crest.rotation.y = Math.PI / 2;
  }
  if (o.headcloth) {
    mesh(G('hcloth', () => new THREE.SphereGeometry(0.52, 32, 18, 0, Math.PI * 2, 0, 1.75)), C(o.headcloth), head, 0, 0.52, -0.05);
    mesh(G('agal', () => new THREE.TorusGeometry(0.4, 0.035, 8, 28)), dark, head, 0, 0.9, -0.04).rotation.x = Math.PI / 2 - 0.2;
  }
  if (o.tophat) { mesh(cyl(0.56, 0.56, 0.05, 32), M('#151515'), head, 0, 0.96, 0); mesh(cyl(0.32, 0.34, 0.66, 32), M('#151515'), head, 0, 1.3, 0); mesh(cyl(0.345, 0.345, 0.09, 32), M('#B22234'), head, 0, 1.02, 0); }
  if (o.wig) for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; mesh(sphere(0.19), M(o.wig, { rough: 0.85 }), head, Math.sin(a) * 0.45, 0.56 + Math.cos(a) * 0.33 - (Math.abs(Math.sin(a)) > 0.7 ? 0.42 : 0), -0.16 + Math.cos(a) * 0.1); }
  if (o.glasses) for (const sx of [-1, 1]) mesh(G('gl', () => new THREE.TorusGeometry(0.11, 0.01, 6, 24)), M('#C9A24A', { metal: 0.7 }), head, sx * 0.155, 0.56, 0.47);

  // ---- arms: sleeve, tapered upper/fore arm, smooth joints, hand with fingers
  const sleeveM = o.sleeve ? C(o.sleeve) : skin;
  const foreM = o.fullSleeve ? sleeveM : skin;
  const arms = [-1, 1].map((sx) => {
    const sh = grp(torso, sx * (fem ? 0.33 : 0.4 * W), 0.84, 0);
    mesh(sphere(fem ? 0.12 : 0.14), sleeveM, sh, 0, 0, 0);
    mesh(limb(fem ? 0.1 : 0.12, fem ? 0.085 : 0.1, 0.46), o.sleeve && !o.fullSleeve ? skin : sleeveM, sh, 0, 0, 0);
    if (o.sleeve && !o.fullSleeve) mesh(limb(fem ? 0.125 : 0.145, fem ? 0.12 : 0.14, 0.2), sleeveM, sh, 0, 0.02, 0);
    const el = grp(sh, 0, -0.46, 0);
    mesh(sphere(fem ? 0.086 : 0.1), foreM, el, 0, 0, 0);
    mesh(limb(fem ? 0.084 : 0.098, fem ? 0.065 : 0.075, 0.4), foreM, el, 0, 0, 0);
    if (o.cuffs) mesh(cyl(0.085, 0.085, 0.06, 18), M(o.cuffs, { metal: 0.6, rough: 0.3 }), el, 0, -0.34, 0);
    if (fem) for (let b = 0; b < 2; b++) mesh(G('bang', () => new THREE.TorusGeometry(0.07, 0.012, 6, 20)), M(['#F5C75D', '#E0457B'][b], { metal: 0.5, rough: 0.3 }), el, 0, -0.33 - b * 0.03, 0).rotation.x = Math.PI / 2;
    const hand = grp(el, 0, -0.43, 0);
    mesh(sphere(1), skin, hand, 0, -0.02, 0, [0.075, 0.09, 0.05]);
    for (let f = 0; f < 4; f++) { const fg = mesh(capsule(0.018, 0.06), skin, hand, -0.045 + f * 0.03, -0.11, 0.012); fg.rotation.x = 0.35; }
    const th = mesh(capsule(0.02, 0.055), skin, hand, sx * -0.07, -0.04, 0.035); th.rotation.z = sx * 0.7;
    if (o.watch && sx > 0) mesh(G('watch', () => new THREE.TorusGeometry(0.085, 0.026, 8, 20)), M('#4FE3FF', { em: 1.2 }), el, 0, -0.32, 0).rotation.x = Math.PI / 2;
    return { sh, el, hand, sx };
  });
  if (o.extra) o.extra({ root, body, torso, head, arms, M, mesh, sphere, capsule, cyl, grp });

  root.userData.parts = { body, torso, head, eyes, arms, legs, mouth };
  const seed = o.seed ?? 1;
  root.userData.update = (t, p = {}) => {
    const br = 0.5 - 0.5 * Math.cos(t * Math.PI * 2 / 3.6 + seed);
    torso.scale.set(1 + 0.01 * br, 1 + 0.018 * br, 1 + 0.01 * br);
    const wk = p.walk || 0, ph = t * 7 + seed;
    legs.forEach((L, i) => { L.rotation.x = Math.sin(ph + i * Math.PI) * 0.55 * wk; });
    body.position.y = Math.abs(Math.sin(ph)) * 0.07 * wk + (p.hop ? Math.max(0, Math.sin(t * 9)) * 0.3 * p.hop : 0);
    body.rotation.z = Math.sin(t * 0.9 + seed) * 0.012;
    torso.rotation.y = Math.sin(t * 0.6 + seed) * 0.04 + (p.look || 0) * 0.12;
    head.rotation.y = (p.look || 0) * 0.4 + Math.sin(t * 0.7 + seed) * 0.05;
    head.rotation.x = (p.nod ? Math.sin(t * 6) * 0.08 * p.nod : 0) - (p.up || 0) * 0.22 + (p.talk ? Math.sin(t * 5 + seed) * 0.03 : 0);
    head.rotation.z = Math.sin(t * 0.8 + seed * 2) * 0.035 + (p.tilt || 0);
    const period = 3.1 + hash(seed, 9);
    const q = (t + hash(seed, 8) * 3) % period;
    const blink = q < 0.15 ? Math.sin((q / 0.15) * Math.PI) : 0;
    const mood = p.mood || 'calm';
    const lids = clamp(Math.max(blink, p.lids ?? (mood === 'serious' ? 0.34 : mood === 'happy' ? 0.22 : 0.16)));
    const wide = mood === 'shock' ? 1.15 : 1;
    eyes.forEach((e) => {
      e.lid.scale.y = Math.max(0.02, lids);
      e.e.scale.setScalar(0.88 * (o.eyeScale ?? 1) * wide);
      e.iris.position.x = (p.look || 0) * -0.018 + (p.eyeX || 0) + Math.sin(t * 0.5 + seed) * 0.006;
      e.iris.position.y = (p.up || 0) * 0.02 - 0.005;
      const b = mood === 'shock' ? 1 : mood === 'serious' ? -0.6 : mood === 'happy' ? 0.35 : (p.brow || 0);
      e.brow.position.y = 0.73 + b * 0.045;
      e.brow.rotation.z = e.sx * b * 0.16;
    });
    const talk = p.talk || 0;
    const ow = talk * (0.45 + 0.55 * Math.abs(Math.sin(t * 16 + seed))) + (mood === 'shock' ? 0.85 : 0);
    const isOpen = ow > 0.06 || !!p.tongueOut;
    open.visible = teeth.visible = isOpen;
    open.scale.set(0.07 + 0.02 * ow, 0.018 + 0.07 * ow, 0.04);
    teeth.position.y = 0.012 + 0.025 * ow;
    tongue.visible = isOpen;
    tongue.scale.set(0.05, p.tongueOut ? 0.07 : 0.022, p.tongueOut ? 0.06 : 0.02); tongue.position.set(0, p.tongueOut ? -0.08 : -0.02 - 0.02 * ow, p.tongueOut ? 0.05 : 0.015);
    if (p.tongueOut) open.scale.set(0.09, 0.065, 0.04);
    smile.visible = !isOpen || mood === 'happy';
    smile.scale.set(mood === 'happy' ? 1.2 : 1, mood === 'serious' ? 0.25 : mood === 'happy' ? 1.2 : 0.7, 1);
    upper.visible = !isOpen;
    arms.forEach((a, i) => {
      const lift = (p.lift || [0, 0])[i], fwd = (p.fwd || [0, 0])[i], bend = (p.bend || [0.2, 0.2])[i];
      a.sh.rotation.z = a.sx * (0.1 + lift * 2.1 + Math.sin(t * 1.2 + i + seed) * 0.03);
      a.sh.rotation.x = -fwd * 1.45 + Math.sin(ph + i * Math.PI) * 0.35 * wk;
      a.el.rotation.x = -bend * 1.35 - (talk && i === 1 ? Math.abs(Math.sin(t * 2.2 + seed)) * 0.3 : 0);
      if (p.wave && i === (p.waveArm ?? 1)) { a.sh.rotation.z = a.sx * 2.45; a.el.rotation.z = a.sx * (0.3 + Math.sin(t * 10) * 0.45); }
      else a.el.rotation.z = 0;
    });
  };
  return root;
}

// The cast, with warmer and more varied looks.
export const toons = {
  bhaiya: (o = {}) => toon({ seed: 3, skin: '#C98E5E', top: '#F4F0E6', low: '#E8DFCC', lower: 'pants', sleeve: '#F4F0E6', fullSleeve: true, topLong: true, gamchha: true, satchel: true, watch: true, mustache: '#1B120D', hair: '#1B120D', tilak: '#D94A2B', wide: 1.08, eye: '#3A2010', ...o }),
  lakshmi: (o = {}) => toon({ seed: 7, female: true, skin: '#D9A07A', top: '#E0457B', low: '#F2C14E', lower: 'pants', sleeve: '#E0457B', fullSleeve: false, dupatta: '#F5C75D', braid: true, bindi: '#C62828', earrings: true, eyeScale: 1.04, hair: '#1B120D', topLong: true, eye: '#5A3014', ...o }),
  rishi: (o = {}) => toon({ seed: 11, skin: '#C08452', top: null, low: '#E8862E', lower: 'dhoti', patka: '#B5651D', janeu: true, beads: '#6B2A12', hair: '#ECE6DA', bun: true, beard: '#F2EEE6', beardLen: 0.35, mustache: '#F2EEE6', tilak: '#F5F0E6', browColor: '#F2EEE6', eye: '#3A2410', ...o }),
  folkM: (seed, o = {}) => toon({ seed, skin: ['#B87A4A', '#C98E5E', '#A86E40'][seed % 3], top: null, low: ['#D8C8A0', '#C8B48A', '#E8DFCC'][seed % 3], lower: 'dhoti', patka: '#8E5B3A', hair: '#1B120D', bun: seed % 2 === 0, beard: seed % 2 ? '#1B120D' : null, wide: 1 + (seed % 3) * 0.05, ...o }),
  folkW: (seed, o = {}) => toon({ seed, female: true, skin: ['#C98E5E', '#D9A07A', '#B87A4A'][seed % 3], top: ['#B8452E', '#6E7B3A', '#9C5B2E'][seed % 3], low: ['#D9A441', '#C27A3A', '#8E5B3A'][seed % 3], lower: 'skirt', hem: '#F5C75D', sleeve: null, dupatta: '#E5B24C', braid: true, earrings: true, eyeScale: 1.1, hair: '#1B120D', ...o }),
  iranian: (o = {}) => toon({ seed: 21, skin: '#C89468', top: '#7A3E2C', low: '#7A3E2C', lower: 'robe', sleeve: '#7A3E2C', fullSleeve: true, topLong: true, sash: '#D4AC2B', felt: '#4E2A6B', beard: '#2A1A12', beardLen: 0.3, mustache: '#2A1A12', hairStyle: 'bald', ...o }),
  greek: (o = {}) => toon({ seed: 31, skin: '#E3B28A', top: '#F0E8DA', low: '#F0E8DA', lower: 'skirt', hem: '#B22222', helmet: '#C9973E', crest: '#B22222', beard: '#5A3A1E', beardLen: 0.05, hairStyle: 'bald', extra: ({ torso, mesh, M }) => { const c2 = mesh(new THREE.CylinderGeometry(0.46, 0.7, 1.5, 24, 1, true, Math.PI * 0.6, Math.PI * 0.8), M('#B22222', { cloth: true, side: 'double' }), torso, 0, 0.2, -0.05); }, ...o }),
  arab: (o = {}) => toon({ seed: 41, skin: '#C08A5E', top: '#EDE3CF', low: '#EDE3CF', lower: 'robe', sleeve: '#EDE3CF', fullSleeve: true, topLong: true, headcloth: '#FFFFFF', beard: '#22160F', beardLen: 0.12, mustache: '#22160F', hairStyle: 'bald', ...o }),
  mughal: (o = {}) => toon({ seed: 51, skin: '#C89468', top: '#2F6B5E', low: '#2F6B5E', lower: 'robe', topLong: true, sleeve: '#2F6B5E', fullSleeve: true, sash: '#C0392B', turban: '#F1D27A', jewel: '#B8252A', plume: '#FFFFFF', beard: '#22160F', beardLen: 0.08, mustache: '#22160F', hairStyle: 'bald', ...o }),
  english: (o = {}) => toon({ seed: 61, skin: '#F2CFB2', top: '#B22234', low: '#EDE6D6', lower: 'pants', sleeve: '#B22234', fullSleeve: true, topLong: true, cuffs: '#E5B24C', tophat: true, hair: '#C98A4A', shoe: '#111111', eye: '#3A6A9A', ...o }),
  ashoka: (o = {}) => toon({ seed: 71, skin: '#C48A58', top: null, low: '#E9D9B5', lower: 'dhoti', patka: '#7B3FA0', sash: '#D4AC2B', crown: '#E5B24C', mustache: '#1B120D', earrings: true, dupatta: '#7B3FA0', cuffs: '#E5B24C', wide: 1.05, ...o }),
  samudragupta: (o = {}) => toon({ seed: 81, skin: '#B87A4A', top: null, low: '#8E2420', lower: 'dhoti', patka: '#E5B24C', sash: '#E5B24C', crown: '#F5C75D', mustache: '#1B120D', earrings: true, dupatta: '#E5B24C', cuffs: '#E5B24C', wide: 1.05, ...o }),
  cellarius: (o = {}) => toon({ seed: 91, skin: '#F2CFB2', top: '#22201F', low: '#22201F', lower: 'robe', topLong: true, sleeve: '#22201F', fullSleeve: true, collar: true, wig: '#7A5230', hairStyle: 'bald', shoe: '#111111', eye: '#4A6A3A', ...o }),
  soldier: (seed, color = '#8E2420', o = {}) => toon({ seed, skin: '#B87A4A', top: color, low: '#D8C8A0', lower: 'dhoti', turban: color, hairStyle: 'bald', mustache: '#1B120D', blush: false, buttons: false, ...o }),
};
