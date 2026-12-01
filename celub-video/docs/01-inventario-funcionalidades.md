# Inventário de funcionalidades — celublubrificantes.com.br

Exploração feita em 01/12/2026 com Chromium + Playwright (viewport de celular 430×932, pt-BR).
Scripts: `scripts/explore*.js`, `scripts/_probe*.js`. Capturas brutas: `captures/raw/`.

Legenda de status: ✅ explorado e funcionando · ⚠️ explorado com ressalva · ⛔ não executado de propósito (ação externa/irreversível)

| # | Funcionalidade | Localização / acesso | Como funciona (verificado) | Resultado esperado | Status | Cena |
|---|---|---|---|---|---|---|
| 1 | Barra de atendimento rápido | Topo de todas as páginas | Carrossel com "Atendimento rápido pelo WhatsApp (63) 99110-0480" | Abre conversa no WhatsApp | ✅ (link verificado, não aberto) | 03 |
| 2 | Menu lateral | Ícone ☰ no topo | Gaveta com Início, Produtos, Filtros Tecfil, Troca de óleo, Câmbio automático, Agendamento, Sobre, Contato, FAQ, Garantia, Privacidade, Termos, Trocas; bloco "Entrar" com Minha Conta, Suporte, Favoritos, Boletos | Navegação para todas as áreas | ✅ | 03 |
| 3 | Busca com sugestões | Campo "O que está buscando hoje?" | Sugere produtos enquanto digita (ex.: `PSL55` → 6 sugestões). Enter com código exato abre direto o produto. `/busca?q=` aceita código, viscosidade, marca, tipo ou modelo de veículo | Lista de resultados ou página do produto | ✅ | 04 |
| 4 | Encontre o produto certo — por veículo | Home › aba "Serviços por veículo" | 4 campos encadeados com busca digitável: Montadora (166 opções), Modelo, Motor (catálogos Tecfil/WEGA), Ano → "Ver soluções" | `/veiculo?...` com filtros indicados nos catálogos Tecfil e WEGA, seguidos dos óleos para motor + botões WhatsApp e Agendar | ✅ | 05 |
| 5 | Atalhos "Sua próxima troca de óleo está aqui" | Home (VW Gol, Polo, Strada, Onix, HB20, Corolla, Hilux, S10) | Link direto para `/veiculo?mt=&md=` | Óleos e filtros do modelo | ✅ | — (citado no roteiro técnico, não no vídeo) |
| 6 | Óleo por especificação | Home › aba "Óleo por especificação" | Aplicação (8 tipos), Viscosidade (13), Base (5) → "Ver produtos" | `/especificacao?...`. Motor + 5W-30 + Sintético = 3 produtos | ⚠️ Motor + 5W-30 + "Semissintético" retornou **0 produtos** ("Nenhum produto encontrado") | 06 |
| 7 | Catálogo por categoria | Menu / home: Óleos Lubrificantes (119), Filtros (subcategorias), Óleo de Câmbio Automático; Todos os produtos (3.207) | Lista paginada de 16 em 16, "Ordenar por" Nome A-Z/Z-A | Grade de produtos | ✅ | 07 |
| 8 | Filtros do catálogo | Botão "Filtros" nas listas | Gaveta com Tipo, Segmento, Montadora… + Limpar / Aplicar | Lista refinada | ✅ | 07 |
| 9 | Página do produto | Toque em qualquer produto | Marca, categoria, "Preço sob consulta", Consultar pelo WhatsApp (mensagem pré-preenchida com o nome do produto), quantidade, Adicionar ao carrinho, Comprar agora, abas Geral/Descrição/Aplicação, tabela de especificações, "Quem viu, viu também" | — | ✅ | 08 |
| 10 | Favoritos | Coração nos cards › Menu › Meus Favoritos | Salva no próprio aparelho (localStorage `celub_favs`) | Lista em `/favoritos` | ✅ | 09 |
| 11 | Carrinho | Ícone do carrinho / "Adicionar" | Gaveta com quantidade (− / +), Remover, código de desconto, Total "A calcular", Finalizar compra, Continuar comprando | — | ✅ | 10 |
| 12 | Finalizar compra | Carrinho › Finalizar compra (ou "Comprar agora") | Nome, telefone, veículo (opcional), observações → "Enviar pedido pelo WhatsApp". A equipe confirma valores, disponibilidade e pagamento | Pedido enviado por WhatsApp | ⛔ envio não executado (abriria conversa real) | 10 |
| 13 | Agendamento online | `/agendamento` (menu, serviços, resultado por veículo) | Dados do cliente, data (horários: seg–sex 08:00–17:30, sáb 08:00–11:30, domingo "Fechado aos domingos"), veículo (modelo, ano, placa), serviço (4 opções), óleo/filtro/produtos com busca, observações; validação de campos obrigatórios | Mensagem completa aberta no WhatsApp; equipe confirma | ✅ formulário · ⛔ envio não executado | 11 |
| 14 | Minha conta — Entrar | `/minha-conta` | E-mail, senha, "Permanecer conectado", Esqueci minha senha, Criar uma conta | Acesso a agendamentos, veículos e dados | ⚠️ sem credenciais; área logada não explorada | 12 |
| 15 | Criar conta | `/criar-conta` | Nome, e-mail, telefone, senha (mín. 8, letras e números), confirmação, aceite da Política de Privacidade | Preenchimento automático no agendamento + histórico | ⛔ conta não criada (geraria cadastro real) | 12 |
| 16 | Meus Boletos | Menu › Meus Boletos | Página informativa: 2ª via solicitada pelo WhatsApp ou e-mail | — | ✅ | 13 |
| 17 | Perguntas frequentes | Rodapé / menu | Acordeão com 5 perguntas + contato | — | ✅ | 13 |
| 18 | Contato e localização | Menu / rodapé | WhatsApp, telefone, e-mail, endereço, horários, Como chegar, Avaliar no Google | — | ✅ (mapa do Google não carregado no ambiente de captura) | 13 |
| 19 | Serviços: Troca de óleo / Câmbio automático | Menu / home | Páginas explicativas, "Como funciona", Agendar online, WhatsApp. Câmbio: "Não fazemos a substituição do câmbio" | — | ✅ | citado em 11 |
| 20 | Sobre, Garantia, Trocas e devoluções, Privacidade, Termos | Rodapé | Páginas institucionais | — | ✅ (texto) | — |
| 21 | Promoções / Instagram / Facebook | Aviso no topo da home, rodapé | Links externos | — | ⛔ não abertos | — |

## Observações
- Todos os preços são "Preço sob consulta"; o fechamento de pedidos e agendamentos é sempre confirmado pela equipe via WhatsApp.
- Não há pagamento online no site.
- Nenhum dado real foi enviado: nada de pedidos, agendamentos, cadastros, favoritos remotos ou mensagens. Nas capturas são usados dados fictícios ("Cliente Exemplo", "(63) 90000-0000", placa "ABC1D23" — o exemplo do próprio site).
