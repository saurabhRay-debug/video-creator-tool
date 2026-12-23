// Text drawing. Devanagari letters join into conjuncts (क्ष, त्र, श्र), so we
// never split a word into letters. Animation works on whole words only.
import { clamp, outCubic } from './core.js';

export function font(size, family = 'body', weight = 700) {
  const f = family === 'display' ? '"Rozha One"' : '"Noto Sans Devanagari"';
  return `${family === 'display' ? 400 : weight} ${size}px ${f}, serif`;
}

// Breaks `text` into lines that fit `maxWidth`. Returns [{ words, width }].
export function layout(ctx, text, maxWidth) {
  const words = text.split(/\s+/).filter(Boolean);
  const space = ctx.measureText(' ').width;
  const lines = [];
  let cur = [], w = 0;
  for (const word of words) {
    const ww = ctx.measureText(word).width;
    if (cur.length && w + space + ww > maxWidth) {
      lines.push({ words: cur, width: w });
      cur = []; w = 0;
    }
    cur.push({ text: word, width: ww });
    w += (cur.length > 1 ? space : 0) + ww;
  }
  if (cur.length) lines.push({ words: cur, width: w });
  return lines;
}

// Draws wrapped text centred on `x`. `reveal` (0..1) brings words in one by
// one with a small rise. `y` is the top of the first line.
export function drawText(ctx, text, x, y, o = {}) {
  const size = o.size || 64;
  ctx.save();
  ctx.font = font(size, o.family, o.weight);
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  const lh = o.lineHeight || size * 1.35;
  const lines = layout(ctx, text, o.maxWidth || 900);
  const space = ctx.measureText(' ').width;
  const totalWords = lines.reduce((a, l) => a + l.words.length, 0);
  const reveal = o.reveal ?? 1;
  let k = 0;
  lines.forEach((line, li) => {
    let cx = o.align === 'left' ? x : x - line.width / 2;
    const by = y + size + li * lh;
    for (const word of line.words) {
      const p = clamp(reveal * (totalWords + 2) - k);
      const e = outCubic(p);
      if (p > 0) {
        ctx.globalAlpha = (o.alpha ?? 1) * e;
        if (o.shadow) {
          ctx.shadowColor = o.shadow;
          ctx.shadowBlur = 18;
        }
        if (o.stroke) {
          ctx.lineWidth = o.strokeWidth || 10;
          ctx.strokeStyle = o.stroke;
          ctx.lineJoin = 'round';
          ctx.strokeText(word.text, cx, by + (1 - e) * 18);
        }
        ctx.fillStyle = o.colorFor ? o.colorFor(k) : o.color || '#1E1712';
        ctx.fillText(word.text, cx, by + (1 - e) * 18);
      }
      cx += word.width + space;
      k++;
    }
  });
  ctx.restore();
  return { height: lines.length * lh, lines: lines.length };
}
