// Parts that repeat across scenes: date stamp, headline, character card,
// and captions.
import { clamp, outBack, outCubic, win } from './core.js';
import { drawText, font, layout } from './text.js';

export const W = 1080, H = 1920;
// Safe area for 9:16 (prompt.md rule 8): 72 px sides, 220 top, 300 bottom.
export const SAFE = { l: 72, r: W - 72, t: 220, b: H - 300 };

export function dateStamp(ctx, text, a, colors) {
  if (!text || a <= 0) return;
  ctx.save();
  ctx.globalAlpha = a;
  ctx.font = font(50, 'display');
  const w = ctx.measureText(text).width + 64;
  const x = W / 2 - w / 2, y = SAFE.t + 10;
  ctx.fillStyle = 'rgba(30, 23, 18, 0.88)';
  ctx.beginPath(); ctx.roundRect(x, y, w, 78, 10); ctx.fill();
  ctx.strokeStyle = colors.gold; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x + 6, y + 6, w - 12, 66, 7); ctx.stroke();
  ctx.fillStyle = colors.gold; ctx.textAlign = 'center';
  ctx.fillText(text, W / 2, y + 56);
  ctx.restore();
}

// Big line of text in the lower middle. Returns nothing.
export function headline(ctx, text, lt, colors, o = {}) {
  if (!text) return;
  const a = win(lt, o.at ?? 0.3, (o.at ?? 0.3) + 0.6);
  drawText(ctx, text, W / 2, o.y ?? 1235, {
    family: 'display', size: o.size || 72, color: o.color || colors.ink,
    maxWidth: 900, reveal: a, alpha: o.alpha ?? 1, lineHeight: (o.size || 72) * 1.25,
  });
}

// Pointed Mughal-style arch, used as a portrait frame.
export function archPath(ctx, x, y, w, h) {
  const r = w / 2;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + r * 0.9);
  ctx.quadraticCurveTo(x, y + r * 0.1, x + r, y);
  ctx.quadraticCurveTo(x + w, y + r * 0.1, x + w, y + r * 0.9);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
}

// Character card. `img` is a portrait (or null), `sil` draws a silhouette
// when there is no portrait. `lt` is the scene's local time.
export function card(ctx, o, lt, colors) {
  const cx = o.x ?? W / 2;
  const fw = o.w ?? 560, fh = o.h ?? 700;
  // 370 leaves room for the date stamp even when the camera zooms in.
  const fy = o.y ?? 370;
  const pin = outBack(win(lt, o.at ?? 0.1, (o.at ?? 0.1) + 0.7));
  const x = cx - fw / 2;
  ctx.save();
  ctx.globalAlpha = clamp(pin * 1.2) * (o.alpha ?? 1);
  ctx.translate(cx, fy + fh / 2);
  ctx.scale(0.86 + 0.14 * pin, 0.86 + 0.14 * pin);
  ctx.translate(-cx, -(fy + fh / 2));

  // shadow + frame
  ctx.fillStyle = 'rgba(30, 23, 18, 0.35)';
  archPath(ctx, x + 14, fy + 18, fw, fh); ctx.fill();
  ctx.save();
  archPath(ctx, x, fy, fw, fh); ctx.clip();
  if (o.img) {
    // slow zoom so stills feel alive
    const z = (o.zoom || 1) * (1.04 + 0.06 * clamp(lt / 12));
    const k = Math.max(fw / o.img.width, fh / o.img.height) * z;
    const iw = o.img.width * k, ih = o.img.height * k;
    // `focus` [x, y] (0..1 of the image) is the point placed at the frame's
    // upper middle, where a face reads best. Clamped so no empty edge shows.
    const [fx, fyy] = o.focus || [0.5, 0.4];
    const ix = clamp(cx - fx * iw, x + fw - iw, x);
    const iy = clamp(fy + fh * 0.42 - fyy * ih, fy + fh - ih, fy);
    ctx.filter = o.filter || 'sepia(0.55) contrast(1.08) brightness(0.98)';
    ctx.drawImage(o.img, ix, iy, iw, ih);
    ctx.filter = 'none';
  } else {
    const g = ctx.createLinearGradient(0, fy, 0, fy + fh);
    g.addColorStop(0, '#E3C99A'); g.addColorStop(1, '#B8875A');
    ctx.fillStyle = g; ctx.fillRect(x, fy, fw, fh);
    // The last argument scales the silhouette with the frame, so it also
    // fits the small cards in a grid. 700 px is the normal frame height.
    if (o.sil) o.sil(ctx, cx, fy + fh * 0.62, lt, fh / 700);
  }
  // inner vignette
  const v = ctx.createRadialGradient(cx, fy + fh / 2, fh * 0.2, cx, fy + fh / 2, fh * 0.75);
  v.addColorStop(0, 'rgba(30, 20, 10, 0)'); v.addColorStop(1, 'rgba(30, 20, 10, 0.45)');
  ctx.fillStyle = v; ctx.fillRect(x, fy, fw, fh);
  ctx.restore();
  ctx.strokeStyle = colors.gold; ctx.lineWidth = 8;
  archPath(ctx, x, fy, fw, fh); ctx.stroke();
  ctx.strokeStyle = colors.ink; ctx.lineWidth = 2;
  archPath(ctx, x - 10, fy - 10, fw + 20, fh + 14); ctx.stroke();

  // name plate
  const ny = fy + fh + 30;
  ctx.font = font(o.nameSize || 76, 'display');
  const nw = Math.max(ctx.measureText(o.name).width + 80, fw * 0.8);
  ctx.fillStyle = 'rgba(30, 23, 18, 0.92)';
  ctx.beginPath(); ctx.roundRect(cx - nw / 2, ny, nw, (o.nameSize || 76) * 1.45, 12); ctx.fill();
  ctx.fillStyle = colors.gold; ctx.textAlign = 'center';
  ctx.fillText(o.name, cx, ny + (o.nameSize || 76) * 1.08);
  if (o.role) {
    ctx.font = font(o.roleSize || 40, 'body', 700);
    ctx.fillStyle = colors.ink;
    ctx.fillText(o.role, cx, ny + (o.nameSize || 76) * 1.45 + 58);
  }
  ctx.restore();
}

// Groups the voice's words into caption chunks of up to 4 words. A chunk
// also ends after punctuation or a pause, so it reads like speech.
export function buildCaptions(words) {
  const groups = [];
  let cur = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    cur.push(w);
    const next = words[i + 1];
    const punct = /[।,?!]$/.test(w.word);
    const pause = next && next.start - w.end > 0.3;
    if (cur.length >= 4 || punct || pause || !next) {
      groups.push(cur);
      cur = [];
    }
  }
  return groups.map((g, i) => ({
    words: g,
    start: g[0].start - 0.05,
    end: groups[i + 1] ? groups[i + 1][0].start - 0.05 : g.at(-1).end + 0.6,
  }));
}

export function captions(ctx, groups, t, colors) {
  // Binary search keeps this fast over ~400 groups.
  let lo = 0, hi = groups.length - 1, g = null;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (groups[mid].end <= t) lo = mid + 1;
    else if (groups[mid].start > t) hi = mid - 1;
    else { g = groups[mid]; break; }
  }
  if (!g) return;
  const text = g.words.map((w) => w.word.replace(/[।,]$/, '')).join(' ');
  // Each group pops in: a quick scale bounce and a small rise.
  const pop = win(t, g.start, g.start + 0.2);
  const s = 0.8 + 0.2 * outBack(pop);
  ctx.save();
  ctx.font = font(64, 'body', 800);
  const lines = layout(ctx, text, 880);
  const lh = 90;
  const boxH = lines.length * lh + 36;
  const y0 = SAFE.b - boxH - 10;
  ctx.translate(W / 2, y0 + boxH / 2 + (1 - outCubic(pop)) * 24);
  ctx.scale(s, s);
  ctx.translate(-W / 2, -(y0 + boxH / 2));
  ctx.globalAlpha = clamp(pop * 3);
  ctx.fillStyle = 'rgba(20, 14, 10, 0.78)';
  const bw = Math.max(...lines.map((l) => l.width + ctx.measureText(' ').width * 0.6 * (l.words.length - 1))) + 64;
  ctx.beginPath(); ctx.roundRect(W / 2 - bw / 2, y0, bw, boxH, 20); ctx.fill();
  const space = ctx.measureText(' ').width;
  let k = 0;
  lines.forEach((line, li) => {
    let x = W / 2 - (line.width + space * 0.6 * (line.words.length - 1)) / 2;
    for (const w of line.words) {
      const word = g.words[k];
      const on = t >= word.start && t < word.end + 0.08;
      // The spoken word grows a little; key words (word.key) are fire-coloured.
      const ws = on ? 1 + 0.12 * outBack(win(t, word.start, word.start + 0.15)) : 1;
      const cx = x + w.width / 2, cy = y0 + 18 + li * lh + 44;
      ctx.save();
      ctx.translate(cx, cy); ctx.scale(ws, ws); ctx.translate(-cx, -cy);
      ctx.fillStyle = word.key ? '#FF7A45' : on ? colors.gold : '#F4EBDD';
      ctx.fillText(w.text, x, y0 + 18 + li * lh + 66);
      ctx.restore();
      // A wider gap than a normal space: the spoken word grows by 12% and
      // would touch its neighbours otherwise.
      x += w.width + space * 1.6;
      k++;
    }
  });
  ctx.restore();
}
