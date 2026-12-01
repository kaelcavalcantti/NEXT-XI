// ============================================================================
//  RENDER — renderização determinística quadro a quadro.
//  Sobe um servidor HTTP local, abre o compositor em Chromium headless e, para cada
//  quadro f, chama renderFrame(f) e envia o JPEG ao FFmpeg (H.264). Divide o vídeo em
//  N trechos renderizados em paralelo e concatena sem reencode.
//  Uso:
//    node scripts/render.js                      -> render/video_noaudio.mp4
//    node scripts/render.js --stills 30,200,900  -> render/stills/f00030.jpg ...
//    node scripts/render.js --range 0:300        -> só um trecho (prévia)
//    node scripts/render.js --workers 3
// ============================================================================
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn, execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const WORKERS = parseInt(opt('--workers') || '3', 10);

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
function serve() {
  return new Promise(res => {
    const srv = http.createServer((req, rsp) => {
      const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
      if (!p.startsWith(ROOT) || !fs.existsSync(p)) { rsp.writeHead(404); return rsp.end(); }
      rsp.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' });
      fs.createReadStream(p).pipe(rsp);
    }).listen(0, '127.0.0.1', () => res(srv));
  });
}

async function openPage(browser, port) {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('pageerror', e => console.error('page error:', e.message));
  await page.goto(`http://127.0.0.1:${port}/motion/compositor.html`);
  const info = await page.evaluate(() => window.init());
  return { page, info };
}

(async () => {
  const srv = await serve();
  const port = srv.address().port;
  const browser = await chromium.launch({ args: ['--disable-gpu-vsync', '--force-color-profile=srgb'] });
  const { page, info } = await openPage(browser, port);
  console.log(`timeline: ${info.frames} quadros @ ${info.fps} fps (${info.duration.toFixed(2)} s)`);

  if (opt('--stills')) {
    const dir = path.join(ROOT, 'render', 'stills'); fs.mkdirSync(dir, { recursive: true });
    for (const f of opt('--stills').split(',').map(Number)) {
      const data = await page.evaluate(f => window.renderFrame(f, 0.92), f);
      fs.writeFileSync(path.join(dir, `f${String(f).padStart(5, '0')}.jpg`), Buffer.from(data.split(',')[1], 'base64'));
    }
    console.log('stills ok'); await browser.close(); srv.close(); return;
  }

  let [a, b] = [0, info.frames];
  if (opt('--range')) [a, b] = opt('--range').split(':').map(Number);
  const segDir = path.join(ROOT, 'render', 'segments'); fs.rmSync(segDir, { recursive: true, force: true }); fs.mkdirSync(segDir, { recursive: true });
  const n = Math.max(1, Math.min(WORKERS, b - a));
  const per = Math.ceil((b - a) / n);
  const t0 = Date.now();
  let done = 0;
  const jobs = Array.from({ length: n }, (_, k) => (async () => {
    const s = a + k * per, e = Math.min(b, s + per);
    const { page: pg } = k === 0 ? { page } : await openPage(browser, port);
    const out = path.join(segDir, `seg${k}.mp4`);
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(info.fps), '-c:v', 'mjpeg', '-i', '-',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-r', String(info.fps), out], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = s; f < e; f++) {
      const data = await pg.evaluate(f => window.renderFrame(f, 0.95), f);
      const buf = Buffer.from(data.split(',')[1], 'base64');
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      done++;
      if (done % 300 === 0) { const el = (Date.now() - t0) / 1000; console.log(`  ${done}/${b - a} quadros (${(done / el).toFixed(1)} q/s)`); }
    }
    ff.stdin.end();
    await new Promise(r => ff.on('close', r));
    return out;
  })());
  const segs = await Promise.all(jobs);
  await browser.close(); srv.close();
  const list = path.join(segDir, 'list.txt');
  fs.writeFileSync(list, segs.map(s => `file '${s}'`).join('\n'));
  const final = path.join(ROOT, 'render', opt('--range') ? 'preview_noaudio.mp4' : 'video_noaudio.mp4');
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', final]);
  console.log(`ok: ${final} em ${((Date.now() - t0) / 1000).toFixed(0)} s`);
})();
