// Shared frame of a history episode (3D pop-up book series): stage, lights,
// timing helpers, worlds ("sets") placed side by side, camera shots with
// flash cuts, word captions, the HUD, and the screen shake from sfx_plan.
// Ep 1 (videos/history-ch1/ep1) was written before this file; every later
// episode builds on it:
//
//   const ep = await episode({ beats, words, base, speakers }, { keys: KEY, chip: '…', tricks: 3 });
//   const set = ep.set('camp', 600); …build…
//   ep.shots([{ set: 'camp', a: 0, b: ep.B(5), light: 'sunset', keys: [ep.k(0, pos, at, fov), …] }, …]);
//   return ep.video((t, shot) => { …animate the shot's set… }, (ctx, t, shot) => { …2D… });
import { fetchJson, hash } from './core.js';
import { cueTime, indexBeats, wordIndex } from './timing.js';
import { THREE, W, H, stage, cameraPath, cut, roundRect, blob, finish } from './diorama.js';
import { captions, hud, flash } from './history.js';

export const LIGHTS = {
  desk: { sun: [-14, 30, 18], sc: '#FFD39A', si: 2.6, sky: '#FFB27A', gr: '#2A1418', hi: 0.55, fi: 0.7, bg: '#120A08' },
  map: { sun: [-8, 22, -14], sc: '#FFE2B0', si: 2.4, sky: '#BFE6FF', gr: '#3A2A1A', hi: 1.0, fi: 0.9, bg: '#0C1A2A' },
  sunset: { sun: [-4, 12, -20], sc: '#FFC98A', si: 2.6, sky: '#FFB27A', gr: '#2A1418', hi: 0.9, fi: 0.8, bg: '#2A1020' },
  memory: { sun: [-10, 16, -18], sc: '#FFE3A8', si: 2.6, sky: '#FFE3A8', gr: '#3A2A14', hi: 1.0, fi: 0.8, bg: '#3A2412' },
  day: { sun: [-10, 24, 10], sc: '#FFF4E0', si: 2.8, sky: '#CFE8FF', gr: '#4A5A2A', hi: 1.1, fi: 0.8, bg: '#8EC5EE' },
  night: { sun: [-6, 14, -12], sc: '#AFC4FF', si: 1.2, sky: '#5A6AB0', gr: '#1A1020', hi: 0.7, fi: 0.6, bg: '#0E0818' },
  study: { sun: [-10, 14, 6], sc: '#9AB0FF', si: 0.5, sky: '#FFB36B', gr: '#2A1408', hi: 0.6, fi: 0.5, bg: '#1A0E08' },
};

export async function episode({ beats, words, base, speakers }, o = {}) {
  indexBeats(beats);
  const sfxPlan = await fetchJson(`${base}sfx_plan.json`);
  const DUR = beats.at(-1).end;
  const T = (beat, word, nth = 1, off = 0) => {
    if (!word) return beats[beat - 1].start + off;
    const j = wordIndex(beats, words, beat, word, nth);
    if (j < 0) { console.warn(`T: "${word}" not in beat ${beat}`); return beats[beat - 1].start + off; }
    return words[j].start + off;
  };
  const B = (i) => beats[i - 1].start, E = (i) => beats[i - 1].end;
  for (const [b, ks] of Object.entries(o.keys || {})) for (const kw of ks) if (wordIndex(beats, words, +b, kw) < 0) console.warn(`KEY "${kw}" not in beat ${b}`);
  const cap = captions(beats, words, o.keys || {});
  const hits = sfxPlan.filter((c) => c.shake).map((c) => ({ at: cueTime(beats, words, c), s: c.shake })).filter((h) => h.at !== null);
  const shakeAt = (t) => hits.reduce((a, h) => a + (t >= h.at ? h.s * Math.exp(-(t - h.at) * 9) : 0), 0);

  // Lip-sync: which speaker is saying a word at t.
  const spans = [];
  beats.forEach((b, i) => { for (let j = b.w0; j < b.w0 + b.n; j++) spans.push({ s: words[j].start, e: words[j].end, who: speakers[i] }); });
  const talks = (who, t) => {
    let lo = 0, hi = spans.length - 1;
    while (lo <= hi) {
      const m = (lo + hi) >> 1;
      if (spans[m].e < t) lo = m + 1; else if (spans[m].s > t) hi = m - 1; else return spans[m].who === who ? 1 : 0;
    }
    return 0;
  };

  const S = stage({ background: '#120A08', fov: 38 });
  const { scene, camera } = S;
  window.__EP = { S, scene, camera }; window.__THREE = THREE;
  if (o.bloomThreshold) S.bloom.threshold = o.bloomThreshold; // for debugging in the page console
  const hemi = new THREE.HemisphereLight('#FFB27A', '#2A1418', 0.8);
  const sun = new THREE.DirectionalLight('#FFC98A', 2.2);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 100 });
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  const fill = new THREE.DirectionalLight('#FFE6C8', 0.8);
  scene.add(hemi, sun, sun.target, fill, fill.target);

  const SETS = {};
  const set = (name, x) => { const g = new THREE.Group(); g.position.x = x; scene.add(g); SETS[name] = g; return g; };
  let SHOTS = [], CUTS = [];
  const k = (t, pos, at, fov) => ({ t, pos, at, fov });
  const shots = (list) => {
    SHOTS = list;
    list.forEach((s) => {
      const ox = SETS[s.set].position.x;
      s.cam = cameraPath(s.keys.map((kk, i) => ({ ...kk, t: i === 0 ? s.a : kk.t, pos: [kk.pos[0] + ox, kk.pos[1], kk.pos[2]], at: [kk.at[0] + ox, kk.at[1], kk.at[2]] })));
    });
    CUTS = list.slice(1).map((s) => s.a);
  };

  // Common scenery: a ground card and a hill silhouette card.
  const ground = (g, color, w = 60, d = 34, z = 4) => { const m = cut(roundRect(-w / 2, -d / 2, w, d, 1), color, { depth: 0.2, rough: 0.95 }); m.rotation.x = -Math.PI / 2; m.position.set(0, -0.1, z); g.add(m); return m; };
  const hills = (g, color, z, seed, top, w = 60) => {
    const pts = [[-w / 2, 0]];
    for (let i = 0; i <= 10; i++) pts.push([-w / 2 + (w * i) / 10, top * (0.5 + 0.5 * hash(i, seed))]);
    pts.push([w / 2, 0]);
    const m = cut(blob(pts), color, { depth: 0.2, rough: 0.85 }); m.position.z = z; g.add(m); return m;
  };
  const place = (parent, obj, x, y, z, s = 1, ry = 0) => { const g = new THREE.Group(); g.add(obj); g.position.set(x, y, z); g.scale.setScalar(s); g.rotation.y = ry; parent.add(g); return g; };
  const pose = (p, t, who, extra = {}) => p.userData.update(t, { talk: who ? talks(who, t) : 0, ...extra });

  const video = (animate, overlay) => {
    const draw = (ctx, t) => {
      const si = SHOTS.findLastIndex((s) => t >= s.a);
      const shot = SHOTS[Math.max(0, si)];
      for (const [n, g] of Object.entries(SETS)) g.visible = n === shot.set;
      const L = LIGHTS[shot.light] || LIGHTS.sunset, ox = SETS[shot.set].position.x;
      sun.position.set(ox + L.sun[0], L.sun[1], L.sun[2]); sun.target.position.set(ox, 0, 0);
      sun.color.set(L.sc); sun.intensity = L.si;
      hemi.color.set(L.sky); hemi.groundColor.set(L.gr); hemi.intensity = L.hi;
      fill.position.set(ox + 6, 10, 24); fill.target.position.set(ox, 2, 0); fill.intensity = L.fi;
      scene.background.set(L.bg);
      shot.cam(camera, t, shakeAt(t) * 0.25);
      S.outline.selectedObjects = [];
      animate(t, shot);
      S.draw(ctx);
      if (window.__NO2D) return;
      if (o.chip && !window.__NOCAP) hud(ctx, t, DUR, { chip: o.chip, tricks: o.trickTimes ? [o.trickTimes().filter((x) => t >= x).length, o.tricks] : null, trickAt: o.trickTimes ? o.trickTimes().filter((x) => t >= x).at(-1) : -9 });
      overlay(ctx, t, shot);
      if (!window.__NOCAP) cap(ctx, t);
      for (const c of CUTS) flash(ctx, t, c, 0.28);
      finish(ctx, t);
    };
    return { width: W, height: H, duration: DUR, draw };
  };

  return { S, scene, camera, T, B, E, DUR, talks, pose, set, SETS, shots, k, ground, hills, place, video, THREE };
}
