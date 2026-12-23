// "3D cartoon shorts" kit (9:16, 1080x1920): a ball head, a bean body and thin
// stick limbs; a painted face on the head that swaps expression through a
// blink; toon shading with ink outlines, warm light, depth of field and glow.
// Small dense sets, one clause = one shot, a camera that never stops, and
// facts shown as objects (a rolling counter, a flip calendar).
//
// Motion rules (measured on the reference style, see videos/cartoon-style/STYLE.md):
//   - holds are dead still: no idle breathing; life comes from camera, blinks, faces
//   - a gesture takes ~5 frames and lands 3-5 frames BEFORE its word; the head lags 2-4 frames
//   - faces never morph: half-lid frame, closed frame, new face ~2 frames before the word
//   - camera creeps ~5%/s, speeds up into a cut, and arrives in the next shot moving
//   - shots join with a 6-frame dissolve that starts on the new sentence's first word
// Like every engine file, a frame depends only on `t`.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { clamp, hash, lerp, outCubic } from './core.js';

export { THREE };
// Size is 9:16 by default; landscape videos call setSize(1920, 1080) before stage().
export let W = 1080, H = 1920;
export const FPS = 30, F = 1 / FPS;
export function setSize(w, h) { W = w; H = h; }

// ---------------------------------------------------------------- materials

// Three-band toon ramp: shadow, mid, lit. Nearest filter keeps the bands hard.
const ramp = (() => {
  const d = new Uint8Array([90, 170, 255]);
  const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
})();

const mats = new Map();
// `toon('#hex')` is cached; `{ glow }` adds emission for bloom, `{ lift }` keeps
// white heads white under scene light (a plain white ball reads grey).
export function toon(color, o = {}) {
  const key = `${color}|${o.glow || 0}|${o.lift || 0}|${o.op ?? 1}|${o.map ? o.map.uuid : ''}`;
  if (!mats.has(key)) {
    const m = new THREE.MeshToonMaterial({ color, gradientMap: ramp, map: o.map || null });
    if (o.glow) { m.emissive = new THREE.Color(color); m.emissiveIntensity = o.glow; }
    if (o.lift) { m.emissive = new THREE.Color(color); m.emissiveIntensity = o.lift; }
    if ((o.op ?? 1) < 1) { m.transparent = true; m.opacity = o.op; }
    mats.set(key, m);
  }
  return mats.get(key);
}

// Ink outline by the inverted hull: the same geometry pushed out along its
// normals, drawn back faces only, flat dark ink.
const inkMat = new Map();
function inkMaterial(w) {
  if (!inkMat.has(w)) {
    inkMat.set(w, new THREE.ShaderMaterial({
      uniforms: { w: { value: w } },
      vertexShader: 'uniform float w; void main(){ vec3 p = position + normalize(normal) * w; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
      fragmentShader: 'void main(){ gl_FragColor = vec4(0.09, 0.06, 0.07, 1.0); }',
      side: THREE.BackSide,
    }));
  }
  return inkMat.get(w);
}

// One mesh with toon material, shadows and an ink hull. `ink: 0` skips the hull.
export function part(geo, color, parent, x = 0, y = 0, z = 0, o = {}) {
  const m = new THREE.Mesh(geo, o.material || toon(color, o));
  m.position.set(x, y, z);
  if (o.s) Array.isArray(o.s) ? m.scale.set(...o.s) : m.scale.setScalar(o.s);
  if (o.r) m.rotation.set(...o.r);
  m.castShadow = o.shadow ?? true;
  m.receiveShadow = true;
  const w = o.ink ?? 0.018;
  if (w > 0) {
    const hull = new THREE.Mesh(geo, inkMaterial(w));
    hull.castShadow = false;
    m.add(hull);
  }
  parent.add(m);
  return m;
}

const geos = new Map();
const G = (k, f) => { if (!geos.has(k)) geos.set(k, f()); return geos.get(k); };
export const ball = (r, w = 40, h = 28) => G(`b${r}|${w}`, () => new THREE.SphereGeometry(r, w, h));
export const rod = (r1, r2, h, seg = 16) => G(`r${r1}|${r2}|${h}|${seg}`, () => {
  const g = new THREE.CylinderGeometry(r1, r2, h, seg, 1);
  g.translate(0, -h / 2, 0); // hangs from its top, so it rotates about a joint
  return g;
});
export const cyl = (r1, r2, h, seg = 28) => G(`c${r1}|${r2}|${h}|${seg}`, () => new THREE.CylinderGeometry(r1, r2, h, seg, 1));
// Rounded boxes have smooth normals, so the ink hull closes at the corners.
export const box = (w, h, d, r = 0.04) => G(`x${w}|${h}|${d}|${r}`, () => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.2, h / 2.2, d / 2.2)));
export const cone = (r, h, seg = 20) => G(`k${r}|${h}|${seg}`, () => new THREE.ConeGeometry(r, h, seg));
export const lathe = (key, pts, seg = 40) => G(`l${key}`, () => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg));

export function canvasTex(w, h, paint) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  paint(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// ---------------------------------------------------------------- stage

// Renderer + one composer. Every set is its own THREE.Scene with its own
// light rig; `render(set, cam)` points the passes at it.
export function stage(o = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = o.exposure ?? 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const camera = new THREE.PerspectiveCamera(40, W / H, 0.05, 300);
  const dummy = new THREE.Scene();
  const target = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, target);
  composer.setPixelRatio(1);
  composer.setSize(W, H);
  const rp = new RenderPass(dummy, camera);
  const bokeh = new BokehPass(dummy, camera, { focus: 6, aperture: 0.0025, maxblur: 0.008 });
  const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.35, 0.5, 0.9);
  composer.addPass(rp);
  composer.addPass(bokeh);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  return {
    renderer, camera,
    // `focus` is the distance in units that stays sharp; `blur` 0..1.
    render(ctx, scene, { focus = 6, blur = 0.5, alpha = 1 } = {}) {
      rp.scene = scene; bokeh.scene = scene;
      bokeh.uniforms.focus.value = focus;
      bokeh.uniforms.aperture.value = 0.0035 * blur;
      bokeh.uniforms.maxblur.value = 0.012 * blur;
      composer.render();
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.drawImage(renderer.domElement, 0, 0, W, H);
      ctx.restore();
    },
    toScreen(v) {
      const p = v.clone().project(camera);
      return { x: (p.x * 0.5 + 0.5) * W, y: (-p.y * 0.5 + 0.5) * H };
    },
  };
}

// Light rigs. Each returns a fresh scene with sky, fog and lights.
export const RIGS = {
  day: { sky: ['#7FC3F0', '#CFE9F7', '#FBE8C8'], sun: [6, 14, 8], sc: '#FFF1D6', si: 2.4, hs: '#CDE8FF', hg: '#B08A5A', hi: 1.3, fog: '#E9E4D2' },
  warm: { sky: ['#3A2418', '#6A3E26', '#9C6236'], sun: [-4, 7, 6], sc: '#FFC27A', si: 2.6, hs: '#FFD9A8', hg: '#4A2A1A', hi: 0.9, fog: '#5A3A24', lamp: true },
  lab: { sky: ['#BFEFE6', '#D9F6F0', '#F4FBF9'], sun: [5, 9, 7], sc: '#FFF4E6', si: 2.2, hs: '#E6FFFA', hg: '#7A8A9A', hi: 1.5, fog: '#DFF4EF' },
  void: { sky: ['#06050C', '#0B0816', '#140D22'], sun: [3, 10, 6], sc: '#9CB4FF', si: 0.25, hs: '#4A4A8A', hg: '#06050C', hi: 0.25, fog: '#0B0816' },
  greece: { sky: ['#5FA8E0', '#A8D6F0', '#FFE2B8'], sun: [-7, 8, 6], sc: '#FFD9A0', si: 2.7, hs: '#CFE6FF', hg: '#C9A76A', hi: 1.2, fog: '#F6E3C4' },
  study: { sky: ['#3A2418', '#5A3624', '#7A4E30'], sun: [-4, 7, 6], sc: '#FFD39A', si: 2.4, hs: '#FFE3BC', hg: '#4A2A1A', hi: 1.0, fog: '#5A3A24' },
  beach: { sky: ['#5DB6EC', '#A9DDF5', '#FFE7B8'], sun: [-8, 10, 6], sc: '#FFE2B0', si: 2.6, hs: '#BFE6FF', hg: '#E0C08A', hi: 1.35, fog: '#F2E6CC' },
};

export function set(rigName) {
  const r = RIGS[rigName];
  const scene = new THREE.Scene();
  scene.background = canvasTex(8, 256, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    r.sky.forEach((s, i) => g.addColorStop(i / (r.sky.length - 1), s));
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  });
  scene.fog = new THREE.Fog(r.fog, 22, 70);
  scene.add(new THREE.HemisphereLight(r.hs, r.hg, r.hi));
  const sun = new THREE.DirectionalLight(r.sc, r.si);
  sun.position.set(...r.sun);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera;
  sc.left = -12; sc.right = 12; sc.top = 12; sc.bottom = -12; sc.near = 0.5; sc.far = 60;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  scene.add(sun, sun.target);
  scene.userData.sun = sun;
  if (r.lamp) {
    const lamp = new THREE.PointLight('#FFB35C', 14, 9, 1.6);
    lamp.position.set(1.6, 2.6, 1.8);
    scene.add(lamp);
    scene.userData.lamp = lamp;
  }
  return scene;
}

// ---------------------------------------------------------------- faces

// A face is a few numbers; the canvas painter draws it. No morphing: the
// performer swaps whole faces through a blink.
//   lid: 0 open .. 1 closed (upper lid), low: lower lid, pupil: radius,
//   brow: tilt (+ angry/in-down, - worried), browY: lift, mouth: kind, happyEyes: ^ ^
export const FACES = {
  neutral: { lid: 0.32, pupil: 13, brow: 0, browY: 0, mouth: 'flat' },
  smug: { lid: 0.52, low: 0.12, pupil: 12, brow: -0.1, browY: 4, mouth: 'smirk', browR: 10 },
  happy: { lid: 0.18, pupil: 14, brow: -0.15, browY: 10, mouth: 'grin' },
  shock: { lid: 0, pupil: 7, brow: -0.25, browY: 22, mouth: 'o' },
  determined: { lid: 0.42, pupil: 13, brow: 0.35, browY: -4, mouth: 'firm' },
  worried: { lid: 0.2, pupil: 11, brow: -0.4, browY: 12, mouth: 'wobble' },
  proud: { happyEyes: true, brow: -0.1, browY: 12, mouth: 'big' },
  think: { lid: 0.3, pupil: 12, brow: 0.15, browY: 6, browR: 14, mouth: 'smirk', lookUp: true },
  half: { lid: 0.62, pupil: 12, brow: 0, browY: 0, mouth: 'keep' },
  closed: { lid: 1, pupil: 12, brow: 0, browY: -2, mouth: 'keep' },
};

const FS = 512; // face canvas size
// The face patch on the head sphere: 2.4 rad wide, theta 0.22π..0.78π.
const PHI_L = 2.4, TH0 = 0.22 * Math.PI, THL = 0.56 * Math.PI;
const faceGeo = (r) => G(`face${r}`, () => new THREE.SphereGeometry(r * 1.012, 48, 32, Math.PI / 2 - PHI_L / 2, PHI_L, TH0, THL));

function paintFace(c, f, prev, skin, look, lashes) {
  if (f.lookUp) look = [look[0] * 0.5 + 0.4, -0.8];
  c.clearRect(0, 0, FS, FS);
  const ink = '#1E1517';
  c.lineCap = 'round'; c.lineJoin = 'round';
  const ey = 214, ex = 62, rx = 36, ry = 46;
  const mouth = f.mouth === 'keep' ? (prev?.mouth || 'flat') : f.mouth;
  for (const s of [-1, 1]) {
    const x = 256 + s * ex;
    if (f.happyEyes) {
      c.strokeStyle = ink; c.lineWidth = 11;
      c.beginPath(); c.arc(x, ey + 14, 30, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
    } else {
      // White, pupil, then the lids painted in skin over the top/bottom, with an ink edge.
      c.save();
      c.beginPath(); c.ellipse(x, ey, rx, ry, 0, 0, 7); c.clip();
      c.fillStyle = '#FFFFFF'; c.fillRect(x - rx, ey - ry, rx * 2, ry * 2);
      c.fillStyle = ink;
      c.beginPath(); c.arc(x + look[0] * 14, ey + 6 + look[1] * 12, f.pupil, 0, 7); c.fill();
      c.fillStyle = '#FFFFFF';
      c.beginPath(); c.arc(x + look[0] * 14 + 5, ey + look[1] * 12, f.pupil * 0.32, 0, 7); c.fill();
      const ly = ey - ry + f.lid * ry * 2.05;
      c.fillStyle = skin; c.fillRect(x - rx - 2, ey - ry - 2, rx * 2 + 4, ly - (ey - ry) + 2);
      if (f.low) c.fillRect(x - rx - 2, ey + ry - f.low * ry * 2, rx * 2 + 4, ry);
      c.restore();
      c.strokeStyle = ink; c.lineWidth = 6;
      c.beginPath(); c.ellipse(x, ey, rx, ry, 0, 0, 7); c.stroke();
      if (lashes) {
        // Two short lashes at the outer top corner.
        const ly = ey - ry + f.lid * ry * 2.05;
        c.lineWidth = 6;
        for (const k of [0, 1]) { c.beginPath(); c.moveTo(x + s * (rx - 8 - k * 12), ly + 4 + k * 2); c.lineTo(x + s * (rx + 6 - k * 10), ly - 12 - k * 4); c.stroke(); }
      }
      if (f.lid > 0.05) {
        const ly = ey - ry + f.lid * ry * 2.05;
        const hw = Math.sqrt(Math.max(0, 1 - ((ly - ey) / ry) ** 2)) * rx;
        c.lineWidth = 9;
        c.beginPath(); c.moveTo(x - hw - 3, ly); c.lineTo(x + hw + 3, ly); c.stroke();
      }
    }
    // Brows: thick tapered strokes; `brow` > 0 tilts them down toward the nose.
    const by = ey - ry - 22 - (f.browY || 0) - (s === 1 ? (f.browR || 0) : 0);
    const b = (f.brow || 0) * 26;
    c.strokeStyle = ink; c.lineWidth = 13;
    c.beginPath();
    c.moveTo(x + 30 * s, by - b); // outer end
    c.quadraticCurveTo(x, by - 8, x - 30 * s, by + b); // inner end, near the nose
    c.stroke();
  }
  // Mouth.
  const my = 368;
  c.strokeStyle = ink; c.fillStyle = ink; c.lineWidth = 8;
  c.beginPath();
  if (mouth === 'flat') { c.moveTo(232, my); c.quadraticCurveTo(256, my + 6, 284, my - 2); c.stroke(); }
  else if (mouth === 'smirk') { c.moveTo(226, my + 2); c.quadraticCurveTo(262, my + 10, 292, my - 14); c.stroke(); }
  else if (mouth === 'firm') { c.moveTo(234, my + 2); c.lineTo(280, my + 2); c.stroke(); }
  else if (mouth === 'wobble') { c.moveTo(228, my + 6); c.bezierCurveTo(240, my - 6, 256, my + 10, 270, my); c.quadraticCurveTo(278, my - 4, 286, my + 4); c.stroke(); }
  else if (mouth === 'o') { c.ellipse(256, my + 4, 16, 22, 0, 0, 7); c.fill(); }
  else if (mouth === 'grin' || mouth === 'big') {
    const w = mouth === 'big' ? 54 : 42, d = mouth === 'big' ? 46 : 34;
    c.moveTo(256 - w, my - 8); c.quadraticCurveTo(256, my - 2, 256 + w, my - 8);
    c.quadraticCurveTo(256 + w * 0.7, my + d, 256, my + d); c.quadraticCurveTo(256 - w * 0.7, my + d, 256 - w, my - 8);
    c.fill();
    c.fillStyle = '#FFFFFF';
    c.beginPath(); c.moveTo(256 - w + 8, my - 5); c.quadraticCurveTo(256, my + 1, 256 + w - 8, my - 5); c.lineTo(256 + w - 14, my + 6); c.quadraticCurveTo(256, my + 12, 256 - w + 14, my + 6); c.fill();
    c.fillStyle = '#E2605A';
    c.beginPath(); c.ellipse(256, my + d - 9, w * 0.45, 9, 0, Math.PI, 0); c.fill();
  }
  // Rosy cheeks on happy faces.
  if (mouth === 'grin' || mouth === 'big') {
    c.fillStyle = 'rgba(240,110,100,0.35)';
    for (const s of [-1, 1]) { c.beginPath(); c.ellipse(256 + s * 112, 300, 26, 14, 0, 0, 7); c.fill(); }
  }
}

// ---------------------------------------------------------------- character

// Proportions in units: head radius 0.5, total height about 2.55.
const LEG = 0.36, SHIN = 0.36, ARM = 0.34, FORE = 0.32, BODY_H = 0.92, HIP_Y = LEG + SHIN + 0.04;

// `cast({ skin, shirt, lower, cap, hair, white })`. Faces +z. Returns a group with
// .rig (joints), .setFace(name, look), .pose(p).
export function cast(o = {}) {
  const skin = o.white ? '#FFFFFF' : (o.skin || '#C98D62');
  const lift = o.white ? 0.22 : 0.04;
  const g = new THREE.Group();
  const hips = new THREE.Group(); hips.position.y = HIP_Y; g.add(hips);
  const torso = new THREE.Group(); hips.add(torso);
  // Bean body: wide at the hips, narrower at the shoulders, round top and bottom.
  const bean = lathe('bean', [[0, -0.06], [0.2, -0.04], [0.31, 0.06], [0.34, 0.3], [0.32, 0.6], [0.27, 0.82], [0.17, 0.92], [0, 0.95]]);
  part(bean, o.shirt || '#3E8E7E', torso, 0, 0, 0, { s: [1, 1, 0.82] });
  if (o.lower === 'dhoti') part(lathe('dhoti', [[0, -0.1], [0.3, -0.12], [0.36, 0.06], [0.35, 0.24], [0, 0.26]]), '#F4EEDF', torso, 0, 0, 0, { s: [1, 1, 0.84] });
  else part(lathe('pants', [[0, -0.08], [0.31, -0.09], [0.35, 0.06], [0.345, 0.2], [0, 0.22]]), o.lower || '#2E3B5A', torso, 0, 0, 0, { s: [1, 1, 0.84] });
  if (o.scarf) part(lathe('scarf', [[0.16, 0.8], [0.26, 0.82], [0.28, 0.88], [0.18, 0.92]]), o.scarf, torso, 0, 0, 0, { s: [1, 1, 0.85] });

  // Head on a neck joint; the lag in `perform` turns it after the body.
  const neck = new THREE.Group(); neck.position.y = BODY_H + 0.02; torso.add(neck);
  const head = new THREE.Group(); head.position.y = 0.48; neck.add(head);
  part(ball(0.5), skin, head, 0, 0, 0, { lift, ink: 0.022 });
  for (const s of [-1, 1]) part(ball(0.09, 16, 12), skin, head, s * 0.49, -0.02, 0, { s: [0.5, 1, 1], lift, ink: 0.012 });
  // Hair: `hairStyle` short (a cap), bun, long (back shell to the neck), ring (bald on top), wig (side rolls).
  const hs = o.hairStyle || 'short';
  if (o.hair && hs !== 'ring' && hs !== 'long') part(G('hairCap', () => new THREE.SphereGeometry(0.515, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.36)), o.hair, head, 0, 0, -0.02, { r: [-0.28, 0, 0], ink: 0.02 });
  if (o.hair && hs === 'bun') part(ball(0.19, 20, 14), o.hair, head, 0, 0.36, -0.36, { ink: 0.016 });
  // Long hair: a full cap that comes down to the brow, side locks to the shoulders, and a bun.
  if (o.hair && hs === 'long') {
    part(G('hairCapL', () => new THREE.SphereGeometry(0.53, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.4)), o.hair, head, 0, 0, -0.01, { r: [-0.12, 0, 0], ink: 0.02 });
    for (const s of [-1, 1]) part(G('lock', () => { const g = new THREE.CapsuleGeometry(0.15, 0.55, 8, 16); return g; }), o.hair, head, s * 0.42, -0.32, -0.14, { r: [0.15, 0, s * 0.12], ink: 0.016 });
    part(ball(0.2, 20, 14), o.hair, head, 0, 0.42, -0.3, { ink: 0.016 });
    if (o.band) part(G('band', () => new THREE.TorusGeometry(0.5, 0.035, 8, 40, Math.PI)), o.band, head, 0, 0.12, 0.02, { r: [-1.25, 0, 0], ink: 0.008 });
  }
  if (o.hair && hs === 'longBack') part(G('hairBack', () => new THREE.SphereGeometry(0.535, 40, 24, Math.PI, Math.PI, 0, Math.PI * 0.78)), o.hair, head, 0, 0, -0.02, { ink: 0.02 });
  if (o.hair && hs === 'ring') part(G('hairRing', () => new THREE.SphereGeometry(0.52, 40, 12, Math.PI * 0.75, Math.PI * 1.5, Math.PI * 0.3, Math.PI * 0.22)), o.hair, head, 0, 0, 0, { ink: 0.016 });
  if (o.hair && hs === 'wig') for (const s of [-1, 1]) for (const k of [0, 1]) part(G('roll', () => new THREE.CylinderGeometry(0.1, 0.1, 0.34, 16)), o.hair, head, s * 0.47, 0.12 - k * 0.2, -0.06, { r: [Math.PI / 2, 0, 0], ink: 0.012 });
  // Beard below the mouth, so the painted mouth stays visible.
  if (o.beard) part(G('beard', () => new THREE.SphereGeometry(0.53, 40, 16, Math.PI * 0.12, Math.PI * 0.76, Math.PI * 0.68, Math.PI * 0.3)), o.beard, head, 0, 0, 0, { ink: 0.018 });
  // Costumes over the bean: lab coat, toga (robe + sash), tailcoat (1800s).
  if (o.coat === 'lab' || o.coat === 'tail') {
    const c = o.coat === 'lab' ? '#F7F8FA' : (o.coatColor || '#2E4A7A');
    part(lathe(`coat${o.coat}`, [[0, -0.34], [0.38, -0.34], [0.37, 0.1], [0.355, 0.42], [0.33, 0.66], [0.28, 0.84], [0.18, 0.92], [0, 0.94]]), c, torso, 0, 0, 0, { s: [1.03, 1, 0.86], lift: o.coat === 'lab' ? 0.08 : 0 });
    // The open front shows the shirt; a couple of buttons.
    // A V of shirt at the open collar.
    part(G('vneck', () => new THREE.ConeGeometry(0.13, 0.26, 3)), o.shirt || '#4C7FD0', torso, 0, 0.76, 0.25, { r: [Math.PI - 0.25, 0, 0], s: [1, 1, 0.35], ink: 0.008 });
    for (const y of [0.1, 0.3]) part(ball(0.025, 10, 8), '#9AA3B0', torso, 0.09, y, 0.32, { ink: 0 });
    if (o.coat === 'tail') part(ball(0.11, 16, 12), '#FFFFFF', torso, 0, 0.84, 0.22, { s: [1.2, 0.8, 0.8], ink: 0.01 });
  }
  if (o.coat === 'toga') {
    part(lathe('toga', [[0, -0.5], [0.4, -0.5], [0.38, 0.0], [0.355, 0.4], [0.32, 0.7], [0.26, 0.86], [0, 0.92]]), o.robe || '#F4EFE4', torso, 0, 0, 0, { s: [1.02, 1, 0.86] });
    const sash = part(G('sash', () => new THREE.TorusGeometry(0.33, 0.06, 10, 40)), o.sash || '#6E4FA8', torso, 0, 0.45, 0, { r: [0, 0, 0.75], s: [1, 1.25, 0.9], ink: 0.012 });
    sash.castShadow = false;
  }
  if (o.kid) { g.scale.setScalar(0.78); head.scale.setScalar(1.12); }
  if (o.cap === 'topi') {
    // A white Gandhi topi: a folded boat cap sitting a little back on the head.
    const cap = new THREE.Group(); cap.position.set(0, 0.38, -0.04); cap.rotation.x = -0.18; head.add(cap);
    part(box(0.74, 0.2, 0.5, 0.06), '#F7F3EA', cap, 0, 0.04, 0, { s: [1, 1, 1] });
    part(box(0.72, 0.06, 0.04, 0.02), '#E8E1D2', cap, 0, 0.13, 0, { ink: 0.01 });
  }
  if (o.glasses) for (const s of [-1, 1]) {
    const ring = new THREE.Mesh(G('ring', () => new THREE.TorusGeometry(0.12, 0.014, 8, 32)), toon('#2A2020'));
    ring.position.set(s * 0.14, 0.04, 0.5); head.add(ring);
  }
  // Painted face decal.
  const fc = document.createElement('canvas'); fc.width = fc.height = FS;
  const ftex = new THREE.CanvasTexture(fc); ftex.colorSpace = THREE.SRGBColorSpace; ftex.anisotropy = 8;
  const fmat = new THREE.MeshToonMaterial({ map: ftex, gradientMap: ramp, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  if (o.white) { fmat.emissive = new THREE.Color('#FFFFFF'); fmat.emissiveMap = ftex; fmat.emissiveIntensity = 0.15; }
  const face = new THREE.Mesh(faceGeo(0.5), fmat);
  head.add(face);

  // Limbs: joints are groups; segments hang from them.
  const limb = (parent, x, y, l1, l2, r, color, endGeo, endColor, endPos) => {
    const j1 = new THREE.Group(); j1.position.set(x, y, 0); parent.add(j1);
    part(rod(r, r * 0.95, l1, 10), color, j1, 0, 0, 0, { ink: 0.01 });
    const j2 = new THREE.Group(); j2.position.y = -l1; j1.add(j2);
    part(rod(r * 0.95, r * 0.9, l2, 10), color, j2, 0, 0, 0, { ink: 0.01 });
    const end = part(endGeo, endColor, j2, ...endPos(l2), { ink: 0.014, lift: endColor === '#FFFFFF' ? 0.22 : 0 });
    return { j1, j2, end };
  };
  const arms = [-1, 1].map((s) => limb(torso, s * 0.3, 0.74, ARM, FORE, 0.034, skin, ball(0.085, 20, 14), o.white ? '#FFFFFF' : skin, (l) => [0, -l - 0.05, 0]));
  const shoe = G('shoe', () => { const s = new THREE.SphereGeometry(0.1, 20, 12); s.scale(0.85, 0.55, 1.5); s.translate(0, 0, 0.06); return s; });
  const legs = [-1, 1].map((s) => limb(hips, s * 0.13, 0.0, LEG, SHIN, 0.04, o.legs || (o.lower === 'dhoti' ? skin : (o.lower || '#2E3B5A')), shoe, o.shoe || '#5A3A26', (l) => [0, -l - 0.02, 0]));

  g.userData.rig = { hips, torso, neck, head, arms, legs };
  let faceKey = '';
  let lastFace = null;
  g.setFace = (name, look = [0, 0], prevName) => {
    const lk = [Math.round(look[0] * 8) / 8, Math.round(look[1] * 8) / 8];
    const key = `${name}|${prevName}|${lk}`;
    if (key === faceKey) return;
    faceKey = key;
    lastFace = FACES[prevName] || lastFace;
    paintFace(fc.getContext('2d'), FACES[name], lastFace, skin, lk, o.lashes);
    ftex.needsUpdate = true;
  };
  g.setFace('neutral');
  g.pose = (p) => applyPose(g, p);
  g.pose({});
  return g;
}

// ---------------------------------------------------------------- poses

// A pose is a flat object of joint angles (radians) and offsets; missing keys are 0.
//   aF/aS: arm forward / side raise [left, right], eB: elbow bend, aT: arm twist,
//   lF: leg forward, kB: knee bend, lean, twist, tilt (torso), hX/hY/hZ (head), bob, sink
export const POSES = {
  stand: {},
  point: { aF: [0, 1.35], aS: [0.12, 0.25], eB: [0, 0.1], hY: 0.2, twist: -0.12 },
  pointUp: { aF: [0, 2.3], aS: [0.12, 0.3], eB: [0, 0.15], hX: -0.2 },
  shrug: { aS: [0.55, 0.55], eB: [1.6, 1.6], aF: [0.25, 0.25], tilt: 0.06, hZ: 0.12 },
  hips: { aS: [0.55, 0.55], eB: [1.9, 1.9], aF: [-0.35, -0.35], lean: -0.04 },
  fist: { aS: [0.1, 0.35], aF: [0, 2.5], eB: [0.2, 0.9], lean: -0.08, hX: -0.18 },
  shock: { aS: [0.7, 0.7], eB: [0.4, 0.4], aF: [0.4, 0.4], lean: -0.12, hX: -0.08, bob: 0.06 },
  look: { aF: [0.15, 0.15], eB: [0.3, 0.3], lean: 0.08, hX: 0.12 },
  wipe: { aS: [0.12, 0.35], aF: [0, 1.9], eB: [0.1, 2.3], hZ: -0.1, tilt: -0.05 },
  holdBag: { aS: [0.12, 0.1], aF: [0, 0.5], eB: [0, 1.2] },
  wave: { aS: [0.1, 0.45], aF: [0, 2.6], eB: [0, 0.5], hZ: 0.06 },
  present: { aS: [0.55, 0.55], aF: [0.7, 0.7], eB: [0.35, 0.35], hX: -0.05 },
  think: { aS: [0.1, 0.12], aF: [0.2, 1.25], eB: [0.3, 2.45], hZ: 0.12, hX: -0.08 },
  write: { aS: [0.15, 0.15], aF: [0.75, 0.95], eB: [0.6, 0.5], lean: 0.14, hX: 0.3 },
  cheer: { aS: [0.35, 0.35], aF: [2.6, 2.6], eB: [0.3, 0.3], hX: -0.15, bob: 0.05 },
  self: { aS: [0.1, -0.05], aF: [0, 1.15], eB: [0, 2.1], hX: 0.1 },
  scrollUp: { aS: [0.2, 0.2], aF: [1.5, 1.5], eB: [0.5, 0.5], hX: -0.1 },
};

export function mixPose(a, b, k) {
  const out = {};
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = a[key] ?? (Array.isArray(b[key]) ? [0, 0] : 0), y = b[key] ?? (Array.isArray(a[key]) ? [0, 0] : 0);
    out[key] = Array.isArray(x) ? [lerp(x[0], y[0], k), lerp(x[1], y[1], k)] : lerp(x, y, k);
  }
  return out;
}

function applyPose(g, p) {
  const { hips, torso, neck, arms, legs } = g.userData.rig;
  const v = (k, i) => (p[k] ? p[k][i] : 0);
  hips.position.y = HIP_Y + (p.bob || 0) - (p.sink || 0);
  torso.rotation.set(p.lean || 0, p.twist || 0, p.tilt || 0);
  neck.rotation.set(p.hX || 0, p.hY || 0, p.hZ || 0);
  arms.forEach((a, i) => {
    const s = i === 0 ? -1 : 1;
    a.j1.rotation.set(-v('aF', i), v('aT', i), s * (0.1 + v('aS', i)));
    a.j2.rotation.set(-v('eB', i), 0, 0);
  });
  legs.forEach((l, i) => {
    l.j1.rotation.set(-v('lF', i), 0, (i === 0 ? -1 : 1) * 0.03);
    l.j2.rotation.set(v('kB', i), 0, 0);
  });
}

// Brisk walk: a step every 5.5 frames, body bob ~7% of a head. Returns a pose
// layer plus the distance walked, so the root can follow the feet.
export const STEP = 5.5 / FPS;
export function walk(t, amt = 1) {
  const ph = (t / (STEP * 2)) * Math.PI * 2, s = Math.sin(ph), c = Math.cos(ph);
  const swing = 0.5 * amt;
  return {
    pose: {
      lF: [swing * s, -swing * s],
      kB: [0.7 * amt * Math.max(0, -c) * (s > 0 ? 1 : 0.3), 0.7 * amt * Math.max(0, c) * (s < 0 ? 1 : 0.3)],
      aF: [-0.45 * amt * s, 0.45 * amt * s], eB: [0.35 * amt, 0.35 * amt],
      bob: 0.07 * amt * Math.abs(c), lean: 0.1 * amt, twist: 0.06 * amt * s,
    },
    dist: (t / STEP) * 2 * (LEG + SHIN) * Math.sin(swing) * 0.92,
  };
}

// Add a layer of angles on top of a pose (walk under an arm gesture, etc.).
export function addPose(a, b) {
  const out = { ...a };
  for (const [k, y] of Object.entries(b)) {
    const x = out[k];
    out[k] = Array.isArray(y) ? [(x ? x[0] : 0) + y[0], (x ? x[1] : 0) + y[1]] : (x || 0) + y;
  }
  return out;
}

// The acting track: [{ at: wordTime, pose?, face?, look? }]. A pose lands over
// 5 frames ending 4 frames before `at`; the head follows 3 frames late. A face
// swaps through half-lid (at-4f), closed (at-3f) and is in place at at-2f.
// Between keys nothing moves, except blinks every few seconds.
export function perform(g, t, track, o = {}) {
  let pose = POSES.stand, prevPose = POSES.stand, kp = -1;
  let face = 'neutral', prevFace = 'neutral', fAt = -9;
  let look = [0, 0];
  for (const k of track) {
    if (k.pose && t >= k.at - 9 * F) { prevPose = pose; pose = typeof k.pose === 'string' ? POSES[k.pose] : k.pose; kp = k.at; }
    if (k.face && t >= k.at - 4 * F) { prevFace = face; face = k.face; fAt = k.at; }
    if (k.look && t >= k.at - 6 * F) look = k.look;
  }
  // Body: ease out with a small overshoot, done at at-4f.
  const u = clamp((t - (kp - 9 * F)) / (5 * F));
  const e = u >= 1 ? 1 : outCubic(u) + Math.sin(u * Math.PI) * 0.08;
  let p = kp < 0 ? pose : mixPose(prevPose, pose, e);
  // Head lags 3 frames.
  const uh = clamp((t - (kp - 6 * F)) / (5 * F));
  const eh = outCubic(uh);
  const ph = kp < 0 ? pose : mixPose(prevPose, pose, eh);
  p = { ...p, hX: ph.hX || 0, hY: ph.hY || 0, hZ: ph.hZ || 0 };
  if (o.layer) p = addPose(p, o.layer);
  g.pose(p);

  // Face: swap through a blink, plus a natural blink every 2.6-4 s.
  const df = Math.round((t - (fAt - 4 * F)) * FPS);
  let show = face;
  if (df === 0) show = 'half';
  else if (df === 1) show = 'closed';
  else if (df >= 2) {
    const seed = o.seed || 1;
    const period = 2.6 + hash(Math.floor(t / 3.3), seed) * 1.4;
    const ph = ((t + seed * 0.7) % period) * FPS;
    if (t - fAt > 0.4) { if (ph < 1) show = 'half'; else if (ph < 3) show = 'closed'; else if (ph < 4) show = 'half'; }
  }
  if (show === 'half' && FACES[face].happyEyes) show = face;
  g.setFace(show, look, show === 'half' || show === 'closed' ? prevFace : undefined);
}

// ---------------------------------------------------------------- shots

// Camera for one shot: from A to B with a creep that speeds up into the cut
// (velocity never 0 at the start, so the shot arrives moving).
export function shotCam(camera, u, A, B) {
  const e = 0.7 * u + 0.3 * u * u * u;
  const P = (k) => A[k].map((v, i) => lerp(v, B[k][i], e));
  camera.position.set(...P('pos'));
  camera.fov = lerp(A.fov ?? 40, B.fov ?? A.fov ?? 40, e);
  camera.updateProjectionMatrix();
  camera.lookAt(...P('at'));
}

// Render the shot list with 6-frame dissolves. shots: [{ a, b, scene, A, B | cam(camera, t, u), focus, blur, update(t, u) }].
export function playShots(S, ctx, t, shots) {
  const DIS = 6 * F;
  const i = Math.max(0, shots.findLastIndex((s) => t >= s.a));
  const draw = (s, alpha) => {
    const u = clamp((t - s.a) / (s.b - s.a + DIS), 0, 1.2);
    s.update?.(t, u);
    // A shot can steer its own camera (e.g. tracking a walk); else A → B.
    if (s.cam) s.cam(S.camera, t, u); else shotCam(S.camera, u, s.A, s.B);
    const focus = typeof s.focus === 'function' ? s.focus(t) : s.focus;
    S.render(ctx, s.scene, { focus, blur: s.blur ?? 0.6, alpha });
  };
  const k = i > 0 ? clamp((t - shots[i].a) / DIS) : 1;
  if (k < 1) { draw(shots[i - 1], 1); draw(shots[i], k); } else draw(shots[i], 1);
  return shots[i];
}

// ---------------------------------------------------------------- facts as objects

// A mechanical counter: n drums of digits on a dark housing. `set(value)` rolls
// them (fractional values roll smoothly; tens follow the ones like an odometer).
export function counter(n = 3, o = {}) {
  const g = new THREE.Group();
  // The texture's u runs around the drum (screen up at the front), v along the
  // axis (screen left → right), so each digit is drawn turned 90°. Digit d sits
  // at u = (9.5 - d) / 10: counting up rolls the drum like an odometer.
  const tex = canvasTex(1280, 128, (c, w, h) => {
    c.fillStyle = o.drum || '#FBF4E2'; c.fillRect(0, 0, w, h);
    c.fillStyle = o.ink || '#2A1C14'; c.font = '800 112px "Baloo 2", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let d = 0; d < 10; d++) {
      c.save(); c.translate((9.5 - d) * (w / 10), h / 2); c.rotate(Math.PI / 2); c.fillText(String(d), 0, 8); c.restore();
    }
  });
  const R = 0.22, Wd = 0.3;
  part(box(n * (Wd + 0.04) + 0.14, R * 2 + 0.18, R * 2 + 0.1, 0.06), o.housing || '#2B2F3A', g, 0, 0, -0.08);
  const drums = [];
  for (let i = 0; i < n; i++) {
    const d = new THREE.Mesh(G('drum', () => new THREE.CylinderGeometry(R, R, Wd, 40, 1)), [new THREE.MeshToonMaterial({ map: tex, gradientMap: ramp, emissive: '#FFF6DE', emissiveMap: tex, emissiveIntensity: 0.25 }), toon('#C9BFA8'), toon('#C9BFA8')]);
    d.rotation.z = Math.PI / 2;
    const holder = new THREE.Group(); holder.position.x = (i - (n - 1) / 2) * (Wd + 0.04); holder.add(d);
    g.add(holder); drums.push(d);
  }
  g.set = (v) => {
    for (let i = 0; i < n; i++) {
      // Odometer: a drum only turns during the last unit before its carry.
      const place = 10 ** (n - 1 - i);
      const d = Math.floor(v / place), lower = v - d * place;
      const roll = d + clamp(lower - (place - 1));
      drums[i].rotation.x = -((roll % 10) + 0.5) / 10 * Math.PI * 2;
    }
  };
  g.set(0);
  return g;
}

// A tear-off day calendar. `pages` from back to front; `flip(i, k)` lifts page i up and over.
export function flipCalendar(pages, o = {}) {
  const g = new THREE.Group();
  const Wc = o.w || 1.1, Hc = o.h || 1.4;
  part(box(Wc + 0.12, Hc + 0.34, 0.06, 0.03), o.board || '#B8442E', g, 0, 0.1, -0.05);
  part(cyl(0.05, 0.05, Wc + 0.2, 16), '#D8B04A', g, 0, Hc / 2 + 0.22, 0, { r: [0, 0, Math.PI / 2] });
  const sheets = pages.map((paint, i) => {
    const tex = canvasTex(440, 560, paint);
    const hinge = new THREE.Group(); hinge.position.set(0, Hc / 2, 0.012 * (i + 1)); g.add(hinge);
    const m = new THREE.Mesh(G(`sheet${Wc}|${Hc}`, () => { const p = new THREE.PlaneGeometry(Wc, Hc, 1, 8); p.translate(0, -Hc / 2, 0); return p; }),
      new THREE.MeshToonMaterial({ map: tex, gradientMap: ramp, side: THREE.DoubleSide, emissive: '#FFFFFF', emissiveMap: tex, emissiveIntensity: 0.12 }));
    m.castShadow = true; hinge.add(m);
    return hinge;
  });
  g.flip = (i, k) => {
    const h = sheets[i];
    h.rotation.x = -k * Math.PI * 1.05;
    h.visible = k < 0.98;
  };
  return g;
}

// ---------------------------------------------------------------- props

export function tree(parent, x, z, s = 1, o = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
  part(cyl(0.12, 0.18, 1.6, 12), '#7A5034', g, 0, 0.8, 0);
  const leaf = o.leaf || '#4E9A48';
  for (let i = 0; i < 5; i++) {
    const a = i * 1.3 + x, r = 0.5 + hash(i, x * 10 | 0) * 0.3;
    part(ball(r, 20, 14), i % 2 ? leaf : (o.leaf2 || '#62AE52'), g, Math.cos(a) * 0.45, 1.9 + (i % 3) * 0.28, Math.sin(a) * 0.35, { ink: 0.02 });
  }
  return g;
}
export function palm(parent, x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
  for (let i = 0; i < 8; i++) part(cyl(0.09, 0.11, 0.42, 10), i % 2 ? '#8A6440' : '#9C7450', g, Math.sin(i * 0.25) * 0.06 * i, 0.2 + i * 0.4, 0, { r: [0, 0, -0.05 * i] });
  // Fronds: each on its own yaw pivot at the crown, drooping outward.
  for (let i = 0; i < 7; i++) {
    const yaw = new THREE.Group(); yaw.position.set(0.35, 3.3, 0); yaw.rotation.y = i * 0.9; g.add(yaw);
    part(box(1.3, 0.04, 0.3, 0.02), i % 2 ? '#3E9A4A' : '#52B05A', yaw, 0.6, -0.25, 0, { r: [0, 0, -0.45], ink: 0.012 });
  }
  return g;
}
export function hut(parent, x, z, s = 1, rot = 0, o = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); g.rotation.y = rot; parent.add(g);
  part(box(2, 1.3, 1.6, 0.06), o.wall || '#D9A877', g, 0, 0.65, 0);
  part(box(0.5, 0.9, 0.05, 0.03), '#6A4126', g, 0.3, 0.45, 0.81);
  part(box(0.36, 0.32, 0.05, 0.03), '#3A2A22', g, -0.5, 0.8, 0.81);
  const roof = part(cone(1.62, 1.0, 4), o.roof || '#C9A04E', g, 0, 1.78, 0, { r: [0, Math.PI / 4, 0], s: [1, 1, 0.82] });
  part(box(2.2, 0.08, 1.8, 0.03), '#B98B3E', g, 0, 1.31, 0, { ink: 0.012 });
  return roof;
}
export function pot(parent, x, y, z, s = 1, color = '#B5582E') {
  return part(lathe('pot', [[0, 0], [0.16, 0.02], [0.24, 0.16], [0.2, 0.32], [0.11, 0.38], [0.13, 0.44], [0, 0.44]], 24), color, parent, x, y, z, { s, ink: 0.014 });
}
export function rock(parent, x, z, s = 1, color = '#A69A88') {
  const r = part(G('rock', () => { const g = new THREE.IcosahedronGeometry(0.4, 1); return g; }), color, parent, x, 0.12 * s, z, { s: [s, s * 0.6, s * 0.9], ink: 0.014 });
  r.rotation.y = x;
  return r;
}
export function tuft(parent, x, z, color = '#6FA84A') {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  for (let i = 0; i < 3; i++) part(cone(0.05, 0.3, 6), color, g, (i - 1) * 0.06, 0.15, 0, { r: [0, 0, (i - 1) * 0.35], ink: 0.008, shadow: false });
  return g;
}
export function ground(parent, color, w = 60, d = 60, o = {}) {
  const m = new THREE.Mesh(G(`gr${w}|${d}`, () => new THREE.PlaneGeometry(w, d)), toon(color, o));
  m.rotation.x = -Math.PI / 2; m.receiveShadow = true;
  parent.add(m);
  return m;
}

// ---------------------------------------------------------------- 2D layer

// One-word caption at ~70% height: heavy white with a dark stroke, pops on its word.
export function wordCaption(ctx, words, t, o = {}) {
  const i = words.findLastIndex((w) => t >= w.start - 0.02);
  if (i < 0) return;
  const w = words[i];
  if (t > w.end + 0.35 && (!words[i + 1] || t < words[i + 1].start - 0.02)) return;
  const text = w.word.replace(/[।,.!?]/g, '');
  const k = clamp((t - w.start + 0.02) / (3 * F));
  const s = 0.86 + 0.14 * outCubic(k);
  ctx.save();
  ctx.translate(W / 2, (o.y ?? 0.7) * H);
  ctx.scale(s, s);
  ctx.font = `800 ${o.size || 92}px "Baloo 2", "Noto Sans Devanagari", sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  ctx.strokeStyle = '#141014'; ctx.lineWidth = 16; ctx.strokeText(text, 0, 0);
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#FFFFFF'; ctx.fillText(text, 0, 0);
  ctx.restore();
}

// Soft vignette and fine film grain (deterministic per frame).
let grain;
export function finish(ctx, t) {
  const v = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.32, W / 2, H * 0.5, H * 0.75);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(20,10,6,0.38)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  if (!grain) {
    grain = [0, 1, 2, 3].map((s) => {
      const c = document.createElement('canvas'); c.width = c.height = 256;
      const x = c.getContext('2d'), d = x.createImageData(256, 256);
      for (let i = 0; i < d.data.length; i += 4) { const g = hash(i, s + 9) * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = g; d.data[i + 3] = 14; }
      x.putImageData(d, 0, 0);
      return c;
    });
  }
  ctx.save();
  ctx.globalCompositeOperation = 'overlay';
  ctx.fillStyle = ctx.createPattern(grain[Math.floor(t * FPS) % 4], 'repeat');
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}
