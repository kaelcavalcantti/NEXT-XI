// ============================================================================
//  STORYBOARD — fonte única do vídeo "Guia do site CELUB Lubrificantes"
//  Cada cena define: narração (texto falado), gravação real do site (passos),
//  motion graphics (destaques, zoom, rótulos) e textos na tela.
//  Para ajustar o vídeo, edite aqui e rode `scripts/build.sh` (ver README).
// ============================================================================
const SITE = 'https://celublubrificantes.com.br';

// Substituições: como a palavra é FALADA (TTS) -> como aparece na LEGENDA
const DISPLAY = [
  ['P S L 55', 'PSL55'],
  ['cinco W trinta', '5W-30'],
  ['celublubrificantes ponto com ponto br', 'celublubrificantes.com.br'],
];

// Passos de gravação (executados por scripts/capture.js no site real):
//  goto      : abre URL
//  shot      : captura um quadro estático (duração elástica, ajustada à narração)
//  scroll    : rola a página quadro a quadro (to: px absoluto | sel: elemento)
//  tap       : mostra o toque e clica no elemento real
//  type      : digita caractere por caractere (um quadro por caractere)
//  combo     : abre um campo de seleção do site, digita e escolhe a opção
//  fill      : preenche campo sem animação (dados fictícios)
// Opções de motion graphics em qualquer passo:
//  cue   : trecho da narração que dispara o passo (sincronia fala ↔ tela)
//  hl    : seletor a destacar (contorno laranja animado)
//  label : texto do rótulo (callout) junto ao destaque · labelAt: 'below' força abaixo
//  zoom  : { sel, scale } câmera aproxima o elemento | 'out' volta ao normal
const SCENES = [
  {
    id: 's01', kind: 'intro', chapter: null, title: 'Abertura',
    say: 'Se você é cliente da CELUB Lubrificantes, este vídeo é pra você!',
  },
  {
    id: 's02', kind: 'phone', chapter: 'Bem-vindo', title: 'O site da CELUB no seu celular',
    say: 'Em poucos minutos, vou te mostrar como usar o site da CELUB pelo celular: encontrar o óleo e o filtro certos pro seu veículo, montar seu pedido e agendar sua troca de óleo!',
    steps: [
      { do: 'goto', url: '/' },
      { do: 'shot', hl: 'header.site' },
      { do: 'scroll', to: 900, dur: 2.6, cue: 'encontrar o óleo' },
      { do: 'shot' },
      { do: 'scroll', to: 2350, dur: 2.4, cue: 'montar seu pedido' },
      { do: 'shot' },
    ],
  },
  {
    id: 's03', kind: 'phone', chapter: 'Navegação', title: 'Menu e atalhos',
    say: 'No topo do site, você tem o atendimento rápido pelo WhatsApp, a busca e o carrinho. Tocando no menu, aparecem todas as áreas: produtos, serviços, agendamento, sua conta, favoritos e boletos.',
    steps: [
      { do: 'goto', url: '/' },
      { do: 'shot', hl: 'a[href*="wa.me"] >> visible=true', label: 'WhatsApp', zoom: { sel: 'header.site', scale: 1.35 } },
      { do: 'shot', cue: 'a busca', hl: '#searchInput', label: 'Busca' },
      { do: 'shot', cue: 'e o carrinho', hl: '[aria-label="Abrir carrinho"]', label: 'Carrinho' },
      { do: 'tap', sel: '[aria-label="Abrir menu"]', cue: 'Tocando no menu', zoom: 'out', wait: 700 },
      { do: 'shot', cue: 'todas as áreas' },
      { do: 'scrollEl', el: 'aside.drawer.left.on, aside.drawer.left', by: 520, dur: 2.2, cue: 'sua conta' },
      { do: 'shot', hl: 'text=Meus Boletos', label: 'Sua área' },
    ],
  },
  {
    id: 's04', kind: 'phone', chapter: 'Busca', title: 'Busca inteligente',
    say: 'Já sabe o que procura? Digite na busca o código do filtro, a viscosidade do óleo, a marca ou até o modelo do carro. Por exemplo: P S L 55. Enquanto você digita, o site já sugere os produtos. É só tocar no resultado.',
    steps: [
      { do: 'goto', url: '/' },
      { do: 'tap', sel: '#searchInput', zoom: { sel: '#searchInput', scale: 1.3 }, wait: 300 },
      { do: 'shot' },
      { do: 'type', sel: '#searchInput', text: 'PSL55', cps: 4, cue: 'Por exemplo', wait: 900 },
      { do: 'shot', cue: 'já sugere', hl: '#suggest', label: 'Sugestões automáticas', labelAt: 'below', zoom: { sel: '#suggest', scale: 1.15 } },
      { do: 'tap', sel: '#suggest a >> nth=0', cue: 'tocar no resultado', zoom: 'out', wait: 1200 },
      { do: 'scroll', sel: 'h1', offset: -360, dur: 1.2 },
      { do: 'shot', hl: 'h1', label: 'Produto encontrado' },
    ],
  },
  {
    id: 's05', kind: 'phone', chapter: 'Por veículo', title: 'Encontre o produto certo',
    say: 'Agora, o recurso mais útil pra quem não sabe qual produto comprar: Encontre o produto certo. Na aba Serviços por veículo, escolha a montadora. No nosso exemplo, Volkswagen. Depois, o modelo: Gol. Em seguida, o motor. E, por último, o ano do veículo. Agora, é só tocar em Ver soluções.',
    steps: [
      { do: 'goto', url: '/' },
      { do: 'scroll', sel: '.finder', offset: -150, dur: 1.6 },
      { do: 'shot', cue: 'Encontre o produto certo', hl: '.finder .tabs', label: 'Serviços por veículo' },
      { do: 'combo', id: 'cbMt', type: 'Volks', cue: 'escolha a montadora' },
      { do: 'combo', id: 'cbMd', type: 'Gol', exact: 'Gol', cue: 'Depois, o modelo' },
      { do: 'combo', id: 'cbMo', type: 'MSI', pick: /1\.6 8V MSI 2019/i, cue: 'o motor' },
      { do: 'combo', id: 'cbAn', exact: '2020', cue: 'por último' },
            { do: 'tap', sel: '#btnVeic', cue: 'tocar em Ver soluções', zoom: 'out', wait: 1500 },
    ],
  },
  {
    id: 's06', kind: 'phone', chapter: 'Por veículo', title: 'Soluções para o seu veículo',
    say: 'Pronto! O site mostra os filtros indicados nos catálogos de aplicação Tecfil e WEGA para esse veículo, e, logo abaixo, os óleos para o motor. Daqui, você já pode consultar pelo WhatsApp ou agendar a troca. E, como o próprio site recomenda, confirme a especificação do óleo com a equipe da CELUB.',
    steps: [
      { do: 'continue' },
      { do: 'shot', hl: 'main h1, h1', label: 'Resultado do Gol' },
      { do: 'shot', cue: 'catálogos de aplicação', hl: 'text=/indicados nos catálogos/', zoom: { sel: 'text=/indicados nos catálogos/', scale: 1.35 } },
      { do: 'shot', cue: 'consultar pelo WhatsApp', zoom: 'out', hl: 'text=Consultar pelo WhatsApp >> visible=true', label: 'Consultar' },
      { do: 'shot', cue: 'agendar a troca', hl: 'text=Agendar troca de óleo >> visible=true', label: 'Agendar' },
      { do: 'scroll', by: 900, dur: 3.0, cue: 'confirme a especificação' },
      { do: 'shot' },
    ],
  },
  {
    id: 's07', kind: 'phone', chapter: 'Especificação', title: 'Óleo por especificação',
    say: 'Se você já sabe a especificação, use a segunda aba: óleo por especificação. Escolha a aplicação, a viscosidade e a base do óleo. Por exemplo: motor, cinco W trinta, sintético. Toque em Ver produtos, e aparecem os óleos que atendem a essa combinação.',
    steps: [
      { do: 'goto', url: '/' },
      { do: 'scroll', sel: '.finder', offset: -150, dur: 1.2 },
      { do: 'tap', sel: 'button[data-tab=spec]', wait: 400, hl: 'button[data-tab=spec]', label: 'Óleo por especificação' },
      { do: 'shot' },
      { do: 'combo', id: 'cbTp', exact: 'Motor', cue: 'Por exemplo' },
      { do: 'combo', id: 'cbVs', exact: '5W-30' },
      { do: 'combo', id: 'cbBs', exact: 'Sintético' },
      { do: 'tap', sel: '#btnSpec', cue: 'Toque em Ver produtos', wait: 1400 },
      { do: 'shot', cue: 'aparecem os óleos', hl: 'main h1, h1', label: 'Óleos compatíveis' },
      { do: 'scroll', by: 700, dur: 2.4 },
      { do: 'shot' },
    ],
  },
  {
    id: 's08', kind: 'phone', chapter: 'Catálogo', title: 'Categorias e filtros',
    say: 'Prefere navegar pelo catálogo? Os produtos ficam organizados em óleos lubrificantes, filtros automotivos e óleo de câmbio automático. Em cada lista, o botão Filtros refina os resultados por tipo, segmento, montadora e outros critérios.',
    steps: [
      { do: 'goto', url: '/categoria/filtros' },
      { do: 'shot', hl: 'main h1, h1', label: 'Filtros Automotivos' },
      { do: 'scroll', by: 600, dur: 2.2, cue: 'filtros automotivos' },
      { do: 'shot' },
      { do: 'scroll', to: 0, dur: 1.0 },
      { do: 'tap', sel: 'button:has-text("Filtros") >> visible=true', cue: 'o botão Filtros', wait: 800 },
      { do: 'shot', hl: 'text=TIPO >> visible=true', label: 'Refine por tipo' },
      { do: 'tap', sel: 'aside.drawer.on label:has-text("Filtro de óleo")', cue: 'segmento', wait: 300 },
      { do: 'tap', sel: '#fltApply', cue: 'outros critérios', wait: 1300 },
      { do: 'shot', hl: 'text=/\\d+ - \\d+ de \\d+ produtos/ >> visible=true', label: 'Lista refinada' },
    ],
  },
  {
    id: 's09', kind: 'phone', chapter: 'Produto', title: 'Página do produto',
    say: 'Na página do produto, você vê a marca, a categoria e as especificações técnicas, como viscosidade, classificação e volume. Os preços são sob consulta: toque em Consultar pelo WhatsApp, e a conversa já abre com o nome do produto, pra equipe da CELUB informar o valor e a disponibilidade.',
    steps: [
      { do: 'goto', url: '/produto/petronas-selenia-perform-5w-30-api-sp' },
      { do: 'scroll', sel: 'h1', offset: -330, dur: 1.0 },
      { do: 'shot', hl: 'h1', label: 'Marca e categoria' },
      { do: 'scroll', sel: 'text=ESPECIFICAÇÕES', offset: -120, dur: 2.4, cue: 'especificações técnicas' },
      { do: 'shot', hl: 'table, .specs, dl', label: 'Especificações', zoom: { sel: 'table, .specs, dl', scale: 1.25 } },
      { do: 'scroll', to: 0, dur: 1.6, cue: 'Os preços', zoom: 'out' },
      { do: 'shot', hl: 'text=Preço sob consulta >> visible=true', label: 'Preço sob consulta' },
      { do: 'shot', cue: 'Consultar pelo WhatsApp', hl: 'a:has-text("Consultar pelo WhatsApp") >> visible=true', label: 'Mensagem pronta', zoom: { sel: 'a:has-text("Consultar pelo WhatsApp") >> visible=true', scale: 1.25 } },
    ],
  },
  {
    id: 's10', kind: 'phone', chapter: 'Favoritos', title: 'Salve para depois',
    say: 'Gostou de um produto e quer ver depois? Toque no coração para salvar! Ele fica guardado neste aparelho, em Meus Favoritos.',
    steps: [
      { do: 'goto', url: '/categoria/oleos-lubrificantes' },
      { do: 'scroll', sel: '[aria-label^="Favoritar"] >> visible=true', offset: -260, dur: 1.4 },
      { do: 'tap', sel: '[aria-label^="Favoritar"] >> visible=true', cue: 'Toque no coração', wait: 600, zoom: { sel: '.card, .pcard, article >> visible=true', scale: 1.4 } },
      { do: 'shot', hl: '[aria-label^="Favoritar"] >> visible=true', label: 'Salvo!' },
      { do: 'goto', url: '/favoritos', cue: 'Meus Favoritos', zoom: 'out' },
      { do: 'shot', hl: 'main h1, h1', label: 'Meus Favoritos' },
    ],
  },
  {
    id: 's11', kind: 'phone', chapter: 'Pedido', title: 'Carrinho e pedido',
    say: 'Pra montar um pedido, toque em Adicionar ao carrinho. No carrinho, você ajusta a quantidade e pode informar um código de desconto, se tiver. Depois, toque em Finalizar compra, preencha seu nome e telefone, e o pedido é enviado pelo WhatsApp com a lista de produtos. A equipe da CELUB confirma com você os valores, a disponibilidade e a forma de pagamento.',
    steps: [
      { do: 'goto', url: '/produto/petronas-selenia-perform-5w-30-api-sp', fresh: true },
      { do: 'shot', hl: 'button:has-text("Adicionar ao carrinho") >> visible=true', label: 'Adicionar' },
      { do: 'tap', sel: 'button:has-text("Adicionar ao carrinho") >> visible=true', cue: 'Adicionar ao carrinho', wait: 2600 },
      { do: 'shot', cue: 'No carrinho' },
      { do: 'tap', sel: '#cart [aria-label="Aumentar quantidade"]', cue: 'ajusta a quantidade', wait: 400, zoom: { sel: '#cart .ci', scale: 1.3 } },
      { do: 'shot', cue: 'código de desconto', hl: '#cart .coupon', label: 'Cupom', zoom: 'out' },
      { do: 'tap', sel: '#goCheckout', cue: 'Finalizar compra', wait: 1200 },
      { do: 'shot' },
      { do: 'tap', sel: 'input[name=nome]', cue: 'preencha seu nome' },
      { do: 'type', sel: 'input[name=nome]', text: 'Cliente Exemplo', cps: 20 },
      { do: 'type', sel: 'input[name=tel]', text: '(63) 90000-0000', cps: 26 },
      { do: 'scroll', sel: 'text=Enviar pedido pelo WhatsApp >> visible=true', offset: -420, dur: 1.4, cue: 'enviado pelo WhatsApp' },
      { do: 'shot', hl: 'text=Enviar pedido pelo WhatsApp >> visible=true', label: 'Pedido via WhatsApp' },
      { do: 'shot', cue: 'A equipe da CELUB confirma', hl: 'text=/Resumo do pedido/ >> visible=true', label: 'Resumo do pedido' },
    ],
  },
  {
    id: 's12', kind: 'phone', chapter: 'Agendamento', title: 'Agende sua troca de óleo',
    say: 'Hora da troca de óleo? Use o Agendamento online. Informe seu nome e WhatsApp, e escolha a data e o horário. Os horários seguem o funcionamento da loja: de segunda a sexta, das oito às dezoito, e sábado, das oito ao meio-dia.',
    steps: [
      { do: 'goto', url: '/agendamento', fresh: true },
      { do: 'shot', hl: 'main h1, h1', label: 'Agendamento online' },
      { do: 'scroll', sel: 'input[name=nome]', offset: -200, dur: 1.4, cue: 'Informe seu nome' },
      { do: 'fill', sel: 'input[name=nome]', text: 'Cliente Exemplo' },
      { do: 'fill', sel: 'input[name=tel]', text: '(63) 90000-0000' },
      { do: 'shot' },
      { do: 'fill', sel: 'input[name=data]', text: '2026-12-07', cue: 'a data e o horário' },
      { do: 'selectOpt', sel: 'select[name=hora]', value: '09:00' },
      { do: 'shot', hl: 'select[name=hora]', label: 'Horários disponíveis', zoom: { sel: 'select[name=hora]', scale: 1.3 } },
      { do: 'shot', cue: 'Os horários seguem', hl: 'text=/Atendimento: segunda a sexta/', label: 'Seg–Sex 8h–18h · Sáb 8h–12h' },
    ],
  },
  {
    id: 's13', kind: 'phone', chapter: 'Agendamento', title: 'Veículo, serviço e produtos',
    say: 'Em seguida, informe o modelo, o ano e a placa do veículo, escolha o serviço e, se quiser, já selecione o óleo e o filtro. Ao tocar em Agendar pelo WhatsApp, a mensagem chega à CELUB com todas as informações, e a equipe confirma a disponibilidade.',
    steps: [
      { do: 'continue' },
      { do: 'scroll', sel: 'input[name=veic]', offset: -180, dur: 1.4, zoom: 'out' },
      { do: 'type', sel: 'input[name=veic]', text: 'VW Gol 1.6', cps: 16 },
      { do: 'fill', sel: 'input[name=ano]', text: '2020', cue: 'o ano' },
      { do: 'fill', sel: 'input[name=placa]', text: 'ABC1D23' },
      { do: 'selectOpt', sel: 'select[name=serv]', label: 'Troca de óleo do motor e filtros', cue: 'escolha o serviço' },
      { do: 'shot', hl: 'select[name=serv]', label: 'Serviço' },
      { do: 'scroll', sel: 'input[placeholder="Digite para buscar o óleo"]', offset: -260, dur: 0.8, cue: 'selecione o óleo' },
      { do: 'tap', sel: 'input[placeholder="Digite para buscar o óleo"]' },
      { do: 'type', sel: 'input[placeholder="Digite para buscar o óleo"]', text: 'Selenia', cps: 18, wait: 600 },
      { do: 'tap', sel: 'text=Petronas Selenia Perform 5W-30 API SP >> visible=true', wait: 500 },
      { do: 'shot', hl: 'input[placeholder="Digite para buscar o óleo"]', label: 'Óleo selecionado' },
      { do: 'scroll', sel: 'text=/^\\s*agendar pelo whatsapp\\s*$/i >> nth=-1', offset: -520, dur: 1.2, cue: 'Ao tocar' },
      { do: 'shot', hl: 'text=/^\\s*agendar pelo whatsapp\\s*$/i >> nth=-1', label: 'Envia tudo pelo WhatsApp', zoom: { sel: 'text=/^\\s*agendar pelo whatsapp\\s*$/i >> nth=-1', scale: 1.25 } },
    ],
  },
  {
    id: 's14', kind: 'phone', chapter: 'Sua conta', title: 'Conta CELUB',
    say: 'Se preferir, crie sua conta CELUB. Com ela, seus dados são preenchidos automaticamente no agendamento, e você guarda o seu histórico. Mas atenção: dá pra agendar também sem conta.',
    steps: [
      { do: 'goto', url: '/minha-conta' },
      { do: 'shot', hl: 'main h1, h1', label: 'Entrar' },
      { do: 'tap', sel: 'text=Criar uma conta', cue: 'crie sua conta', wait: 1000 },
      { do: 'shot', cue: 'preenchidos automaticamente', hl: 'text=/Cadastre-se para agendar/', label: 'Agende mais rápido' },
      { do: 'scroll', by: 450, dur: 1.6, cue: 'histórico' },
      { do: 'shot' },
    ],
  },
  {
    id: 's15', kind: 'phone', chapter: 'Suporte', title: 'Boletos, dúvidas e contato',
    say: 'Precisa da segunda via de um boleto? Em Meus Boletos, você solicita direto pelo WhatsApp. E nas Perguntas frequentes e em Contato, você encontra respostas rápidas, o endereço da loja e o horário de atendimento.',
    steps: [
      { do: 'goto', url: '/boletos' },
      { do: 'shot', hl: 'text=Solicitar segunda via pelo WhatsApp >> visible=true', label: 'Segunda via' },
      { do: 'goto', url: '/perguntas-frequentes', cue: 'Perguntas frequentes' },
      { do: 'tap', sel: 'button:has-text("Como saber qual óleo é indicado")', wait: 600 },
      { do: 'shot', hl: 'button:has-text("Como saber qual óleo é indicado")', label: 'Respostas rápidas' },
      { do: 'goto', url: '/contato', cue: 'em Contato' },
      { do: 'scroll', sel: 'text=Segunda a sexta-feira >> visible=true', offset: -420, dur: 1.4, cue: 'o endereço' },
      { do: 'shot', hl: 'text=Segunda a sexta-feira >> visible=true', label: 'Horário de atendimento' },
    ],
  },
  {
    id: 's16', kind: 'outro', chapter: null, title: 'Encerramento',
    say: 'Agora é com você! Acesse celublubrificantes ponto com ponto br, encontre o produto certo e marque já a sua próxima troca de óleo. CELUB Lubrificantes: potência e proteção pro seu motor!',
  },
];

module.exports = { SITE, SCENES, DISPLAY };
