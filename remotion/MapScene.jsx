// Period map scene, data-driven from the timeline. Data files (in the episode's public dir):
//   data/land.json (Natural Earth land, base coastline)  data/map_1450.json (polities of the era)
// shot.map = {
//   view: [{ lon, lat, k }, { lon, lat, k }]      camera from → to (Mercator scale k), eased over the shot
//   recolor: [{ name, as, at }]                     polity `name` takes the colour of `as` at second `at`
//   routes: [{ pts: [[lon, lat]...], color, from, to, dash? }]   drawn progressively between seconds from → to
//   nodes: [{ text, lon, lat, at, color? }]          pulsing city dots with a label
//   labels: [{ text, lon, lat, at?, size?, color? }] English polity / region labels
//   glow: { pts: [[lon, lat]...], at, color }        highlighted region outline
// }
// Labels that would land in the top or bottom 20 % of the frame are hidden (type safe zone).
import { useEffect, useMemo, useState } from 'react';
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig, delayRender, continueRender, interpolate, Easing, spring } from 'remotion';
import { geoMercator, geoPath, geoGraticule10, geoArea } from 'd3-geo';

const W = 1920, H = 1080;
const ALIAS = { Bidar: 'Bahmani Kingdom', Bijapur: 'Bahmani Kingdom', Ahmadnagar: 'Bahmani Kingdom', Golkonda: 'Bahmani Kingdom', 'Beylik of Aydin': 'Seljuk Caliphate' };
const COLOR = {
  'Ottoman Empire': '#e8224f', 'Byzantine Empire': '#8a4dff', Venice: '#00c2b2', 'Mamluke Sultanate': '#1fbf73',
  'Timurid Empire': '#b5179e', Portugal: '#2a5cff', Castile: '#ff7a1a', 'Sultanate of Delhi': '#ff5d8f', 'Bahmani Kingdom': '#ff6a3d', Vijayanagara: '#e43cf0',
  'Seljuk Caliphate': '#ff8fb0',
};
// polities not named in COLOR stay a calm green so the key states read at a glance
const CASPIAN = [[46.8, 44.6], [47.5, 45.6], [49.2, 46.4], [51.2, 47.1], [53.1, 46.9], [53, 45.3], [51.3, 44.5], [50.3, 44.4], [51.4, 43.1], [52.7, 41.8], [53, 40.6], [54, 40], [53.9, 38.9], [53.9, 37.3], [51, 36.8], [49, 37.6], [48.9, 38.5], [49.4, 40.2], [50.2, 40.4], [49.5, 41.1], [48.6, 41.9], [47.5, 42.9], [47.5, 43.7], [46.8, 44.6]];
// d3 wants small polygons wound clockwise; flip a ring that would cover the whole globe
const ring = (pts) => (geoArea({ type: 'Polygon', coordinates: [pts] }) > 2 * Math.PI ? pts.slice().reverse() : pts);
const hashCol = (s) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return `hsl(${135 + (h % 30)} 38% ${40 + (h % 9)}%)`; };

const useData = () => {
  const [d, setD] = useState(null);
  const [handle] = useState(() => delayRender('map data'));
  useEffect(() => {
    Promise.all([fetch(staticFile('data/land.json')).then((r) => r.json()), fetch(staticFile('data/map_1450.json')).then((r) => r.json())])
      .then(([land, pol]) => { setD({ land, pol }); continueRender(handle); });
  }, [handle]);
  return d;
};

export const MapScene = ({ map = {}, dur }) => {
  const fr = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = fr / fps;
  const data = useData();
  const v = map.view || [{ lon: 50, lat: 28, k: 700 }];
  const a = v[0], b = v[1] || v[0];
  const e = interpolate(t, [0, dur], [0, 1], { easing: Easing.inOut(Easing.cubic), extrapolateRight: 'clamp' });
  const lon = a.lon + (b.lon - a.lon) * e, lat = a.lat + (b.lat - a.lat) * e, k = a.k * Math.pow(b.k / a.k, e);
  const proj = useMemo(() => geoMercator().center([lon, lat]).scale(k).translate([W / 2, H / 2]), [lon, lat, k]);
  const path = geoPath(proj);
  if (!data) return null;

  const colourOf = (name) => {
    const n = ALIAS[name] || name;
    const rc = (map.recolor || []).find((r) => r.name === n && t >= r.at);
    if (rc) return { c: COLOR[rc.as], mix: Math.min(1, (t - rc.at) / 0.6) , base: COLOR[n] || hashCol(n) };
    return { c: COLOR[n] || hashCol(n) };
  };
  const inBand = (y) => y > 230 && y < 850;

  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <radialGradient id="sea" cx="50%" cy="45%" r="75%">
            <stop offset="0%" stopColor="#1d7fe0" /><stop offset="60%" stopColor="#0d4fb0" /><stop offset="100%" stopColor="#062a6b" />
          </radialGradient>
          <clipPath id="landclip"><path d={path(data.land)} /></clipPath>
          <filter id="glow"><feGaussianBlur stdDeviation="6" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        </defs>
        <rect width={W} height={H} fill="url(#sea)" />
        <path d={path(geoGraticule10())} fill="none" stroke="#ffffff" strokeOpacity={0.07} strokeWidth={1} />
        <path d={path(data.land)} fill="#4f9a6a" />
        <g clipPath="url(#landclip)">
        {data.pol.features.map((f, i) => {
          const { c, mix, base } = colourOf(f.properties.name);
          return (
            <g key={i}>
              <path d={path(f)} fill={base && mix < 1 ? base : c} fillOpacity={0.92} stroke="#ffffff" strokeOpacity={0.55} strokeWidth={1.4} />
              {base && mix < 1 ? <path d={path(f)} fill={c} fillOpacity={0.92 * mix} /> : null}
            </g>
          );
        })}
        </g>
        {/* Natural Earth land keeps the Caspian as land; paint it back as water */}
        <path d={path({ type: 'Polygon', coordinates: [ring(CASPIAN)] })} fill="#1a6fd0" stroke="#dffbea" strokeOpacity={0.75} strokeWidth={1.6} />
        <path d={path(data.land)} fill="none" stroke="#dffbea" strokeOpacity={0.75} strokeWidth={1.6} />
        {map.glow && t >= map.glow.at ? (
          <path d={path({ type: 'Polygon', coordinates: [ring(map.glow.pts.concat([map.glow.pts[0]]))] })} fill={map.glow.color || '#ffffff'}
            fillOpacity={0.05 + 0.04 * Math.sin(t * 5)} stroke={map.glow.color || '#ffffff'} strokeWidth={5} filter="url(#glow)"
            opacity={Math.min(1, (t - map.glow.at) * 3)} />
        ) : null}
        {(map.routes || []).map((r, i) => {
          const p = interpolate(t, [r.from, r.to], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad) });
          if (p <= 0) return null;
          const d = path({ type: 'LineString', coordinates: r.pts });
          return (
            <g key={i}>
              <path d={d} pathLength={1} fill="none" stroke="#071021" strokeWidth={14} strokeLinecap="round" strokeDasharray={`${p} 1`} opacity={0.5} />
              <path d={d} pathLength={1} fill="none" stroke={r.color} strokeWidth={8} strokeLinecap="round" strokeDasharray={`${p} 1`} filter="url(#glow)" />
            </g>
          );
        })}
        {(map.nodes || []).map((n, i) => {
          if (t < n.at) return null;
          const [x, y] = proj([n.lon, n.lat]);
          const s = spring({ frame: fr - n.at * fps, fps, config: { damping: 10 } });
          const pulse = 1 + 0.35 * ((t * 1.5) % 1);
          return (
            <g key={i} transform={`translate(${x},${y})`}>
              <circle r={22 * pulse} fill="none" stroke={n.color || '#ffffff'} strokeWidth={3} opacity={1 - ((t * 1.5) % 1)} />
              <circle r={12 * s} fill={n.color || '#ffffff'} stroke="#071021" strokeWidth={4} />
            </g>
          );
        })}
      </svg>
      {[...(map.labels || []), ...(map.nodes || []).filter((n) => n.text).map((n) => ({ ...n, dy: -48, size: n.size || 40 }))].map((l, i) => {
        if (l.at != null && t < l.at) return null;
        const [x, y0] = proj([l.lon, l.lat]); const y = y0 + (l.dy || 0);
        if (!inBand(y) || x < 60 || x > W - 60) return null;
        const s = spring({ frame: fr - (l.at || 0) * fps, fps, config: { damping: 13 } });
        return (
          <div key={'l' + i} style={{
            position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${s})`, fontFamily: 'Anton', fontSize: l.size || 34,
            color: l.color || '#ffffff', textTransform: 'uppercase', letterSpacing: 1.5, whiteSpace: 'nowrap',
            WebkitTextStroke: '6px #071021', paintOrder: 'stroke fill', textShadow: '3px 3px 0 #071021',
          }}>{l.text}</div>
        );
      })}
      {map.year ? (
        <div style={{ position: 'absolute', right: 120, top: 240, fontFamily: 'Anton', fontSize: 46, color: '#ffffff', background: '#e8224f', padding: '4px 22px', borderRadius: 10, boxShadow: '5px 5px 0 #071021' }}>{map.year}</div>
      ) : null}
    </AbsoluteFill>
  );
};
