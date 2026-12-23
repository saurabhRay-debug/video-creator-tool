// 3D pop-up diorama kit for the history series (16:9, 1920x1080).
// The look: the user's book lies on a desk, opens, and the page's world pops
// up as a paper theatre of extruded geometric cutouts (Indian shadow-puppet
// shapes with Kurzgesagt-style flat colour), lit by a low sunset sun with a
// golden rim-glow. Three.js renders it on the GPU. The frame is then copied
// into the page's 2D canvas, where captions, labels, vignette and grain go.
// Like every engine file, a frame depends only on `t`, never the clock.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutlinePass } from 'three/addons/postprocessing/OutlinePass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { clamp, hash, lerp, outBack } from './core.js';

export { THREE };
export const W = 1920, H = 1080;

// Sky palettes from the style brief (top → horizon). Sun colours are core + bloom.
export const SKY = {
  war: { stops: ['#3D0C08', '#9E2A1B', '#C2452A', '#D95B38'], sun: '#FFE5B4', bloom: '#E87A48' },
  sunset: { stops: ['#2C142C', '#4A1F35', '#9E4738', '#D98248'], sun: '#FAD056', bloom: '#F59E42' },
  memory: { stops: ['#5E3416', '#7E4B24', '#9E6332', '#D99B52'], sun: '#FFE3A8', bloom: '#E8A85A' },
  night: { stops: ['#140A1C', '#1C0D26', '#2A1430', '#381B36'], sun: '#F3EBD2', bloom: '#9C8AB8' },
};

// ---------------------------------------------------------------- stage

// Renderer + scene + camera + post (bloom for the sun and glints, an outline
// pass for the golden rim-glow around heroes). `draw(ctx)` renders and copies.
export function stage(o = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = o.exposure ?? 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(o.background || '#140B09');
  const camera = new THREE.PerspectiveCamera(o.fov ?? 35, W / H, 0.05, 400);

  // Multisampled target, so edges stay clean through the post passes.
  const target = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, target);
  composer.setPixelRatio(1);
  composer.setSize(W, H);
  composer.addPass(new RenderPass(scene, camera));
  const outline = new OutlinePass(new THREE.Vector2(W, H), scene, camera);
  outline.edgeStrength = 2.6;
  outline.edgeGlow = 0.6;
  outline.edgeThickness = 1.4;
  outline.visibleEdgeColor.set('#FFE08A');
  // Black = no glow where the hero is hidden behind a wall.
  outline.hiddenEdgeColor.set('#000000');
  composer.addPass(outline);
  const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.55, 0.6, 0.86);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  return {
    renderer, scene, camera, composer, outline, bloom,
    draw(ctx) {
      composer.render();
      ctx.drawImage(renderer.domElement, 0, 0, W, H);
    },
    // Screen position of a world point, for 2D labels that follow 3D props.
    toScreen(v) {
      const p = v.clone().project(camera);
      return { x: (p.x * 0.5 + 0.5) * W, y: (-p.y * 0.5 + 0.5) * H, behind: p.z > 1 };
    },
  };
}

// Camera path through time-stamped keys: [{t, pos:[x,y,z], at:[x,y,z], fov?}].
// Catmull-Rom between keys, so the camera never stops dead at a key.
export function cameraPath(keys) {
  const cr = (p0, p1, p2, p3, s) => {
    const s2 = s * s, s3 = s2 * s;
    return 0.5 * (2 * p1 + (-p0 + p2) * s + (2 * p0 - 5 * p1 + 4 * p2 - p3) * s2 + (-p0 + 3 * p1 - 3 * p2 + p3) * s3);
  };
  const pick = (t, field, n) => {
    let i = keys.findLastIndex((k) => k.t <= t);
    if (i < 0) return keys[0][field] ?? n;
    if (i >= keys.length - 1) return keys[keys.length - 1][field] ?? n;
    const s = clamp((t - keys[i].t) / (keys[i + 1].t - keys[i].t));
    const k = (j) => keys[clamp(j, 0, keys.length - 1)][field] ?? n;
    if (typeof n === 'number') return cr(k(i - 1), k(i), k(i + 1), k(i + 2), s);
    return [0, 1, 2].map((a) => cr(k(i - 1)[a], k(i)[a], k(i + 1)[a], k(i + 2)[a], s));
  };
  return (camera, t, shake = 0) => {
    const p = pick(t, 'pos', [0, 0, 0]), a = pick(t, 'at', [0, 0, 0]);
    // Hand-held breathing, so even a "still" shot drifts a little.
    const bx = Math.sin(t * 0.7) * 0.04 + Math.sin(t * 23.1) * shake, by = Math.cos(t * 0.53) * 0.03 + Math.cos(t * 19.7) * shake;
    camera.position.set(p[0] + bx, p[1] + by, p[2]);
    camera.lookAt(a[0], a[1], a[2]);
    camera.fov = pick(t, 'fov', 35);
    camera.updateProjectionMatrix();
  };
}

// ---------------------------------------------------------------- cutouts

const matCache = new Map();
export function mat(color, o = {}) {
  const key = `${color}|${o.rough ?? 0.62}|${o.emissive || ''}|${o.ei ?? 0}|${o.metal ?? 0}`;
  if (!matCache.has(key)) {
    matCache.set(key, new THREE.MeshStandardMaterial({
      color, roughness: o.rough ?? 0.62, metalness: o.metal ?? 0,
      emissive: o.emissive || '#000000', emissiveIntensity: o.ei ?? 0,
    }));
  }
  return matCache.get(key);
}

// Shape helpers in the cutout's own 2D plane (x right, y up).
export function poly(pts) {
  const s = new THREE.Shape();
  pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  return s;
}
export function ellipse(cx, cy, rx, ry, a0 = 0, a1 = Math.PI * 2) {
  const s = new THREE.Shape();
  s.absellipse(cx, cy, rx, ry, a0, a1, false, 0);
  return s;
}
export function roundRect(x, y, w, h, r) {
  const s = new THREE.Shape();
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
// Smooth closed outline through points (rounded geometric look).
export function blob(pts) {
  const s = new THREE.Shape();
  const n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const m0 = mid(pts[n - 1], pts[0]);
  s.moveTo(m0[0], m0[1]);
  for (let i = 0; i < n; i++) {
    const m = mid(pts[i], pts[(i + 1) % n]);
    s.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]);
  }
  return s;
}

// An extruded cutout piece with a small bevel. The bevel catches the back
// light, which is what makes flat vector shapes read as 3D cut card.
export function cut(shape, color, o = {}) {
  const depth = o.depth ?? 0.06;
  const bevel = o.bevel ?? Math.min(0.025, depth * 0.4);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel * 0.8, bevelSegments: 2, curveSegments: o.seg ?? 28,
  });
  geo.translate(0, 0, -depth / 2);
  // Collinear points (a flat edge in a blob) give zero-length normals on the
  // side walls. The shader normalises them to NaN, and bloom/outline blurs
  // spread one NaN pixel into a big black block. Point them along +z instead.
  const nrm = geo.attributes.normal.array;
  for (let i = 0; i < nrm.length; i += 3) {
    const l = Math.hypot(nrm[i], nrm[i + 1], nrm[i + 2]);
    if (!(l > 1e-6)) { nrm[i] = 0; nrm[i + 1] = 0; nrm[i + 2] = 1; } else if (Math.abs(l - 1) > 1e-3) { nrm[i] /= l; nrm[i + 1] /= l; nrm[i + 2] /= l; }
  }
  const m = new THREE.Mesh(geo, o.material || mat(color, o));
  m.castShadow = o.shadow ?? true;
  m.receiveShadow = true;
  if (o.z) m.position.z = o.z;
  return m;
}

// A group whose origin sits at (x, y) in the parent: rotate it to pivot there.
export function pivot(parent, x, y, z = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}

// ---------------------------------------------------------------- textures

export function canvasTexture(w, h, paint, o = {}) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  paint(cv.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  if (o.repeat) { tex.wrapS = tex.wrapT = THREE.RepeatWrapping; }
  return tex;
}

// Baked Harappan brick: warm orange-red bricks in English bond, pale mortar.
let brickImg = null;
export function brickMaterial(w, h, tint = '#B5603A') {
  if (!brickImg) {
    brickImg = canvasTexture(512, 256, (c, cw, ch) => {
      c.fillStyle = '#E0B48A'; c.fillRect(0, 0, cw, ch);
      const rows = 8, bh = ch / rows;
      for (let r = 0; r < rows; r++) {
        const bw = r % 2 ? cw / 4 : cw / 8;
        for (let x = -(r % 4 === 1 ? bw / 2 : 0), i = 0; x < cw; x += bw, i++) {
          const v = hash(r * 31 + i, 5);
          c.fillStyle = `hsl(${16 + v * 10}, ${48 + v * 14}%, ${40 + v * 12}%)`;
          c.fillRect(x + 3, r * bh + 3, bw - 6, bh - 6);
          c.fillStyle = 'rgba(255,220,180,0.18)';
          c.fillRect(x + 3, r * bh + 3, bw - 6, 4);
        }
      }
    }, { repeat: true });
  }
  const key = `brick|${w.toFixed(2)}|${h.toFixed(2)}|${tint}`;
  if (!matCache.has(key)) {
    const tex = brickImg.clone();
    tex.needsUpdate = true;
    tex.repeat.set(Math.max(1, w / 1.6), Math.max(1, h / 0.8));
    matCache.set(key, new THREE.MeshStandardMaterial({ map: tex, color: tint === '#B5603A' ? '#FFFFFF' : tint, roughness: 0.85 }));
  }
  return matCache.get(key);
}

// Brick box with its texture scaled to the box, so bricks stay one size.
export function brickBox(w, h, d, o = {}) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const front = brickMaterial(w, h, o.tint), side = brickMaterial(d, h, o.tint), top = brickMaterial(w, d, o.tint);
  const m = new THREE.Mesh(geo, [side, side, top, top, front, front]);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

// ---------------------------------------------------------------- sky + water

// Painted sky card: four-stop gradient, a crisp sun disk with bloom, and
// diagonal god-rays. Colours go over 1.0 at the sun core so bloom catches it.
export function skyCard(w, h, palette = SKY.sunset, o = {}) {
  const col = (hex) => new THREE.Color(hex);
  const uniforms = {
    uT: { value: 0 }, uFade: { value: 1 },
    c0: { value: col(palette.stops[0]) }, c1: { value: col(palette.stops[1]) },
    c2: { value: col(palette.stops[2]) }, c3: { value: col(palette.stops[3]) },
    sun: { value: col(palette.sun) }, bloomC: { value: col(palette.bloom) },
    sunPos: { value: new THREE.Vector2(o.sunX ?? 0.56, o.sunY ?? 0.3) }, sunR: { value: o.sunR ?? 0.16 },
    aspect: { value: w / h }, rays: { value: o.rays ?? 0.22 },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `
      varying vec2 vUv; uniform float uT, uFade, sunR, aspect, rays;
      uniform vec3 c0, c1, c2, c3, sun, bloomC; uniform vec2 sunPos;
      void main(){
        float y = 1.0 - vUv.y;
        vec3 c = y < 0.35 ? mix(c0, c1, y / 0.35) : y < 0.7 ? mix(c1, c2, (y - 0.35) / 0.35) : mix(c2, c3, (y - 0.7) / 0.3);
        vec2 d = (vUv - sunPos) * vec2(aspect, 1.0);
        float r = length(d);
        c += bloomC * 0.6 * exp(-r * r / (sunR * sunR * 5.0));
        c += bloomC * 0.35 * exp(-r / (sunR * 3.5));
        float disk = 1.0 - smoothstep(sunR - 0.004, sunR, r);
        c = mix(c, sun * 1.5, disk);
        float a = atan(d.y, d.x);
        float ray = pow(max(0.0, sin(a * 9.0 + uT * 0.15) * 0.5 + 0.5), 6.0) * (1.0 - smoothstep(0.1, 1.2, r)) * (1.0 - disk);
        c += bloomC * ray * rays;
        gl_FragColor = vec4(c * uFade, 1.0);
      }`,
  });
  const geo = new THREE.PlaneGeometry(w, h, 32, 1);
  // Bend the card into a shallow curve like a theatre cyclorama.
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i); pos.setZ(i, -((x / (w / 2)) ** 2) * (o.curve ?? w * 0.12)); }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, material);
  mesh.userData.uniforms = uniforms;
  return mesh;
}

// Warm bronze river band with oscillating specular sun streaks.
export function waterPlane(w, d, o = {}) {
  const uniforms = {
    uT: { value: 0 },
    a: { value: new THREE.Color(o.deep || '#7A4938') }, b: { value: new THREE.Color(o.light || '#C47D4E') },
    glint: { value: new THREE.Color(o.glint || '#FAD056') }, streaks: { value: o.streaks ?? 16 },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `
      varying vec2 vUv; uniform float uT, streaks; uniform vec3 a, b, glint;
      void main(){
        vec3 c = mix(b, a, vUv.y);
        float row = vUv.y * streaks;
        float fr = fract(row), id = floor(row);
        float wob = sin(id * 7.1 + uT * 1.3) * 0.08;
        float len = 0.18 + 0.12 * sin(id * 3.7 + uT * 0.9);
        float cx = 0.5 + sin(id * 2.3) * 0.25 + wob;
        float line = (1.0 - smoothstep(0.35, 0.5, abs(fr - 0.5) * 2.0 + 0.3)) * (1.0 - smoothstep(len * 0.6, len, abs(vUv.x - cx)));
        c += glint * line * 0.9;
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.receiveShadow = true;
  mesh.userData.uniforms = uniforms;
  return mesh;
}

// ---------------------------------------------------------------- bokeh

// Rising golden dust in a box: soft additive discs, sized in screen pixels.
export function bokeh(n, box, o = {}) {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(n * 3), size = new Float32Array(n), alpha = new Float32Array(n);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('size', new THREE.BufferAttribute(size, 1));
  geo.setAttribute('alpha', new THREE.BufferAttribute(alpha, 1));
  const material = new THREE.ShaderMaterial({
    uniforms: { color: { value: new THREE.Color(o.color || '#FFE3A8') } },
    vertexShader: `attribute float size; attribute float alpha; varying float vA;
      void main(){ vA = alpha; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = clamp(size * (30.0 / max(-mv.z, 0.1)), 0.0, 96.0); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 color; varying float vA;
      void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; float a = (1.0 - smoothstep(0.2, 1.0, r)) * max(vA, 0.0); gl_FragColor = vec4(color * 1.6, a); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(geo, material);
  points.frustumCulled = false;
  const [x0, y0, z0, x1, y1, z1] = box;
  points.userData.update = (t, k = 1) => {
    for (let i = 0; i < n; i++) {
      const sp = lerp(0.25, 0.55, hash(i, 2)) * (o.speed ?? 1);
      const yy = ((hash(i, 3) + t * sp / (y1 - y0)) % 1);
      pos[i * 3] = lerp(x0, x1, hash(i, 1)) + Math.sin(t * 0.6 + i) * 0.25;
      pos[i * 3 + 1] = lerp(y0, y1, yy);
      pos[i * 3 + 2] = lerp(z0, z1, hash(i, 4));
      size[i] = lerp(o.min ?? 1.5, o.max ?? 5, hash(i, 5)) * (o.scale ?? 1);
      alpha[i] = lerp(0.2, 0.65, hash(i, 6)) * k * Math.sin(yy * Math.PI);
    }
    geo.attributes.position.needsUpdate = geo.attributes.size.needsUpdate = geo.attributes.alpha.needsUpdate = true;
  };
  return points;
}

// ---------------------------------------------------------------- puppet rig

// Master geometric cutout puppet, about 5.8 heads tall, origin between the
// feet. Parts are extruded card layered in z. `update(t, pose)` animates the
// breathing, blinks, head tilt, brows and the two 3-piece arms.
// skin/cloth colours and extras (beard, headband, shawl…) come from `o`.
export function puppet(o = {}) {
  const root = new THREE.Group();
  const body = pivot(root, 0, 0);
  const D = 0.05; // card thickness
  const skin = o.skin || '#B9804F', skinDark = o.skinDark || '#8E5B35', line = '#23140D';
  const add = (parent, shape, color, z, oo = {}) => { const m = cut(shape, color, { depth: oo.depth ?? D, ...oo }); m.position.z = z; parent.add(m); return m; };

  // Legs and feet. `o.lower` picks the costume below the waist:
  // 'dhoti' (pleats + patka), 'robe' (plain to the ankles), 'skirt' (flared
  // lehenga) or 'pants' (two legs). `o.top` is a kurta/tunic over the torso.
  const lower = o.lower || 'dhoti', dhoti = o.dhoti || '#D8CEBE';
  add(body, poly([[-0.34, 0], [-0.08, 0], [-0.1, 0.12], [-0.3, 0.12]]), o.feet || '#3A2216', 0.02);
  add(body, poly([[0.08, 0], [0.34, 0], [0.3, 0.12], [0.1, 0.12]]), o.feet || '#3A2216', 0.02);
  const legC = lower === 'pants' ? dhoti : skin;
  add(body, poly([[-0.22, 0.1], [-0.05, 0.1], [-0.06, 1.42], [-0.26, 1.42]]), legC, -0.02);
  add(body, poly([[0.05, 0.1], [0.22, 0.1], [0.26, 1.42], [0.06, 1.42]]), legC, -0.02);
  if (lower === 'dhoti') {
    add(body, poly([[-0.42, 0.38], [0.42, 0.38], [0.33, 1.42], [-0.33, 1.42]]), dhoti, 0);
    for (let i = -2; i <= 2; i++) add(body, poly([[i * 0.12 - 0.012, 0.42], [i * 0.12 + 0.012, 0.42], [i * 0.1 + 0.01, 1.34], [i * 0.1 - 0.01, 1.34]]), mixHex(dhoti, line, 0.35), 0.03, { depth: 0.01, bevel: 0 });
    add(body, poly([[-0.08, 0.3], [0.08, 0.3], [0.06, 1.3], [-0.06, 1.3]]), o.patka || '#8E2420', 0.035, { depth: 0.02 });
  } else if (lower === 'robe') {
    add(body, poly([[-0.4, 0.12], [0.4, 0.12], [0.34, 1.42], [-0.34, 1.42]]), dhoti, 0);
    add(body, poly([[-0.4, 0.12], [0.4, 0.12], [0.39, 0.2], [-0.39, 0.2]]), mixHex(dhoti, line, 0.3), 0.03, { depth: 0.01, bevel: 0 });
  } else if (lower === 'skirt') {
    add(body, poly([[-0.56, 0.12], [0.56, 0.12], [0.3, 1.42], [-0.3, 1.42]]), dhoti, 0);
    add(body, poly([[-0.56, 0.12], [0.56, 0.12], [0.54, 0.24], [-0.54, 0.24]]), o.hem || '#E5B24C', 0.03, { depth: 0.015, bevel: 0, metal: 0.3 });
  }
  if (o.sash !== null) add(body, roundRect(-0.36, 1.36, 0.72, 0.13, 0.04), o.sash || '#D4AC2B', 0.04, { depth: 0.04, metal: 0.4, rough: 0.35 });

  // Torso (breathes): inverted trapezoid with chest linework.
  const torso = pivot(body, 0, 1.42);
  if (o.female) torso.scale.x = 0.86;
  add(torso, poly([[-0.2, 0], [0.2, 0], [0.47, 1.12], [0.36, 1.24], [-0.36, 1.24], [-0.47, 1.12]]), skin, 0);
  if (o.top) {
    const len = o.topLen ?? 0.5;
    add(torso, poly([[-0.34, -len], [0.34, -len], [0.24, 0.05], [0.48, 1.12], [0.36, 1.25], [0.1, 1.2], [0, 1.06], [-0.1, 1.2], [-0.36, 1.25], [-0.48, 1.12], [-0.24, 0.05]]), o.top, 0.03, { depth: 0.03 });
    if (o.trim) add(torso, poly([[-0.34, -len], [0.34, -len], [0.33, -len + 0.07], [-0.33, -len + 0.07]]), o.trim, 0.05, { depth: 0.01, bevel: 0, metal: 0.3 });
  } else if (!o.female) {
    const lineM = (pts) => add(torso, poly(pts), line, 0.03, { depth: 0.008, bevel: 0, shadow: false });
    lineM([[-0.3, 1.02], [-0.04, 0.98], [-0.04, 0.995], [-0.3, 1.035]]); // collarbones
    lineM([[0.04, 0.98], [0.3, 1.02], [0.3, 1.035], [0.04, 0.995]]);
    lineM([[-0.27, 0.72], [-0.03, 0.68], [-0.03, 0.695], [-0.27, 0.735]]); // pectorals
    lineM([[0.03, 0.68], [0.27, 0.72], [0.27, 0.735], [0.03, 0.695]]);
    lineM([[-0.006, 0.18], [0.006, 0.18], [0.006, 0.62], [-0.006, 0.62]]); // abs
  }
  if (o.shawl) o.shawl(torso, add);

  // Neck and head (head pivots at the neck).
  add(torso, poly([[-0.09, 1.16], [0.09, 1.16], [0.08, 1.36], [-0.08, 1.36]]), skinDark, -0.01);
  const head = pivot(torso, 0, 1.32);
  if (o.backHair) add(head, ellipse(0, 0.36, 0.3, 0.33), o.backHair, -0.04);
  add(head, blob([[-0.25, 0.42], [-0.24, 0.16], [-0.12, 0.0], [0.12, 0.0], [0.24, 0.16], [0.25, 0.42], [0.18, 0.66], [-0.18, 0.66]]), skin, 0);
  add(head, ellipse(-0.255, 0.36, 0.045, 0.07), skinDark, -0.01); // ears
  add(head, ellipse(0.255, 0.36, 0.045, 0.07), skinDark, -0.01);
  // Nose and mouth.
  add(head, poly([[0, 0.38], [0.035, 0.24], [-0.03, 0.24]]), skinDark, 0.03, { depth: 0.02 });
  const mouth = add(head, ellipse(0, 0.17, 0.06, 0.014), '#5A2418', 0.035, { depth: 0.01, bevel: 0 });

  // Eyes: almond sclera, dark lid arch, iris and one highlight (upper-left).
  const eyes = [];
  for (const sx of [-1, 1]) {
    const eye = pivot(head, sx * 0.1, 0.4, 0.035);
    if (o.female) eye.scale.setScalar(1.18);
    const almond = new THREE.Shape();
    almond.moveTo(-0.065, 0); almond.quadraticCurveTo(0, 0.05, 0.065, 0); almond.quadraticCurveTo(0, -0.04, -0.065, 0);
    add(eye, almond, '#FFFFFF', 0, { depth: 0.01, bevel: 0, rough: 0.3 });
    add(eye, ellipse(0, -0.002, 0.024, 0.026), '#1C120C', 0.008, { depth: 0.01, bevel: 0 });
    add(eye, ellipse(-0.008, 0.008, 0.007, 0.007), '#FFFFFF', 0.016, { depth: 0.004, bevel: 0, emissive: '#FFFFFF', ei: 0.8 });
    const lid = new THREE.Shape();
    lid.moveTo(-0.075, 0.0); lid.quadraticCurveTo(0, 0.07, 0.075, 0.0); lid.quadraticCurveTo(0, 0.045, -0.075, 0.0);
    add(eye, lid, '#110B09', 0.02, { depth: 0.01, bevel: 0 });
    // Eyelid shutter for blinks and the meditative half-closed look.
    const shut = pivot(eye, 0, 0.03, 0.022);
    add(shut, roundRect(-0.07, -0.07, 0.14, 0.07, 0.03), skin, 0, { depth: 0.006, bevel: 0 });
    shut.scale.y = 0.001;
    const brow = pivot(head, sx * 0.1, 0.5, 0.04);
    add(brow, poly([[-0.07, -0.01], [0.07, -0.01], [0.06, 0.012], [-0.06, 0.014]]), '#1C120C', 0, { depth: 0.012, bevel: 0 });
    eyes.push({ eye, shut, brow, sx });
  }
  if (o.face) o.face(head, add);

  // Arms: deltoid cap + upper arm + forearm (elbow pivot) + hand.
  const arms = [];
  for (const sx of [-1, 1]) {
    const sh = pivot(torso, sx * 0.43, 1.12, sx * 0.02 + 0.01);
    const sleeve = o.sleeve && o.sleeve(sx);
    add(sh, ellipse(0, 0, 0.11, 0.1), sleeve || skin, 0.01);
    add(sh, poly([[-0.085, 0], [0.085, 0], [0.07, -0.56], [-0.07, -0.56]]), sleeve || skin, 0);
    const fore = o.fullSleeve ? sleeve : null;
    if (o.armband && o.armband(sx)) add(sh, roundRect(-0.09, -0.24, 0.18, 0.06, 0.02), '#E5B24C', 0.02, { depth: 0.04, metal: 0.5, rough: 0.3 });
    const el = pivot(sh, 0, -0.54, 0.005);
    add(el, ellipse(0, 0, 0.07, 0.07), fore || skin, 0);
    add(el, poly([[-0.07, 0], [0.07, 0], [0.05, -0.5], [-0.05, -0.5]]), fore || skin, 0);
    if (o.bangles !== false) add(el, roundRect(-0.07, -0.53, 0.14, 0.05, 0.02), o.cuff || '#E5B24C', 0.01, { depth: 0.04, metal: 0.5, rough: 0.3 });
    const hand = pivot(el, 0, -0.52, 0.01);
    add(hand, blob([[-0.06, 0], [0.06, 0], [0.07, -0.1], [0.03, -0.16], [-0.04, -0.15], [-0.07, -0.08]]), skin, 0);
    add(hand, poly([[sx * -0.05, -0.02], [sx * -0.1, -0.08], [sx * -0.08, -0.1], [sx * -0.04, -0.06]]), skin, 0.01); // thumb
    arms.push({ sh, el, hand, sx });
  }

  if (o.body) o.body(body, add);
  root.userData.parts = { body, torso, head, eyes, arms, mouth };
  // pose: { lift:[l,r] 0..1 arm raise, point:[l,r] 0..1 forearm, look: -1..1, brow: -1..1, lids: 0..1, talk: 0..1 }
  root.userData.update = (t, pose = {}) => {
    const seed = o.seed ?? 1;
    torso.scale.y = 1 + 0.016 * (0.5 - 0.5 * Math.cos(t * Math.PI * 2 / 4));
    torso.scale.x = 1 + 0.006 * (0.5 - 0.5 * Math.cos(t * Math.PI * 2 / 4));
    head.rotation.z = Math.sin(t * 0.8 + seed) * 0.03 + (pose.tilt || 0);
    head.position.x = (pose.look || 0) * 0.02;
    // Blink every 3.2–4.2 s for 0.18 s.
    let blink = 0;
    const period = 3.2 + hash(seed, 9);
    const ph = (t + hash(seed, 8) * 3) % period;
    if (ph < 0.18) blink = Math.sin((ph / 0.18) * Math.PI);
    const lids = clamp(Math.max(blink, pose.lids || 0));
    for (const e of eyes) {
      e.shut.scale.y = Math.max(0.001, lids);
      e.brow.position.y = 0.5 + (pose.brow || 0) * 0.02;
      e.brow.rotation.z = -(pose.brow || 0) * 0.15 * e.sx;
    }
    mouth.scale.y = 1 + (pose.talk || 0) * (2 + 2 * Math.sin(t * 22));
    arms.forEach((a, i) => {
      const lift = (pose.lift || [0, 0])[i], pt = (pose.point || [0, 0])[i];
      // Positive sx swings outward with +z rotation, so one sign covers both arms.
      a.sh.rotation.z = a.sx * (0.08 + Math.sin(t * 1.1 + i) * 0.03 + lift * 1.9);
      a.el.rotation.z = a.sx * pt * 0.75;
      if (pose.wave && i === pose.waveArm) a.el.rotation.z += a.sx * Math.sin(t * 9) * 0.35;
    });
  };
  return root;
}

// Pop-up helper: a card hinged at its base, lying flat at k=0, standing at 1.
export function popUp(obj, k, axis = 'x') {
  const v = k <= 0 ? 0 : outBack(clamp(k));
  obj.rotation[axis] = -Math.PI / 2 * (1 - v);
  obj.visible = k > 0;
}

export function mixHex(a, b, k) {
  const ca = new THREE.Color(a), cb = new THREE.Color(b);
  return `#${ca.lerp(cb, k).getHexString()}`;
}

// ---------------------------------------------------------------- 2D finish

let grainCv = null;
// Warm-dark edge vignette and 3% film grain over the finished frame.
export function finish(ctx, t) {
  const g = ctx.createRadialGradient(W / 2, H * 0.52, H * 0.35, W / 2, H * 0.52, H * 1.05);
  g.addColorStop(0, 'rgba(15,5,8,0)');
  g.addColorStop(1, 'rgba(15,5,8,0.55)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (!grainCv) {
    grainCv = document.createElement('canvas');
    grainCv.width = grainCv.height = 256;
    const gc = grainCv.getContext('2d'), img = gc.createImageData(256, 256);
    for (let i = 0; i < 256 * 256; i++) { const v = hash(i, 77) * 255; img.data.set([v, v, v, 255], i * 4); }
    gc.putImageData(img, 0, 0);
  }
  const f = Math.floor(t * 30);
  ctx.save();
  ctx.globalAlpha = 0.05; ctx.globalCompositeOperation = 'overlay';
  const ox = -Math.floor(hash(f, 1) * 256), oy = -Math.floor(hash(f, 2) * 256);
  for (let x = ox; x < W; x += 256) for (let y = oy; y < H; y += 256) ctx.drawImage(grainCv, x, y);
  ctx.restore();
}

// Boxless cinematic subtitle: white with 1–2 gold power words, pops in per phrase.
// `parts` is [[text, gold?], …]. `k` 0..1 is the pop.
export function subtitle(ctx, parts, k, o = {}) {
  if (k <= 0) return;
  const size = o.size || 52, y = o.y ?? H * 0.86;
  ctx.save();
  ctx.font = `800 ${size}px "Baloo 2", "Noto Sans Devanagari", sans-serif`;
  const gap = size * 0.28;
  const widths = parts.map(([s]) => ctx.measureText(s).width);
  const total = widths.reduce((a, b) => a + b, 0) + gap * (parts.length - 1);
  let x = W / 2 - total / 2;
  const s = 0.85 + 0.15 * outBack(clamp(k));
  ctx.translate(W / 2, y); ctx.scale(s, s); ctx.translate(-W / 2, -y);
  ctx.globalAlpha = clamp(k * 2);
  ctx.textBaseline = 'middle';
  parts.forEach(([str, gold], i) => {
    ctx.shadowColor = 'rgba(0,0,0,0.88)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
    ctx.fillStyle = gold ? '#F5B841' : '#FFFFFF';
    ctx.fillText(str, x, y);
    ctx.shadowColor = 'rgba(0,0,0,0.95)'; ctx.shadowBlur = 2; ctx.shadowOffsetY = 0;
    ctx.fillText(str, x, y);
    x += widths[i] + gap;
  });
  ctx.restore();
}
