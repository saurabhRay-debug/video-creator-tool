// History series kit (प्राचीन भारत, 3D pop-up book). Built on diorama.js.
// Everything a history episode reuses lives here: the book, the cast of
// cutout puppets, sign cards, the 3D map of India, props, and the 2D layer
// (captions, HUD, trick cards, quiz cards, transitions).
// Like every engine file, a frame depends only on `t`, never the clock.
import { clamp, hash, inOutCubic, lerp, outBack, outCubic, win } from './core.js';
import {
  THREE, W, H, cut, mat, poly, ellipse, roundRect, blob, pivot, canvasTexture, puppet, mixHex, waterPlane,
} from './diorama.js';

export const FONT = (w, s) => `${w} ${s}px "Baloo 2", "Noto Sans Devanagari", sans-serif`;
export const GOLD = '#F5B841', CREAM = '#FFF3D6', PLUM = '#2A1020';

// ---------------------------------------------------------------- the book

// Page texture: a printed book page with the episode's pink heading and a
// few real lines from the book, the rest as grey text bars.
export function pageTexture(side, o = {}) {
  return canvasTexture(900, 1200, (c, w, h) => {
    c.fillStyle = '#F4EBDD'; c.fillRect(0, 0, w, h);
    const g = c.createLinearGradient(side === 'left' ? w : 0, 0, side === 'left' ? w - 120 : 120, 0);
    g.addColorStop(0, 'rgba(90,60,30,0.28)'); g.addColorStop(1, 'rgba(90,60,30,0)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#6B5B4B'; c.font = FONT(600, 26); c.textAlign = 'center';
    c.fillText(side === 'left' ? 'प्राचीन भारत' : 'इतिहास', w / 2, 60);
    let y = 120;
    const bars = (n) => {
      for (let i = 0; i < n; i++, y += 30) {
        const len = 0.75 + 0.25 * hash(y, side === 'left' ? 1 : 2);
        c.fillStyle = 'rgba(60,45,35,0.5)'; c.fillRect(70, y, (w - 140) * len, 9);
      }
    };
    if (side === 'right' && o.heading) {
      c.fillStyle = '#C2185B'; c.font = FONT(800, 50); c.textAlign = 'center';
      c.fillText(o.heading, w / 2, y + 24); y += 80; c.textAlign = 'left';
      c.fillStyle = '#2E2219'; c.font = FONT(600, 27);
      for (const l of o.lines || []) { c.fillText(l, 70, y); y += 38; }
      y += 10; bars(6);
      if (o.note) {
        c.fillStyle = 'rgba(214,120,160,0.35)'; c.fillRect(56, y + 6, w - 112, 150);
        c.fillStyle = '#7A1F45'; c.font = FONT(700, 26); c.fillText(o.note, 76, y + 50);
        y += 180;
      }
      bars(14);
    } else { bars(9); c.fillStyle = 'rgba(214,120,160,0.35)'; c.fillRect(56, y + 6, w - 112, 130); y += 160; bars(16); }
  });
}

function coverTexture(title, sub) {
  return canvasTexture(768, 1024, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#8A2433'); g.addColorStop(1, '#5A1220');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#E5B24C'; c.lineWidth = 10; c.strokeRect(40, 40, w - 80, h - 80);
    c.lineWidth = 3; c.strokeRect(62, 62, w - 124, h - 124);
    for (const [x, y] of [[62, 62], [w - 62, 62], [62, h - 62], [w - 62, h - 62]]) { c.fillStyle = '#E5B24C'; c.beginPath(); c.arc(x, y, 16, 0, 7); c.fill(); }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = 12; c.shadowOffsetY = 6;
    c.fillStyle = '#F5C75D'; c.font = FONT(800, 150); c.fillText(title, w / 2, h * 0.42);
    c.font = FONT(700, 58); c.fillStyle = '#FBE7B5'; c.fillText(sub, w / 2, h * 0.58);
    c.font = FONT(600, 36); c.fillStyle = '#E5B24C'; c.fillText('अध्याय 1', w / 2, h * 0.86);
  });
}

export const PAGE_W = 12, PAGE_D = 16, BLOCK = 1.2, COVER = 0.25;

// The book on its desk. Spine on the z axis at x = 0; the open spread's
// surface is y = 0. `update(t, open, flips)` swings the cover (0..1) and
// flutters the loose pages (array of 0..1).
export function book(parent, o = {}) {
  const g = new THREE.Group(); parent.add(g);
  const paper = mat('#EFE3CF', { rough: 0.9 }), edge = mat('#E4D5BC', { rough: 0.95 }), coverM = mat('#6E1A28', { rough: 0.55 });
  const right = new THREE.Group(), left = new THREE.Group(); g.add(right, left);
  const box = (w, h, d, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.castShadow = b.receiveShadow = true; return b; };
  const rc = box(PAGE_W + 0.3, COVER, PAGE_D + 0.4, coverM); rc.position.set(PAGE_W / 2 + 0.15, -BLOCK - COVER / 2, 0);
  const rb = box(PAGE_W, BLOCK, PAGE_D, [edge, edge, paper, paper, edge, edge]); rb.position.set(PAGE_W / 2, -BLOCK / 2, 0);
  const rp = new THREE.Mesh(new THREE.PlaneGeometry(PAGE_W, PAGE_D), new THREE.MeshStandardMaterial({ map: pageTexture('right', o.page), roughness: 0.92 }));
  rp.rotation.x = -Math.PI / 2; rp.position.set(PAGE_W / 2, 0.005, 0); rp.receiveShadow = true;
  right.add(rc, rb, rp);
  const lb = box(PAGE_W, BLOCK, PAGE_D, [edge, edge, paper, paper, edge, edge]); lb.position.set(PAGE_W / 2, BLOCK / 2, 0);
  const lc = box(PAGE_W + 0.3, COVER, PAGE_D + 0.4, [coverM, coverM, new THREE.MeshStandardMaterial({ map: coverTexture(o.title || 'इतिहास', o.sub || 'प्राचीन भारत'), roughness: 0.5 }), coverM, coverM, coverM]);
  lc.position.set(PAGE_W / 2 + 0.15, BLOCK + COVER / 2, 0);
  const lpTex = pageTexture('left'); lpTex.center.set(0.5, 0.5); lpTex.rotation = Math.PI;
  const lp = new THREE.Mesh(new THREE.PlaneGeometry(PAGE_W, PAGE_D), new THREE.MeshStandardMaterial({ map: lpTex, roughness: 0.92 }));
  lp.rotation.x = Math.PI / 2; lp.position.set(PAGE_W / 2, -0.005, 0); lp.receiveShadow = true;
  left.add(lb, lc, lp);
  const pages = [];
  for (let i = 0; i < 3; i++) {
    const pg = new THREE.Group();
    const geo = new THREE.PlaneGeometry(PAGE_W - 0.1, PAGE_D - 0.1, 12, 1);
    geo.rotateX(-Math.PI / 2); geo.translate(PAGE_W / 2, 0, 0);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#F2E8D8', roughness: 0.9, side: THREE.DoubleSide }));
    m.castShadow = true; pg.add(m); pg.position.y = 0.02 + i * 0.01; pg.visible = false;
    g.add(pg); pages.push({ pg, geo, base: geo.attributes.position.array.slice() });
  }
  const desk = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ map: woodTexture(), roughness: 0.7 }));
  desk.rotation.x = -Math.PI / 2; desk.position.y = -BLOCK - COVER; desk.receiveShadow = true;
  g.add(desk);
  g.userData.update = (t, open, flips = []) => {
    left.rotation.z = Math.PI * inOutCubic(clamp(open));
    pages.forEach((p, i) => {
      const k = clamp(flips[i] ?? 0);
      p.pg.visible = k > 0 && k < 1;
      p.pg.rotation.z = Math.PI * inOutCubic(k);
      const a = p.geo.attributes.position.array, bend = Math.sin(k * Math.PI) * 1.6;
      for (let v = 0; v < a.length; v += 3) a[v + 1] = p.base[v + 1] - bend * (p.base[v] / PAGE_W) ** 2;
      p.geo.attributes.position.needsUpdate = true;
    });
  };
  return g;
}

let woodTex = null;
export function woodTexture() {
  if (woodTex) return woodTex;
  woodTex = canvasTexture(1024, 1024, (c, w, h) => {
    c.fillStyle = '#3A2116'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) {
      const y = hash(i, 3) * h, a = 0.05 + 0.08 * hash(i, 4);
      c.strokeStyle = hash(i, 5) > 0.5 ? `rgba(20,10,6,${a})` : `rgba(120,70,40,${a})`;
      c.lineWidth = 1 + 5 * hash(i, 6);
      c.beginPath(); c.moveTo(0, y);
      for (let x = 0; x <= w; x += 64) c.lineTo(x, y + Math.sin(x * 0.01 + i) * 8);
      c.stroke();
    }
  }, { repeat: true });
  woodTex.repeat.set(8, 8);
  return woodTex;
}

// ---------------------------------------------------------------- sign cards

// A pop-up text card: thick card with a printed face (and an optional back
// face for flips), on a little stick. Size in world units: width `w`.
export function sign(text, o = {}) {
  const g = new THREE.Group();
  const size = o.size || 120, padX = 70, padY = 46;
  const measure = document.createElement('canvas').getContext('2d');
  measure.font = FONT(800, size);
  const lines = String(text).split('\n');
  const sub = o.sub ? [o.sub] : [];
  let tw = Math.max(...lines.map((l) => measure.measureText(l).width));
  measure.font = FONT(700, size * 0.42);
  if (sub.length) tw = Math.max(tw, measure.measureText(sub[0]).width);
  const cw = Math.ceil(tw + padX * 2), ch = Math.ceil(lines.length * size * 1.18 + (sub.length ? size * 0.6 : 0) + padY * 2);
  const paint = (str, sb) => canvasTexture(cw, ch, (c) => {
    c.fillStyle = o.bg || CREAM;
    c.beginPath(); c.roundRect(6, 6, cw - 12, ch - 12, 40); c.fill();
    c.strokeStyle = o.border || GOLD; c.lineWidth = 10; c.stroke();
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = o.color || '#5A1220'; c.font = FONT(800, size);
    const ls = String(str).split('\n');
    ls.forEach((l, i) => c.fillText(l, cw / 2, padY + size * 0.62 + i * size * 1.18));
    if (sb) { c.fillStyle = o.subColor || '#8A5A2B'; c.font = FONT(700, size * 0.42); c.fillText(sb, cw / 2, ch - padY - size * 0.28); }
  });
  const w = o.w || 3, h = (w * ch) / cw;
  const card = cut(roundRect(-w / 2, 0, w, h, Math.min(w, h) * 0.12), o.edge || '#C98A3A', { depth: 0.06 });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.985, h * 0.985), new THREE.MeshStandardMaterial({ map: paint(text, o.sub), roughness: 0.7, emissive: '#FFFFFF', emissiveIntensity: 0.0, emissiveMap: null }));
  face.position.set(0, h / 2, 0.06);
  g.add(card, face);
  if (o.back) {
    const back = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.985, h * 0.985), new THREE.MeshStandardMaterial({ map: paint(o.back, o.backSub), roughness: 0.7 }));
    back.position.set(0, h / 2, -0.06); back.rotation.y = Math.PI; g.add(back);
  }
  if (o.stick !== false) {
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.08, o.stick ?? 0.8, 0.08), mat('#6B4423'));
    st.position.y = -(o.stick ?? 0.8) / 2; st.castShadow = true; g.add(st);
    card.position.y = 0; face.position.y = h / 2;
  }
  g.userData.h = h; g.userData.w = w;
  return g;
}

// Show a sign: pops up from its stick with an overshoot, sways a little.
export function showSign(s, t, at, out = Infinity, o = {}) {
  const k = win(t, at, at + (o.d ?? 0.45)) * (Number.isFinite(out) ? 1 - win(t, out - 0.3, out) : 1);
  s.visible = k > 0;
  const v = outBack(clamp(k));
  s.scale.setScalar(Math.max(0.001, v) * (o.scale ?? 1));
  s.rotation.z = Math.sin(t * 1.6 + (o.seed ?? 0)) * 0.03;
  return k;
}

// ---------------------------------------------------------------- the cast

const face = (fn) => fn;
const hairTop = (add, head, color) => add(head, blob([[-0.27, 0.42], [-0.22, 0.66], [0, 0.73], [0.22, 0.66], [0.27, 0.42], [0.14, 0.58], [-0.14, 0.58]]), color, 0.03, { depth: 0.03 });
const mustache = (add, head, color) => add(head, blob([[-0.15, 0.2], [-0.04, 0.24], [0, 0.22], [0.04, 0.24], [0.15, 0.2], [0.06, 0.2], [-0.06, 0.2]]), color, 0.045, { depth: 0.02 });
const beard = (add, head, color, long = 0) => add(head, blob([[-0.25, 0.26], [-0.2, 0.04 - long * 0.6], [-0.08, -0.08 - long], [0.08, -0.08 - long], [0.2, 0.04 - long * 0.6], [0.25, 0.26], [0.16, 0.13], [0.07, 0.1], [-0.07, 0.1], [-0.16, 0.13]]), color, 0.03, { depth: 0.03 });
const turban = (add, head, color, o = {}) => {
  add(head, blob([[-0.3, 0.5], [-0.28, 0.72], [-0.1, 0.86], [0.12, 0.88], [0.3, 0.74], [0.31, 0.5], [0, 0.56]]), color, 0.05, { depth: 0.05 });
  for (let i = 0; i < 3; i++) add(head, poly([[-0.28, 0.56 + i * 0.09], [0.29, 0.6 + i * 0.09], [0.29, 0.62 + i * 0.09], [-0.28, 0.58 + i * 0.09]]), mixHex(color, '#000000', 0.25), 0.09, { depth: 0.01, bevel: 0 });
  if (o.jewel) add(head, ellipse(0, 0.66, 0.05, 0.06), o.jewel, 0.1, { depth: 0.03, metal: 0.5, rough: 0.3, emissive: o.jewel, ei: 0.2 });
  if (o.plume) add(head, blob([[0.02, 0.7], [0.12, 0.95], [0.08, 1.12], [0.0, 0.95]]), o.plume, 0.08, { depth: 0.02 });
};
const crown = (add, head, color = '#E5B24C') => {
  add(head, poly([[-0.27, 0.5], [0.27, 0.5], [0.3, 0.72], [0.18, 0.66], [0.1, 0.92], [0, 0.7], [-0.1, 0.92], [-0.18, 0.66], [-0.3, 0.72]]), color, 0.05, { depth: 0.05, metal: 0.6, rough: 0.3 });
  add(head, ellipse(0, 0.6, 0.05, 0.05), '#B8252A', 0.1, { depth: 0.02, emissive: '#B8252A', ei: 0.3 });
};
const earrings = (add, head) => { for (const sx of [-1, 1]) add(head, ellipse(sx * 0.27, 0.27, 0.035, 0.035), '#F5C75D', 0.0, { depth: 0.03, metal: 0.6, rough: 0.3 }); };

export const cast = {
  // The narrator: a cheerful Bihari bhaiya with a red-white gamchha.
  bhaiya: (o = {}) => puppet({
    seed: 11, skin: '#B07548', skinDark: '#87563A', top: '#F2EEE6', topLen: 0.6, lower: 'pants', dhoti: '#E6DECD', sash: null,
    sleeve: () => '#F2EEE6', backHair: '#1B120D',
    shawl: (torso, add) => {
      add(torso, poly([[0.42, 1.2], [0.2, 1.24], [-0.2, 0.5], [-0.05, 0.4]]), '#C62828', 0.07, { depth: 0.03 });
      for (let i = 0; i < 4; i++) add(torso, poly([[0.36 - i * 0.12, 1.18 - i * 0.2], [0.42 - i * 0.12, 1.2 - i * 0.2], [0.3 - i * 0.12, 1.0 - i * 0.2], [0.24 - i * 0.12, 0.98 - i * 0.2]]), '#FFFFFF', 0.1, { depth: 0.005, bevel: 0 });
    },
    face: (head, add) => { hairTop(add, head, '#1B120D'); mustache(add, head, '#1B120D'); add(head, ellipse(0, 0.5, 0.018, 0.04), '#D94A2B', 0.05, { depth: 0.01, bevel: 0 }); },
    ...o,
  }),
  // The student: Lakshmi, pink kurta, yellow salwar, braid, bindi.
  lakshmi: (o = {}) => puppet({
    seed: 21, female: true, skin: '#C68A5E', skinDark: '#9A6440', top: '#E0457B', topLen: 0.62, trim: '#F5C75D', lower: 'pants', dhoti: '#F2C14E', sash: null,
    sleeve: () => '#E0457B', backHair: '#1B120D', bangles: true,
    shawl: (torso, add) => add(torso, poly([[0.44, 1.18], [0.28, 1.24], [-0.36, 0.2], [-0.2, 0.12]]), '#F5C75D', 0.07, { depth: 0.02 }),
    face: (head, add) => {
      add(head, blob([[-0.27, 0.44], [-0.22, 0.68], [0, 0.74], [0.22, 0.68], [0.27, 0.44], [0.1, 0.6], [-0.05, 0.56], [-0.18, 0.6]]), '#1B120D', 0.03, { depth: 0.03 });
      add(head, ellipse(0, 0.5, 0.022, 0.022), '#C62828', 0.05, { depth: 0.01, bevel: 0 });
      earrings(add, head);
      for (let i = 0; i < 6; i++) add(head, ellipse(0.27 + i * 0.015, 0.25 - i * 0.16, 0.06, 0.09), '#1B120D', -0.06, { depth: 0.03 });
      add(head, ellipse(0.35, -0.72, 0.04, 0.05), '#E0457B', -0.05, { depth: 0.02 });
    },
    ...o,
  }),
  iranian: (o = {}) => puppet({
    seed: 31, skin: '#C08A5A', skinDark: '#946240', top: '#7A3E2C', topLen: 1.2, lower: 'robe', dhoti: '#7A3E2C', fullSleeve: true, sleeve: () => '#7A3E2C', sash: '#D4AC2B', bangles: false,
    face: (head, add) => {
      add(head, blob([[-0.27, 0.48], [-0.22, 0.9], [0, 1.02], [0.22, 0.9], [0.27, 0.48]]), '#4E2A6B', 0.05, { depth: 0.05 });
      beard(add, head, '#2A1A12', 0.18); mustache(add, head, '#2A1A12');
    },
    ...o,
  }),
  greek: (o = {}) => puppet({
    seed: 41, skin: '#D2A07A', skinDark: '#A87A58', top: '#B88A3A', topLen: 0.4, trim: '#E5C77A', lower: 'skirt', dhoti: '#F0E8DA', hem: '#B22222', sash: null, bangles: false,
    body: (body, add) => add(body, poly([[-0.55, 0.5], [0.55, 0.5], [0.45, 2.66], [-0.45, 2.66]]), '#B22222', -0.12, { depth: 0.03 }),
    face: (head, add) => {
      add(head, blob([[-0.29, 0.3], [-0.27, 0.66], [0, 0.78], [0.27, 0.66], [0.29, 0.3], [0.2, 0.46], [-0.2, 0.46]]), '#C9973E', 0.05, { depth: 0.05, metal: 0.6, rough: 0.35 });
      add(head, blob([[-0.3, 0.78], [-0.1, 1.05], [0.2, 1.06], [0.36, 0.82], [0.1, 0.86]]), '#B22222', 0.02, { depth: 0.04 });
      beard(add, head, '#5A3A1E', 0.05);
    },
    ...o,
  }),
  arab: (o = {}) => puppet({
    seed: 51, skin: '#B98257', skinDark: '#8E5F3D', top: '#EDE3CF', topLen: 1.2, lower: 'robe', dhoti: '#EDE3CF', fullSleeve: true, sleeve: () => '#EDE3CF', sash: '#6B4226', bangles: false,
    shawl: (torso, add) => { add(torso, poly([[-0.48, 1.12], [-0.2, 1.2], [-0.24, -1.1], [-0.42, -1.1]]), '#6B4226', 0.07, { depth: 0.02 }); add(torso, poly([[0.48, 1.12], [0.2, 1.2], [0.24, -1.1], [0.42, -1.1]]), '#6B4226', 0.07, { depth: 0.02 }); },
    face: (head, add) => {
      add(head, blob([[-0.31, 0.0], [-0.3, 0.6], [-0.1, 0.8], [0.1, 0.8], [0.3, 0.6], [0.31, 0.0], [0.24, 0.4], [-0.24, 0.4]]), '#FFFFFF', -0.02, { depth: 0.04 });
      add(head, roundRect(-0.28, 0.56, 0.56, 0.06, 0.03), '#1E1A18', 0.06, { depth: 0.03 });
      beard(add, head, '#22160F', 0.08); mustache(add, head, '#22160F');
    },
    ...o,
  }),
  mughal: (o = {}) => puppet({
    seed: 61, skin: '#C08A5A', skinDark: '#946240', top: '#2F6B5E', topLen: 1.25, trim: '#E5B24C', lower: 'robe', dhoti: '#2F6B5E', fullSleeve: true, sleeve: () => '#2F6B5E', sash: '#C0392B',
    face: (head, add) => { turban(add, head, '#F1D27A', { jewel: '#B8252A', plume: '#FFFFFF' }); beard(add, head, '#22160F', 0.06); mustache(add, head, '#22160F'); },
    ...o,
  }),
  english: (o = {}) => puppet({
    seed: 71, skin: '#F0C8A8', skinDark: '#C99C7E', top: '#B22234', topLen: 0.7, trim: '#E5B24C', lower: 'pants', dhoti: '#EDE6D6', fullSleeve: true, sleeve: () => '#B22234', sash: null, bangles: false, cuff: '#FFFFFF', feet: '#111111',
    face: (head, add) => {
      add(head, blob([[-0.27, 0.42], [-0.22, 0.62], [0, 0.66], [0.22, 0.62], [0.27, 0.42], [0.1, 0.52], [-0.1, 0.52]]), '#C98A4A', 0.03, { depth: 0.03 });
      add(head, roundRect(-0.36, 0.6, 0.72, 0.06, 0.02), '#151515', 0.06, { depth: 0.04 });
      add(head, roundRect(-0.22, 0.62, 0.44, 0.5, 0.04), '#151515', 0.05, { depth: 0.04 });
      add(head, roundRect(-0.22, 0.66, 0.44, 0.06, 0.01), '#B22234', 0.1, { depth: 0.01, bevel: 0 });
    },
    ...o,
  }),
  ashoka: (o = {}) => puppet({
    seed: 81, skin: '#B9804F', skinDark: '#8E5B35', dhoti: '#E9D9B5', patka: '#7B3FA0', sash: '#D4AC2B', armband: () => true,
    shawl: (torso, add) => add(torso, poly([[0.47, 1.12], [0.3, 1.24], [-0.44, 0.5], [-0.3, 0.38]]), '#7B3FA0', 0.04, { depth: 0.03 }),
    face: (head, add) => { turban(add, head, '#E5B24C', { jewel: '#2E86C1' }); mustache(add, head, '#1B120D'); earrings(add, head); },
    ...o,
  }),
  samudragupta: (o = {}) => puppet({
    seed: 91, skin: '#B07548', skinDark: '#87563A', dhoti: '#8E2420', patka: '#E5B24C', sash: '#E5B24C', armband: () => true,
    shawl: (torso, add) => add(torso, poly([[-0.47, 1.12], [-0.3, 1.24], [0.44, 0.5], [0.3, 0.38]]), '#E5B24C', 0.04, { depth: 0.03, metal: 0.3 }),
    face: (head, add) => { crown(add, head); mustache(add, head, '#1B120D'); earrings(add, head); },
    ...o,
  }),
  cellarius: (o = {}) => puppet({
    seed: 101, skin: '#F0C8A8', skinDark: '#C99C7E', top: '#22201F', topLen: 1.25, lower: 'robe', dhoti: '#22201F', fullSleeve: true, sleeve: () => '#22201F', sash: null, bangles: false, cuff: '#FFFFFF', feet: '#111111',
    face: (head, add) => {
      for (let i = 0; i < 9; i++) {
        const a = Math.PI * (0.05 + 0.9 * (i / 8));
        add(head, ellipse(Math.cos(a) * 0.3, 0.42 + Math.sin(a) * 0.3, 0.13, 0.13), '#7A5230', -0.03, { depth: 0.04 });
      }
      for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) add(head, ellipse(sx * (0.3 + 0.02 * i), 0.3 - i * 0.18, 0.12, 0.12), '#7A5230', -0.04, { depth: 0.04 });
      add(head, roundRect(-0.07, -0.18, 0.06, 0.14, 0.01), '#FFFFFF', 0.06, { depth: 0.01, bevel: 0 });
      add(head, roundRect(0.01, -0.18, 0.06, 0.14, 0.01), '#FFFFFF', 0.06, { depth: 0.01, bevel: 0 });
    },
    ...o,
  }),
  // Rigvedic folk: man (hair bun, beard) or woman (dupatta).
  folk: (seed, female, o = {}) => female ? puppet({
    seed, female: true, skin: mixHex('#A86E44', '#C68A5E', hash(seed, 1)), top: ['#9C5B2E', '#B8452E', '#6E7B3A'][seed % 3], topLen: 0.5, lower: 'skirt', dhoti: ['#C27A3A', '#D9A441', '#8E5B3A'][seed % 3], sash: null, backHair: '#1B120D',
    sleeve: () => null,
    face: (head, add) => { add(head, blob([[-0.3, 0.3], [-0.26, 0.74], [0, 0.82], [0.26, 0.74], [0.3, 0.3], [0.22, 0.56], [-0.22, 0.56]]), ['#D9A441', '#E5B24C', '#C27A3A'][seed % 3], 0.02, { depth: 0.03 }); earrings(add, head); },
    ...o,
  }) : puppet({
    seed, skin: mixHex('#9C6640', '#B9804F', hash(seed, 1)), dhoti: ['#C8B48A', '#D8CEBE', '#B89A6A'][seed % 3], patka: '#7A3A1A', sash: '#8E5B3A', backHair: '#1B120D', bangles: false,
    face: (head, add) => { hairTop(add, head, '#1B120D'); add(head, ellipse(0, 0.78, 0.12, 0.1), '#1B120D', 0.0, { depth: 0.04 }); beard(add, head, '#1B120D', 0.04 * (seed % 2)); },
    ...o,
  }),
};

// Lip-sync helper: is `speaker` saying a word at time t? (words + beat speakers)
export function talker(beats, words, speakers) {
  const spans = [];
  beats.forEach((b, i) => { for (let j = b.w0; j < b.w0 + b.n; j++) spans.push({ s: words[j].start, e: words[j].end, who: speakers[i] }); });
  return (who, t) => {
    let lo = 0, hi = spans.length - 1;
    while (lo <= hi) {
      const m = (lo + hi) >> 1;
      if (spans[m].e < t) lo = m + 1; else if (spans[m].s > t) hi = m - 1; else return spans[m].who === who ? 1 : 0;
    }
    return 0;
  };
}

// ---------------------------------------------------------------- props

export function flame(seed = 0) {
  const g = new THREE.Group();
  const logs = cut(roundRect(-0.6, 0, 1.2, 0.18, 0.08), '#4A2A1A', { depth: 0.2 }); g.add(logs);
  const layers = [['#E8562A', 0.55, 1.2], ['#F5A623', 0.4, 0.9], ['#FFE08A', 0.22, 0.55]].map(([c, w, h], i) => {
    const f = cut(blob([[-w, 0.1], [w, 0.1], [w * 0.6, h * 0.5], [0, h], [-w * 0.6, h * 0.5]]), c, { depth: 0.04, bevel: 0, emissive: c, ei: 1.6 - i * 0.3 });
    f.position.z = 0.05 + i * 0.04; g.add(f); return f;
  });
  const light = new THREE.PointLight('#FF9A40', 6, 9, 1.6); light.position.set(0, 0.9, 0.6); g.add(light);
  g.userData.update = (t) => {
    layers.forEach((f, i) => { f.scale.y = 1 + 0.18 * Math.sin(t * (9 + i * 3) + seed + i) + 0.08 * Math.sin(t * 23 + i); f.scale.x = 1 + 0.06 * Math.sin(t * 7 + i); });
    light.intensity = 5 + 1.5 * Math.sin(t * 13 + seed) + Math.sin(t * 29) * 0.6;
  };
  return g;
}

export function tree(color = '#3B6E3A', o = {}) {
  const g = new THREE.Group();
  g.add(cut(poly([[-0.14, 0], [0.14, 0], [0.08, 1.5], [-0.08, 1.5]]), o.trunk || '#5A3A22', { depth: 0.1 }));
  const fruits = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + (o.seed || 0);
    const c = cut(ellipse(Math.cos(a) * 0.6, 2.0 + Math.sin(a) * 0.45, 0.75, 0.62), mixHex(color, '#000000', 0.15 * (i % 2)), { depth: 0.1, rough: 0.85 });
    c.position.z = 0.02 * i; g.add(c);
  }
  if (o.fruit) for (let i = 0; i < 14; i++) {
    const f = cut(ellipse(0, 0, 0.09, 0.11), o.fruit, { depth: 0.08, rough: 0.3, emissive: o.fruit, ei: 0.15 });
    f.position.set((hash(i, 7) - 0.5) * 1.8, 1.6 + hash(i, 8) * 1.1, 0.2); g.add(f); fruits.push(f);
  }
  g.userData.fruits = fruits;
  return g;
}

export function cow(color = '#E8DCC8') {
  const g = new THREE.Group();
  g.add(cut(roundRect(-0.8, 0.5, 1.6, 0.7, 0.3), color, { depth: 0.3 }));
  for (const x of [-0.6, -0.35, 0.35, 0.6]) g.add(cut(poly([[x - 0.07, 0], [x + 0.07, 0], [x + 0.07, 0.6], [x - 0.07, 0.6]]), mixHex(color, '#000000', 0.2), { depth: 0.1 }));
  const head = cut(roundRect(0.7, 0.85, 0.5, 0.42, 0.15), color, { depth: 0.28 }); g.add(head);
  g.add(cut(poly([[0.78, 1.25], [0.72, 1.45], [0.84, 1.3]]), '#EFE3C0', { depth: 0.05 }));
  g.add(cut(poly([[1.1, 1.25], [1.18, 1.45], [1.04, 1.3]]), '#EFE3C0', { depth: 0.05 }));
  g.add(cut(roundRect(-0.1, 1.1, 0.4, 0.2, 0.1), mixHex(color, '#000000', 0.12), { depth: 0.34 })); // hump
  const eye = cut(ellipse(1.05, 1.12, 0.035, 0.035), '#111111', { depth: 0.02, bevel: 0 }); eye.position.z = 0.16; g.add(eye);
  return g;
}

export function scrollProp() {
  const g = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const leaf = cut(roundRect(-1.0, i * 0.07, 2.0, 0.26, 0.1), mixHex('#D9B26F', '#B8873E', hash(i, 3)), { depth: 0.04 });
    leaf.rotation.x = -Math.PI / 2; leaf.position.y = i * 0.05; g.add(leaf);
  }
  const string = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 6), mat('#7A2A1A')); string.position.set(-0.6, 0.15, 0); g.add(string);
  return g;
}

export function boat(sail = '#F2EEE6', hull = '#6B4226') {
  const g = new THREE.Group();
  g.add(cut(poly([[-1.6, 0.3], [1.6, 0.3], [1.1, -0.2], [-1.2, -0.2]]), hull, { depth: 0.5 }));
  const mast = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.4, 0.08), mat('#4A2A1A')); mast.position.y = 1.4; g.add(mast);
  const s = cut(poly([[0.05, 0.6], [0.05, 2.5], [1.3, 0.7]]), sail, { depth: 0.03 }); g.add(s);
  g.userData.sail = s;
  return g;
}

export function flag(color = '#F28C28', emblem = null) {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3, 8), mat('#5A3A22')); pole.position.y = 1.5; pole.castShadow = true; g.add(pole);
  const geo = new THREE.PlaneGeometry(1.4, 0.9, 16, 4); geo.translate(0.7, 0, 0);
  const tex = emblem && canvasTexture(256, 160, (c) => { c.fillStyle = color; c.fillRect(0, 0, 256, 160); emblem(c); });
  const cloth = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: tex ? '#FFFFFF' : color, map: tex || null, side: THREE.DoubleSide, roughness: 0.8 }));
  cloth.position.y = 2.5; cloth.castShadow = true; g.add(cloth);
  const base = geo.attributes.position.array.slice();
  g.userData.update = (t) => {
    const a = geo.attributes.position.array;
    for (let i = 0; i < a.length; i += 3) a[i + 2] = Math.sin(base[i] * 4 - t * 6) * 0.12 * (base[i] / 1.4);
    geo.attributes.position.needsUpdate = true;
  };
  return g;
}

export function mountain(w, h, color = '#6F5B7A', snow = '#F4F1EA') {
  const g = new THREE.Group();
  g.add(cut(poly([[-w / 2, 0], [w / 2, 0], [w * 0.08, h], [-w * 0.05, h * 0.96]]), color, { depth: w * 0.18, rough: 0.9 }));
  const cap = cut(poly([[-w * 0.17, h * 0.66], [w * 0.2, h * 0.66], [w * 0.08, h], [-w * 0.05, h * 0.96]]), snow, { depth: w * 0.2, rough: 0.6 });
  cap.position.z = 0.01; g.add(cap);
  return g;
}

// ---------------------------------------------------------------- 3D India map

// Rough outline of the Indian subcontinent (lon/lat), to tell it apart from
// the neighbouring lands inside the map's box. Not a border: a shape.
export const SUBCONTINENT = [[61, 25], [66, 30], [69.5, 34.5], [74, 37], [77.5, 35.6], [79, 32.5], [81.5, 30.2], [88, 28], [92, 28.2], [97.3, 28.3], [97, 25], [94, 22], [92.6, 21], [89, 21.5], [88, 22], [80, 13], [77.5, 7.5], [72, 20], [68, 23.5], [61, 25]];

// The subcontinent as an extruded land slab on a sea plane, from the
// land_india.json rings (lon/lat). `proj(lon, lat)` → world {x, z}.
export function indiaMap(land, o = {}) {
  const K = o.k ?? 0.42, LON0 = 82, LAT0 = 22;
  const proj = (lon, lat) => ({ x: (lon - LON0) * K, z: -(lat - LAT0) * K });
  const g = new THREE.Group();
  const sea = waterPlane(60, 60, { deep: '#123E5C', light: '#2E7FA6', glint: '#BFE6FF', streaks: 40 });
  sea.position.y = -0.05; g.add(sea);
  // Top-face UVs of an extruded shape are its x/y in world units, so one
  // canvas spanning ±20 units paints the land: the subcontinent green, the
  // neighbouring lands (cut off at the map's box) muted and darker.
  const SPAN = 40, region = o.region || SUBCONTINENT;
  const landTex = canvasTexture(2048, 2048, (c, w, h) => {
    const toC = (lon, lat) => { const p = proj(lon, lat); return [(p.x / SPAN + 0.5) * w, (1 - (-p.z / SPAN + 0.5)) * h]; };
    const g = c.createRadialGradient(w / 2, h / 2, w * 0.1, w / 2, h / 2, w * 0.45);
    g.addColorStop(0, '#9C8E72'); g.addColorStop(1, '#5E5446');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.beginPath(); region.forEach(([lon, lat], i) => { const [x, y] = toC(lon, lat); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath();
    const g2 = c.createLinearGradient(0, 0, 0, h); g2.addColorStop(0.3, '#8FAE5E'); g2.addColorStop(0.7, '#A9BF6A');
    c.fillStyle = g2; c.fill();
    c.strokeStyle = 'rgba(255,240,200,0.5)'; c.lineWidth = 6; c.stroke();
  });
  landTex.repeat.set(1 / SPAN, 1 / SPAN); landTex.offset.set(0.5, 0.5);
  const landM = new THREE.MeshStandardMaterial({ map: landTex, roughness: 0.85 });
  for (const ring of land.rings) {
    if (ring.length < 8) continue;
    const pts = ring.map(([lon, lat]) => { const p = proj(lon, lat); return [p.x, -p.z]; });
    const m = cut(poly(pts), null, { depth: 0.3, bevel: 0.04, seg: 1, material: landM });
    m.rotation.x = -Math.PI / 2; m.position.y = 0.15;
    g.add(m);
  }
  g.userData.proj = proj;
  g.userData.sea = sea;
  return g;
}

// A glowing river tube along lon/lat points that grows from source to mouth.
export function river(map, pts, o = {}) {
  const proj = map.userData.proj;
  const curve = new THREE.CatmullRomCurve3(pts.map(([lon, lat]) => { const p = proj(lon, lat); return new THREE.Vector3(p.x, 0.34, p.z); }));
  const geo = new THREE.TubeGeometry(curve, 200, o.r ?? 0.07, 8, false);
  const m = new THREE.Mesh(geo, mat(o.color || '#4FC3F7', { emissive: o.color || '#4FC3F7', ei: 0.7, rough: 0.3 }));
  map.add(m);
  const total = geo.index.count;
  m.userData.grow = (k) => { m.visible = k > 0; geo.setDrawRange(0, Math.floor(total * clamp(k) / 6) * 6); };
  m.userData.curve = curve;
  m.userData.grow(0);
  return m;
}

// Glowing region overlay (an empire spreading): a canvas mask of the region,
// revealed in a growing circle from `from` (lon/lat). k: 0..1.
export function regionOverlay(map, land, region, from, o = {}) {
  const proj = map.userData.proj;
  const S = 1024, span = 40; // canvas covers ±20 world units
  const tex = canvasTexture(S, S, (c) => {
    const toC = (lon, lat) => { const p = proj(lon, lat); return [(p.x / span + 0.5) * S, (p.z / span + 0.5) * S]; };
    c.fillStyle = '#000'; c.fillRect(0, 0, S, S);
    c.save();
    c.beginPath(); region.forEach(([lon, lat], i) => { const [x, y] = toC(lon, lat); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath(); c.clip();
    c.fillStyle = '#FFF';
    for (const ring of land.rings) { c.beginPath(); ring.forEach(([lon, lat], i) => { const [x, y] = toC(lon, lat); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath(); c.fill(); }
    c.restore();
  });
  tex.colorSpace = THREE.NoColorSpace;
  const f = proj(from[0], from[1]);
  const uniforms = { mask: { value: tex }, k: { value: 0 }, center: { value: new THREE.Vector2(f.x / span + 0.5, f.z / span + 0.5) }, color: { value: new THREE.Color(o.color || '#F5B841') }, uT: { value: 0 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(span, span), new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `varying vec2 vUv; uniform sampler2D mask; uniform float k, uT; uniform vec2 center; uniform vec3 color;
      void main(){ vec2 uv = vec2(vUv.x, 1.0 - vUv.y); float m = texture2D(mask, vUv).r; float d = distance(uv, center);
        float r = k * 0.45; float inside = 1.0 - smoothstep(r - 0.01, r, d); float edge = (1.0 - smoothstep(0.0, 0.02, abs(d - r))) * step(0.001, k);
        float a = m * (inside * (0.42 + 0.08 * sin(uT * 3.0 + d * 60.0)) + edge * 0.9);
        gl_FragColor = vec4(color * (1.0 + edge * 1.5), a); }`,
  }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.47;
  map.add(m);
  m.userData.set = (k, t) => { uniforms.k.value = k; uniforms.uT.value = t; m.visible = k > 0; };
  m.visible = false;
  return m;
}

// ---------------------------------------------------------------- 2D layer

// Word captions: phrases of up to 6 words (split at punctuation), the
// spoken word pops slightly, key words glow gold. Boxless, cinematic.
export function captions(beats, words, keys = {}) {
  const phrases = [];
  for (const b of beats) {
    let cur = [];
    for (let j = b.w0; j < b.w0 + b.n; j++) {
      cur.push(j);
      const w = words[j].word;
      if (/[।?!,…:]$/.test(w) || cur.length >= 6 || j === b.w0 + b.n - 1) { phrases.push({ idx: cur, beat: b.i }); cur = []; }
    }
  }
  phrases.forEach((p, i) => {
    p.start = words[p.idx[0]].start - 0.08;
    p.end = Math.min(words[p.idx.at(-1)].end + 0.5, phrases[i + 1] ? words[phrases[i + 1].idx[0]].start - 0.08 : Infinity);
  });
  return (ctx, t, o = {}) => {
    const p = phrases.find((q) => t >= q.start && t < q.end);
    if (!p || o.hide) return;
    const key = keys[p.beat] || [];
    const size = o.size || 50, y = o.y ?? H * 0.885;
    ctx.save();
    ctx.font = FONT(800, size);
    const items = p.idx.map((j) => ({ s: words[j].word, j, w: ctx.measureText(words[j].word).width }));
    const gap = size * 0.3;
    const total = items.reduce((a, b) => a + b.w, 0) + gap * (items.length - 1);
    let x = W / 2 - total / 2;
    const k = win(t, p.start, p.start + 0.18);
    ctx.globalAlpha = k;
    ctx.textBaseline = 'middle';
    for (const it of items) {
      const wd = words[it.j], active = t >= wd.start && t < wd.end + 0.05;
      const isKey = key.some((kw) => it.s.includes(kw));
      const sc = active ? 1.1 : 1;
      ctx.save();
      ctx.translate(x + it.w / 2, y + (1 - outBack(k)) * 20); ctx.scale(sc, sc);
      ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.16; ctx.strokeStyle = 'rgba(20,8,6,0.75)';
      ctx.textAlign = 'center';
      ctx.strokeText(it.s, 0, 0);
      ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
      ctx.fillStyle = isKey ? GOLD : active ? '#FFFFFF' : '#F4EADB';
      ctx.fillText(it.s, 0, 0);
      ctx.restore();
      x += it.w + gap;
    }
    ctx.restore();
  };
}

export function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

// Top HUD: progress line on the top edge, episode chip, trick counter.
export function hud(ctx, t, dur, o = {}) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(0, 0, W, 8);
  const g = ctx.createLinearGradient(0, 0, W, 0); g.addColorStop(0, '#F28C28'); g.addColorStop(1, GOLD);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W * clamp(t / dur), 8);
  ctx.font = FONT(700, 28); ctx.textBaseline = 'middle';
  const label = o.chip || '';
  const cw = ctx.measureText(label).width + 48;
  ctx.globalAlpha = o.alpha ?? 1;
  ctx.fillStyle = 'rgba(30,10,20,0.6)'; rr(ctx, 36, 30, cw, 52, 26); ctx.fill();
  ctx.strokeStyle = 'rgba(245,184,65,0.7)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = CREAM; ctx.fillText(label, 60, 57);
  if (o.tricks) {
    const s = `TRICKS ${o.tricks[0]}/${o.tricks[1]}`;
    ctx.font = FONT(800, 28);
    const tw = ctx.measureText(s).width + 80;
    const pulse = 1 + 0.12 * Math.exp(-((t - (o.trickAt ?? -9)) ** 2) / 0.05);
    ctx.translate(W - 36 - tw / 2, 57); ctx.scale(pulse, pulse);
    ctx.fillStyle = 'rgba(30,10,20,0.6)'; rr(ctx, -tw / 2, -26, tw, 52, 26); ctx.fill();
    ctx.strokeStyle = GOLD; ctx.stroke();
    bulb(ctx, -tw / 2 + 32, 0, 13);
    ctx.fillStyle = GOLD; ctx.textAlign = 'left'; ctx.fillText(s, -tw / 2 + 54, 2);
  }
  ctx.restore();
}

export function bulb(ctx, x, y, r) {
  ctx.save();
  ctx.fillStyle = GOLD; ctx.shadowColor = GOLD; ctx.shadowBlur = 14;
  ctx.beginPath(); ctx.arc(x, y - r * 0.3, r, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0; ctx.fillStyle = '#C98A2A'; ctx.fillRect(x - r * 0.45, y + r * 0.55, r * 0.9, r * 0.5);
  ctx.restore();
}

// A trick card: big gold-bordered card that slams in, with numbered rows.
export function trickCard(ctx, t, at, out, o) {
  const k = win(t, at, at + 0.4) * (1 - win(t, out - 0.3, out));
  if (k <= 0) return;
  const s = outBack(clamp(k));
  const w = o.w || 1180, h = o.h || 150 + o.rows.length * 92;
  ctx.save();
  ctx.translate(W / 2, (o.y ?? H * 0.44)); ctx.scale(s, s); ctx.rotate((1 - s) * -0.08);
  ctx.globalAlpha = clamp(k * 1.5);
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16;
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#3A1430'); g.addColorStop(1, '#1E0A18');
  ctx.fillStyle = g; rr(ctx, -w / 2, -h / 2, w, h, 36); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = GOLD; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = GOLD; rr(ctx, -w / 2 + 40, -h / 2 - 34, 360, 68, 34); ctx.fill();
  bulb(ctx, -w / 2 + 82, -h / 2 + 2, 15);
  ctx.fillStyle = '#2A1020'; ctx.font = FONT(800, 36); ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  ctx.fillText(o.label || 'TRICK', -w / 2 + 110, -h / 2 + 3);
  o.rows.forEach((row, i) => {
    const rk = win(t, (o.rowAt?.[i] ?? at + 0.3 + i * 0.35), (o.rowAt?.[i] ?? at + 0.3 + i * 0.35) + 0.3);
    if (rk <= 0) return;
    ctx.save();
    const y = -h / 2 + 100 + i * 92;
    ctx.translate((1 - outCubic(rk)) * 80, y); ctx.globalAlpha *= rk;
    let x = -w / 2 + 70;
    for (const [str, gold] of row) {
      ctx.font = FONT(800, o.size || 58);
      ctx.fillStyle = gold ? GOLD : CREAM;
      ctx.fillText(str, x, 0);
      x += ctx.measureText(str).width + 18;
    }
    ctx.restore();
  });
  ctx.restore();
}

// Quiz card: question, 2x2 options, a ring timer, then the answer lights up.
export function quizCard(ctx, t, o) {
  const { at, out, reveal } = o;
  const k = win(t, at, at + 0.45) * (1 - win(t, out - 0.3, out));
  if (k <= 0) return;
  const s = outBack(clamp(k));
  ctx.save();
  ctx.globalAlpha = clamp(k * 1.6);
  ctx.fillStyle = 'rgba(10,4,10,0.45)'; ctx.fillRect(0, 0, W, H);
  ctx.translate(W / 2, H * 0.44); ctx.scale(s, s);
  const w = 1320, h = o.options ? 560 : 330;
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 18;
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#1F3A5C'); g.addColorStop(1, '#0F1E33');
  ctx.fillStyle = g; rr(ctx, -w / 2, -h / 2, w, h, 40); ctx.fill();
  ctx.shadowColor = 'transparent'; ctx.strokeStyle = '#7FD3FF'; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = '#7FD3FF'; rr(ctx, -w / 2 + 40, -h / 2 - 34, 330, 68, 34); ctx.fill();
  ctx.fillStyle = '#0F1E33'; ctx.font = FONT(800, 36); ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  ctx.fillText(o.label || 'सवाल', -w / 2 + 72, -h / 2 + 3);
  ctx.textAlign = 'center'; ctx.fillStyle = '#FFFFFF'; ctx.font = FONT(800, 56);
  ctx.fillText(o.q, 0, -h / 2 + 110);
  const rv = win(t, reveal, reveal + 0.3);
  if (o.options) {
    o.options.forEach((op, i) => {
      const ok = i === o.answer;
      const x = (i % 2 ? 1 : -1) * 300, y = -h / 2 + 250 + Math.floor(i / 2) * 140;
      const ok2 = ok && rv > 0;
      ctx.save(); ctx.translate(x, y);
      if (ok2) ctx.scale(1 + 0.08 * Math.sin(rv * Math.PI), 1 + 0.08 * Math.sin(rv * Math.PI));
      ctx.fillStyle = ok2 ? '#2E9E5B' : rv > 0 ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.12)';
      rr(ctx, -270, -52, 540, 104, 52); ctx.fill();
      ctx.strokeStyle = ok2 ? '#8BF0B5' : 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = rv > 0 && !ok ? 'rgba(255,255,255,0.4)' : '#FFFFFF'; ctx.font = FONT(700, 44);
      ctx.fillText(`${'ABCD'[i]}.  ${op}`, 0, 2);
      ctx.restore();
    });
  } else if (rv > 0) {
    ctx.save(); ctx.scale(outBack(rv), outBack(rv));
    ctx.fillStyle = '#2E9E5B'; rr(ctx, -380, 10, 760, 110, 55); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.font = FONT(800, 58); ctx.fillText(o.a, 0, 66);
    ctx.restore();
  }
  // Timer ring counts down to the reveal.
  if (o.timerFrom != null && t < reveal + 0.3) {
    const p = clamp((t - o.timerFrom) / (reveal - o.timerFrom));
    const left = Math.max(0, Math.ceil((reveal - t)));
    ctx.save(); ctx.translate(w / 2 - 90, -h / 2 + 90);
    ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(255,255,255,0.15)'; ctx.beginPath(); ctx.arc(0, 0, 50, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = p > 0.7 ? '#FF6B6B' : GOLD; ctx.beginPath(); ctx.arc(0, 0, 50, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - p)); ctx.stroke();
    ctx.fillStyle = '#FFFFFF'; ctx.font = FONT(800, 48); ctx.fillText(String(left), 0, 4);
    ctx.restore();
  }
  ctx.restore();
}

// Fact plate: a lower-centre gold card for the key fact of a moment.
export function factPlate(ctx, t, at, out, title, sub, o = {}) {
  const k = win(t, at, at + 0.35) * (1 - win(t, out - 0.25, out));
  if (k <= 0) return;
  const s = outBack(clamp(k));
  ctx.save();
  ctx.font = FONT(800, o.size || 64);
  const tw = ctx.measureText(title).width;
  ctx.font = FONT(700, 34);
  const sw = sub ? ctx.measureText(sub).width : 0;
  const w = Math.max(tw, sw) + 110, h = sub ? 170 : 120;
  ctx.translate(o.x ?? W / 2, o.y ?? H * 0.17); ctx.scale(s, s);
  ctx.globalAlpha = clamp(k * 1.5);
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 10;
  ctx.fillStyle = 'rgba(42,16,32,0.88)'; rr(ctx, -w / 2, -h / 2, w, h, 30); ctx.fill();
  ctx.shadowColor = 'transparent'; ctx.strokeStyle = GOLD; ctx.lineWidth = 4; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = GOLD; ctx.font = FONT(800, o.size || 64); ctx.fillText(title, 0, sub ? -24 : 4);
  if (sub) { ctx.fillStyle = CREAM; ctx.font = FONT(700, 34); ctx.fillText(sub, 0, 46); }
  ctx.restore();
}

// Big title slam (episode title, chapter cards).
export function slamTitle(ctx, t, at, out, title, sub) {
  const k = win(t, at, at + 0.35) * (1 - win(t, out - 0.4, out));
  if (k <= 0) return;
  const s = 1 + 1.6 * (1 - outCubic(clamp(win(t, at, at + 0.35))));
  ctx.save();
  ctx.globalAlpha = clamp(k * 1.4);
  ctx.translate(W / 2, H * 0.42); ctx.scale(s, s);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = FONT(800, 150);
  ctx.lineJoin = 'round'; ctx.lineWidth = 22; ctx.strokeStyle = 'rgba(40,10,20,0.85)'; ctx.strokeText(title, 0, 0);
  ctx.shadowColor = '#F5B841'; ctx.shadowBlur = 40;
  ctx.fillStyle = GOLD; ctx.fillText(title, 0, 0);
  if (sub) { ctx.shadowBlur = 10; ctx.font = FONT(700, 48); ctx.fillStyle = CREAM; ctx.lineWidth = 10; ctx.strokeText(sub, 0, 120); ctx.fillText(sub, 0, 120); }
  ctx.restore();
}

// Shot change flash: a warm white flash with light streaks (pairs with a whoosh).
export function flash(ctx, t, at, d = 0.35) {
  const k = 1 - Math.abs((t - at) / d);
  if (k <= 0) return;
  ctx.save();
  ctx.globalAlpha = clamp(k) * 0.85;
  const g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W * 0.7);
  g.addColorStop(0, '#FFF6DD'); g.addColorStop(1, 'rgba(255,200,120,0.2)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = clamp(k) * 0.6; ctx.fillStyle = '#FFFFFF';
  for (let i = 0; i < 12; i++) { const y = hash(i, 4) * H; ctx.fillRect(((t - at) * 6000 + hash(i, 5) * W * 2) % (W * 1.5) - W * 0.25, y, 400 + hash(i, 6) * 600, 3 + hash(i, 7) * 6); }
  ctx.restore();
}

// Name tags that orbit a point on screen (the "many names" gag).
export function orbitTags(ctx, t, at, out, cx, cy, tags, o = {}) {
  tags.forEach((tag, i) => {
    const t0 = at + i * (o.step ?? 0.4);
    const k = win(t, t0, t0 + 0.35) * (1 - win(t, out - 0.3, out));
    if (k <= 0) return;
    const a = (i / tags.length) * Math.PI * 2 + t * 0.6;
    const x = cx + Math.cos(a) * (o.rx ?? 300), y = cy + Math.sin(a) * (o.ry ?? 120);
    ctx.save(); ctx.translate(x, y); ctx.scale(outBack(clamp(k)), outBack(clamp(k))); ctx.rotate(Math.sin(t * 2 + i) * 0.06);
    ctx.font = FONT(800, 44); const w = ctx.measureText(tag).width + 50;
    ctx.fillStyle = ['#E0457B', '#F28C28', '#2E9E5B', '#7B3FA0', '#2E86C1'][i % 5]; rr(ctx, -w / 2, -36, w, 72, 36); ctx.fill();
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(tag, 0, 3);
    ctx.restore();
  });
}

// ---------------------------------------------------------------- more cast + props (Ep 2 on)

// A rishi: white beard, jata bun, saffron dhoti, rudraksha.
cast.sage = (o = {}) => puppet({
  seed: 111, skin: '#B07548', skinDark: '#87563A', dhoti: '#E08A2E', patka: '#B5651D', sash: null, backHair: '#E8E2D6', bangles: false,
  shawl: (torso, add) => {
    add(torso, poly([[0.47, 1.12], [0.3, 1.24], [-0.44, 0.4], [-0.3, 0.28]]), '#F2A04A', 0.04, { depth: 0.03 });
    for (let i = 0; i < 9; i++) { const a = Math.PI * (1.15 + 0.7 * (i / 8)); add(torso, ellipse(Math.cos(a) * 0.22, 1.12 + Math.sin(a) * 0.3, 0.03, 0.03), '#6B2A12', 0.08, { depth: 0.03 }); }
  },
  face: (head, add) => {
    add(head, ellipse(0, 0.82, 0.16, 0.14), '#E8E2D6', 0.0, { depth: 0.06 });
    add(head, blob([[-0.27, 0.42], [-0.22, 0.66], [0, 0.72], [0.22, 0.66], [0.27, 0.42], [0.14, 0.58], [-0.14, 0.58]]), '#E8E2D6', 0.03, { depth: 0.03 });
    add(head, blob([[-0.26, 0.28], [-0.2, -0.1], [-0.06, -0.42], [0.06, -0.42], [0.2, -0.1], [0.26, 0.28], [0.16, 0.13], [0.07, 0.1], [-0.07, 0.1], [-0.16, 0.13]]), '#F2EEE6', 0.03, { depth: 0.03 });
    add(head, blob([[-0.15, 0.2], [-0.04, 0.24], [0, 0.22], [0.04, 0.24], [0.15, 0.2], [0.06, 0.2], [-0.06, 0.2]]), '#F2EEE6', 0.045, { depth: 0.02 });
    for (let i = 0; i < 3; i++) add(head, roundRect(-0.13, 0.5 + i * 0.035, 0.26, 0.014, 0.006), '#F2EEE6', 0.05, { depth: 0.005, bevel: 0 });
  },
  ...o,
});
// A Chinese Buddhist pilgrim-monk (Fa-hien / Hiuen Tsang): shaved head, robe, backpack frame.
cast.monk = (o = {}) => puppet({
  seed: 121, skin: '#E2B98E', skinDark: '#B98E66', top: '#C9772A', topLen: 1.2, lower: 'robe', dhoti: '#C9772A', fullSleeve: true, sleeve: () => '#C9772A', sash: null, bangles: false,
  shawl: (torso, add) => add(torso, poly([[0.47, 1.12], [0.3, 1.24], [-0.44, -0.6], [-0.26, -0.7]]), '#8E2A1A', 0.08, { depth: 0.02 }),
  body: (body, add) => { add(body, roundRect(-0.55, 1.3, 1.1, 1.3, 0.08), '#6B4423', -0.15, { depth: 0.06 }); add(body, roundRect(-0.65, 2.5, 1.3, 0.12, 0.04), '#8A5A32', -0.12, { depth: 0.12 }); },
  face: (head, add) => { add(head, blob([[-0.25, 0.44], [-0.2, 0.64], [0, 0.69], [0.2, 0.64], [0.25, 0.44], [0, 0.5]]), '#D2A87E', 0.02, { depth: 0.02 }); },
  ...o,
});

// A treasure chest whose lid opens (k 0..1) with a glow from inside.
export function chest(color = '#7A3A1A') {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.3, 1.6), mat(color, { rough: 0.7 })); body.position.y = 0.65; body.castShadow = body.receiveShadow = true; g.add(body);
  for (const x of [-1.0, 1.0]) { const band = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.34, 1.64), mat('#E5B24C', { metal: 0.6, rough: 0.3 })); band.position.set(x, 0.65, 0); g.add(band); }
  const lid = new THREE.Group(); lid.position.set(0, 1.3, -0.8); g.add(lid);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 2.4, 16, 1, false, 0, Math.PI), mat(color, { rough: 0.7 }));
  top.rotation.z = Math.PI / 2; top.rotation.y = Math.PI / 2; top.scale.set(1, 1, 1); top.position.set(0, 0, 0.8); top.castShadow = true;
  top.rotation.set(0, 0, Math.PI / 2); lid.add(top);
  const lock = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.36, 0.1), mat('#E5B24C', { metal: 0.6, rough: 0.3 })); lock.position.set(0, 1.15, 0.82); g.add(lock);
  const glow = new THREE.PointLight('#FFD27A', 0, 8, 1.5); glow.position.set(0, 1.8, 0); g.add(glow);
  const halo = new THREE.Mesh(new THREE.CircleGeometry(1.0, 32), new THREE.MeshBasicMaterial({ color: '#FFE08A', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  halo.rotation.x = -Math.PI / 2; halo.position.y = 1.32; g.add(halo);
  g.userData.open = (k) => { lid.rotation.x = -1.9 * outBack(clamp(k)); glow.intensity = 14 * clamp(k); halo.material.opacity = 0.7 * clamp(k); };
  return g;
}

// Stone inscription pillar with a lion capital silhouette.
export function pillar() {
  const g = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.42, 4, 20), mat('#C9B48A', { rough: 0.8 })); shaft.position.y = 2; shaft.castShadow = true; g.add(shaft);
  const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.38, 0.5, 20), mat('#BFA67A', { rough: 0.8 })); bell.position.y = 4.25; g.add(bell);
  const abacus = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.25, 20), mat('#B39A6E', { rough: 0.8 })); abacus.position.y = 4.6; g.add(abacus);
  const lion = cut(blob([[-0.55, 0], [0.55, 0], [0.5, 0.45], [0.25, 0.9], [-0.1, 0.95], [-0.45, 0.7]]), '#BFA67A', { depth: 0.6 }); lion.position.y = 4.72; g.add(lion);
  const lines = canvasTexture(128, 512, (c, w, h) => { c.fillStyle = '#C9B48A'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(60,40,20,0.55)'; for (let y = 20; y < h - 20; y += 22) for (let x = 10; x < w - 10; x += 14 + hash(x + y, 2) * 6) c.fillRect(x, y, 8, 3 + hash(x * y, 3) * 6); });
  const face = new THREE.Mesh(new THREE.CylinderGeometry(0.352, 0.422, 3.2, 20, 1, true, -0.6, 1.2), new THREE.MeshStandardMaterial({ map: lines, roughness: 0.8 })); face.position.y = 2; g.add(face);
  return g;
}
export function coin(color = '#E5B24C') {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.07, 28), mat(color, { metal: 0.8, rough: 0.25, emissive: color, ei: 0.15 }));
  m.rotation.x = Math.PI / 2; m.castShadow = true;
  const g = new THREE.Group(); g.add(m); return g;
}
export function pot(color = '#B5603A') {
  const pts = [[0.0, 0], [0.35, 0.02], [0.55, 0.3], [0.62, 0.6], [0.5, 0.95], [0.3, 1.1], [0.32, 1.25], [0.4, 1.3]].map(([x, y]) => new THREE.Vector2(x, y));
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 28), mat(color, { rough: 0.85 })); m.castShadow = true;
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.03, 8, 32), mat('#2A1408')); band.rotation.x = Math.PI / 2; band.position.y = 0.62;
  const g = new THREE.Group(); g.add(m, band); return g;
}
// A closed book prop (title on the front cover).
export function bookProp(title, color = '#7A2A2A', o = {}) {
  const tex = canvasTexture(512, 680, (c, w, h) => {
    c.fillStyle = color; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#E5B24C'; c.lineWidth = 12; c.strokeRect(24, 24, w - 48, h - 48);
    c.fillStyle = '#F5C75D'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = FONT(800, o.size || 96);
    String(title).split('\n').forEach((l, i, a) => c.fillText(l, w / 2, h / 2 + (i - (a.length - 1) / 2) * (o.size || 96) * 1.15));
  });
  const side = mat(color, { rough: 0.6 }), pages = mat('#EFE3CF', { rough: 0.9 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.4, 0.45), [pages, side, pages, pages, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55 }), side]);
  m.castShadow = true; const g = new THREE.Group(); m.position.y = 1.2; g.add(m); return g;
}
// The Earth with simple flat continents.
export function globe(r = 3) {
  const tex = canvasTexture(1024, 512, (c, w, h) => {
    c.fillStyle = '#2E86C1'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#6FB04A';
    for (const [x, y, rx, ry] of [[200, 160, 90, 70], [260, 300, 60, 110], [520, 170, 120, 70], [560, 300, 70, 100], [690, 200, 140, 80], [730, 260, 40, 50], [860, 360, 70, 40], [500, 470, 300, 30]]) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); }
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }));
  m.castShadow = true;
  const atmo = new THREE.Mesh(new THREE.SphereGeometry(r * 1.06, 48, 32), new THREE.MeshBasicMaterial({ color: '#9FD8FF', transparent: true, opacity: 0.18, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false }));
  const g = new THREE.Group(); g.add(m, atmo); g.userData.ball = m; return g;
}
export function magnifier() {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.04, 10, 32), mat('#E5B24C', { metal: 0.7, rough: 0.3 })); g.add(ring);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.21, 32), new THREE.MeshStandardMaterial({ color: '#BFE6FF', transparent: true, opacity: 0.45, roughness: 0.1 })); g.add(glass);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.4, 10), mat('#5A3A22')); handle.position.y = -0.42; g.add(handle);
  return g;
}
// Expanding golden sound rings falling from the sky (shruti).
export function soundRings(n = 5, color = '#FFD27A') {
  const g = new THREE.Group();
  const rings = Array.from({ length: n }, () => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 8, 64), new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); m.rotation.x = Math.PI / 2; g.add(m); return m; });
  g.userData.update = (t, k = 1) => rings.forEach((m, i) => { const p = ((t * 0.5 + i / n) % 1); m.position.y = 10 - p * 4.2; m.scale.setScalar(0.4 + p * 1.8); m.material.opacity = k * Math.sin(p * Math.PI) * 0.8; });
  return g;
}

// Next-episode card with a pulsing follow button (end of every episode).
export function nextCard(ctx, t, at, fat, title, sub) {
  const s = outBack(win(t, at, at + 0.5));
  if (s <= 0) return;
  ctx.save(); ctx.translate(W / 2, H * 0.36); ctx.scale(s, s);
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 40;
  const g = ctx.createLinearGradient(0, -170, 0, 170); g.addColorStop(0, '#3A1430'); g.addColorStop(1, '#1E0A18');
  ctx.fillStyle = g; rr(ctx, -580, -170, 1160, 340, 40); ctx.fill();
  ctx.shadowColor = 'transparent'; ctx.strokeStyle = GOLD; ctx.lineWidth = 5; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#C9B8A0'; ctx.font = FONT(700, 38); ctx.fillText('अगला Episode', 0, -100);
  ctx.fillStyle = GOLD; ctx.font = FONT(800, 76); ctx.fillText(title, 0, -20);
  ctx.fillStyle = CREAM; ctx.font = FONT(600, 34); ctx.fillText(sub, 0, 60);
  const fk = outBack(clamp(win(t, fat, fat + 0.4)));
  if (fk > 0) {
    ctx.save(); ctx.translate(0, 230); ctx.scale(fk * (1 + 0.05 * Math.sin(t * 6)), fk * (1 + 0.05 * Math.sin(t * 6)));
    ctx.fillStyle = '#E0245E'; rr(ctx, -200, -46, 400, 92, 46); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.font = FONT(800, 46); ctx.fillText('+ Follow करें', 0, 4);
    ctx.restore();
  }
  ctx.restore();
}

// A quote card (a historian's words), with quote marks and the name.
export function quoteCard(ctx, t, at, out, text, who) {
  const k = win(t, at, at + 0.4) * (1 - win(t, out - 0.3, out));
  if (k <= 0) return;
  const s = outBack(clamp(k));
  ctx.save(); ctx.translate(W / 2, H * 0.3); ctx.scale(s, s); ctx.globalAlpha = clamp(k * 1.5);
  ctx.font = FONT(700, 46);
  const lines = String(text).split('\n');
  const w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 160, h = 120 + lines.length * 62;
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 40;
  ctx.fillStyle = '#F4EBDD'; rr(ctx, -w / 2, -h / 2, w, h, 26); ctx.fill();
  ctx.shadowColor = 'transparent'; ctx.strokeStyle = '#8A5A2B'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#C2185B'; ctx.font = FONT(800, 140); ctx.textAlign = 'left'; ctx.fillText('“', -w / 2 + 20, -h / 2 + 90);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#2E2219'; ctx.font = FONT(700, 46);
  lines.forEach((l, i) => ctx.fillText(l, 0, -h / 2 + 70 + i * 62));
  ctx.fillStyle = '#8A5A2B'; ctx.font = FONT(700, 32); ctx.fillText(`— ${who}`, 0, h / 2 - 36);
  ctx.restore();
}

export function rocket() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 2.4, 24), mat('#F2EEE6', { rough: 0.4 })); body.position.y = 1.6;
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.0, 24), mat('#E0245E', { rough: 0.4 })); nose.position.y = 3.3;
  const win2 = new THREE.Mesh(new THREE.CircleGeometry(0.22, 24), mat('#4FC3F7', { emissive: '#4FC3F7', ei: 0.6 })); win2.position.set(0, 2.1, 0.51);
  g.add(body, nose, win2);
  for (let i = 0; i < 3; i++) { const fin = cut(poly([[0, 0], [0.7, 0], [0, 1.0]]), '#E0245E', { depth: 0.08 }); fin.position.y = 0.4; fin.rotation.y = (i / 3) * Math.PI * 2; fin.position.x = Math.sin((i / 3) * Math.PI * 2) * 0.45; fin.position.z = Math.cos((i / 3) * Math.PI * 2) * 0.45; g.add(fin); }
  const fl = flame(5); fl.rotation.x = Math.PI; fl.position.y = 0.4; fl.scale.setScalar(0.6); g.add(fl);
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  g.userData.flame = fl;
  return g;
}

export function lotus(color = '#F48FB1') {
  const g = new THREE.Group();
  for (let r = 0; r < 2; r++) for (let i = 0; i < 8; i++) {
    const p = cut(blob([[0, 0], [0.25, 0.5], [0, 1.0], [-0.25, 0.5]]), r ? '#F8BBD0' : color, { depth: 0.04 });
    p.rotation.y = (i / 8) * Math.PI * 2 + r * 0.4; p.rotation.x = -0.5 - r * 0.4; p.scale.setScalar(1 - r * 0.25); g.add(p);
  }
  const c = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), mat('#F5C75D', { emissive: '#F5C75D', ei: 0.4 })); c.position.y = 0.2; g.add(c);
  const pad = cut(ellipse(0, 0, 1.0, 1.0), '#3E8E4A', { depth: 0.05 }); pad.rotation.x = -Math.PI / 2; g.add(pad);
  return g;
}

export function star(color = '#FFE08A') {
  const pts = [];
  for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + (i / 10) * Math.PI * 2, r = i % 2 ? 0.42 : 1.0; pts.push([Math.cos(a) * r, Math.sin(a) * r]); }
  return cut(poly(pts), color, { depth: 0.25, emissive: color, ei: 0.9, metal: 0.4 });
}

// ---------------------------------------------------------------- Ep 5 cast + props

// Vamana: a young Brahmin boy, shaved head with a shikha, janeu, yellow dhoti, tilak.
cast.vamana = (o = {}) => puppet({
  seed: 171, skin: '#C68A5E', skinDark: '#9A6440', dhoti: '#F2C14E', patka: '#E08A2E', sash: null, bangles: false,
  shawl: (torso, add) => add(torso, poly([[0.36, 1.2], [0.42, 1.16], [-0.3, 0.08], [-0.36, 0.12]]), '#FFFFFF', 0.06, { depth: 0.015, bevel: 0 }),
  face: (head, add) => {
    add(head, ellipse(0.0, 0.74, 0.05, 0.12), '#1B120D', 0.0, { depth: 0.03 });
    add(head, poly([[-0.02, 0.44], [0.02, 0.44], [0.025, 0.6], [-0.025, 0.6]]), '#C62828', 0.05, { depth: 0.01, bevel: 0 });
    for (const sx of [-1, 1]) add(head, poly([[sx * 0.05, 0.44], [sx * 0.065, 0.44], [sx * 0.08, 0.6], [sx * 0.065, 0.6]]), '#F5F0E6', 0.05, { depth: 0.01, bevel: 0 });
  },
  ...o,
});
cast.bali = (o = {}) => puppet({
  seed: 181, skin: '#A86E44', skinDark: '#7E5232', dhoti: '#4A2A6A', patka: '#E5B24C', sash: '#E5B24C', armband: () => true,
  shawl: (torso, add) => add(torso, poly([[0.47, 1.12], [0.3, 1.24], [-0.44, 0.5], [-0.3, 0.38]]), '#E5B24C', 0.04, { depth: 0.03, metal: 0.3 }),
  face: (head, add) => {
    add(head, poly([[-0.28, 0.5], [0.28, 0.5], [0.32, 0.76], [0.18, 0.7], [0.12, 1.02], [0, 0.78], [-0.12, 1.02], [-0.18, 0.7], [-0.32, 0.76]]), '#E5B24C', 0.05, { depth: 0.05, metal: 0.6, rough: 0.3 });
    add(head, blob([[-0.18, 0.2], [-0.04, 0.25], [0, 0.22], [0.04, 0.25], [0.18, 0.2], [0.08, 0.17], [-0.08, 0.17]]), '#1B120D', 0.045, { depth: 0.02 });
    for (const sx of [-1, 1]) add(head, ellipse(sx * 0.27, 0.27, 0.04, 0.04), '#F5C75D', 0.0, { depth: 0.03, metal: 0.6 });
  },
  ...o,
});
cast.indra = (o = {}) => puppet({
  seed: 191, skin: '#D2A07A', skinDark: '#A87A58', dhoti: '#F2EEE6', patka: '#2E86C1', sash: '#E5B24C', armband: () => true,
  shawl: (torso, add) => add(torso, poly([[-0.47, 1.12], [-0.3, 1.24], [0.44, 0.5], [0.3, 0.38]]), '#2E86C1', 0.04, { depth: 0.03 }),
  face: (head, add) => {
    add(head, poly([[-0.27, 0.5], [0.27, 0.5], [0.22, 0.95], [0.08, 1.15], [-0.08, 1.15], [-0.22, 0.95]]), '#F5C75D', 0.05, { depth: 0.05, metal: 0.6, rough: 0.3 });
    add(head, blob([[-0.15, 0.2], [-0.04, 0.24], [0, 0.22], [0.04, 0.24], [0.15, 0.2], [0.06, 0.18], [-0.06, 0.18]]), '#3A2214', 0.045, { depth: 0.02 });
  },
  ...o,
});
cast.aditi = (o = {}) => puppet({
  seed: 201, female: true, skin: '#C68A5E', skinDark: '#9A6440', top: '#C0392B', topLen: 0.3, lower: 'skirt', dhoti: '#C0392B', hem: '#F5C75D', sash: null, backHair: '#1B120D',
  sleeve: () => '#C0392B',
  shawl: (torso, add) => add(torso, poly([[0.48, 1.2], [0.2, 1.26], [-0.44, -0.2], [-0.26, -0.3]]), '#F5C75D', 0.07, { depth: 0.02 }),
  face: (head, add) => {
    add(head, blob([[-0.33, 0.2], [-0.3, 0.72], [0, 0.84], [0.3, 0.72], [0.33, 0.2], [0.26, 0.5], [-0.26, 0.5]]), '#E5B24C', 0.02, { depth: 0.03 });
    add(head, ellipse(0, 0.5, 0.025, 0.025), '#C62828', 0.05, { depth: 0.01, bevel: 0 });
    for (const sx of [-1, 1]) add(head, ellipse(sx * 0.27, 0.27, 0.035, 0.035), '#F5C75D', 0.0, { depth: 0.03, metal: 0.6 });
  },
  ...o,
});

export function umbrella(color = '#F5C75D') {
  const g = new THREE.Group();
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.4, 8), mat('#5A3A22')); stick.position.y = 0.6; g.add(stick);
  const top = new THREE.Mesh(new THREE.ConeGeometry(0.6, 0.35, 16, 1, true), mat(color, { rough: 0.7 })); top.material.side = THREE.DoubleSide; top.position.y = 1.35; g.add(top);
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return g;
}
export function cloud(w = 4, color = '#F4F1EA') {
  const g = new THREE.Group();
  for (let i = 0; i < 6; i++) { const c = cut(ellipse((i - 2.5) * w * 0.16, Math.sin(i * 1.7) * 0.2 * w * 0.2, w * 0.2, w * 0.14), color, { depth: 0.3, rough: 0.9, emissive: color, ei: 0.15 }); c.position.z = (i % 2) * 0.1; g.add(c); }
  return g;
}
// Silhouette icons for the first four avatars.
export function fish(color = '#4FC3F7') {
  const g = new THREE.Group();
  g.add(cut(blob([[-1, 0], [-0.3, 0.45], [0.6, 0.3], [1.0, 0], [0.6, -0.3], [-0.3, -0.45]]), color, { depth: 0.15 }));
  g.add(cut(poly([[0.9, 0], [1.5, 0.45], [1.4, 0], [1.5, -0.45]]), color, { depth: 0.12 }));
  const e = cut(ellipse(-0.6, 0.1, 0.08, 0.08), '#111111', { depth: 0.02, bevel: 0 }); e.position.z = 0.1; g.add(e);
  return g;
}
export function turtle(color = '#5E8A3A') {
  const g = new THREE.Group();
  g.add(cut(blob([[-1, 0], [-0.7, 0.6], [0, 0.8], [0.7, 0.6], [1, 0], [0, -0.1]]), color, { depth: 0.3 }));
  g.add(cut(ellipse(1.25, 0.1, 0.3, 0.22), '#8AB05A', { depth: 0.2 }));
  for (const x of [-0.6, 0.6]) g.add(cut(ellipse(x, -0.1, 0.22, 0.14), '#8AB05A', { depth: 0.2 }));
  return g;
}
export function boar(color = '#6B4A3A') {
  const g = new THREE.Group();
  g.add(cut(blob([[-1.1, 0.2], [-0.8, 0.8], [0.3, 0.9], [1.0, 0.6], [1.4, 0.3], [1.0, 0.0], [-0.9, -0.1]]), color, { depth: 0.4 }));
  for (const x of [-0.7, -0.3, 0.4, 0.8]) g.add(cut(roundRect(x - 0.08, -0.6, 0.16, 0.6, 0.05), mixHex(color, '#000000', 0.2), { depth: 0.15 }));
  g.add(cut(poly([[1.25, 0.32], [1.6, 0.55], [1.3, 0.2]]), '#F2EEE6', { depth: 0.08 }));
  return g;
}
export function footprint(color = '#F5B841') {
  const g = new THREE.Group();
  const sole = cut(blob([[-0.35, -0.9], [0.35, -0.9], [0.45, 0.1], [0.3, 0.7], [-0.3, 0.7], [-0.45, 0.1]]), color, { depth: 0.05, emissive: color, ei: 0.8 });
  g.add(sole);
  for (let i = 0; i < 5; i++) g.add(cut(ellipse(-0.3 + i * 0.15, 0.95 - Math.abs(i - 1) * 0.05, 0.08, 0.1), color, { depth: 0.05, emissive: color, ei: 0.8 }));
  g.rotation.x = -Math.PI / 2;
  return g;
}
