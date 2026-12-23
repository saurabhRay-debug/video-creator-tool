// node scripts/tools/banner_25.mjs → assets/cta_drive/kit/b_25.png + b_rs2_25.png (owner banners with "15" → "25" for the Bhojpuri ad, which says पच्चीस लाख)
import puppeteer from 'puppeteer-core'; import fs from 'fs';
const K = '/Users/a1989/video-gen/assets/cta_drive/kit/';
const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9333', defaultViewport: null });
const p = await b.newPage();
async function make(src, out, jobs) {
  const img = 'data:image/png;base64,' + fs.readFileSync(K + src).toString('base64');
  const data = await p.evaluate(async (img, jobs) => {
    const im = new Image(); im.src = img; await im.decode();
    const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
    for (const j of jobs) {
      x.save(); x.font = `italic 900 ${j.size}px "Helvetica Neue"`; x.fontStretch = 'condensed'; x.font = `italic ${j.size}px Impact`;
      if (j.grad) { const g = x.createLinearGradient(0, j.y - j.h, 0, j.y); j.grad.forEach(([o, col]) => g.addColorStop(o, col)); x.fillStyle = g; } else x.fillStyle = j.col;
      if (j.shadow) { x.shadowColor = j.shadow; x.shadowBlur = j.sb || 4; x.shadowOffsetX = j.sx || 3; x.shadowOffsetY = j.sy || 3; }
      x.textAlign = 'right'; x.fillText('2', j.x, j.y); x.restore();
    }
    return c.toDataURL('image/png');
  }, img, jobs);
  fs.writeFileSync(K + out, Buffer.from(data.split(',')[1], 'base64'));
}
await p.goto('about:blank');
await make('b_15_clean.png', 'b_25.png', [
  { x: 302, y: 186, h: 118, size: 140, grad: [[0, '#fff3a8'], [0.45, '#ffd21f'], [1, '#e08a00']], shadow: 'rgba(0,0,0,0.7)', sx: 4, sy: 4, sb: 3 },
  { x: 770, y: 213, h: 22, size: 29, grad: [[0, '#ffd75a'], [1, '#f0a000']] }]);
await make('b_rs2_clean.png', 'b_rs2_25.png', [{ x: 684, y: 172, h: 46, size: 57, col: '#d0111a' }]);
await p.close(); b.disconnect(); console.log('ok');
