# Relatório de controle de qualidade e limitações

## Arquivo final (verificado)
- `final/CELUB_Tutorial_Site_9x16.mp4`: H.264 High, 1080×1920, 30 fps, 4:26,9, AAC 48 kHz estéreo 192 kbps, 69,9 MB, faststart
- Decodificação completa com FFmpeg, sem nenhum erro. Loudness integrado de -14,1 LUFS e pico verdadeiro ≤ -1,5 dBTP (normalização em duas passadas)
- `final/CELUB_Tutorial_Site_9x16.srt`: 142 legendas

## O que foi verificado e como
| Item | Método | Resultado |
|---|---|---|
| Interface real | Todas as telas são capturas do site real (Playwright), sem reconstrução | ✅ |
| Funcionalidades | Cada fluxo foi executado de verdade (veículo, especificação, busca, filtros, favoritos, carrinho, checkout, agendamento, conta, boletos, FAQ, contato) | ✅ |
| Narração | Transcrição com Whisper small e medium, comparada ao roteiro. Também medidos clipping, silêncios internos, início e fim | WER entre 0 e 0,12 por cena. Sem clipping, sem silêncios acima de 1,3 s |
| Legendas × áudio | Whisper com marcação por palavra sobre a voz final: o texto de cada legenda é procurado dentro da sua janela de tempo | 93,4% de correspondência média. Sem duplicações, sobreposições ou caracteres inválidos |
| Sincronia fala × tela | Cada passo é disparado pela palavra do roteiro (`cue`) | Atraso máximo de 1,3 s (s13). Os demais ficam abaixo de 0,65 s |
| Determinismo | Quadros renderizados duas vezes, em ordem e sessão diferentes | Idênticos byte a byte |
| Revisão visual | Folhas de quadros-chave de todas as cenas | Problemas corrigidos: acento cortado no título, zoom cortando texto, data no formato americano, seletor errado no agendamento, rótulo cobrindo a busca, título fora da tela |
| Dados privados | Apenas dados fictícios ("Cliente Exemplo", "(63) 90000-0000", placa de exemplo do próprio site) | ✅ |

## Limitações (honestas)
- **Não ouvi o áudio.** Não tenho audição. A qualidade da voz foi avaliada objetivamente (transcrição automática e métricas de nível). Recomendo uma audição humana antes de publicar.
- **"óleos" × "olhos"**: as duas transcrições escrevem "óleos" como "olhos" em algumas cenas. Em português falado essas palavras são quase homófonas, e "óleo" no singular foi sempre reconhecido corretamente. Mesmo assim, vale conferir ouvindo.
- **Pronúncia de "CELUB"**: a voz diz algo próximo de "Célubi". Não sei qual é a pronúncia oficial da marca. Se for outra, ajuste a grafia falada em `storyboard.js` e regenere com `tts.py`.
- **Área logada não explorada**: não havia credenciais, e não criei conta para não gerar cadastro real.
- **Envios não executados**: o pedido pelo WhatsApp, o agendamento e os contatos externos foram bloqueados de propósito. O vídeo mostra os formulários e os botões, não a conversa no WhatsApp.
- **Mapa do Google** não carregado no ambiente de captura, por isso não aparece no vídeo.
- **Especificação com resultado vazio**: a combinação Motor + 5W-30 + Semissintético retorna 0 produtos no site. O vídeo usa Sintético, que retorna 3 produtos.
- **Música**: trilha original sintetizada por código, sem uso de banco de músicas. Pode ser substituída por uma faixa licenciada da CELUB no `audio_mix.py`.
- **Duração**: 4:27, longa para TikTok. Para cortes curtos, basta renderizar trechos por cena (`render.js --range`).
- As capturas refletem o site em 01/12/2026. Se o site mudar, rode `capture.js` de novo.
