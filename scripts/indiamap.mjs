// Official India outline (full J&K and Ladakh) for maps.
//
// Usage: node scripts/indiamap.mjs <india-composite.geojson> <out.json> [tolerance°]
// Source: datameet/maps Country/india-composite.geojson (Survey of India
// outline). Rings are simplified (Douglas–Peucker) and small islands dropped.
import { readFileSync, writeFileSync } from 'node:fs';

const [src, out, tol = '0.03'] = process.argv.slice(2);
const g = JSON.parse(readFileSync(src, 'utf8'));
const eps = Number(tol);
function dp(pts) {
  if (pts.length < 3) return pts;
  const [a, b] = [pts[0], pts.at(-1)];
  let best = -1, bi = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i], dx = b[0] - a[0], dy = b[1] - a[1];
    const L = Math.hypot(dx, dy);
    const d = L ? Math.abs(dy * x - dx * y + b[0] * a[1] - b[1] * a[0]) / L : Math.hypot(x - a[0], y - a[1]);
    if (d > best) { best = d; bi = i; }
  }
  return best > eps ? [...dp(pts.slice(0, bi + 1)).slice(0, -1), ...dp(pts.slice(bi))] : [a, b];
}
const area = (r) => Math.abs(r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
const rings = [];
for (const f of g.features) {
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  for (const p of polys) { const r = p[0]; if (area(r) > 0.02) rings.push(dp(r).map(([x, y]) => [+x.toFixed(3), +y.toFixed(3)])); }
}
const all = rings.flat();
const box = [Math.min(...all.map((p) => p[0])), Math.max(...all.map((p) => p[0])), Math.min(...all.map((p) => p[1])), Math.max(...all.map((p) => p[1]))];
writeFileSync(out, JSON.stringify({ source: 'datameet/maps Country/india-composite.geojson', box, rings }));
console.log(`${rings.length} rings, ${all.length} points, box ${box.join(', ')}`);
