// Moldura do celular + tela com as capturas reais do site, câmera (zoom) e transições.
const Phone = (() => {
  const P = PARAMS.phone, VW = 430, VH = 820, DSF = 2;
  const SW = P.screenW, SH = SW * VH / VW;
  const k0 = SW / VW;

  // janela da câmera (em px CSS da página capturada) para um zoom {s, cx, cy}
  function windowFor(z) {
    if (!z || !z.s || z.s <= 1) return { x: 0, y: 0, w: VW };
    const w = VW / z.s, h = VH / z.s;
    return { x: A.clamp(z.cx - w / 2, 0, VW - w), y: A.clamp(z.cy - h / 2, 0, VH - h), w };
  }
  const lerpWin = (a, b, u) => ({ x: A.lerp(a.x, b.x, u), y: A.lerp(a.y, b.y, u), w: A.lerp(a.w, b.w, u) });

  // keyframes da câmera de uma cena (calculados a partir dos shots)
  function cameraKeys(scene) {
    const keys = [{ t: scene.start, win: { x: 0, y: 0, w: VW } }];
    for (const s of scene.shots) if (s.zoom) keys.push({ t: s.t0, win: windowFor(s.zoom) });
    return keys;
  }
  function cameraAt(keys, t) {
    const D = PARAMS.camera.transition;
    let from = keys[0].win, to = keys[0].win, t0 = keys[0].t;
    for (let i = 1; i < keys.length && keys[i].t <= t; i++) {
      const cur = lerpWin(from, to, A.ease.inOutCubic(A.prog(keys[i].t, t0, D)));
      from = cur; to = keys[i].win; t0 = keys[i].t;
    }
    return lerpWin(from, to, A.ease.inOutCubic(A.prog(t, t0, D)));
  }

  // ponto/retângulo da página -> coordenadas do vídeo
  const toScreen = (win, x, y) => { const k = SW / win.w; return [P.x + (x - win.x) * k, P.y + (y - win.y) * k]; };
  const rectToScreen = (win, r) => { const k = SW / win.w; const [x, y] = toScreen(win, r.x, r.y); return { x, y, w: r.w * k, h: r.h * k }; };

  function body(ctx, alpha = 1) {
    const b = P.bezel;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.shadowColor = 'rgba(0,6,30,0.6)'; ctx.shadowBlur = 70; ctx.shadowOffsetY = 34;
    A.roundRect(ctx, P.x - b, P.y - b, SW + 2 * b, SH + 2 * b, P.radius + b);
    ctx.fillStyle = '#0A1233'; ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.stroke();
    // reflexo discreto na borda
    const g = ctx.createLinearGradient(P.x, P.y, P.x + SW, P.y + SH);
    g.addColorStop(0, 'rgba(255,255,255,0.10)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,0.05)');
    ctx.strokeStyle = g; ctx.lineWidth = 6;
    A.roundRect(ctx, P.x - b + 4, P.y - b + 4, SW + 2 * b - 8, SH + 2 * b - 8, P.radius + b - 4); ctx.stroke();
    ctx.restore();
  }
  function clipScreen(ctx) { A.roundRect(ctx, P.x, P.y, SW, SH, P.radius); ctx.clip(); }

  // desenha uma captura com a janela de câmera; dx = deslocamento horizontal (transição push)
  function drawShot(ctx, image, win, alpha = 1, dx = 0) {
    if (!image) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.imageSmoothingQuality = 'high';
    const h = win.w * VH / VW;
    ctx.drawImage(image, win.x * DSF, win.y * DSF, win.w * DSF, h * DSF, P.x + dx, P.y, SW, SH);
    ctx.restore();
  }
  return { windowFor, cameraKeys, cameraAt, toScreen, rectToScreen, body, clipScreen, drawShot, SW, SH, VW, VH, geom: P };
})();
