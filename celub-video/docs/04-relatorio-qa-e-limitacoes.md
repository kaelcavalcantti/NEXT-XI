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

---

# Versão 2: narradora (substituição só da voz)

**Arquivos:** `final/CELUB_Tutorial_Site_9x16_v2_narradora.mp4` (4:10, 66,7 MB) · `…_v2_narradora.srt` · `…_v2_narradora_narracao.mp3` (narração isolada).
A v1 está preservada em `final/CELUB_Tutorial_Site_9x16_v1_narrador.mp4`, `narration/v1_antonio/` e `project/timeline_v1.json`.

**Tecnologia de voz.** A ElevenLabs é a opção de qualidade superior, mas a chave salva no ambiente foi recusada ("API key must start with 'sk_'"). OpenAI e Google não têm acesso configurado. Comparei 5 vozes femininas da Microsoft Neural com o mesmo trecho, em `narration/samples_fem/`: Thalita, Francisca, Ava, Emma e Vivienne. Escolhi a **pt-BR Thalita Multilingual** (nativa brasileira, geração mais nova, ritmo +4%).

**O que mudou.** Só a voz, a pontuação expressiva (exclamações, sem trocar palavras), a pausa entre cenas (0,85 s), o ducking da música (-49% sob a voz) e a sincronia e as legendas recalculadas. Gravações, motion graphics, cores, títulos, transições e logo são os mesmos arquivos e o mesmo código. O vídeo foi renderizado de novo porque a duração das cenas mudou.

**Verificação**
- Whisper medium em todas as cenas: diferença ≤ 9% por cena (19% no s16 apenas pela URL e pela marca), sem clipping e com silêncio interno máximo de 0,54 s.
- Legendas contra o novo áudio: 94,7% de correspondência, sem problemas estruturais.
- Arquivo final: decodifica sem erros, -14,0 LUFS.
- Sincronia: o maior atraso continua no s13 (~1,5 s).

**Limitação honesta.** Não ouvi o áudio. Pela métrica objetiva de entonação, a narradora tem *menos* variação que o narrador v1 (3,6 contra 4,6 semitons). **Não posso afirmar que ela soa humana ou alegre.** Ainda é uma voz neural da Microsoft, e pode ser percebida como sintética. Para o nível pedido, o caminho é a ElevenLabs com uma chave `sk_…` válida. O pipeline troca a voz com `TTS_VOICE` / `tts.py` e o comando `./scripts/build.sh fast`.
