// Renders a video page frame by frame with headless Chrome.
//
//   node render.mjs <slug> --stills 1.5,40,120   # PNGs in videos/<slug>/qa/
//   node render.mjs <slug> [--workers 4]         # silent MP4 in videos/<slug>/out/video_silent.mp4
//
// Frames never touch the disk in a full render. Each worker pipes JPEG frames
// straight into its own ffmpeg, and the segments are joined at the end.
// Saving 14,000 PNGs of textured paper would need about 20 GB.
import { spawn } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import puppeteer from 'puppeteer';

const args = process.argv.slice(2);
const slug = args[0];
if (!slug) {
  console.error('usage: node render.mjs <slug> [--stills t1,t2] [--workers N]');
  process.exit(1);
}
const opt = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const root = process.cwd();
// `--lang en` renders the English on-screen text version (videos that have one).
const lang = opt('lang');
const tag = lang && lang !== 'hi' ? `_${lang}` : '';
const vdir = join(root, 'videos', slug);

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.png': 'image/png', '.mp3': 'audio/mpeg' };

function serve() {
  const server = createServer((req, res) => {
    const p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
    const file = join(root, p === '/' ? 'index.html' : p);
    if (!file.startsWith(root) || !existsSync(file) || statSync(file).isDirectory()) {
      res.writeHead(404); res.end(); return;
    }
    const type = TYPES[extname(file)] || 'application/octet-stream', size = statSync(file).size;
    // Range support, so <video> elements drawn into frames can seek
    const m = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
    if (m) { const s = m[1] ? +m[1] : size - +m[2], e = m[1] && m[2] ? Math.min(+m[2], size - 1) : size - 1;
      res.writeHead(206, { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${s}-${e}/${size}`, 'Content-Length': e - s + 1 });
      createReadStream(file, { start: s, end: e }).pipe(res); return; }
    res.writeHead(200, { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Content-Length': size });
    createReadStream(file).pipe(res);
  });
  return new Promise((r) => server.listen(0, '127.0.0.1', () => r(server)));
}

async function openPage(browser, port) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) errors.push(m.text()); });
  page.on('response', (r) => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
  await page.goto(`http://127.0.0.1:${port}/index.html?video=${slug}&render${lang ? `&lang=${lang}` : ''}`);
  await page.waitForFunction('window.READY === true || window.BOOT_ERROR', { timeout: 120000 });
  const bootError = await page.evaluate(() => window.BOOT_ERROR);
  if (bootError || errors.length) throw new Error(`page failed:\n${bootError || errors.join('\n')}`);
  return { page, errors };
}

const frameAt = (page, t, type) =>
  // renderFrame may return a promise (a video that draws real footage frames
  // waits for the frame image); awaiting a plain value is harmless.
  page.evaluate(async (t, type) => {
    await window.renderFrame(t);
    const c = document.getElementById('c');
    return c.toDataURL(type, 0.92).split(',')[1];
  }, t, type);

const server = await serve();
const port = server.address().port;
// Chrome slows down tabs that are not in front. With several workers only
// one tab is in front, so the others could stall while loading. These flags
// keep every tab at full speed.
const browser = await puppeteer.launch({ protocolTimeout: 900000, // busy machine (parallel renders): don't die on a slow frame
  headless: true,
  args: ['--force-device-scale-factor=1', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required',
    '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
    // The 3D videos (engine/diorama.js) need WebGL on the real GPU. On a Mac
    // headless Chrome falls back to a slow software renderer without these.
    ...(process.platform === 'darwin' ? ['--enable-gpu', '--use-angle=metal'] : [])],
});

try {
  const stills = opt('stills');
  if (opt('textscan')) {
    // `--textscan 756` lists every text drawn with its centre below that y (owner type safe zone), every 0.25 s.
    const lim = +opt('textscan'); const { page } = await openPage(browser, port);
    const D = await page.evaluate(() => window.DURATION);
    await page.evaluate((lim) => { window.__TX = []; const P = CanvasRenderingContext2D.prototype; for (const f of ['fillText', 'strokeText']) { const o = P[f]; P[f] = function (s, x, y, ...r) { if (this.globalAlpha > 0.05 && this.canvas.width >= 1900) { const m = this.getTransform(), sz = parseFloat((this.font.match(/(\d+(?:\.\d+)?)px/) || [0, 0])[1]) * Math.abs(m.d), yy = m.b * x + m.d * y + m.f, bl = this.textBaseline; const bot = bl === 'middle' ? yy + sz * 0.45 : bl === 'top' ? yy + sz : yy + sz * 0.2; if (bot > lim) window.__TX.push([String(s), Math.round(bot)]); } return o.call(this, s, x, y, ...r); }; } }, lim);
    const hits = new Map();
    const over = new Map(), nb = (b) => [Math.min(b[0], b[2]), Math.min(b[1], b[3]), Math.max(b[0], b[2]), Math.max(b[1], b[3])], ov = (a, b) => { a = nb(a); b = nb(b); return Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1])); };
    const sp = (opt('span') || '').split(',').map(Number); const t0 = sp.length === 2 && isFinite(sp[0]) ? Math.max(0, sp[0]) : 0, t1 = sp.length === 2 && isFinite(sp[1]) ? Math.min(D, sp[1]) : D; // `--span a,b` = only seconds a..b
    for (let t = t0; t < t1; t += 0.25) { await page.evaluate(() => { window.__TX = []; window.__QA = { p: [], t: [] }; }); await page.evaluate(async (t) => { await window.renderFrame(t); }, t); const tx = await page.evaluate(() => window.__TX); for (const [s, y] of tx) { const k = s; const h = hits.get(k) || { first: t, last: t, y }; h.last = t; h.y = Math.max(h.y, y); hits.set(k, h); }
      const qa = await page.evaluate(() => window.__QA); for (const L of qa.t) for (const P of qa.p) { const f = ov(L.b, P.face), bd = ov(L.b, P.body); if (f > 300 || bd > 2500) { const k = (f > 300 ? 'FACE ' : 'body ') + L.s; const h = over.get(k) || { first: t, last: t }; h.last = t; over.set(k, h); } } }
    for (const [s, h] of hits) console.log(`${h.first.toFixed(2)}-${h.last.toFixed(2)} s  y≤${h.y}  ${JSON.stringify(s)}`);
    for (const [s, h] of over) console.log(`ON CHARACTER ${h.first.toFixed(2)}-${h.last.toFixed(2)} s  ${s}`);
    console.log(`${over.size} labels on a character`);
    console.log(`${hits.size} texts below ${lim}`);
  } else
  if (args.includes('--check')) {
    // Draws every beat at a few points and prints the first error of each
    // beat with its full stack. Much faster than a render for finding bugs.
    const { page } = await openPage(browser, port);
    // Missing words (a script edit without updating KEY / sfx_plan) only
    // warn in the page, so print those warnings here.
    const warns = await page.evaluate(() => window.WARNINGS || []);
    for (const w of warns) console.log(`warning: ${w}`);
    const beats = JSON.parse(await (await fetch(`http://127.0.0.1:${port}/videos/${slug}/beats.json`)).text());
    let bad = 0;
    if (args.includes('--dense')) { // every 0.2 s through the whole video
      const D = await page.evaluate(() => window.DURATION);
      for (let t = 0; t < D; t += 0.2) { const t0 = Date.now(); const err = await page.evaluate(async (t) => { try { await window.renderFrame(t); return null; } catch (e) { return e.stack; } }, t); const ms = Date.now() - t0; if (ms > 80) console.log(`slow ${t.toFixed(1)} s: ${ms} ms`); if (err) { bad++; console.log(`at ${t.toFixed(2)} s:\n${err.split('\n').slice(0, 4).join('\n')}\n`); if (bad > 8) break; } }
    } else
    for (const b of beats) {
      for (const f of [0.05, 0.35, 0.7, 0.98]) {
        const t = b.start + (b.end - b.start) * f;
        const err = await page.evaluate(async (t) => { try { await window.renderFrame(t); return null; } catch (e) { return e.stack; } }, t);
        if (err) { bad++; console.log(`beat ${b.i} at ${t.toFixed(2)} s:\n${err.split('\n').slice(0, 5).join('\n')}\n`); break; }
      }
    }
    console.log(bad ? `${bad} beat(s) failed` : `all ${beats.length} beats draw without errors`);
  } else if (stills) {
    const { page } = await openPage(browser, port);
    mkdirSync(join(vdir, 'qa'), { recursive: true });
    for (const s of stills.split(',').map(Number)) {
      const b64 = await frameAt(page, s, 'image/png');
      const out = join(vdir, 'qa', `still_${s.toFixed(2)}${tag}.png`);
      writeFileSync(out, Buffer.from(b64, 'base64'));
      console.log(`wrote ${out}`);
    }
  } else if (opt('range')) {
    // `--range a,b` renders only seconds a..b into out/patch.mp4 (same encoding as a full
    // render), to patch a fixed part into an existing video without rendering it all again.
    // `--out name.mp4` writes it under that name instead (used to render a video in restartable chunks).
    const [a, b] = opt('range').split(',').map(Number);
    let { page, errors } = await openPage(browser, port);
    const fps = await page.evaluate(() => window.FPS);
    const out = join(vdir, 'out', opt('out') || `patch${tag}.mp4`);
    // A footage frame can stall forever in Chrome (seek never resolves). Guard each frame:
    // after 45 s, reopen the page and grab the same frame again (up to 3 times).
    const grab = async (t) => {
      for (let k = 0; k < 4; k++) {
        const r = await Promise.race([frameAt(page, t, 'image/jpeg'), new Promise((res) => setTimeout(() => res(null), 45000))]);
        if (r) return r;
        console.log(`frame at ${t.toFixed(2)} s stalled, reopening page`);
        page.close().catch(() => {}); ({ page, errors } = await openPage(browser, port));
      }
      throw new Error(`frame at ${t} s stalled 4 times`);
    };
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(fps), '-i', '-',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    const ffDone = new Promise((res, rej) => ff.on('close', (c) => (c === 0 ? res() : rej(new Error(`ffmpeg exit ${c}`)))));
    for (let i = Math.round(a * fps); i < Math.round(b * fps); i++) {
      const b64 = await grab(i / fps);
      if (errors.length) throw new Error(`frame ${i}: ${errors.join('\n')}`);
      if (!ff.stdin.write(Buffer.from(b64, 'base64'))) await new Promise((r) => ff.stdin.once('drain', r));
    }
    ff.stdin.end();
    await ffDone;
    console.log(`wrote ${out} (${a}–${b} s)`);
  } else {
    const workers = Number(opt('workers') || 4);
    const probe = await openPage(browser, port);
    const { duration, fps } = await probe.page.evaluate(() => ({ duration: window.DURATION, fps: window.FPS }));
    await probe.page.close();
    const total = Math.round(duration * fps);
    const outDir = join(vdir, 'out');
    mkdirSync(outDir, { recursive: true });
    console.log(`${total} frames at ${fps} fps, ${workers} workers`);

    const per = Math.ceil(total / workers);
    // Pages open one at a time. Opening them all at once made some of them
    // miss the load timeout, since each one builds the paper texture on start.
    const pages = [];
    for (let w = 0; w < workers; w++) pages.push(await openPage(browser, port));
    let done = 0;
    const started = Date.now();
    const segs = [];
    const ffs = [];
    await Promise.all(pages.map(async ({ page, errors }, w) => {
      const from = w * per, to = Math.min(total, from + per);
      if (from >= to) return;
      const seg = join(outDir, `seg_${w}.mp4`);
      segs[w] = seg;
      const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(fps), '-i', '-',
        ...(args.includes('--hw') ? ['-c:v', 'h264_videotoolbox', '-b:v', '14M', '-maxrate', '20M', '-bufsize', '28M'] : ['-c:v', 'libx264', '-preset', 'medium', '-crf', '18']), '-pix_fmt', 'yuv420p', seg] /* --hw = Mac hardware encoder (owner 2026-12-04: faster) */, { stdio: ['pipe', 'inherit', 'inherit'] });
      ffs.push(ff);
      const ffDone = new Promise((res, rej) => ff.on('close', (c) => (c === 0 ? res() : rej(new Error(`ffmpeg exit ${c}`)))));
      for (let i = from; i < to; i++) {
        const b64 = await frameAt(page, i / fps, 'image/jpeg');
        if (errors.length) throw new Error(`frame ${i}: ${errors.join('\n')}`);
        if (!ff.stdin.write(Buffer.from(b64, 'base64'))) await new Promise((r) => ff.stdin.once('drain', r));
        if (++done % 300 === 0) {
          const rate = done / ((Date.now() - started) / 1000);
          console.log(`${done}/${total} frames, ${rate.toFixed(1)} fps, ~${Math.round((total - done) / rate)} s left`);
        }
      }
      ff.stdin.end();
      await ffDone;
      await page.close();
    })).catch((e) => {
      // Without this, the other ffmpeg processes keep waiting for frames.
      for (const f of ffs) f.kill('SIGKILL');
      throw e;
    });

    const list = join(outDir, 'segments.txt');
    writeFileSync(list, segs.filter(Boolean).map((s) => `file '${s}'`).join('\n'));
    await new Promise((res, rej) => spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', join(outDir, `video_silent${tag}.mp4`)], { stdio: 'inherit' })
      .on('close', (c) => (c === 0 ? res() : rej(new Error(`concat exit ${c}`)))));
    // The joined file has everything; the segments would only fill the disk.
    for (const s of segs.filter(Boolean)) rmSync(s, { force: true });
    console.log(`wrote ${join(outDir, `video_silent${tag}.mp4`)} in ${Math.round((Date.now() - started) / 1000)} s`);
  }
} catch (e) {
  console.error(e);
  process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
}
