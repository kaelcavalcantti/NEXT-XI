# Storyboard — execução

Gerado de `project/storyboard.js` + `project/timeline.json`. Tempos absolutos no vídeo final.

**Identidade CELUB em todas as cenas:** fundo no gradiente azul da logo com linhas de fluxo; laranja da chama para destaques, rótulos, progresso e palavra falada; títulos em Saira 800; logo oficial só na abertura e no encerramento (sem redesenho).

**Música:** trilha original sintetizada (Ré maior, 100 BPM), batida leve só durante o tutorial, ducking automático sob a voz. **Legenda:** queimada, Saira 700 54 px, palavra falada em laranja, + SRT separado.

---

### S01 — Abertura

| Campo | Conteúdo |
|---|---|
| Tempo | 0:00.0 → 0:06.9 (6.9 s) |
| Funcionalidade | Abertura + gancho |
| Texto na tela | Logo animada + “GUIA DO SITE PARA CLIENTES” |
| Motion graphics | chama sobe (ease-out-back) → “CELUB” revelado por máscara → “Lubrificantes” sobe → feixe de luz |
| Efeitos sonoros | riser + impacto + brilho |
| Narração | Se você é cliente da CELUB Lubrificantes, este vídeo é pra você. |

---

### S02 — O site da CELUB no seu celular

| Campo | Conteúdo |
|---|---|
| Tempo | 0:06.9 → 0:18.3 (11.4 s) |
| Funcionalidade | Apresentação da plataforma · contexto para clientes CELUB |
| Texto na tela | Capítulo “01 / BEM-VINDO” + título “O site da CELUB no seu celular” |
| Captura real / ação | abre `/`<br>quadro da interface<br>rolagem real quadro a quadro ⟵ fala “encontrar o óleo”<br>quadro da interface<br>rolagem real quadro a quadro ⟵ fala “montar seu pedido”<br>quadro da interface |
| Motion graphics / zoom | contorno animado · indicador de toque nos toques |
| Transição de entrada | celular sobe com escala (0,95 s) |
| Efeitos sonoros | whoosh · clique em cada toque · pop em cada rótulo |
| Narração | Em poucos minutos, vou te mostrar como usar o site da CELUB pelo celular: encontrar o óleo e o filtro certos pro seu veículo, montar seu pedido e agendar sua troca de óleo. |

---

### S03 — Menu e atalhos

| Campo | Conteúdo |
|---|---|
| Tempo | 0:18.3 → 0:33.8 (15.5 s) |
| Funcionalidade | Navegação |
| Texto na tela | Capítulo “02 / NAVEGAÇÃO” + título “Menu e atalhos” |
| Captura real / ação | abre `/`<br>quadro da interface<br>quadro da interface ⟵ fala “a busca”<br>quadro da interface ⟵ fala “e o carrinho”<br>toque em `[aria-label="Abrir menu"]` ⟵ fala “Tocando no menu”<br>quadro da interface ⟵ fala “todas as áreas”<br>rolagem do menu ⟵ fala “sua conta”<br>quadro da interface |
| Motion graphics / zoom | rótulo “WhatsApp” + zoom ×1.35 em `header.site`<br>rótulo “Busca”<br>rótulo “Carrinho”<br>zoom volta<br>rótulo “Sua área” · indicador de toque nos toques |
| Transição de entrada | push de navegação (0,42 s) + troca animada do título |
| Efeitos sonoros | whoosh · clique em cada toque · pop em cada rótulo |
| Narração | No topo do site, você tem o atendimento rápido pelo WhatsApp, a busca e o carrinho. Tocando no menu, aparecem todas as áreas: produtos, serviços, agendamento, sua conta, favoritos e boletos. |

---

### S04 — Busca inteligente

| Campo | Conteúdo |
|---|---|
| Tempo | 0:33.8 → 0:52.5 (18.7 s) |
| Funcionalidade | Funcionalidade: busca |
| Texto na tela | Capítulo “03 / BUSCA” + título “Busca inteligente” |
| Captura real / ação | abre `/`<br>toque em `#searchInput`<br>quadro da interface<br>digita “PSL55” ⟵ fala “Por exemplo”<br>quadro da interface ⟵ fala “já sugere”<br>toque em `#suggest a >> nth=0` ⟵ fala “tocar no resultado”<br>rolagem real quadro a quadro<br>quadro da interface |
| Motion graphics / zoom | zoom ×1.3 em `#searchInput`<br>rótulo “Sugestões automáticas” + zoom ×1.15 em `#suggest`<br>zoom volta<br>rótulo “Produto encontrado” · indicador de toque nos toques |
| Transição de entrada | push de navegação (0,42 s) + troca animada do título |
| Efeitos sonoros | whoosh · clique em cada toque · pop em cada rótulo |
| Narração | Já sabe o que procura? Digite na busca o código do filtro, a viscosidade do óleo, a marca ou até o modelo do carro. Por exemplo: P S L 55. Enquanto você digita, o site já sugere os produtos. É só tocar no resultado. |

---

### S05 — Encontre o produto certo

| Campo | Conteúdo |
|---|---|
| Tempo | 0:52.5 → 1:17.0 (24.5 s) |
| Funcionalidade | Funcionalidade: busca por veículo |
| Texto na tela | Capítulo “04 / POR VEÍCULO” + título “Encontre o produto certo” |
| Captura real / ação | abre `/`<br>rolagem real quadro a quadro<br>quadro da interface ⟵ fala “Encontre o produto certo”<br>seleciona em `#cbMt` (digita “Volks”) ⟵ fala “escolha a montadora”<br>seleciona em `#cbMd` (digita “Gol”) ⟵ fala “Depois, o modelo”<br>seleciona em `#cbMo` (digita “MSI”) ⟵ fala “o motor”<br>seleciona em `#cbAn` ⟵ fala “por último”<br>toque em `#btnVeic` ⟵ fala “tocar em Ver soluções” |
| Motion graphics / zoom | rótulo “Serviços por veículo”<br>zoom volta · indicador de toque nos toques |
| Transição de entrada | push de navegação (0,42 s) + troca animada do título |
| Efeitos sonoros | whoosh · clique em cada toque · pop em cada rótulo |
| Narração | Agora, o recurso mais útil pra quem não sabe qual produto comprar: Encontre o produto certo. Na aba Serviços por veículo, escolha a montadora. No nosso exemplo, Volkswagen. Depois, o modelo: Gol. Em seguida, o motor. E, por último, o ano do veículo. Agora, é só tocar em Ver soluções. |

---

### S06 — Soluções para o seu veículo

| Campo | Conteúdo |
|---|---|
| Tempo | 1:17.0 → 1:38.1 (21.1 s) |
| Funcionalidade | Resultado + limitação (confirmar especificação) |
| Texto na tela | Capítulo “04 / POR VEÍCULO” + título “Soluções para o seu veículo” |
| Captura real / ação | continua a página da cena anterior<br>quadro da interface<br>quadro da interface ⟵ fala “catálogos de aplicação”<br>quadro da interface ⟵ fala “consultar pelo WhatsApp”<br>quadro da interface ⟵ fala “agendar a troca”<br>rolagem real quadro a quadro ⟵ fala “confirme a especificação”<br>quadro da interface |
| Motion graphics / zoom | rótulo “Resultado do Gol”<br>contorno animado + zoom ×1.35 em `text=/indicados nos catálogos/`<br>rótulo “Consultar” + zoom volta<br>rótulo “Agendar” · indicador de toque nos toques |
| Transição de entrada | continuidade (mesma página) |
| Efeitos sonoros | clique em cada toque · pop em cada rótulo |
| Narração | Pronto. O site mostra os filtros indicados nos catálogos de aplicação Tecfil e WEGA para esse veículo, e, logo abaixo, os óleos para o motor. Daqui, você já pode consultar pelo WhatsApp ou agendar a troca. E, como o próprio site recomenda, confirme a especificação do óleo com a equipe da CELUB. |

---

### S07 — Óleo por especificação

| Campo | Conteúdo |
|---|---|
| Tempo | 1:38.1 → 1:57.4 (19.3 s) |
| Funcionalidade | Funcionalidade: óleo por especificação |
| Texto na tela | Capítulo “05 / ESPECIFICAÇÃO” + título “Óleo por especificação” |
| Captura real / ação | abre `/`<br>rolagem real quadro a quadro<br>toque em `button[data-tab=spec]`<br>quadro da interface<br>seleciona em `#cbTp` ⟵ fala “Por exemplo”<br>seleciona em `#cbVs`<br>seleciona em `#cbBs`<br>toque em `#btnSpec` ⟵ fala “Toque em Ver produtos”<br>quadro da interface ⟵ fala “aparecem os óleos”<br>rolagem real quadro a quadro<br>quadro da interface |
| Motion graphics / zoom | rótulo “Óleo por especificação”<br>rótulo “Óleos compatíveis” · indicador de toque nos toques |
| Transição de entrada | push de navegação (0,42 s) + troca animada do título |
| Efeitos sonoros | whoosh · clique em cada toque · pop em cada rótulo |
| Narração | Se você já sabe a especificação, use a segunda aba: óleo por especificação. Escolha a aplicação, a viscosidade e a base do óleo. Por exemplo: motor, cinco W trinta, sintético. Toque em Ver produtos, e aparecem os óleos que atendem a essa combinação. |

---

### S08 — Categorias e filtros

| Campo | Conteúdo |
|---|---|
| Tempo | 1:57.4 → 2:14.2 (16.8 s) |
| Funcionalidade | Catálogo e filtros |
| Texto na tela | Capítulo “06 / CATÁLOGO” + título “Categorias e filtros” |
| Captura real / ação | abre `/categoria/filtros`<br>quadro da interface<br>rolagem real quadro a quadro ⟵ fala “filtros automotivos”<br>quadro da interface<br>rolagem real quadro a quadro<br>toque em `button:has-text("Filtros") >> visible=true` ⟵ fala “o botão Filtros”<br>quadro da interface<br>toque em `aside.drawer.on label:has-text("Filtro de óleo")` ⟵ fala “segmento”<br>toque em `#fltApply` ⟵ fala “outros critérios”<br>quadro da interface |
| Motion graphics / zoom | rótulo “Filtros Automotivos”<br>rótulo “Refine por tipo”<br>rótulo “Lista refinada” · indicador de toque nos toques |
| Transição de entrada | push de navegação (0,42 s) + troca animada do título |
| Efeitos sonoros | whoosh · clique em cada toque · pop em cada rótulo |
| Narração | Prefere navegar pelo catálogo? Os produtos ficam organizados em óleos lubrificantes, filtros automotivos e óleo de câmbio automático. Em cada lista, o botão Filtros refina os resultados por tipo, segmento, montadora e outros critérios. |

---

### S09 — Página do produto

| Campo | Conteúdo |
|---|---|
| Tempo | 2:14.2 → 2:34.0 (19.8 s) |
| Funcionalidade | Página do produto (preço sob consulta) |
| Texto na tela | Capítulo “07 / PRODUTO” + título “Página do produto” |
| Captura real / ação | abre `/produto/petronas-selenia-perform-5w-30-api-sp`<br>rolagem real quadro a quadro<br>quadro da interface<br>rolagem real quadro a quadro ⟵ fala “especificações técnicas”<br>quadro da interface<br>rolagem real quadro a quadro ⟵ fala “Os preços”<br>quadro da interface<br>quadro da interface ⟵ fala “Consultar pelo WhatsApp” |
| Motion graphics / zoom | rótulo “Marca e categoria”<br>rótulo “Especificações” + zoom ×1.25 em `table, .specs, dl`<br>zoom volta<br>rótulo “Preço sob consulta”<br>rótulo “Mensagem pronta” + zoom ×1.25 em `a:has-text("Consultar pelo WhatsApp") >> visible=true` · indicador de toque nos toques |
| Transição de entrada | push de navegação (0,42 s) + troca animada do título |
| Efeitos sonoros | whoosh · clique em cada toque · pop em cada rótulo |
| Narração | Na página do produto, você vê a marca, a categoria e as especificações técnicas, como viscosidade, classificação e volume. Os preços são sob consulta: toque em Consultar pelo WhatsApp, e a conversa já abre com o nome do produto, pra equipe da CELUB informar o valor e a disponibilidade. |

---

### S10 — Salve para depois

| Campo | Conteúdo |
|---|---|
| Tempo | 2:34.0 → 2:44.1 (10.1 s) |
| Funcionalidade | Favoritos |
| Texto na tela | Capítulo “08 / FAVORITOS” + título “Salve para depois” |
| Captura real / ação | abre `/categoria/oleos-lubrificantes`<br>rolagem real quadro a quadro<br>toque em `[aria-label^="Favoritar"] >> visible=true` ⟵ fala “Toque no coração”<br>quadro da interface<br>abre `/favoritos` ⟵ fala “Meus Favoritos”<br>quadro da interface |
| Motion graphics / zoom | zoom ×1.4 em `.card, .pcard, article >> visible=true`<br>rótulo “Salvo!”<br>zoom volta<br>rótulo “Meus Favoritos” · indicador de toque nos toques |
| Transição de entrada | push de navegação (0,42 s) + troca animada do título |
| Efeitos sonoros | whoosh · clique em cada toque · pop em cada rótulo |
| Narração | Gostou de um produto e quer ver depois? Toque no coração para salvar. Ele fica guardado neste aparelho, em Meus Favoritos. |

---

### S11 — Carrinho e pedido

| Campo | Conteúdo |
|---|---|
| Tempo | 2:44.1 → 3:07.8 (23.7 s) |
| Funcionalidade | Fluxo de pedido (carrinho → WhatsApp) |
| Texto na tela | Capítulo “09 / PEDIDO” + título “Carrinho e pedido” |
| Captura real / ação | abre `/produto/petronas-selenia-perform-5w-30-api-sp`<br>quadro da interface<br>toque em `button:has-text("Adicionar ao carrinho") >> visible=true` ⟵ fala “Adicionar ao carrinho”<br>quadro da interface ⟵ fala “No carrinho”<br>toque em `#cart [aria-label="Aumentar quantidade"]` ⟵ fala “ajusta a quantidade”<br>quadro da interface ⟵ fala “código de desconto”<br>toque em `#goCheckout` ⟵ fala “Finalizar compra”<br>quadro da interface<br>toque em `input[name=nome]` ⟵ fala “preencha seu nome”<br>digita “Cliente Exemplo”<br>digita “(63) 90000-0000”<br>rolagem real quadro a quadro ⟵ fala “enviado pelo WhatsApp”<br>quadro da interface<br>quadro da interface ⟵ fala “A equipe da CELUB confirma” |
| Motion graphics / zoom | rótulo “Adicionar”<br>zoom ×1.3 em `#cart .ci`<br>rótulo “Cupom” + zoom volta<br>rótulo “Pedido via WhatsApp”<br>rótulo “Resumo do pedido” · indicador de toque nos toques |
| Transição de entrada | push de navegação (0,42 s) + troca animada do título |
| Efeitos sonoros | whoosh · clique em cada toque · pop em cada rótulo |
| Narração | Pra montar um pedido, toque em Adicionar ao carrinho. No carrinho, você ajusta a quantidade e pode informar um código de desconto, se tiver. Depois, toque em Finalizar compra, preencha seu nome e telefone, e o pedido é enviado pelo WhatsApp com a lista de produtos. A equipe da CELUB confirma com você os valores, a disponibilidade e a forma de pagamento. |

---

### S12 — Agende sua troca de óleo

| Campo | Conteúdo |
|---|---|
| Tempo | 3:07.8 → 3:24.8 (16.9 s) |
| Funcionalidade | Fluxo de agendamento (1/2) |
| Texto na tela | Capítulo “10 / AGENDAMENTO” + título “Agende sua troca de óleo” |
| Captura real / ação | abre `/agendamento`<br>quadro da interface<br>rolagem real quadro a quadro ⟵ fala “Informe seu nome”<br>preenche “Cliente Exemplo”<br>preenche “(63) 90000-0000”<br>quadro da interface<br>preenche “2026-12-07” ⟵ fala “a data e o horário”<br>escolhe “09:00”<br>quadro da interface<br>quadro da interface ⟵ fala “Os horários seguem” |
| Motion graphics / zoom | rótulo “Agendamento online”<br>rótulo “Horários disponíveis” + zoom ×1.3 em `select[name=hora]`<br>rótulo “Seg–Sex 8h–18h · Sáb 8h–12h” · indicador de toque nos toques |
| Transição de entrada | push de navegação (0,42 s) + troca animada do título |
| Efeitos sonoros | whoosh · clique em cada toque · pop em cada rótulo |
| Narração | Hora da troca de óleo? Use o Agendamento online. Informe seu nome e WhatsApp, e escolha a data e o horário. Os horários seguem o funcionamento da loja: de segunda a sexta, das oito às dezoito, e sábado, das oito ao meio-dia. |

---

### S13 — Veículo, serviço e produtos

| Campo | Conteúdo |
|---|---|
| Tempo | 3:24.8 → 3:42.1 (17.3 s) |
| Funcionalidade | Fluxo de agendamento (2/2) |
| Texto na tela | Capítulo “10 / AGENDAMENTO” + título “Veículo, serviço e produtos” |
| Captura real / ação | continua a página da cena anterior<br>rolagem real quadro a quadro<br>digita “VW Gol 1.6”<br>preenche “2020” ⟵ fala “o ano”<br>preenche “ABC1D23”<br>escolhe “Troca de óleo do motor e filtros” ⟵ fala “escolha o serviço”<br>quadro da interface<br>rolagem real quadro a quadro ⟵ fala “selecione o óleo”<br>toque em `input[placeholder="Digite para buscar o óleo"]`<br>digita “Selenia”<br>toque em `text=Petronas Selenia Perform 5W-30 API SP >> visible=true`<br>quadro da interface<br>rolagem real quadro a quadro ⟵ fala “Ao tocar”<br>quadro da interface |
| Motion graphics / zoom | zoom volta<br>rótulo “Troca de óleo do motor e filtros”<br>rótulo “Serviço”<br>rótulo “Óleo selecionado”<br>rótulo “Envia tudo pelo WhatsApp” + zoom ×1.25 em `text=/^\s*agendar pelo whatsapp\s*$/i >> nth=-1` · indicador de toque nos toques |
| Transição de entrada | continuidade (mesma página) |
| Efeitos sonoros | clique em cada toque · pop em cada rótulo |
| Narração | Em seguida, informe o modelo, o ano e a placa do veículo, escolha o serviço e, se quiser, já selecione o óleo e o filtro. Ao tocar em Agendar pelo WhatsApp, a mensagem chega à CELUB com todas as informações, e a equipe confirma a disponibilidade. |

---

### S14 — Conta CELUB

| Campo | Conteúdo |
|---|---|
| Tempo | 3:42.1 → 3:56.1 (14.0 s) |
| Funcionalidade | Conta (recurso opcional) |
| Texto na tela | Capítulo “11 / SUA CONTA” + título “Conta CELUB” |
| Captura real / ação | abre `/minha-conta`<br>quadro da interface<br>toque em `text=Criar uma conta` ⟵ fala “crie sua conta”<br>quadro da interface ⟵ fala “preenchidos automaticamente”<br>rolagem real quadro a quadro ⟵ fala “histórico”<br>quadro da interface |
| Motion graphics / zoom | rótulo “Entrar”<br>rótulo “Agende mais rápido” · indicador de toque nos toques |
| Transição de entrada | push de navegação (0,42 s) + troca animada do título |
| Efeitos sonoros | whoosh · clique em cada toque · pop em cada rótulo |
| Narração | Se preferir, crie sua conta CELUB. Com ela, seus dados são preenchidos automaticamente no agendamento, e você guarda o seu histórico. Mas atenção: dá pra agendar também sem conta. |

---

### S15 — Boletos, dúvidas e contato

| Campo | Conteúdo |
|---|---|
| Tempo | 3:56.1 → 4:11.2 (15.1 s) |
| Funcionalidade | Suporte: boletos, FAQ, contato |
| Texto na tela | Capítulo “12 / SUPORTE” + título “Boletos, dúvidas e contato” |
| Captura real / ação | abre `/boletos`<br>quadro da interface<br>abre `/perguntas-frequentes` ⟵ fala “Perguntas frequentes”<br>toque em `button:has-text("Como saber qual óleo é indicado")`<br>quadro da interface<br>abre `/contato` ⟵ fala “em Contato”<br>rolagem real quadro a quadro ⟵ fala “o endereço”<br>quadro da interface |
| Motion graphics / zoom | rótulo “Segunda via”<br>rótulo “Respostas rápidas”<br>rótulo “Horário de atendimento” · indicador de toque nos toques |
| Transição de entrada | push de navegação (0,42 s) + troca animada do título |
| Efeitos sonoros | whoosh · clique em cada toque · pop em cada rótulo |
| Narração | Precisa da segunda via de um boleto? Em Meus Boletos, você solicita direto pelo WhatsApp. E nas Perguntas frequentes e em Contato, você encontra respostas rápidas, o endereço da loja e o horário de atendimento. |

---

### S16 — Encerramento

| Campo | Conteúdo |
|---|---|
| Tempo | 4:11.2 → 4:26.9 (15.7 s) |
| Funcionalidade | Conclusão + chamada para ação |
| Texto na tela | Logo + site, WhatsApp, endereço, horário + slogan “Potência e proteção pro seu motor.” |
| Motion graphics | celular sai (escala/fade) → logo revelada → informações em cascata → slogan sincronizado à fala |
| Efeitos sonoros | whoosh + impacto + brilho |
| Narração | Agora é com você: acesse celublubrificantes ponto com ponto br, encontre o produto certo e marque já a sua próxima troca de óleo. CELUB Lubrificantes: potência e proteção pro seu motor. |

