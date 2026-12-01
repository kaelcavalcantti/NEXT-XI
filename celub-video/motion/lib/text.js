// Tipografia animada: títulos de capítulo, barra de progresso e legendas com destaque de palavra.
const Text = (() => {
  const B = PARAMS.brand, W = PARAMS.W;

  function fitFont(ctx, text, weight, size, family, maxW) {
    let s = size;
    do { ctx.font = `${weight} ${s}px ${family}`; if (ctx.measureText(text).width <= maxW) break; s -= 2; } while (s > 24);
    return s;
  }
  function spaced(ctx, text, x, y, spacing) { // texto com espaçamento entre letras (alinhado à esquerda)
    for (const ch of text) { ctx.fillText(ch, x, y); x += ctx.measureText(ch).width + spacing; }
    return x;
  }

  // título da cena: rótulo do capítulo + título + traço laranja
  function title(ctx, scene, num, u, uEnd) {
    const T = PARAMS.title;
    const out = A.clamp(uEnd / 0.25);
    const x = 70, y = T.y;
    ctx.save();
    ctx.globalAlpha = out;
    // rótulo "03 · BUSCA"
    const pk = A.ease.outCubic(A.prog(u, 0.05, 0.45));
    ctx.save();
    ctx.beginPath(); ctx.rect(x - 4, y - 10, 900 * pk, 60); ctx.clip();
    ctx.font = '800 30px Saira'; ctx.fillStyle = B.orange; ctx.textBaseline = 'top';
    const nx = spaced(ctx, String(num).padStart(2, '0'), x + (1 - pk) * -30, y, 2);
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillText('  /  ', nx, y);
    ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.font = '700 30px Saira';
    spaced(ctx, scene.chapter.toUpperCase(), nx + ctx.measureText('  /  ').width, y, 4);
    ctx.restore();
    // título principal
    const pt = A.ease.outQuint(A.prog(u, 0.15, 0.6));
    const size = fitFont(ctx, scene.title, 800, T.size, 'Saira', T.maxWidth);
    ctx.save();
    ctx.beginPath(); ctx.rect(x - 10, y + 28, W, size * 1.5); ctx.clip();
    ctx.globalAlpha = out * pt;
    ctx.font = `800 ${size}px Saira`; ctx.fillStyle = '#fff'; ctx.textBaseline = 'top';
    ctx.shadowColor = 'rgba(0,10,50,0.35)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4;
    ctx.fillText(scene.title, x, y + 44 + (1 - pt) * size * 0.9);
    ctx.restore();
    ctx.restore();
  }

  // barra de progresso por capítulos
  function progress(ctx, chapters, current, frac, alpha) {
    if (alpha <= 0) return;
    const x0 = 70, x1 = W - 70, y = 52, gap = 8, n = chapters.length;
    const sw = (x1 - x0 - gap * (n - 1)) / n;
    ctx.save(); ctx.globalAlpha = alpha;
    for (let i = 0; i < n; i++) {
      const x = x0 + i * (sw + gap);
      A.roundRect(ctx, x, y, sw, 6, 3); ctx.fillStyle = 'rgba(255,255,255,0.20)'; ctx.fill();
      const f = i < current ? 1 : i === current ? frac : 0;
      if (f > 0) { A.roundRect(ctx, x, y, Math.max(6, sw * f), 6, 3); ctx.fillStyle = B.orange; ctx.fill(); }
    }
    ctx.restore();
  }

  // legendas: blocos curtos, palavra falada em laranja
  function captions(ctx, cap, t) {
    if (!cap) return;
    const C = PARAMS.captions;
    const pin = A.ease.outCubic(A.prog(t, cap.t0, 0.14));
    const pout = A.clamp((cap.t1 - t) / 0.1);
    ctx.save();
    ctx.font = `700 ${C.fontSize}px Saira`;
    ctx.textBaseline = 'middle';
    const space = ctx.measureText(' ').width;
    // quebra em linhas (máx. 940 px)
    const lines = [[]]; let lw = 0;
    for (const w of cap.words) {
      const ww = ctx.measureText(w.text).width;
      if (lines[lines.length - 1].length && lw + space + ww > 940) { lines.push([]); lw = 0; }
      lines[lines.length - 1].push({ ...w, ww }); lw += (lw ? space : 0) + ww;
    }
    const lh = C.fontSize * 1.22;
    const y0 = C.y - (lines.length - 1) * lh / 2 + (1 - pin) * 14;
    ctx.globalAlpha = Math.min(pin, pout);
    lines.forEach((ln, li) => {
      const total = ln.reduce((a, w) => a + w.ww, 0) + space * (ln.length - 1);
      let x = W / 2 - total / 2;
      const y = y0 + li * lh;
      for (const w of ln) {
        const active = t >= w.t0 - 0.03 && t < w.t1 + 0.04;
        ctx.lineJoin = 'round'; ctx.lineWidth = 11; ctx.strokeStyle = 'rgba(4,12,46,0.92)';
        ctx.strokeText(w.text, x, y);
        ctx.fillStyle = active ? C.highlight : '#FFFFFF';
        ctx.fillText(w.text, x, y);
        x += w.ww + space;
      }
    });
    ctx.restore();
  }
  return { title, progress, captions, fitFont, spaced };
})();
