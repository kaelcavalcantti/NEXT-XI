// Fundo CELUB: gradiente azul da logo + brilhos suaves + linhas de "fluxo" (curvas da chama).
const Background = (() => {
  const B = PARAMS.brand, W = PARAMS.W, H = PARAMS.H;
  const r = A.rng(20261201);
  // curvas de fluxo geradas uma única vez com semente fixa
  const flows = Array.from({ length: 7 }, (_, i) => ({
    y0: 200 + r() * 1500, amp: 120 + r() * 260, freq: 0.6 + r() * 0.8, phase: r() * 6.28,
    speed: 0.05 + r() * 0.08, width: 1.5 + r() * 2.5, alpha: 0.05 + r() * 0.07, orange: i % 3 === 0,
  }));
  const dust = Array.from({ length: 34 }, () => ({ x: r() * W, y: r() * H, s: 1 + r() * 2.6, v: 6 + r() * 16, a: 0.08 + r() * 0.22, ph: r() * 6.28 }));

  function draw(ctx, t, opts = {}) {
    const g = ctx.createLinearGradient(0, 0, W * 0.55, H);
    g.addColorStop(0, '#3A8DD2'); g.addColorStop(0.28, '#2A63D6'); g.addColorStop(0.58, '#173FA6'); g.addColorStop(1, '#06143F');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    // brilhos que "respiram" lentamente
    const glow = (x, y, rad, col) => { const rg = ctx.createRadialGradient(x, y, 0, x, y, rad); rg.addColorStop(0, col); rg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = rg; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2); };
    ctx.globalCompositeOperation = 'lighter';
    glow(220 + 80 * Math.sin(t * 0.17), 260 + 60 * Math.cos(t * 0.13), 760, 'rgba(110,190,255,0.20)');
    glow(900 + 70 * Math.cos(t * 0.11), 1450 + 90 * Math.sin(t * 0.15), 720, A.hexA(B.orange, 0.10 + (opts.warm || 0)));
    ctx.globalCompositeOperation = 'source-over';

    // linhas de fluxo (evocam o óleo/chama da marca)
    ctx.lineCap = 'round';
    for (const f of flows) {
      ctx.beginPath();
      for (let x = -40; x <= W + 40; x += 24) {
        const y = f.y0 + f.amp * Math.sin(x / W * Math.PI * f.freq + f.phase + t * f.speed * 2) + 40 * Math.sin(x / 170 + t * 0.4 + f.phase);
        x === -40 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.strokeStyle = f.orange ? A.hexA(B.orange, f.alpha * 0.9) : `rgba(255,255,255,${f.alpha})`;
      ctx.lineWidth = f.width; ctx.stroke();
    }
    // partículas sutis subindo
    for (const d of dust) {
      const y = ((d.y - t * d.v) % H + H) % H;
      ctx.fillStyle = `rgba(255,255,255,${d.a * (0.6 + 0.4 * Math.sin(t * 1.3 + d.ph))})`;
      ctx.beginPath(); ctx.arc(d.x + 8 * Math.sin(t * 0.5 + d.ph), y, d.s, 0, 6.283); ctx.fill();
    }
    // vinheta
    const v = ctx.createRadialGradient(W / 2, H * 0.45, H * 0.25, W / 2, H * 0.5, H * 0.75);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(2,8,30,0.55)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  }
  return { draw };
})();
