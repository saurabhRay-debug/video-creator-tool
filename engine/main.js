// Page entry. Loads the video named in `?video=<slug>`, waits for fonts and
// images, then exposes the render contract from prompt.md section 4.2:
// window.renderFrame(t), window.DURATION, window.FPS, window.READY.
import { fetchJson } from './core.js';

// Keep warnings so `render.mjs --check` can print them (a key word or a
// sound cue that no longer matches the script).
window.WARNINGS = [];
const warn = console.warn.bind(console);
console.warn = (...a) => { window.WARNINGS.push(a.join(' ')); warn(...a); };

const params = new URLSearchParams(location.search);
const slug = params.get('video');
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');

async function boot() {
  if (!slug) throw new Error('add ?video=<slug> to the URL');
  const base = `videos/${slug}/`;
  const [mod, beats, words] = await Promise.all([
    import(`../${base}video.js`),
    fetchJson(`${base}beats.json`),
    fetchJson(`${base}words.json`),
  ]);

  // Fonts come in pieces by script. Ask for both Latin and Devanagari pieces
  // of every weight we use, or the first frames can render with a fallback.
  const sample = 'अक्षत्रश्र 1857 AB';
  await Promise.all([
    document.fonts.load('60px "Rozha One"', sample),
    document.fonts.load('60px "Anton"', 'ABC 123'),
    document.fonts.load('500 60px "Noto Sans Devanagari"', sample),
    document.fonts.load('700 60px "Noto Sans Devanagari"', sample),
    document.fonts.load('800 60px "Noto Sans Devanagari"', sample),
    ...[500, 600, 700, 800].map((w) => document.fonts.load(`${w} 60px "Baloo 2"`, sample)),
    ...[400, 700].map((w) => document.fonts.load(`${w} 60px "Kalam"`, sample)),
  ]);
  await document.fonts.ready;

  // `lang` picks the on-screen text version (hi | en) for videos that have both.
  const video = await mod.default({ beats, words: words.words, base, lang: params.get('lang') || 'hi', speakers: words.speakers });
  // Landscape videos set their own size; older videos are 1080x1920.
  canvas.width = video.width || 1080;
  canvas.height = video.height || 1920;
  window.DURATION = video.duration;
  window.FPS = 30;
  window.renderFrame = (t) => video.draw(ctx, t);
  // Scripts that need more than frames (e.g. scripts/tv_overlays.mjs) reach the video object here.
  window.VIDEO = video;
  window.CTX = ctx;
  window.READY = true;

  if (!params.has('render')) preview(video);
}

// Preview only. The audio element is the clock: `t` is its currentTime, so
// sound and picture stay in step after any seek. Drawing itself never reads
// the clock, so the render is not affected by anything here.
// Controls: play button or Space, the seek bar, arrow keys (±5 s, with
// Shift ±1 beat), and `?t=` in the URL to start at a time.
async function preview(video) {
  const base = `videos/${slug}/`;
  const mix = await fetch(`${base}mix.m4a`, { method: 'HEAD' });
  const audio = new Audio(mix.ok ? `${base}mix.m4a` : `${base}voice.mp3`);
  window.__audio = audio;   // lets a wrapper page (e.g. short + CTA preview) follow playback
  // The browser ignores a seek before the file's length is known, so the
  // start time from `?t=` is applied once metadata has loaded.
  audio.addEventListener('loadedmetadata', () => { audio.currentTime = Number(params.get('t') || 0); }, { once: true });
  const beats = await fetchJson(`${base}beats.json`);

  document.body.classList.add('preview');
  const bar = document.createElement('div');
  bar.className = 'bar';
  bar.innerHTML = `
    <button id="play">▶</button>
    <span id="time">0:00</span>
    <div id="track"><div id="ticks"></div><input id="seek" type="range" min="0" max="${video.duration}" step="0.01" value="0"></div>
    <span id="beat"></span>`;
  document.body.appendChild(bar);
  const $ = (id) => document.getElementById(id);
  const ticks = $('ticks');
  for (const b of beats) {
    const tk = document.createElement('i');
    tk.style.left = `${(b.start / video.duration) * 100}%`;
    tk.title = `Beat ${b.i}`;
    ticks.appendChild(tk);
  }

  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const beatAt = (t) => beats.findLastIndex((b) => b.start <= t);
  const seekTo = (t) => { audio.currentTime = Math.min(Math.max(0, t), video.duration - 0.05); };
  const toggle = () => (audio.paused ? audio.play() : audio.pause());

  $('play').onclick = toggle;
  $('seek').oninput = (e) => seekTo(Number(e.target.value));
  addEventListener('keydown', (e) => {
    if (e.code === 'Space') { e.preventDefault(); toggle(); }
    if (e.code === 'ArrowRight' || e.code === 'ArrowLeft') {
      e.preventDefault();
      const dir = e.code === 'ArrowRight' ? 1 : -1;
      if (e.shiftKey) {
        const i = beatAt(audio.currentTime) + dir;
        if (beats[i]) seekTo(beats[i].start + 0.01);
      } else seekTo(audio.currentTime + dir * 5);
    }
  });
  canvas.onclick = toggle;

  const loop = () => {
    const t = audio.currentTime;
    video.draw(ctx, t);
    if (document.activeElement !== $('seek')) $('seek').value = t;
    $('play').textContent = audio.paused ? '▶' : '❚❚';
    $('time').textContent = `${fmt(t)} / ${fmt(video.duration)}`;
    $('beat').textContent = `Beat ${beatAt(t) + 1}/${beats.length}`;
    requestAnimationFrame(loop);
  };
  loop();
}

boot().catch((e) => {
  console.error(e);
  window.BOOT_ERROR = String(e && e.stack || e);
});
