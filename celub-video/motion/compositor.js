// ============================================================================
//  COMPOSITOR — renderFrame(f) desenha o quadro f de forma 100% determinística:
//  toda posição, opacidade, zoom e cor é calculada a partir de t = f / fps.
//  Camadas: fundo → logo (abertura/encerramento) → celular com o site real
//  → destaques/toques/rótulos → títulos → barra de progresso → legendas.
// ============================================================================
(() => {
  const P = PARAMS, B = P.brand, W = P.W, H = P.H;
  const ctx = document.getElementById('c').getContext('2d');
  let TL = null, camKeys = {}, phoneScenes = [];

  // ---------- cache de imagens (capturas reais) ----------
  const cache = new Map();
  function img(path) {
    if (cache.has(path)) { const v = cache.get(path); cache.delete(path); cache.set(path, v); return v; }
    const p = new Promise((res, rej) => { const i = new Image(); i.onload = () => i.decode().then(() => res(i), () => res(i)); i.onerror = () => rej(new Error('img ' + path)); i.src = '../captures/' + path; });
    const entry = { p, i: null }; p.then(i => { entry.i = i; });
    cache.set(path, entry);
    while (cache.size > 90) { const k = cache.keys().next().value; cache.delete(k); }
    return entry;
  }

  const sceneAt = t => { let s = TL.scenes[0]; for (const x of TL.scenes) if (t >= x.start) s = x; return s; };
  const shotIndex = (sc, t) => { let i = 0; for (let k = 0; k < sc.shots.length; k++) if (t >= sc.shots[k].t0) i = k; return i; };
  const prevPhone = sc => { const i = TL.scenes.indexOf(sc); for (let k = i - 1; k >= 0; k--) if (TL.scenes[k].kind === 'phone') return TL.scenes[k]; return null; };

  // imagens necessárias para o quadro (para aguardar o carregamento antes de desenhar)
  function needed(t) {
    const out = [];
    let sc = sceneAt(t);
    if (sc.kind === 'outro') sc = phoneScenes[phoneScenes.length - 1];
    if (sc.kind !== 'phone') return out;
    const i = shotIndex(sc, t);
    out.push(sc.shots[i].img);
    if (i > 0) out.push(sc.shots[i - 1].img);
    const pv = prevPhone(sc);
    if (pv && t - sc.start < P.push) out.push(pv.shots[pv.shots.length - 1].img);
    for (let k = 1; k <= 4 && i + k < sc.shots.length; k++) img(sc.shots[i + k].img); // pré-carrega
    return out;
  }

  // ---------- celular com o site ----------
  function drawPhone(t, sc, enter, exit) {
    const G = Phone.geom, SW = Phone.SW, SH = Phone.SH;
    const cx = G.x + SW / 2, cy = G.y + SH / 2;
    const e = A.ease.outCubic(enter), x = A.ease.inOutCubic(exit);
    const alpha = e * (1 - x);
    if (alpha <= 0) return;
    const scale = A.lerp(0.86, 1, e) * A.lerp(1, 0.84, x);
    ctx.save();
    ctx.translate(cx, cy + (1 - e) * 280 - x * 120); ctx.scale(scale, scale); ctx.translate(-cx, -cy);
    Phone.body(ctx, alpha);
    ctx.save();
    Phone.clipScreen(ctx);
    ctx.fillStyle = '#F3F5FA'; ctx.fillRect(G.x, G.y, SW, SH);

    const tt = Math.min(t, sc.start + sc.dur - 1e-3);
    const keys = camKeys[sc.id];
    const cam = Phone.cameraAt(keys, tt);
    const i = shotIndex(sc, tt), s = sc.shots[i];
    const cur = cache.get(s.img)?.i;
    const pv = prevPhone(sc);
    const pu = (tt - sc.start) / P.push;
    if (pv && !sc.continues && pu < 1) {
      // transição "navegação": página anterior sai à esquerda, nova entra pela direita
      const u = A.ease.inOutCubic(A.clamp(pu));
      const last = pv.shots[pv.shots.length - 1];
      const pcam = Phone.cameraAt(camKeys[pv.id], pv.start + pv.dur - 1e-3);
      Phone.drawShot(ctx, cache.get(last.img)?.i, pcam, alpha, -u * SW * 0.32);
      ctx.fillStyle = `rgba(6,18,63,${0.35 * u})`; ctx.fillRect(G.x, G.y, SW, SH);
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 40; ctx.shadowOffsetX = -10;
      ctx.fillStyle = '#F3F5FA'; ctx.fillRect(G.x + (1 - u) * SW, G.y, SW, SH); ctx.restore();
      Phone.drawShot(ctx, cur, cam, alpha, (1 - u) * SW);
    } else {
      const prev = i > 0 ? sc.shots[i - 1] : null;
      const cf = (tt - s.t0) / P.crossfade;
      const soft = prev && !s.frame && !prev.frame && s.role !== 'key' && prev.role !== 'key' && cf < 1;
      if (soft) Phone.drawShot(ctx, cache.get(prev.img)?.i, cam, alpha);
      Phone.drawShot(ctx, cur, cam, soft ? alpha * A.ease.inOutSine(A.clamp(cf)) : alpha);
    }
    // destaque animado do elemento real
    const scr = { x: G.x, y: G.y, w: SW, h: SH };
    let hlScreen = null;
    if (s.hl) {
      const r0 = Phone.rectToScreen(cam, s.hl);
      // mantém o contorno dentro da tela (elementos de largura total, ou parcialmente fora)
      const m = P.highlight.pad + P.highlight.stroke;
      const x0 = Math.max(r0.x, G.x + m), y0 = Math.max(r0.y, G.y + m);
      const x1 = Math.min(r0.x + r0.w, G.x + SW - m), y1 = Math.min(r0.y + r0.h, G.y + SH - m);
      const r = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
      const vis = r.w > 10 && r.h > 10;
      if (vis) { hlScreen = r; Overlays.highlight(ctx, r, tt - s.t0, s.t1 - tt); }
    }
    ctx.restore(); // fim do recorte da tela
    // toques
    for (const k of sc.shots) {
      if (!k.tap) continue;
      const u = tt - k.t0;
      if (u >= 0 && u <= 0.95) { const [px, py] = Phone.toScreen(cam, k.tap.x, k.tap.y); Overlays.tap(ctx, px, py, u); }
    }
    // rótulo
    if (s.label) {
      const r = hlScreen || { x: G.x + SW / 2 - 1, y: G.y + 150, w: 2, h: 2 };
      if (s.hl && !hlScreen) {} else Overlays.label(ctx, s.label, r, tt - s.t0, s.t1 - tt, scr, s.labelAt);
    }
    ctx.restore();
  }

  // ---------- abertura ----------
  function drawIntro(t, sc) {
    const u = t - sc.start, end = sc.start + sc.dur - t;
    const out = A.clamp(end / 0.6);
    const lift = (1 - A.ease.inCubic(out)) * -60;
    Brand.reveal(ctx, u - 0.3, W / 2, 860 + lift, 860, A.ease.inOutSine(out));
    // assinatura "GUIA DO SITE PARA CLIENTES"
    const pg = A.ease.outCubic(A.prog(u, 1.9, 0.7));
    if (pg > 0) {
      ctx.save(); ctx.globalAlpha = pg * out;
      ctx.font = '700 34px Saira'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(255,255,255,0.94)';
      const txt = 'GUIA DO SITE PARA CLIENTES';
      let w = 0; for (const ch of txt) w += ctx.measureText(ch).width + 7; w -= 7;
      const x0 = W / 2 - w / 2, y = 1100 + lift + (1 - pg) * 20;
      Text.spaced(ctx, txt, x0, y, 7);
      ctx.fillStyle = B.orange; const lw = 90 * pg;
      ctx.fillRect(x0 - 30 - lw, y - 2, lw, 4); ctx.fillRect(x0 + w + 30, y - 2, lw, 4);
      ctx.restore();
    }
  }

  // ---------- encerramento ----------
  function drawOutro(t, sc) {
    const u = t - sc.start;
    Brand.reveal(ctx, u - 0.55, W / 2, 610, 800, 1);
    const line = (txt, font, color, y, t0, extra) => {
      const p = A.ease.outCubic(A.prog(u, t0, 0.55));
      if (p <= 0) return;
      ctx.save(); ctx.globalAlpha = p; ctx.font = font; ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (extra) extra(p, y + (1 - p) * 24);
      ctx.fillText(txt, W / 2, y + (1 - p) * 24); ctx.restore();
    };
    line('celublubrificantes.com.br', '800 54px Saira', '#fff', 940, 1.8, (p, y) => {
      ctx.font = '800 54px Saira'; const w = ctx.measureText('celublubrificantes.com.br').width + 80;
      A.roundRect(ctx, W / 2 - w / 2, y - 50, w, 100, 50);
      ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = A.hexA(B.orange, 0.9); ctx.stroke(); ctx.fillStyle = '#fff';
    });
    line('WhatsApp (63) 99110-0480', '700 44px Saira', B.orange, 1080, 2.3);
    line('Rua Aquiles de Pina, 330 · Setor Sul · Araguaína-TO', '600 32px Inter', 'rgba(255,255,255,0.88)', 1160, 2.7);
    line('Seg. a sex. 8h às 18h  ·  Sáb. 8h às 12h', '600 32px Inter', 'rgba(255,255,255,0.88)', 1214, 2.9);
    // slogan na fala "potência e proteção"
    const w = sc.words.find(x => /^pot[eê]ncia/i.test(x.text));
    const ts = w ? w.t0 - 0.15 : sc.start + sc.dur - 4;
    const p = A.ease.outBack(A.prog(t, ts, 0.6));
    if (p > 0) {
      ctx.save(); ctx.globalAlpha = A.clamp(p);
      ctx.font = 'italic 800 56px Saira'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const y = 1420; const s = A.lerp(0.8, 1, p);
      ctx.translate(W / 2, y); ctx.scale(s, s);
      ctx.fillStyle = '#fff'; ctx.fillText('Potência e proteção', 0, -36);
      ctx.fillStyle = B.orange; ctx.fillText('pro seu motor.', 0, 36);
      ctx.restore();
    }
  }

  // ---------- quadro ----------
  async function renderFrame(f) {
    const t = f / TL.fps;
    await Promise.all(needed(t).map(p => img(p).p));
    const sc = sceneAt(t);
    const first = phoneScenes[0], outro = TL.scenes.find(s => s.kind === 'outro');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    Background.draw(ctx, t, { warm: sc.kind === 'outro' ? 0.08 * A.prog(t, sc.start, 2) : 0 });

    if (sc.kind === 'intro') drawIntro(t, sc);
    const enter = A.prog(t, first.start, 0.95);
    const exit = outro ? A.prog(t, outro.start, 0.75) : 0;
    const psc = sc.kind === 'phone' ? sc : sc.kind === 'outro' ? phoneScenes[phoneScenes.length - 1] : null;
    if (psc) drawPhone(t, psc, enter, exit);
    if (sc.kind === 'outro') drawOutro(t, sc);

    // título e progresso (somente cenas com o site)
    if (sc.kind === 'phone') {
      const cont = sc.continues;
      Text.title(ctx, sc, sc.chapterIndex + 1, cont ? Math.max(0.45, t - sc.start) : t - sc.start, sc.start + sc.dur - t);
      const chScenes = TL.scenes.filter(s => s.chapterIndex === sc.chapterIndex);
      const c0 = chScenes[0].start, c1 = chScenes[chScenes.length - 1].start + chScenes[chScenes.length - 1].dur;
      Text.progress(ctx, TL.chapters, sc.chapterIndex, A.clamp((t - c0) / (c1 - c0)), A.ease.outCubic(enter));
    } else if (sc.kind === 'outro') {
      Text.progress(ctx, TL.chapters, TL.chapters.length, 1, 1 - A.ease.inOutCubic(exit));
    }
    // legendas
    const cap = TL.captions.find(c => t >= c.t0 && t < c.t1);
    Text.captions(ctx, cap, t);

    // fade de entrada e saída do vídeo
    const fin = A.clamp(t / 0.4), fout = A.clamp((TL.duration - t) / 0.9);
    const k = Math.min(fin, fout);
    if (k < 1) { ctx.fillStyle = `rgba(4,10,36,${1 - A.ease.inOutSine(k)})`; ctx.fillRect(0, 0, W, H); }
  }

  window.init = async () => {
    TL = await (await fetch('../project/timeline.json')).json();
    phoneScenes = TL.scenes.filter(s => s.kind === 'phone');
    for (const s of phoneScenes) camKeys[s.id] = Phone.cameraKeys(s);
    await Brand.load();
    await document.fonts.load('800 64px Saira'); await document.fonts.load('700 34px Saira'); await document.fonts.load('italic 800 56px Saira');
    await document.fonts.load('600 32px Inter'); await document.fonts.ready;
    return { frames: TL.frames, fps: TL.fps, duration: TL.duration };
  };
  window.renderFrame = async (f, q = 0.95) => { await renderFrame(f); return document.getElementById('c').toDataURL('image/jpeg', q); };
  window.renderOnly = renderFrame;
})();
