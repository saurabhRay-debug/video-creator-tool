// Coastlines for physical maps: land and sea only, no country borders.
//
// Usage: node scripts/landmap.mjs videos/<slug> [lonMin lonMax latMin latMax]
// Downloads Natural Earth land (1:50m) from the world-atlas package, clips it
// to the box and writes videos/<slug>/land.json: { box, rings: [[[lon, lat], ...]] }.
//
// Borders are left out on purpose. A border map of South Asia from a
// world dataset does not match India's official map (Kashmir), and the
// physical map is enough to show winds, seas and mountains.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [dir, ...b] = process.argv.slice(2);
if (!dir) { console.error('usage: node scripts/landmap.mjs videos/<slug> [lonMin lonMax latMin latMax]'); process.exit(1); }
const [x0, x1, y0, y1] = b.length === 4 ? b.map(Number) : [25, 125, -25, 45];

const URL_ = 'https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/land-50m.json';
const res = await fetch(URL_);
if (!res.ok) throw new Error(`${res.status} for ${URL_}`);
const topo = await res.json();

// TopoJSON stores arcs as quantised deltas. Decode them into lon/lat.
const { scale: [sx, sy], translate: [tx, ty] } = topo.transform;
const arcs = topo.arcs.map((arc) => {
  let x = 0, y = 0;
  return arc.map(([dx, dy]) => { x += dx; y += dy; return [x * sx + tx, y * sy + ty]; });
});
const ring = (ids) => {
  const pts = [];
  for (const id of ids) {
    const a = id < 0 ? arcs[~id].slice().reverse() : arcs[id];
    pts.push(...(pts.length ? a.slice(1) : a));
  }
  return pts;
};

// Sutherland–Hodgman clip of one ring against the box, one edge at a time.
function clip(pts) {
  const edges = [
    [(p) => p[0] >= x0, (a, c) => cut(a, c, 0, x0)], [(p) => p[0] <= x1, (a, c) => cut(a, c, 0, x1)],
    [(p) => p[1] >= y0, (a, c) => cut(a, c, 1, y0)], [(p) => p[1] <= y1, (a, c) => cut(a, c, 1, y1)],
  ];
  for (const [inside, inter] of edges) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const cur = pts[i], prev = pts[(i + pts.length - 1) % pts.length];
      if (inside(cur)) { if (!inside(prev)) out.push(inter(prev, cur)); out.push(cur); }
      else if (inside(prev)) out.push(inter(prev, cur));
    }
    pts = out;
    if (!pts.length) break;
  }
  return pts;
}
function cut(a, c, axis, v) {
  const k = (v - a[axis]) / (c[axis] - a[axis]);
  return axis === 0 ? [v, a[1] + (c[1] - a[1]) * k] : [a[0] + (c[0] - a[0]) * k, v];
}

const rings = [];
for (const g of topo.objects.land.geometries) {
  const polys = g.type === 'Polygon' ? [g.arcs] : g.arcs;
  for (const poly of polys) {
    // Only the outer ring: lakes and holes are too small to see at this scale.
    let pts = clip(ring(poly[0]));
    // Drop points closer than 0.04° to the previous one, to keep the file small.
    pts = pts.filter((p, i) => i === 0 || Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) > 0.04);
    if (pts.length >= 4) rings.push(pts.map(([x, y]) => [Math.round(x * 100) / 100, Math.round(y * 100) / 100]));
  }
}
const out = join(dir, 'land.json');
writeFileSync(out, JSON.stringify({ box: [x0, x1, y0, y1], source: URL_, rings }));
console.log(`wrote ${out}: ${rings.length} rings, ${rings.reduce((a, r) => a + r.length, 0)} points`);
