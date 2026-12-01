// Gera docs/02-roteiro.md e docs/03-storyboard.md a partir do storyboard + timeline
// (a documentação nunca fica dessincronizada do vídeo).
const fs = require('fs');
const path = require('path');
const { SCENES } = require('../project/storyboard.js');
const ROOT = path.join(__dirname, '..');
const TL = JSON.parse(fs.readFileSync(path.join(ROOT, 'project', 'timeline.json')));
const mmss = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;

const STRUCT = {
  s01: 'Abertura + gancho', s02: 'Apresentação da plataforma · contexto para clientes CELUB', s03: 'Navegação',
  s04: 'Funcionalidade: busca', s05: 'Funcionalidade: busca por veículo', s06: 'Resultado + limitação (confirmar especificação)',
  s07: 'Funcionalidade: óleo por especificação', s08: 'Catálogo e filtros', s09: 'Página do produto (preço sob consulta)',
  s10: 'Favoritos', s11: 'Fluxo de pedido (carrinho → WhatsApp)', s12: 'Fluxo de agendamento (1/2)', s13: 'Fluxo de agendamento (2/2)',
  s14: 'Conta (recurso opcional)', s15: 'Suporte: boletos, FAQ, contato', s16: 'Conclusão + chamada para ação',
};

let r = `# Roteiro — CELUB Lubrificantes · Guia do site para clientes\n\n`;
r += `Formato: vertical 9:16 · 1080×1920 · 30 fps · duração ${mmss(TL.duration)} · narração masculina pt-BR (Microsoft Neural "Antonio", +8%)\n\n`;
r += `Público: clientes da CELUB Lubrificantes (Araguaína-TO). Todas as funcionalidades citadas foram verificadas no site real em 01/12/2026 (ver docs/01-inventario-funcionalidades.md).\n\n`;
for (const s of TL.scenes) {
  const sc = SCENES.find(x => x.id === s.id);
  r += `## ${s.id.toUpperCase()} · ${s.title}  \`${mmss(s.start)} – ${mmss(s.start + s.dur)}\`\n`;
  r += `*${STRUCT[s.id] || ''}*\n\n> ${sc.say}\n\n`;
}
fs.writeFileSync(path.join(ROOT, 'docs', '02-roteiro.md'), r);

const desc = st => {
  const m = { goto: `abre \`${st.url}\``, shot: 'quadro da interface', scroll: 'rolagem real quadro a quadro', scrollEl: 'rolagem do menu',
    tap: `toque em \`${st.sel}\``, type: `digita “${st.text}”`, combo: `seleciona em \`#${st.id}\`${st.type ? ` (digita “${st.type}”)` : ''}`,
    fill: `preenche “${st.text}”`, selectOpt: `escolhe “${st.label || st.value}”`, continue: 'continua a página da cena anterior' };
  return m[st.do] || st.do;
};
let b = `# Storyboard — execução\n\nGerado de \`project/storyboard.js\` + \`project/timeline.json\`. Tempos absolutos no vídeo final.\n\n`;
b += `**Identidade CELUB em todas as cenas:** fundo no gradiente azul da logo com linhas de fluxo; laranja da chama para destaques, rótulos, progresso e palavra falada; títulos em Saira 800; logo oficial só na abertura e no encerramento (sem redesenho).\n\n`;
b += `**Música:** trilha original sintetizada (Ré maior, 100 BPM), batida leve só durante o tutorial, ducking automático sob a voz. **Legenda:** queimada, Saira 700 54 px, palavra falada em laranja, + SRT separado.\n\n`;
for (const s of TL.scenes) {
  const sc = SCENES.find(x => x.id === s.id);
  b += `---\n\n### ${s.id.toUpperCase()} — ${s.title}\n\n`;
  b += `| Campo | Conteúdo |\n|---|---|\n`;
  b += `| Tempo | ${mmss(s.start)} → ${mmss(s.start + s.dur)} (${s.dur.toFixed(1)} s) |\n`;
  b += `| Funcionalidade | ${STRUCT[s.id] || ''} |\n`;
  b += `| Texto na tela | ${s.kind === 'phone' ? `Capítulo “${String(s.chapterIndex + 1).padStart(2, '0')} / ${s.chapter.toUpperCase()}” + título “${s.title}”` : s.kind === 'intro' ? 'Logo animada + “GUIA DO SITE PARA CLIENTES”' : 'Logo + site, WhatsApp, endereço, horário + slogan “Potência e proteção pro seu motor.”'} |\n`;
  if (sc.steps) {
    const acts = sc.steps.map(st => `${desc(st)}${st.cue ? ` ⟵ fala “${st.cue}”` : ''}`).join('<br>');
    b += `| Captura real / ação | ${acts} |\n`;
    const mg = sc.steps.filter(st => st.hl || st.label || st.zoom).map(st => [st.label ? `rótulo “${st.label}”` : st.hl ? 'contorno animado' : null, st.zoom ? (st.zoom === 'out' ? 'zoom volta' : `zoom ×${st.zoom.scale} em \`${st.zoom.sel}\``) : null].filter(Boolean).join(' + ')).join('<br>');
    b += `| Motion graphics / zoom | ${mg || '—'} · indicador de toque nos toques |\n`;
    b += `| Transição de entrada | ${s.continues ? 'continuidade (mesma página)' : s.id === 's02' ? 'celular sobe com escala (0,95 s)' : 'push de navegação (0,42 s) + troca animada do título'} |\n`;
  } else {
    b += `| Motion graphics | ${s.kind === 'intro' ? 'chama sobe (ease-out-back) → “CELUB” revelado por máscara → “Lubrificantes” sobe → feixe de luz' : 'celular sai (escala/fade) → logo revelada → informações em cascata → slogan sincronizado à fala'} |\n`;
  }
  b += `| Efeitos sonoros | ${s.kind === 'intro' ? 'riser + impacto + brilho' : s.kind === 'outro' ? 'whoosh + impacto + brilho' : (s.continues ? '' : 'whoosh · ') + 'clique em cada toque · pop em cada rótulo'} |\n`;
  b += `| Narração | ${sc.say} |\n\n`;
}
fs.writeFileSync(path.join(ROOT, 'docs', '03-storyboard.md'), b);
console.log('docs ok');
