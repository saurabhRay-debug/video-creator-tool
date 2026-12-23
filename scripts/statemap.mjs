// State and district borders for the map zooms (pack/india_states.json).
//
// Usage: node scripts/statemap.mjs <states.geojson> <districts.geojson> <out.json>
// Sources: datameet/maps States/Admin2.shp and Districts/Census_2011/2011_Dist.shp,
// converted and simplified with mapshaper first:
//   npx mapshaper Admin2.shp -simplify 2% keep-shapes -o format=geojson precision=0.001 states.geojson
//   npx mapshaper 2011_Dist.shp -simplify 6% keep-shapes -o format=geojson precision=0.001 districts.geojson
// Output: { states: { name: [ring…] }, districts: { "District|State": [ring…] } } with [lon, lat] rings.
import { readFileSync, writeFileSync } from 'node:fs';

const [st, di, out] = process.argv.slice(2);
const rings = (f, min) => {
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  const area = (r) => Math.abs(r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
  return polys.map((p) => p[0]).filter((r) => area(r) > min).map((r) => r.map(([x, y]) => [+x.toFixed(3), +y.toFixed(3)]));
};
const states = {}, districts = {};
for (const f of JSON.parse(readFileSync(st, 'utf8')).features) states[f.properties.ST_NM] = rings(f, 0.002);
for (const f of JSON.parse(readFileSync(di, 'utf8')).features) districts[`${f.properties.DISTRICT}|${f.properties.ST_NM}`] = rings(f, 0.0005);
writeFileSync(out, JSON.stringify({ source: 'datameet/maps States/Admin2 + Districts/Census_2011', states, districts }));
console.log(`${Object.keys(states).length} states, ${Object.keys(districts).length} districts`);
