# DECISÕES PENDENTES — o que só Lucas pode decidir

> Cada linha é uma dúvida de regra ou de rumo que os auditores acharam. Enquanto não houver resposta, o sistema segue como está e a linha fica marcada **[?]**. Fonte: arquivos `01` a `20`.

## Regras do livro (mudam números)
| # | Dúvida | Hoje no sistema | Área |
|---|---|---|---|
| D-01 | Bônus **morais** contra o alvo (Cego +6, Caído +4, Surdo +1, flanco +2) somam ou só o maior vale? ADR-039 diz que só sorte e circunstância acumulam. | somam | 04 |
| D-02 | **Dano maciço** conta só o que entra em PV real? Usa valor ou modificador de Constituição? | PV real; valor | 05 |
| D-03 | Limite de morte: −10 − estamina **máxima** ou **atual**? | máxima | 02/12 |
| D-04 | **Descanso longo** devolve toda a estamina (livro: 1 ponto por 20 min). **DECIDIDO por Lucas: devolve tudo.** | devolve tudo | 11 |
| D-05 | **Hibernar/Descanso de Urso**: «dobro do modificador de Con» (ADR-072) ou «dobro do valor de Constituição» (livro). | modificador | 10 |
| D-06 | **Concentração** em magia: manter com CD 15 ou metade do dano (hoje o maior dos dois)? Crítico de magia com ou sem confirmação? | maior | 08 |
| D-07 | **Circunstância** soma na CA? **DECIDIDO por Lucas: circunstância e sorte sempre somam.** | soma | 02 |
| D-08 | **Vantagem e desvantagem** ao mesmo tempo. | (ver 01, ACH-102) | 01 |
| D-09 | Falsificador: +2 na perícia contra +1 no talento (ACH-306). | — | 03 |
| D-10 | **Mochila Extra-planar**: mundo tem 12,5 kg nas quatro; livro 12,5/22,5/32,5/30 (a IV mais leve que a III parece erro do livro). | 12,5 | 07 |
| D-11 | Durabilidade mágica (+4 dureza/+10 PV): livro dos itens e do jogador divergem (por propriedade ou por item/raridade). | não calculada | 06 |
| D-12 | Criatura **Grande ou maior**: dados de vida extras e Constituição do tamanho (F1-Q-03-T). | só aviso | 02 |
| D-13 | Rinokh: +2 ou −2 Car (erro do livro?). Talentos por nível: texto × tabela (p.15). Treino de perícia no nível 9 × 11. | — | 10 |
| D-14 | Peso das **moedas** na carga e «desconto de quantidade» da munição: não achei no livro. | sem | 07 |
| D-15 | Doença e sono: testados a cada 24 h / 1 vez ao dia; reinfecção só bloqueada enquanto ativa. | assim | 11 |

## Segurança e desenho
| # | Dúvida | Área |
|---|---|---|
| D-20 | **CA do alvo e PV antes/depois** ficam em dados da mensagem pública (ADR-041 aceitou; AGENTS.md manda esconder). Esconder de verdade exige mudar o cartão. | 18 |
| D-21 | **Eventos secretos do calendário** são lidos pelo jogador no console (ADR-040). Mover para local só do Mestre? | 18 |
| D-22 | A Ficha do Grupo deve mostrar PV e CA a todos os jogadores? | 13 |
| D-23 | Subir de nível exige o Mestre? | 18 |
| D-24 | Pedidos de partilha de dano e de ajuste de objeto também precisam de selo (como o dano pendente já tem)? | 18 |

## Publicação (depois da bateria, por decisão sua)
| # | Dúvida |
|---|---|
| D-30 | Como o conteúdo (4.278 itens) chega a outro computador: compêndios, arquivo de importação ou copiar o mundo. |
| D-31 | Licença do código e das imagens (Flux «a confirmar»). |
| D-32 | `m0..m9.png` e PNGs de protótipo no Git: tirar? |
| D-33 | URL do repositório para o `system.json` (`manifest`/`download`). |

## Respostas encontradas no próprio livro (23/12/2026, pedido de Lucas)
Busquei cada pendência de regra no texto do Livro do Jogador (R95).
| ID | O que o livro diz | Situação |
|---|---|---|
| D-03 | «chegar a −10 + o **valor total** de estamina em pontos de vida, estará morta» (p.12) | **Resolvida:** máxima (como já está) |
| D-05 | Hibernar: «recupera o **dobro do seu valor de constituição** quando dorme por mais de 6 horas»; Normal = modificador. Descanso de Urso: «o dobro do **modificador**» | **Resolvida e corrigida (0.87.6):** Hibernar = 2 × valor; Descanso de Urso = 2 × modificador |
| D-07 | «nenhum bônus na CA é cumulativo, exceto o de **sorte**; os outros são substituídos pelo maior» (p.11) | O livro **contradiz** a decisão F2-Q-02 (circunstância soma). Mantida como está até você mandar trocar |
| D-04 | Estamina: «1 ponto a cada 20 minutos de descanso»; «descansar por completo» remove exaustão/estressado/frustrado. Não fala de «descanso longo» | **Livro não decide** o descanso longo; fica a sua regra (devolve tudo) |
| D-01, D-02, D-06, D-08…D-15 | Procurei e não achei texto que decida (moral contra alvo, dano maciço, concentração em magia, vantagem + desvantagem etc.) | Continuam com você |

## Respostas de Lucas (23/12/2026) e o que foi feito na 0.87.9
| ID | Decisão | Feito |
|---|---|---|
| D-01 | Bônus do mesmo tipo não somam (vale o maior) | Cego/Caído/Surdo/flanco: vale o maior |
| D-02 | Dano maciço só com o que entra em PV real | já era assim |
| D-06 | Concentração: vale o maior; crítico de magia tem confirmação | já era assim; teste automático ao perder PV (0.87.8) |
| D-08 | Vantagem e desvantagem se cancelam | já era assim |
| D-09 | Falsificador: vale o maior | +2 |
| D-10 | Mochila Extra-planar como o livro | 12,5 / 22,5 / 32,5 / 30 kg no mundo |
| D-11 | Vale o livro dos itens (por item e raridade) | ficha do item mostra o bônus |
| D-12 | Se está no livro, ajustar | dados de vida do tamanho na contagem |
| D-13 | Rinokh −2 Car; tabela de nível vale para todos | já era assim (conferido) |
| D-14 | Moeda 0,01 kg; munição por arma | peso já era 0,01; munição implementada |
| D-15 | Conferir no livro | testes de hora em hora e sem reinfecção (p.377) |
| D-20 | Nenhum PV nas mensagens, só dano/cura | feito |
| D-21 | tudo bem | sem mudança |
| D-22 | Ficha do Grupo mostra PV/CA a todos | já era assim |
| D-23 | Subir de nível não exige o Mestre | já era assim |
| Geomante CD / Senhor da Guerra | corretos | [?] removido |
