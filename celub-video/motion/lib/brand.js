// Logo oficial (partes extraídas sem redesenho) + animação de revelação + brilho.
const Brand = (() => {
  const B = PARAMS.brand;
  const img = {};
  let layout = null;
  const scratch = document.createElement('canvas');

  async function load() {
    layout = await (await fetch('../assets/logo/layout.json')).json();
    const names = { full: 'celub-logo-hd', flame: 'part-flame', celub: 'part-celub', lub: 'part-lubrificantes' };
    await Promise.all(Object.entries(names).map(([k, f]) => new Promise((res, rej) => {
      const i = new Image(); i.onload = () => { img[k] = i; res(); }; i.onerror = rej; i.src = `../assets/logo/${f}.png`;
    })));
  }

  // Desenha a logo com revelação animada. u = tempo local (s) desde o início da revelação.
  // cx, cy = centro; width = largura final. Retorna nada; respeita alpha global 'fade'.
  function reveal(ctx, u, cx, cy, width, fade = 1) {
    const [LW, LH] = layout.size;
    const k = width / LW;
    const x0 = cx - width / 2, y0 = cy - LH * k / 2;
    ctx.save();
    ctx.globalAlpha = fade;
    // brilho atrás da chama
    const fl = layout.flame;
    const fcx = x0 + (fl[0] + fl[2] / 2) * k, fcy = y0 + (fl[1] + fl[3] * 0.6) * k;
    const gA = A.kf(u, [[0, 0], [0.5, 0.55], [1.6, 0.22]]);
    const rg = ctx.createRadialGradient(fcx, fcy, 0, fcx, fcy, 360 * k * 1.6);
    rg.addColorStop(0, A.hexA(B.orange, gA)); rg.addColorStop(1, A.hexA(B.orange, 0));
    ctx.fillStyle = rg; ctx.fillRect(fcx - 600, fcy - 600, 1200, 1200);

    // 1) chama: sobe e cresce (easeOutBack)
    const pf = A.prog(u, 0.0, 0.9);
    if (pf > 0) {
      const s = A.lerp(0.35, 1, A.ease.outBack(pf));
      const dy = A.lerp(70, 0, A.ease.outCubic(pf));
      ctx.save();
      ctx.globalAlpha = fade * A.clamp(pf * 2.2);
      ctx.translate(fcx, fcy + dy); ctx.scale(s, s); ctx.translate(-fcx, -fcy);
      ctx.drawImage(img.flame, x0 + fl[0] * k, y0 + fl[1] * k, fl[2] * k, fl[3] * k);
      ctx.restore();
    }
    // 2) CELUB: revelação por máscara da esquerda para a direita
    const pc = A.ease.outQuint(A.prog(u, 0.55, 0.75));
    if (pc > 0) {
      const c = layout.celub;
      const x = x0 + c[0] * k, y = y0 + c[1] * k, w = c[2] * k, h = c[3] * k;
      ctx.save();
      ctx.beginPath(); ctx.rect(x - 10, y - 20, (w + 20) * pc, h + 40); ctx.clip();
      ctx.globalAlpha = fade * A.clamp(pc * 1.5);
      ctx.drawImage(img.celub, x + (1 - pc) * -40, y, w, h);
      ctx.restore();
    }
    // 3) Lubrificantes: sobe com fade
    const pl = A.ease.outCubic(A.prog(u, 0.95, 0.6));
    if (pl > 0) {
      const l = layout.lub;
      ctx.save(); ctx.globalAlpha = fade * pl;
      ctx.drawImage(img.lub, x0 + l[0] * k, y0 + l[1] * k + (1 - pl) * 30, l[2] * k, l[3] * k);
      ctx.restore();
    }
    // 4) feixe de luz atravessando a logo (só sobre os pixels da logo)
    const ps = A.prog(u, 1.55, 0.9);
    if (ps > 0 && ps < 1) {
      scratch.width = Math.ceil(width); scratch.height = Math.ceil(LH * k);
      const sc = scratch.getContext('2d');
      sc.clearRect(0, 0, scratch.width, scratch.height);
      sc.drawImage(img.full, 0, 0, scratch.width, scratch.height);
      sc.globalCompositeOperation = 'source-atop';
      const bx = A.lerp(-0.3, 1.3, A.ease.inOutSine(ps)) * scratch.width;
      const lg = sc.createLinearGradient(bx - 120, 0, bx + 120, scratch.height * 0.4);
      lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(0.5, 'rgba(255,255,255,0.75)'); lg.addColorStop(1, 'rgba(255,255,255,0)');
      sc.fillStyle = lg; sc.fillRect(0, 0, scratch.width, scratch.height);
      sc.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = fade * 0.55;
      ctx.drawImage(scratch, x0, y0);
    }
    ctx.restore();
  }

  function drawStatic(ctx, x, y, width, alpha = 1) {
    const [LW, LH] = layout.size;
    ctx.save(); ctx.globalAlpha = alpha; ctx.drawImage(img.full, x, y, width, LH * width / LW); ctx.restore();
  }
  return { load, reveal, drawStatic, get size() { return layout.size; } };
})();
