// Motion graphics sobre a interface real: destaque animado, toque, rótulo (callout).
const Overlays = (() => {
  const B = PARAMS.brand, HL = PARAMS.highlight;

  function perimeter(w, h, r) { return 2 * (w + h - 4 * r) + 2 * Math.PI * r; }

  // contorno laranja que se "desenha" em volta do elemento real
  function highlight(ctx, r, u, uEnd) {
    const p = A.ease.outCubic(A.prog(u, 0, HL.draw));
    const out = A.clamp(uEnd / 0.18);           // some nos últimos 0.18 s
    if (p <= 0 || out <= 0) return;
    const pad = HL.pad, x = r.x - pad, y = r.y - pad, w = r.w + 2 * pad, h = r.h + 2 * pad;
    const rad = Math.min(HL.radius, h / 2);
    const pulse = 1 + 0.035 * Math.sin(A.prog(u, HL.draw, 0.5) * Math.PI);
    ctx.save();
    ctx.globalAlpha = out;
    ctx.translate(x + w / 2, y + h / 2); ctx.scale(pulse, pulse); ctx.translate(-(x + w / 2), -(y + h / 2));
    A.roundRect(ctx, x, y, w, h, rad);
    ctx.fillStyle = A.hexA(B.orange, 0.10 * p); ctx.fill();
    const L = perimeter(w, h, rad);
    ctx.setLineDash([L * p, L]);
    ctx.lineDashOffset = 0;
    ctx.shadowColor = A.hexA(B.orange, 0.85); ctx.shadowBlur = 22;
    ctx.lineWidth = HL.stroke; ctx.strokeStyle = B.orange; ctx.stroke();
    ctx.restore();
  }

  // indicador de toque: dedo + onda
  function tap(ctx, x, y, u) {
    if (u < 0 || u > 0.95) return;
    const S = PARAMS.tap.size / 2;
    ctx.save();
    const press = u < 0.16 ? A.lerp(1.35, 0.92, A.ease.outCubic(u / 0.16)) : A.lerp(0.92, 1, A.ease.outCubic(A.prog(u, 0.16, 0.2)));
    const a = u < 0.08 ? u / 0.08 : 1 - A.prog(u, 0.6, 0.35);
    ctx.globalAlpha = a;
    ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 16;
    ctx.beginPath(); ctx.arc(x, y, S * 0.72 * press, 0, 6.283);
    ctx.fillStyle = 'rgba(255,255,255,0.82)'; ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 4; ctx.strokeStyle = B.navy; ctx.globalAlpha = a * 0.5; ctx.stroke();
    // onda
    const w = A.prog(u, 0.14, 0.6);
    if (w > 0 && w < 1) {
      ctx.globalAlpha = (1 - w) * 0.9;
      ctx.beginPath(); ctx.arc(x, y, S * A.lerp(0.75, 2.1, A.ease.outCubic(w)), 0, 6.283);
      ctx.lineWidth = 6; ctx.strokeStyle = B.orange; ctx.stroke();
    }
    ctx.restore();
  }

  // rótulo explicativo junto ao destaque
  function label(ctx, text, r, u, uEnd, bounds, at) {
    const p = A.prog(u, 0.12, 0.38);
    const out = A.clamp(uEnd / 0.18);
    if (p <= 0 || out <= 0) return;
    ctx.save();
    ctx.font = '700 34px Saira';
    const tw = ctx.measureText(text).width;
    const pw = tw + 44, ph = 62;
    const cx = A.clamp(r.x + r.w / 2, bounds.x + pw / 2 + 14, bounds.x + bounds.w - pw / 2 - 14);
    const above = at === 'below' ? false : r.y - HL.pad - 26 - ph > bounds.y + 12;
    const py = above ? r.y - HL.pad - 22 - ph : r.y + r.h + HL.pad + 22;
    const s = A.lerp(0.55, 1, A.ease.outBack(p));
    ctx.globalAlpha = out * A.clamp(p * 2);
    ctx.translate(cx, py + ph / 2); ctx.scale(s, s); ctx.translate(-cx, -(py + ph / 2));
    ctx.shadowColor = 'rgba(0,10,40,0.45)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
    A.roundRect(ctx, cx - pw / 2, py, pw, ph, ph / 2);
    ctx.fillStyle = B.orange; ctx.fill();
    ctx.shadowColor = 'transparent';
    // ponteiro
    const tx = A.clamp(r.x + r.w / 2, cx - pw / 2 + 30, cx + pw / 2 - 30);
    ctx.beginPath();
    if (above) { ctx.moveTo(tx - 13, py + ph - 1); ctx.lineTo(tx + 13, py + ph - 1); ctx.lineTo(tx, py + ph + 14); }
    else { ctx.moveTo(tx - 13, py + 1); ctx.lineTo(tx + 13, py + 1); ctx.lineTo(tx, py - 14); }
    ctx.fill();
    ctx.fillStyle = B.navy; ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
    ctx.fillText(text, cx, py + ph / 2 + 2);
    ctx.restore();
  }
  return { highlight, tap, label };
})();
