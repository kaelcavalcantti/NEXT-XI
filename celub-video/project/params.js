// ============================================================================
//  PARÂMETROS GLOBAIS DO VÍDEO — ajuste aqui ritmo, cores, zoom, legendas.
//  (lido pelo build_timeline.js e pelo compositor em motion/)
// ============================================================================
const params = {
  fps: 30, W: 1080, H: 1920,

  // Identidade visual CELUB (cores extraídas da logo oficial)
  brand: {
    blueLight: '#2F7FD0',   // topo claro do gradiente da logo
    blue: '#1F4FC4',        // azul principal
    blueDeep: '#0B2470',
    navy: '#06123F',        // base escura
    orange: '#F39A2D',      // laranja da chama / "Lubrificantes"
    orangeDeep: '#E07B0C',
    white: '#FFFFFF',
  },

  // Sincronia narração ↔ tela (segundos)
  sync: { lead: 0.45, tail: 0.85, anticipate: -0.22 },
  intro: { voiceDelay: 1.6, minDur: 6.2 },
  outro: { hold: 2.6 },

  // Telefone (posição/tamanho da interface real na tela vertical)
  phone: { x: 190, y: 262, screenW: 700, bezel: 14, radius: 58 },

  // Câmera dentro da tela do site
  camera: { transition: 0.75 },     // duração do zoom (s)
  highlight: { draw: 0.4, stroke: 6, pad: 8, radius: 16 },
  tap: { size: 86 },
  crossfade: 0.18,
  push: 0.42,                        // transição "navegação" entre páginas

  // Durações das micro-ações gravadas (s). key = multiplicador da velocidade de digitação
  timing: { tap: 0.42, comboOpen: 0.3, typed: 0.22, key: 0.85 },

  // Legendas
  captions: { maxChars: 34, fontSize: 54, y: 1752, highlight: '#F39A2D' },

  // Títulos
  title: { y: 96, maxWidth: 940, size: 64 },
};
if (typeof module !== 'undefined') module.exports = params;
if (typeof window !== 'undefined') window.PARAMS = params;
