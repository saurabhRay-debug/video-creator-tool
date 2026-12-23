// A stylised map of the Ganga–Yamuna plain. Cities and rivers only, no
// country or state borders, so it does not claim any border line.
import { clamp, hash } from './core.js';
import { font } from './text.js';

// [lat, lon]
// `at` is where the name sits next to the dot: r(ight), l(eft), t(op), b(ottom).
// Close pairs (Delhi–Meerut, Kanpur–Lucknow) point away from each other.
export const CITIES = {
  delhi: { ll: [28.65, 77.23], name: 'दिल्ली', at: 'l' },
  meerut: { ll: [28.98, 77.71], name: 'मेरठ', at: 'r' },
  bareilly: { ll: [28.37, 79.43], name: 'बरेली', at: 'r' },
  agra: { ll: [27.18, 78.01], name: 'आगरा', at: 'l' },
  lucknow: { ll: [26.85, 80.95], name: 'लखनऊ', at: 'r' },
  kanpur: { ll: [26.45, 80.33], name: 'कानपुर', at: 'l' },
  gwalior: { ll: [26.22, 78.18], name: 'ग्वालियर', at: 'l' },
  jhansi: { ll: [25.45, 78.57], name: 'झाँसी', at: 'r' },
  shivpuri: { ll: [25.42, 77.66], name: 'शिवपुरी', at: 'l' },
  allahabad: { ll: [25.43, 81.85], name: 'इलाहाबाद', at: 'b' },
  jagdishpur: { ll: [25.47, 84.42], name: 'जगदीशपुर', at: 't' },
  patna: { ll: [25.6, 85.1], name: 'पटना', at: 'r' },
  barrackpore: { ll: [22.76, 88.37], name: 'बैरकपुर', at: 't' },
  calcutta: { ll: [22.57, 88.36], name: 'कलकत्ता', at: 'b' },
};

const GANGA = [[30.09, 78.29], [29.95, 78.16], [28.9, 78.25], [27.9, 79.0], [27.39, 79.58], [26.45, 80.33], [25.9, 81.0], [25.43, 81.85], [25.32, 83.0], [25.55, 84.0], [25.6, 85.1], [25.25, 86.98], [24.8, 87.9], [23.5, 88.3], [22.57, 88.36], [21.8, 88.2]];
const YAMUNA = [[30.5, 77.6], [29.4, 77.2], [28.65, 77.23], [27.5, 77.68], [27.18, 78.01], [26.78, 79.02], [26.0, 80.3], [25.43, 81.85]];

export const REGIONS = {
  punjab: { ll: [30.9, 75.0], name: 'पंजाब' },
  nepal: { ll: [28.3, 84.0], name: 'नेपाल' },
  awadh: { ll: [27.3, 81.6], name: 'अवध' },
  bihar: { ll: [24.9, 85.6], name: 'बिहार' },
  bengal: { ll: [23.6, 87.2], name: 'बंगाल' },
  rohilkhand: { ll: [28.9, 79.6], name: 'रुहेलखंड' },
  bundelkhand: { ll: [24.7, 79.2], name: 'बुंदेलखंड' },
};

// `view` is { lat, lon, zoom }. zoom 1 shows the whole plain across the frame.
export function project(ll, view, box) {
  const pxPerDeg = (box.w / 16) * view.zoom;
  const kx = Math.cos((view.lat * Math.PI) / 180);
  return [box.x + box.w / 2 + (ll[1] - view.lon) * pxPerDeg * kx, box.y + box.h / 2 - (ll[0] - view.lat) * pxPerDeg];
}

function riverPath(ctx, pts, view, box, wobbleSeed) {
  ctx.beginPath();
  pts.forEach((ll, i) => {
    const [x, y] = project(ll, view, box);
    const j = (hash(i, wobbleSeed) - 0.5) * 6;
    i ? ctx.lineTo(x + j, y - j) : ctx.moveTo(x, y);
  });
  ctx.stroke();
}

// `cities` maps city key → { state: 'red' | 'grey' | 'ink', pulse: 0..1, label: bool }.
// `paths` is a list of { from, to, p, color, dash } drawn as moving arrows.
export function drawMap(ctx, o) {
  const { view, box, colors, t = 0 } = o;
  ctx.save();
  ctx.beginPath(); ctx.rect(box.x, box.y, box.w, box.h); ctx.clip();

  // light inner paper tone to frame the map
  ctx.fillStyle = 'rgba(255, 248, 230, 0.25)';
  ctx.fillRect(box.x, box.y, box.w, box.h);

  // grid lines, like an old survey map
  ctx.strokeStyle = 'rgba(30, 23, 18, 0.08)'; ctx.lineWidth = 1;
  for (let lon = 70; lon <= 92; lon += 2) {
    const [x] = project([25, lon], view, box);
    ctx.beginPath(); ctx.moveTo(x, box.y); ctx.lineTo(x, box.y + box.h); ctx.stroke();
  }
  for (let lat = 18; lat <= 34; lat += 2) {
    const [, y] = project([lat, 80], view, box);
    ctx.beginPath(); ctx.moveTo(box.x, y); ctx.lineTo(box.x + box.w, y); ctx.stroke();
  }

  // rivers
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(58, 96, 120, 0.55)'; ctx.lineWidth = 5 * Math.sqrt(view.zoom);
  riverPath(ctx, GANGA, view, box, 1);
  ctx.lineWidth = 3.5 * Math.sqrt(view.zoom);
  riverPath(ctx, YAMUNA, view, box, 2);

  // region names
  ctx.font = font(30 * Math.sqrt(view.zoom), 'display');
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(30, 23, 18, 0.28)';
  for (const r of Object.values(REGIONS)) {
    const [x, y] = project(r.ll, view, box);
    ctx.fillText(r.name, x, y);
  }

  // paths
  for (const p of o.paths || []) {
    const a = project(CITIES[p.from]?.ll || p.fromLL, view, box);
    const b = project(CITIES[p.to]?.ll || p.toLL, view, box);
    const k = clamp(p.p);
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 - Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.18;
    ctx.strokeStyle = p.color || colors.fire; ctx.lineWidth = 5;
    ctx.setLineDash(p.dash ? [12, 10] : []);
    ctx.beginPath();
    for (let i = 0; i <= 30 * k; i++) {
      const u = i / 30;
      const x = (1 - u) ** 2 * a[0] + 2 * (1 - u) * u * mx + u * u * b[0];
      const y = (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * my + u * u * b[1];
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // cities
  for (const [key, c] of Object.entries(CITIES)) {
    const s = o.cities?.[key];
    if (!s) continue;
    const [x, y] = project(c.ll, view, box);
    const col = s.state === 'red' ? colors.fire : s.state === 'grey' ? '#6E6A64' : colors.ink;
    if (s.state === 'red') {
      const glow = 26 + Math.sin(t * 4 + hash(key.length, 3) * 6) * 6;
      const g = ctx.createRadialGradient(x, y, 0, x, y, glow * 2);
      g.addColorStop(0, 'rgba(232, 119, 46, 0.55)');
      g.addColorStop(1, 'rgba(232, 119, 46, 0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, glow * 2, 0, Math.PI * 2); ctx.fill();
    }
    if (s.pulse) {
      ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.globalAlpha = 1 - s.pulse;
      ctx.beginPath(); ctx.arc(x, y, 14 + s.pulse * 60, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = col; ctx.strokeStyle = colors.paper; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (s.label !== false) {
      const size = s.big ? 46 : 34;
      ctx.font = font(size, 'body', 700);
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(233, 220, 192, 0.9)'; ctx.lineJoin = 'round';
      const side = c.at || 'r';
      ctx.textAlign = side === 'l' ? 'right' : side === 'r' ? 'left' : 'center';
      const lx = side === 'l' ? x - 18 : side === 'r' ? x + 18 : x;
      const ly = side === 't' ? y - size * 0.9 : side === 'b' ? y + size * 0.9 : y - 2;
      ctx.strokeText(c.name, lx, ly);
      ctx.fillStyle = s.state === 'grey' ? '#55514C' : colors.ink;
      ctx.fillText(c.name, lx, ly);
      ctx.textBaseline = 'alphabetic';
    }
  }
  ctx.restore();

  // frame
  ctx.strokeStyle = 'rgba(30, 23, 18, 0.55)'; ctx.lineWidth = 3;
  ctx.strokeRect(box.x, box.y, box.w, box.h);
  ctx.lineWidth = 1; ctx.strokeRect(box.x + 8, box.y + 8, box.w - 16, box.h - 16);
}
