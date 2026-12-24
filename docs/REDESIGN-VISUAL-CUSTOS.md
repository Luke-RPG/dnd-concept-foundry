# Redesign visual — registro de gastos com Flux (fal.ai)

Orçamento autorizado por Lucas: **US$ 5,37** (saldo no início da sessão de design, 22/12/2026).
Aviso: a chave da API não tem permissão para consultar saldo; os valores abaixo são **estimativa** pelo preço de tabela (API de preços do fal.ai, consultada em 22/12/2026).

## Modelos conferidos (preço de tabela)
| Endpoint | Preço | Observação |
|---|---|---|
| `blackforestlabs/flux-3/klein/text-to-image` | US$ 0,009 / megapixel | usado nos ícones (barato, bom para peças pequenas) |
| `blackforestlabs/flux-3.1/fast/text-to-image` | US$ 0,01125 / imagem | rápido |
| **`blackforestlabs/flux-3.1/text-to-image`** | **US$ 0,0225 / imagem** (1k/2k/4k) | **escolhido para mockups**: escreve texto em PT-BR quase sem erro, boa composição de UI |
| `blackforestlabs/flux-3/text-to-image` | US$ 0,048 / imagem | mais caro, não necessário |
| `fal-ai/flux-2-pro` | US$ 0,03 / megapixel processado | alternativa |

Se a resolução 2k for cobrada acima da tabela (ex.: 4×), o pior caso das 12 imagens abaixo seria ~US$ 1,08.

## Lançamentos
| Data | Modelo | Imagens | Uso | Custo estimado (tabela) | Saldo estimado |
|---|---|---|---|---|---|
| 22/12/2026 | flux-3.1/text-to-image, 2k, 3:2 | 12 | 3 modelos × 2 abas (+ 5 tentativas descartadas/repetidas) | US$ 0,27 | **US$ 5,10** (pior caso US$ 4,29) |
| 22/12/2026 | flux-3.1/text-to-image | 6 | peças da ficha (cabeçalho em vitral, textura de vidro, relicário, medalhão, fita, arco do retrato); 3 não usadas e removidas | US$ 0,14 | **US$ 4,96** |
| 22/12/2026 | flux-3.1/text-to-image, 2k, 21:9 | 3 | novo cabeçalho de vitral (3 versões; usada a «c», catedral inundada) | US$ 0,07 | **US$ 4,89** |
| 23/12/2026 | flux-3.1/text-to-image, 2k, 21:9 | 2 | cabeçalho com cara de vitral (referência de Lucas): usada a «v3a» (castelo, estandarte do leão, lua) | US$ 0,05 | **US$ 4,84** |
| 23/12/2026 | flux-3.1/text-to-image, 2k, 21:9 | 3 | vitral «de verdade» (painéis planos de vidro): usada a «v4a», cavaleiro ajoelhado sob a lua | US$ 0,07 | **US$ 4,77** |
| 23/12/2026 | flux-3.1/text-to-image, 2k, 21:9 | 2 | mesmo vitral com cavaleiro de elmo fechado (pedido de Lucas): usada a «v4e» | US$ 0,05 | **US$ 4,72** |
| 23/12/2026 | flux-3.1/text-to-image, 2k | 3 | janelas e chat: faixa de vitral, textura de couro escuro, divisor dourado | US$ 0,07 | **US$ 4,65** |
| 23/12/2026 | flux-3.1/text-to-image, 2k, 21:9 | 2 | faixa de couro e metal (pedido de Lucas): usada a «a» | US$ 0,05 | **US$ 4,60** |
| 23/12/2026 | flux-3.1/text-to-image, 1k | 4 | moedas: platina, ouro, prata, cobre | US$ 0,09 | **US$ 4,51** |
| 23/12/2026 | flux-3.1/text-to-image, 1k | 4 | HUD: moldura em arco dourada, vitral rubi (PV), vitral âmbar (estamina), placa de bronze (esta última não usada) | US$ 0,09 | **US$ 4,42** |
| 23/12/2026 | flux-3.1/text-to-image, 1k | 1 | moldura retangular da HUD (bronze, couro, joias) | US$ 0,02 | **US$ 4,40** |
| 23/12/2026 | flux-3.1/text-to-image, 1k | 1 | boneco gravado em pergaminho (equipamentos do inventário) | US$ 0,02 | **US$ 4,38** |
| 23/12/2026 | flux-3.1/text-to-image, 1k | 1 | textura de ferro enferrujado para a barra lateral | US$ 0,02 | **US$ 4,36** |
| 23/12/2026 | flux-3.1/text-to-image, 1k e 2k | 12 | 10 texturas (uma por aba, botão metal, botão couro) e 2 bonecos (manequim usado; vestido descartado) | US$ 0,30 | **US$ 4,66** |
| 23/12/2026 | flux-3.1/text-to-image, 2k | 1 | figura humana de corpo inteiro para o boneco (usada; manequim descartado a pedido de Lucas) | US$ 0,05 | **US$ 4,71** |
| 23/12/2026 | flux-3.1/text-to-image, 2k | 1 | escudo de ferro enferrujado (CA / CA de toque) | US$ 0,05 | **US$ 4,76** |

Regra: parar e avisar Lucas antes de passar de ~80% do saldo (US$ 4,30 gastos).
