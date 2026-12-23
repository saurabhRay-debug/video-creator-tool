// Natural-colour scene kit for the 1857 series from Ep 2 on. Ep 1 used the
// purple night sky everywhere, and the user asked for real colours: blue sky
// and green land by day, blue water, dark only at night. The flat, glowing
// look of kz.js stays. Everything is drawn from time `t`, so frames stay
// deterministic.
import { clamp, hash, lerp, outCubic, win } from './core.js';
import { K, glow, hexA, pill, pop, title } from './kz.js';
import { font } from './text.js';

// `PAL.<name>` holds the colours of one kind of scene. Pick it from what the
// scene shows, not from the series brand.
export const PAL = {
  day:    { top: '#3E9BE0', bottom: '#BFE6FA', sun: '#FFE68A', cloud: '#FFFFFF', far: '#8FC79A', mid: '#5DAE5F', land: '#6CC266', land2: '#4E9F4C' },
  hot:    { top: '#5DAEE0', bottom: '#F4E6B2', sun: '#FFF1B0', cloud: '#FFF8E8', far: '#C8C48E', mid: '#A9B661', land: '#BFC46E', land2: '#9DA552' },
  dusk:   { top: '#2C2A6A', mid: '#D9605A', bottom: '#FFB46A', sun: '#FFD27A', cloud: '#F59A86', far: '#5A3F5E', land: '#3F4E35', land2: '#2E3B28' },
  sunrise:{ top: '#4C8FD6', mid: '#F2A07B', bottom: '#FFE0A0', sun: '#FFE9A8', cloud: '#FFD9C2', far: '#B98E7A', land: '#C9A66B', land2: '#A9864E' },
  night:  { top: '#050A1E', bottom: '#1A2A55', moon: '#F4F1DE', far: '#16264A', land: '#132238', land2: '#0C1828' },
  fort:   { top: '#3E9BE0', bottom: '#CDEBFA', sun: '#FFE68A', cloud: '#FFFFFF', stone: '#B9472F', stone2: '#93321F', marble: '#F3EEE5', land: '#D8B57A', land2: '#C29E62' },
  map:    { sea: '#3D9BE0', land: '#86C979', land2: '#6DB565', hill: '#B39A6B', river: '#2E86D6', city: '#FFFFFF' },
  studio: { top: '#12161F', bottom: '#262E40' },
};

// Layout grid (1080 x 1920). Every scene places things into these rows, so
// labels never land on a portrait or under the captions.
// The captions box sits between about 1400 and 1610 (engine/ui.js).
export const L = {
  bar: 0,          // progress bar, top edge
  label: 54,       // small series label, top left
  head: 190,       // one date / place tag
  stageTop: 290, stageMid: 720, ground: 1040,
  info: 1300,      // name plates
  capTop: 1400,
};

// Sky gradient with 2 or 3 stops. `pal.mid` makes a sunset band.
function gradient(ctx, W, H, pal, horizon) {
  const g = ctx.createLinearGradient(0, -150, 0, horizon);
  g.addColorStop(0, pal.top);
  if (pal.mid) g.addColorStop(0.6, pal.mid);
  g.addColorStop(1, pal.bottom);
  ctx.fillStyle = g;
  ctx.fillRect(-150, -150, W + 300, H + 300);
}

// One flat cloud: three overlapping circles on a flat base.
export function cloud(ctx, x, y, s, color, a = 0.95) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.globalAlpha *= a; ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(-50, 0, 38, 0, Math.PI * 2); ctx.arc(0, -18, 52, 0, Math.PI * 2); ctx.arc(52, 0, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath(); ctx.roundRect(-88, -4, 176, 40, 20); ctx.fill();
  ctx.restore();
}

// Day, hot, dusk or sunrise sky: gradient, sun with a soft glow, drifting
// clouds. `o.sun` is [x, y] of the sun, `o.px` the camera drift for parallax.
export function daySky(ctx, W, H, t, pal, o = {}) {
  const horizon = o.horizon ?? L.ground;
  gradient(ctx, W, H, pal, horizon);
  const [sx, sy] = o.sun || [800, 420];
  glow(ctx, sx, sy, 330, pal.sun, 0.55);
  ctx.fillStyle = pal.sun;
  ctx.beginPath(); ctx.arc(sx, sy, o.sunR ?? 80, 0, Math.PI * 2); ctx.fill();
  const px = o.px || 0;
  for (let i = 0; i < (o.clouds ?? 5); i++) {
    const sp = 8 + hash(i, 11) * 14;
    const x = ((hash(i, 12) * (W + 500) + t * sp + px * 0.3) % (W + 500)) - 250;
    const y = 330 + hash(i, 13) * 420;
    cloud(ctx, x, y, 0.7 + hash(i, 14) * 0.8, pal.cloud, 0.85);
  }
}

// Night sky: dark gradient, a moon and twinkling stars.
export function nightSky(ctx, W, H, t, pal = PAL.night, o = {}) {
  gradient(ctx, W, H, pal, o.horizon ?? L.ground);
  const [mx, my] = o.moon || [780, 440];
  glow(ctx, mx, my, 260, pal.moon, 0.35);
  ctx.fillStyle = pal.moon;
  ctx.beginPath(); ctx.arc(mx, my, 70, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = hexA('#C9C4A8', 0.5);
  ctx.beginPath(); ctx.arc(mx - 20, my - 14, 14, 0, Math.PI * 2); ctx.arc(mx + 22, my + 18, 10, 0, Math.PI * 2); ctx.fill();
  const px = o.px || 0;
  for (let i = 0; i < 90; i++) {
    const x = ((hash(i, 74) * (W + 200) + px * 0.2) % (W + 200)) - 100;
    const y = hash(i, 75) * 1000;
    ctx.globalAlpha = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (1 + hash(i, 77) * 3) + i));
    ctx.fillStyle = K.cream;
    ctx.beginPath(); ctx.arc(x, y, 1 + hash(i, 78) * 2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// Plain dark backdrop for infographic moments (pension, teaser).
export function studio(ctx, W, H, t, o = {}) {
  gradient(ctx, W, H, PAL.studio, H);
  glow(ctx, 540, 760, 700, o.accent || K.orange, 0.12 + 0.03 * Math.sin(t * 1.5));
}

// Rolling band of land. Used for far hills and the near ground.
export function band(ctx, W, H, y, color, o = {}) {
  const amp = o.amp ?? 30, f = o.freq ?? 0.006, px = (o.px || 0) * (o.depth ?? 0.5), seed = o.seed ?? 1;
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(-150, H + 150);
  for (let x = -150; x <= W + 150; x += 20) {
    ctx.lineTo(x, y + Math.sin((x + px) * f + seed) * amp + Math.sin((x + px) * f * 2.3 + seed * 3) * amp * 0.35);
  }
  ctx.lineTo(W + 150, H + 150); ctx.closePath(); ctx.fill();
}

// Far hills, a middle band and flat near ground from `y` down, with grass
// tufts that sway. The ground reaches past the frame edge for camera shake.
export function land(ctx, W, H, t, pal, y = L.ground, o = {}) {
  const px = o.px || 0;
  if (pal.far) band(ctx, W, H, y - 150, pal.far, { px, depth: 0.15, amp: 50, seed: o.seed ?? 3 });
  if (pal.mid) band(ctx, W, H, y - 70, pal.mid, { px, depth: 0.3, amp: 30, seed: (o.seed ?? 3) + 4 });
  ctx.fillStyle = pal.land;
  ctx.fillRect(-150, y, W + 300, H - y + 150);
  ctx.fillStyle = pal.land2;
  ctx.fillRect(-150, y, W + 300, 10);
  if (o.grass === false) return;
  ctx.strokeStyle = pal.land2; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 40; i++) {
    const gx = hash(i, 21) * (W + 200) - 100, gy = y + 30 + hash(i, 22) * 500;
    const sw = Math.sin(t * 2 + i) * 4;
    ctx.beginPath();
    ctx.moveTo(gx - 8, gy); ctx.lineTo(gx - 12 + sw, gy - 18);
    ctx.moveTo(gx, gy); ctx.lineTo(gx + sw, gy - 26);
    ctx.moveTo(gx + 8, gy); ctx.lineTo(gx + 12 + sw, gy - 18);
    ctx.stroke();
  }
}

// Round flat tree whose crown sways a little.
export function tree(ctx, x, y, s, t, color = '#3F9A4A', trunk = '#7A5232') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = trunk; ctx.fillRect(-10, -90, 20, 90);
  ctx.rotate(Math.sin(t * 1.3 + x) * 0.03);
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(0, -140, 70, 0, Math.PI * 2); ctx.arc(-50, -100, 46, 0, Math.PI * 2); ctx.arc(50, -100, 46, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath(); ctx.arc(-20, -165, 28, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// A wide river across the frame between y0 and y1, with moving highlights.
export function river(ctx, W, t, y0, y1, color = '#2E86D6', light = '#8FD0FF') {
  ctx.fillStyle = color;
  ctx.fillRect(-150, y0, W + 300, y1 - y0);
  ctx.strokeStyle = hexA(light, 0.7); ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 18; i++) {
    const yy = y0 + 14 + hash(i, 41) * (y1 - y0 - 28);
    const x = ((hash(i, 42) * (W + 300) + t * (20 + hash(i, 43) * 30)) % (W + 300)) - 150;
    ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + 40 + hash(i, 44) * 50, yy); ctx.stroke();
  }
}

// Flat galloping horse with an optional rider. Faces left when `flip`.
export function horse(ctx, x, y, s, t, o = {}) {
  const ph = t * 11 + (o.seed ?? 0);
  ctx.save();
  ctx.translate(x, y + Math.abs(Math.sin(ph)) * -8 * s); ctx.scale(s * (o.flip ? -1 : 1), s);
  const c = o.color || '#7A4A2E';
  ctx.strokeStyle = c; ctx.lineWidth = 12; ctx.lineCap = 'round';
  for (const [hx, off] of [[-55, 0], [-40, 1.6], [45, 0.8], [60, 2.4]]) {
    const a = Math.sin(ph + off) * 0.6;
    ctx.beginPath(); ctx.moveTo(hx, -70); ctx.lineTo(hx + Math.sin(a) * 40, -70 + Math.cos(a) * 66); ctx.stroke();
  }
  ctx.fillStyle = c;
  ctx.beginPath(); ctx.ellipse(0, -92, 82, 34, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(56, -112); ctx.lineTo(96, -170); ctx.lineTo(122, -158); ctx.lineTo(84, -92); ctx.fill();
  ctx.beginPath(); ctx.ellipse(118, -160, 26, 14, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2A1A10'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(-80, -100); ctx.quadraticCurveTo(-120, -90 + Math.sin(ph) * 10, -126, -50); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(70, -150); ctx.lineTo(96, -176); ctx.stroke();
  ctx.restore();
}

// --- map of the Ganga–Yamuna plain -------------------------------------
// Natural colours: green plain, blue rivers, brown hills, blue sea. Cities
// only, no borders (borders in 1857 are a different and contested map).
// `geo(lon, lat)` turns a place into a point on the stage.
export const geo = (lon, lat) => [130 + (lon - 76) * 66, 420 + (30 - lat) * 95];
export const CITY = {
  'दिल्ली': [77.21, 28.65], 'मेरठ': [77.71, 28.98], 'बैरकपुर': [88.38, 22.76], 'कलकत्ता': [88.36, 22.57],
  'कानपुर': [80.33, 26.45], 'लखनऊ': [80.95, 26.85], 'झाँसी': [78.57, 25.45], 'बरेली': [79.43, 28.37],
  'जगदीशपुर': [84.42, 25.47], 'आगरा': [78.01, 27.18], 'इलाहाबाद': [81.85, 25.43], 'बनारस': [83.0, 25.32],
};
const GANGA = [[78.16, 29.95], [78.9, 28.6], [80.0, 27.0], [80.4, 26.4], [81.85, 25.43], [83.0, 25.3], [84.3, 25.6], [85.2, 25.6], [87.0, 25.2], [87.9, 24.6], [88.3, 23.6], [88.36, 22.57], [88.1, 21.7]];
const YAMUNA = [[77.6, 30.5], [77.3, 29.4], [77.25, 28.6], [77.6, 27.9], [78.0, 27.18], [79.0, 26.7], [80.4, 26.0], [81.85, 25.43]];

function curve(ctx, pts) {
  const p = pts.map(([a, b]) => geo(a, b));
  ctx.beginPath(); ctx.moveTo(...p[0]);
  for (let i = 1; i < p.length - 1; i++) {
    const mx = (p[i][0] + p[i + 1][0]) / 2, my = (p[i][1] + p[i + 1][1]) / 2;
    ctx.quadraticCurveTo(p[i][0], p[i][1], mx, my);
  }
  ctx.lineTo(...p.at(-1)); ctx.stroke();
}

// Draws the plain on the stage area. `o.dim` darkens it (night).
export function plainMap(ctx, W, H, t, o = {}) {
  const P = PAL.map;
  ctx.fillStyle = P.land; ctx.fillRect(-150, -150, W + 300, H + 300);
  // soft lighter patches so the plain is not one flat colour
  for (let i = 0; i < 8; i++) glow(ctx, hash(i, 31) * W, 300 + hash(i, 32) * 1000, 260, '#A7DB8E', 0.35);
  // Himalaya foothills (top) and Vindhya hills (bottom left), brown
  ctx.fillStyle = P.hill;
  ctx.beginPath(); ctx.moveTo(-150, -150); ctx.lineTo(W + 150, -150); ctx.lineTo(W + 150, 260);
  for (let x = W + 150; x >= -150; x -= 30) ctx.lineTo(x, 300 + (x / W) * 140 + Math.sin(x * 0.03) * 18);
  ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-150, H + 150); ctx.lineTo(-150, 1000);
  for (let x = -150; x <= 700; x += 30) ctx.lineTo(x, 1010 + (x / 700) * 120 + Math.sin(x * 0.04) * 16);
  ctx.lineTo(700, H + 150); ctx.closePath(); ctx.fill();
  // Bay of Bengal, bottom right, with small moving wave marks
  ctx.fillStyle = P.sea;
  ctx.beginPath(); ctx.moveTo(W + 150, H + 150); ctx.lineTo(560, H + 150); ctx.lineTo(560, 1260);
  ctx.quadraticCurveTo(820, 1230, 900, 1170); ctx.lineTo(W + 150, 1120); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = hexA('#BFE6FF', 0.6); ctx.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    const x = 640 + hash(i, 33) * 440 + Math.sin(t + i) * 10, y = 1250 + hash(i, 34) * 200;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 15, y - 8, x + 30, y); ctx.stroke();
  }
  ctx.strokeStyle = P.river; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.lineWidth = 12; curve(ctx, GANGA);
  ctx.lineWidth = 9; curve(ctx, YAMUNA);
  ctx.save(); ctx.font = font(30, 'body', 700); ctx.fillStyle = hexA('#0F4E8A', 0.85); ctx.textAlign = 'center';
  ctx.fillText('गंगा', ...geo(85.6, 25.25)); ctx.fillText('यमुना', ...geo(78.6, 26.6));
  ctx.restore();
  if (o.dim) { ctx.fillStyle = `rgba(5, 10, 30, ${o.dim})`; ctx.fillRect(-150, -150, W + 300, H + 300); }
}

// A city dot with its name. `on` 0..1 lights it up (glow + ring colour).
export function city(ctx, name, t, o = {}) {
  const [x, y] = geo(...CITY[name]);
  const on = o.on ?? 0, col = o.color || K.orange;
  if (on > 0) glow(ctx, x, y, 70 + 10 * Math.sin(t * 6), col, 0.7 * on);
  ctx.fillStyle = on > 0.5 ? col : '#FFFFFF';
  ctx.strokeStyle = '#21402A'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  if (o.label === false) return [x, y];
  ctx.save();
  ctx.font = font(o.size || 34, 'body', 800); ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle';
  const lx = x + (o.dx ?? 0), ly = y + (o.dy ?? -36);
  ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(20, 40, 25, 0.75)'; ctx.lineJoin = 'round';
  ctx.strokeText(name, lx, ly);
  ctx.fillStyle = '#FFFFFF'; ctx.fillText(name, lx, ly);
  ctx.restore();
  return [x, y];
}

// --- people and archive pictures --------------------------------------

// Framed archive picture (a real photo or a period engraving) with a slow
// Ken Burns pan. `o.pan` 0..1 moves the view across the picture, `o.tag`
// is the small source line under it (e.g. "असली फ़ोटो · 1858").
export function photoCard(ctx, img, x, y, w, h, t, o = {}) {
  const s = o.scale ?? 1;
  if (s <= 0) return;
  ctx.save();
  ctx.translate(x, y); ctx.rotate(o.rot ?? 0); ctx.scale(s, s);
  ctx.globalAlpha *= o.alpha ?? 1;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.roundRect(-w / 2 - 14, -h / 2 - 2, w + 40, h + 40, 18); ctx.fill();
  ctx.fillStyle = o.frame || '#F6EEDC';
  ctx.beginPath(); ctx.roundRect(-w / 2 - 18, -h / 2 - 18, w + 36, h + 36, 18); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 8); ctx.clip();
  const z = (o.zoom || 1) * (1.04 + 0.06 * (o.pan ?? 0));
  const k = Math.max(w / img.width, h / img.height) * z;
  const iw = img.width * k, ih = img.height * k;
  const [fx, fy] = o.focus || [0.5, 0.5];
  const pan = o.pan ?? 0, dir = o.dir ?? 1;
  const ix = clamp(-fx * iw + (pan - 0.5) * dir * (iw - w) * 0.5, w / 2 - iw, -w / 2);
  const iy = clamp(-fy * ih, h / 2 - ih, -h / 2);
  ctx.filter = o.filter || 'sepia(0.35) contrast(1.1)';
  ctx.drawImage(img, ix, iy, iw, ih);
  ctx.filter = 'none';
  ctx.restore();
  if (o.tag) {
    ctx.font = font(30, 'body', 800); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const tw = ctx.measureText(o.tag).width + 40;
    ctx.fillStyle = o.tagBg || K.red;
    ctx.beginPath(); ctx.roundRect(-tw / 2, h / 2 - 4, tw, 50, 25); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.fillText(o.tag, 0, h / 2 + 22);
  }
  ctx.restore();
}

// Name plate in the info row: a big name and a smaller line under it.
// Always at y = L.info, so it never sits on top of the picture.
export function plate(ctx, name, sub, x, lt, t0, o = {}) {
  const k = pop(lt, t0);
  if (k <= 0) return;
  ctx.save();
  const y = o.y ?? L.info;
  ctx.translate(x, y); ctx.scale(k, k);
  ctx.globalAlpha *= o.alpha ?? 1;
  ctx.font = font(o.size || 56, 'body', 800);
  const w1 = ctx.measureText(name).width;
  ctx.font = font(o.subSize || 34, 'body', 700);
  const w2 = sub ? ctx.measureText(sub).width : 0;
  const w = Math.max(w1, w2) + 70, h = sub ? 136 : 90;
  ctx.fillStyle = 'rgba(12, 14, 24, 0.85)';
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 24); ctx.fill();
  ctx.fillStyle = o.color || K.yellow; ctx.fillRect(-w / 2 + 24, -h / 2, w - 48, 6);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = font(o.size || 56, 'body', 800); ctx.fillStyle = o.color || K.yellow;
  ctx.fillText(name, 0, sub ? -20 : 4);
  if (sub) { ctx.font = font(o.subSize || 34, 'body', 700); ctx.fillStyle = K.cream; ctx.fillText(sub, 0, 38); }
  ctx.restore();
}

// The one date / place tag in the header row.
export function headTag(ctx, text, lt, t0, o = {}) {
  const k = pop(lt, t0);
  if (k > 0) pill(ctx, text, 540, L.head, { size: 44, bg: o.bg || K.red, color: o.color, scale: k, alpha: o.alpha });
}

// Small series label at the top left, under the progress bar.
export function seriesLabel(ctx, text) {
  ctx.save();
  ctx.font = font(32, 'body', 800); ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + 36;
  ctx.fillStyle = 'rgba(10, 12, 22, 0.6)';
  ctx.beginPath(); ctx.roundRect(36, L.label - 24, w, 48, 24); ctx.fill();
  ctx.fillStyle = K.cream; ctx.fillText(text, 54, L.label + 2);
  ctx.restore();
}

// Speech bubble with a tail pointing down to (x, y + 70).
export function bubble(ctx, text, x, y, k, o = {}) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.font = font(o.size || 58, 'body', 800);
  const w = ctx.measureText(text).width + 70, h = (o.size || 58) * 1.7;
  ctx.fillStyle = o.bg || '#FFFFFF';
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill();
  const tx = o.tail ?? -w / 4;
  ctx.beginPath(); ctx.moveTo(tx - 20, h / 2 - 4); ctx.lineTo(tx - 30, h / 2 + 44); ctx.lineTo(tx + 20, h / 2 - 4); ctx.fill();
  ctx.fillStyle = o.color || '#1A1A1A'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 4);
  ctx.restore();
}

export { clamp, lerp, outCubic, win, title };
