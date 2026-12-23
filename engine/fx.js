// Motion that runs on top of every scene: camera drift, punch-in on key
// words, shake on impacts, particles, chapter banners, progress bar.
// A Reel loses viewers when the picture holds still, so these make sure
// something always moves, and that it moves with the voice.
import { clamp, hash, inOutCubic, noise1, outBack, outCubic, win } from './core.js';
import { font } from './text.js';

// Camera for one beat. `i` is the beat index; even beats push in, odd beats
// pull out, so cuts alternate. Base scale stays above 1.06 so a drift or a
// shake never shows the edge of the frame.
export function camera(i, lt, d, t, punches, shakes) {
  const p = clamp(lt / Math.max(d, 1));
  const z = i % 2 ? 1.12 - 0.05 * p : 1.07 + 0.05 * p;
  let punch = 0;
  for (const pt of punches) {
    const a = t - pt;
    if (a < -0.05 || a > 0.7) continue;
    // fast in (60 ms), slow out
    punch += a < 0.06 ? 0.05 * clamp((a + 0.05) / 0.11) : 0.05 * Math.exp(-(a - 0.06) * 6);
  }
  let sx = 0, sy = 0, sr = 0;
  shakes.forEach(([st, amp], k) => {
    const a = t - st;
    if (a < 0 || a > 0.6) return;
    const f = amp * (1 - a / 0.6) ** 2;
    sx += (noise1(t * 38, k * 3 + 1) - 0.5) * 2 * 30 * f;
    sy += (noise1(t * 38, k * 3 + 2) - 0.5) * 2 * 30 * f;
    sr += (noise1(t * 30, k * 3 + 3) - 0.5) * 2 * 0.012 * f;
  });
  return {
    s: z + punch,
    x: Math.sin(i * 1.7 + lt * 0.35) * 12 + sx,
    y: Math.cos(i * 1.3 + lt * 0.28) * 9 + sy,
    r: Math.sin(i * 2.1 + lt * 0.2) * 0.004 + sr,
  };
}

export function applyCamera(ctx, cam, W, H) {
  ctx.translate(W / 2 + cam.x, H / 2 + cam.y);
  ctx.rotate(cam.r);
  ctx.scale(cam.s, cam.s);
  ctx.translate(-W / 2, -H / 2);
}

// Slow floating dust, always on.
export function dust(ctx, t, W, H, n = 40, a = 0.35) {
  for (let i = 0; i < n; i++) {
    const sp = 6 + hash(i, 51) * 18;
    const x = (hash(i, 52) * W + Math.sin(t * 0.3 + i) * 30 + t * sp) % W;
    const y = (hash(i, 53) * H - t * (4 + hash(i, 54) * 10) + H * 10) % H;
    const tw = 0.5 + 0.5 * Math.sin(t * (1 + hash(i, 55) * 2) + i);
    ctx.globalAlpha = a * tw;
    ctx.fillStyle = '#FFF3D6';
    ctx.beginPath(); ctx.arc(x, y, 1.5 + hash(i, 56) * 2.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// Embers rising from the bottom. `amount` 0..1.
export function embers(ctx, t, W, H, amount) {
  if (amount <= 0) return;
  const n = Math.round(60 * amount);
  for (let i = 0; i < n; i++) {
    const life = 3 + hash(i, 61) * 4;
    const k = ((t + hash(i, 62) * life) % life) / life;
    const x = hash(i, 63) * W + Math.sin(t * 1.3 + i) * 40 * k;
    const y = H + 40 - k * (H * 0.9);
    ctx.globalAlpha = (1 - k) * 0.9 * amount;
    ctx.fillStyle = k < 0.3 ? '#FFD27A' : '#E8772E';
    ctx.beginPath(); ctx.arc(x, y, 2 + (1 - k) * 3.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// Bar at the very top edge that fills over the whole video. Ep 1 had it at
// y = 206, in the middle of the header, where it collided with tags. The
// user asked for it at the top. Pass `o.y` only for the old videos.
export function progress(ctx, t, duration, W, colors, o = {}) {
  const y = o.y ?? 0, h = o.h ?? 10;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.fillRect(0, y, W, h);
  ctx.fillStyle = colors.gold;
  ctx.fillRect(0, y, W * clamp(t / duration), h);
  // small bright head, so the bar visibly moves
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(W * clamp(t / duration) - 6, y, 6, h);
}

// "भाग 2 · चिंगारी" ribbon that slides in, holds, and slides out.
export function chapter(ctx, label, lt, W, colors) {
  if (lt < 0 || lt > 2.6) return;
  const inn = outCubic(win(lt, 0, 0.35)), out = inOutCubic(win(lt, 2.1, 2.6));
  const x = -W + W * inn + W * out;
  ctx.save();
  ctx.translate(x, 0);
  ctx.fillStyle = 'rgba(122, 31, 31, 0.95)';
  ctx.beginPath(); ctx.moveTo(0, 330); ctx.lineTo(W - 40, 330); ctx.lineTo(W, 380); ctx.lineTo(W - 40, 430); ctx.lineTo(0, 430); ctx.fill();
  ctx.fillStyle = colors.gold; ctx.fillRect(0, 336, W - 44, 3); ctx.fillRect(0, 421, W - 44, 3);
  ctx.font = font(64, 'display'); ctx.fillStyle = '#F4EBDD'; ctx.textAlign = 'center';
  ctx.fillText(label, W / 2, 402);
  ctx.restore();
}

// Big text that slams in: starts large and faint, lands with a small bounce.
export function slam(ctx, text, x, y, lt, at, o = {}) {
  const k = win(lt, at, at + 0.32);
  if (k <= 0) return;
  const s = 1 + (1 - outBack(k)) * 0.9;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.globalAlpha = clamp(k * 2) * (o.alpha ?? 1);
  ctx.font = font(o.size || 110, o.family || 'display');
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (o.stroke) { ctx.lineWidth = o.strokeWidth || 12; ctx.strokeStyle = o.stroke; ctx.lineJoin = 'round'; ctx.strokeText(text, 0, 0); }
  if (o.shadow) { ctx.shadowColor = o.shadow; ctx.shadowBlur = 24; }
  ctx.fillStyle = o.color || '#1E1712';
  ctx.fillText(text, 0, 0);
  ctx.restore();
}
