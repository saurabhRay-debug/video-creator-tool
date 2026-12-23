// Parchment background, drawn once into an offscreen canvas.
import { hash } from './core.js';

export function makeParchment(w, h, seed, colors) {
  const c = new OffscreenCanvas(w, h);
  const g = c.getContext('2d');

  g.fillStyle = colors.paper;
  g.fillRect(0, 0, w, h);

  // Soft stains: big faint circles at fixed positions.
  for (let i = 0; i < 26; i++) {
    const x = hash(i, seed) * w, y = hash(i, seed + 1) * h;
    const r = 120 + hash(i, seed + 2) * 420;
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    const a = 0.04 + hash(i, seed + 3) * 0.07;
    grad.addColorStop(0, `rgba(120, 80, 40, ${a})`);
    grad.addColorStop(1, 'rgba(120, 80, 40, 0)');
    g.fillStyle = grad;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Paper grain: a small change of brightness per pixel.
  const img = g.getImageData(0, 0, w, h);
  const d = img.data;
  for (let p = 0, i = 0; p < d.length; p += 4, i++) {
    const n = (hash(i, seed + 7) - 0.5) * 18;
    d[p] += n; d[p + 1] += n; d[p + 2] += n * 0.8;
  }
  g.putImageData(img, 0, 0);

  // Faint horizontal fibres.
  g.globalAlpha = 0.05;
  g.strokeStyle = colors.ink;
  for (let i = 0; i < 220; i++) {
    const y = hash(i, seed + 11) * h, x = hash(i, seed + 12) * w;
    g.lineWidth = 0.6 + hash(i, seed + 13);
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + 40 + hash(i, seed + 14) * 160, y + (hash(i, seed + 15) - 0.5) * 6);
    g.stroke();
  }
  g.globalAlpha = 1;

  // Dark burnt edges.
  const v = g.createRadialGradient(w / 2, h / 2, h * 0.28, w / 2, h / 2, h * 0.72);
  v.addColorStop(0, 'rgba(40, 22, 10, 0)');
  v.addColorStop(1, 'rgba(40, 22, 10, 0.55)');
  g.fillStyle = v;
  g.fillRect(0, 0, w, h);
  return c;
}
