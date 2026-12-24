# ACHADOS — lista única de problemas da revisão final

> Versão testada: 0.87.2. Gravidade: P0 perde dados/trava · P1 resultado de regra errado ou furo de segurança · P2 incômodo ou risco · P3 detalhe. Situação: **aberto**, **corrigido (versão)**, **decisão de Lucas**. Evidência: E1 código · E2 teste Node · E3 usou · E4 número conferido no Foundry real · E5 + Mestre e Jogador.

## Achados com prova no Foundry real

| ID | Grav. | Área | Achado | Prova | Situação |
|---|---|---|---|---|---|
| S-01 | **P1** | Permissões / combate | **O Jogador consegue adulterar o dano antes do Mestre aplicar.** O dado rolado fica gravado em `flags.dnd-concept.strike.rolls` da mensagem do próprio jogador, e o Foundry deixa o autor editar a própria mensagem. Teste: dado real 2 (dano honesto 2+3 = 5); jogador trocou para 8; o Mestre clicou «Aplicar dano» e o alvo perdeu **11 PV** (53→42). Quebra o princípio «mensagem de cliente não é autoridade» (AGENTS.md). Vale também para o resultado do ataque (acerto/crítico) gravado em `strike.data`. | E5 (Jogador editou, Mestre aplicou) | aberto — correção planejada (ver S-01 abaixo) |
| S-02 | P2 | Permissões / combate | O jogador também consegue voltar `strike.status` de «applied» para «pending» na própria mensagem. O botão «Aplicar» só reaparece se ele também editar o HTML do cartão (possível ao autor); aí o Mestre poderia aplicar de novo. Mesma causa de S-01. | E5 (status trocado); reaplicação = E1 | aberto — resolve junto com S-01 |
| T-01 | P3 | Textos | 32 itens com « á » no lugar de « a » entre números («1 d 4 á 2 d 10», «+1 á +5», «01 á 25»). | E3 | decisão de Lucas (trocar texto) |
| T-02 | P3 | Textos | Tabela de progressão de Autocrata, Inquisidor, Magimodelador e Patrulheiro: níveis 1–2 com 6 células e cabeçalho com 7. | E3 | aberto |
| T-03 | P3 | Textos | «Escada (3m)» sem descrição. | E3 | aberto |
| T-04 | P2 | Dados | Duas magias chamadas «Estação dos Ousados» (círculos 3 e 4): risco para lógica por nome. | E3 | aberto (teste de guarda) |
| I-01 | P3 | Imagens | 42 classes, 43 raças e 43 divindades sem desenho (decisão: depois da bateria). | E3 | decisão tomada (ADR-087) |
| C-01 | P2 | Carga | Para Força 27 ou mais a tabela do livro não existe; Lucas decidiu ×13 (média) e ×19 (pesada). Código e teste atualizados; ainda falta instalar e conferir no Foundry. | E2 | corrigido no código (0.87.3, não instalado) |

| M-01 | P3 | Magias | Magia de área calcula os alvos (pela figura do livro) mas **não cria o desenho da área no mapa** (`MeasuredTemplate`): a Bola de Fogo achou os 2 alvos certos e nenhum template apareceu. | E4 | melhoria — decisão de Lucas |
| M-02 | P2 | Magias | Magia **pessoal** só aplicava o efeito se o conjurador se marcasse como alvo; sem marcar, gastava o espaço e não fazia nada. | E4 | **corrigido 0.87.5** (precisa conferir no Foundry) |

## Conferido e correto no Foundry real (sem achado)

| ID | O que foi conferido | Resultado |
|---|---|---|
| OK-01 | **Carga**: 26 valores de Força × 4 pesos (meio quilo abaixo/no limite médio, meio quilo abaixo/no limite pesado) = 104 casos, condição «Carga Média/Pesada» aplicada sozinha | 104/104 corretos (E4, Mestre) |
| OK-02 | **Ataque e dano**: d20 natural 15 + BBA 2 + Força 3 = 20 contra CA 10 → Acerto; dano d8 4 + 3 = 7; PV 60→53; botão «Aplicar» some depois de aplicado | correto (E5: Jogador rolou, Mestre aplicou) |
| OK-03 | **Permissões do Foundry**: jogador não altera PV, não cria nem apaga item/ator/token de outro; altera a própria ficha | correto (E5) |
| OK-04 | **Textos**: 0 links quebrados, 0 `undefined/NaN`, 0 HTML perigoso, 0 negrito aberto em 4.278 itens | correto (E3) |
| OK-06 | **Bola de Fogo** (Feiticeiro 6, Car 18): CD 17 = 10 + 3 + 4; área de 6 m achou os 2 alvos; Reflexos +2 com d20 5 = 7 falhou, +0 com d20 18 = 18 passou; dano 7d6 (dados em 4) = 28 e metade 14; PV 60→32 e 60→46 | correto (E4, Mestre) |
| OK-07 | **Escudo Arcano**: CA 12→16 (+4 escudo), CA de toque igual; some sozinho depois de 1 minuto (aos 30 s ativo, aos 70 s fora) | correto (E4, Mestre) |
| OK-08 | **Espaços de magia**: Feiticeiro nível 3 sem 3º círculo foi recusado com mensagem clara | correto (E4) |
| OK-05 | **Imagens**: 3.652 arquivos usados, 0 faltando, maior 54 KB | correto (E3) |

## S-01 — plano de correção
Princípio: o Mestre (cliente com permissão de gravar configurações do mundo) guarda a «cópia fiel» do que foi rolado; o jogador não consegue alterá-la.
1. No cliente do Mestre, ao ver `createChatMessage` de cartão de ataque ou de dano, gravar numa configuração de mundo (só o Mestre escreve) o resumo imutável: `id`, `kind`, dados (`rolls`) e resultado do ataque (`attack`). Lista limitada às últimas ~500 mensagens.
2. Ao aplicar (e ao confirmar crítico), comparar com a cópia fiel; se diferir, **recusar** e avisar «Esta mensagem foi alterada depois de rolada».
3. Guardar também os IDs já aplicados na mesma configuração → impede reaplicar mesmo que o jogador volte o status.
4. Sem registro (Mestre estava fora quando rolou): aplicar com aviso amarelo «sem conferência».
5. Teste Node para a comparação (motor puro) e teste real: repetir o ataque acima e confirmar que o Mestre recusa.
Limite honesto: quem controla o próprio navegador ainda pode mentir **antes** de rolar (sobrescrever o gerador de dados). Isso só se resolve rolando no cliente do Mestre; não é objetivo agora.

## Achados dos seis auditores (leitura de código e livro, E1) — situação depois da conferência

Cada área tem a lista completa com ID `ACH-nnn` no próprio arquivo (`01`…`19`). Aqui ficam os mais graves e o que já foi feito. «Conferido» = reli o livro ou provei no Foundry.

| ID | Grav. | Achado (resumo) | Situação |
|---|---|---|---|
| ACH-203 | P1 | Dano contra alvo **Imenso** falhava com «Tamanho desconhecido» (`gargantuan` ≠ `immense`). | **corrigido 0.87.4** + teste (conferido no código) |
| ACH-803 | P1 | Dano de magia somava o modificador do atributo também em varinha, pergaminho e item; o livro (LJ p.386) só soma sem item. | **corrigido 0.87.4** (conferido no livro) |
| ACH-603 | P1 | Explosões Congelante/Flamejante/Trovejante: dado extra de crítico era fixo 2d10; o livro manda 1d10 por multiplicador (×3 = 3d10). | **corrigido 0.87.4** + teste (conferido no livro) |
| ACH-613 / 711 | P1 | `alvo=construto` (grafia errada) em 5 itens; a etiqueta real é «constructo», o bônus nunca valia. | **corrigido 0.87.4** (código, patch e os 5 itens do mundo) |
| ACH-183 | P2 | Ficha do Grupo mostrava descrição de benefício sem escapar HTML. | **corrigido 0.87.3** |
| ACH-186 | P2 | Mestre aplicava cartão pendente sem conferir o autor (mesma causa de S-01). | **corrigido 0.87.3** (selo) para o dano; pedidos de partilha e de ajuste de objeto: **aberto** |
| ACH-1411 | P1? | «Navegar do jogador pode vir vazio». | **não se confirma**: o Jogador lê os 4.278 itens (E5) |
| ACH-401 / 901 | P1? | Indefeso/Inconsciente sem −9 Reflexos etc. | **não se confirma**: o texto do livro (p.373) diz só «acertado por qualquer golpe» — o código já faz isso. Fica como dúvida |
| ACH-185 | P1 | Eventos secretos do calendário ficam em configuração de mundo, que o jogador lê pelo console. | aberto — decisão de desenho |
| ACH-10-01 / 02 | P1 | Reflexos de **Senhor da Guerra** (+1 acima do livro, níveis 1–18) e **Xamã** (padrão errado) vindos do OCR. | aberto — dado de classe vive no mundo; conferir a página do livro e corrigir com patch |
| ACH-10-03 | P1/P2 | **Monge**: pool de chi só do nível 10 ao 20; livro dá chi = nível de 2 a 20. | aberto |
| ACH-501 | P1 | Dano por tamanho de Enorme/Imenso/Colossal usa a coluna «G»; livro p.343 tem progressão própria. | aberto — conferir tabela |
| ACH-801 / 802 / 804 / 805 | P1 | Magias sem dado principal (Raio Polar, Relâmpago…), Relâmpago/Caminho de Gelo sem área, RM não pedida por padrão, concentração falha não encerra a magia. | aberto |
| ACH-601 / 602 | P1 | Limite de 4 regras por arma descarta efeitos em silêncio; Sagrada +2 contra o mal sem a etiqueta «mal». | aberto |
| ACH-402 | P2 | Bônus morais contra o alvo (Cego +6, Caído +4…) são somados; ADR-039 diz que só sorte e circunstância acumulam. | aberto — decisão de Lucas |
| ACH-1101 | P2 | Fome/Sede/Sono rolam Fortitude total; o livro pede Fortitude natural. | aberto |
| ACH-904 | P2 | «Perde o turno» (Medo, Paralisado…) só avisa no chat. | aberto |

Dúvidas de regra para Lucas estão em [DECISOES-PENDENTES.md](DECISOES-PENDENTES.md).


## Varredura completa 0.87.6 (item a item) — ver [23](23-varredura-completa-item-a-item.md)
| ID | Achado | Gravidade | Situação |
|---|---|---|---|
| F-01 | Escudo com Des máx. não limitava a Destreza (ACH-606) | P2 | **corrigido 0.87.6** |
| F-02 | Hibernar usava o modificador (livro: dobro do valor de Con) | P2 | **corrigido 0.87.6** |
| F-03 | 83 itens com Efeitos manuais diferentes da tabela (ex.: Passo Ninja) | P2 | aberto: [22](22-efeitos-manuais-divergentes.md) |
| F-04 | 7 habilidades só gastam o uso (Geomante, Experimento Eloquente) | P2 | aberto |
| F-05 | «Rolar dano de todos» silencioso para Jogador em alvo do Mestre; botão do Mestre chama-se «Dano» | P3 | aberto |
| F-06 | «Estação dos Ousados» duplicada (3º e 4º círculo) | P3 | aberto |

## Atualização 0.87.7 (23/12/2026)

- **F-03 (83 itens com «Efeitos» manual diferente da tabela): RESOLVIDO.** Os efeitos que só existiam no manual foram para a tabela do sistema (conferidos com o texto do livro); o campo manual dos 83 itens foi esvaziado no mundo. Desfazer: `docs/revisao-final/backup-efeitos-manuais.json`. Verificado ao vivo (Passo Ninja, Tutor, Sentir Presença etc. continuam aplicando).
- **F-04 (7 habilidades que só gastavam uso): já eram automatizadas no código.** A tabela do sistema já tinha `cast`/`summon`/área-dano para Manipular Água/Fogo/Madeira/Plantas/Eletricidade/Metal/Ar e Invocar Elemental Menor/Superior; o que parecia «só gastar uso» era o item do mundo apontando para a primeira linha vazia da tabela. A habilidade de fato rola o teste e o dano na área (visto ao vivo: Manipular Água, CD 23, 57 de dano). Rochas continua à mão (uma rocha por ataque).
- **F-05 (Jogador rola dano em alvo do Mestre): CORRIGIDO.** O Mestre conectado aplica sozinho o dano de arma (com selo), o dano/efeito de magia e o efeito de crítico. Visto ao vivo com Player2: espada 300→292, Bola de Fogo 292→258, sem clique do Mestre. Opção de mundo «Aplicar sozinho o que o jogador rolou» para desligar. Sem Mestre conectado continua aguardando.
- **F-06 (Estação dos Ousados duplicada): sem ação.** Lucas confirmou que as duas existem no livro.

## Atualização 0.87.8 (23/12/2026)

- **Decisões de Lucas:** D-04 mantida (descanso longo devolve toda a estamina). D-07: circunstância e sorte sempre somam (o sistema já era assim; confirmado).
- **Concentração:** ao perder PV com magia de concentração ativa, o Mestre rola o teste de manter (CD 15 ou metade do dano, o maior) e a magia termina se falhar. Visto ao vivo.
- **Botões:** «Rolar e aplicar dano»; «dano/resistência de todos os alvos» funciona para o Jogador contra token do Mestre.
- **Manipular Rochas:** cria a arma temporária «Rocha do Geomante» (2d6+4 concussivo, 12 m, crítico 20/x3). Visto ao vivo. Arma-modelo em `content/patches/rocha-do-geomante.item.json`.
- **Classes pelo livro (p.194, 261, 265):** Reflexos do Senhor da Guerra e do Xamã corrigidos; chi do Monge do 2º ao 20º nível. Dados em `content/patches/classes-revisao-0.87.8.json`. Fichas já criadas com essas classes (como as de Lucas) guardam cópia antiga e não foram alteradas.

## 0.87.10 — durabilidade mágica aplicada ao mundo (23/12/2026)
675 itens mágicos do mundo (equipamentos com raridade Incomum a Lendário) receberam a durabilidade do Livro dos Itens p.3: Incomum 4/10, Raro 9/21, Muito Raro 15/25, Lendário 18/27 (dureza/PV), e a flag `magicDur` guarda o que foi somado. Antes, nenhum tinha durabilidade (todos 0/nulo, sem flag), então a reversão é voltar `system.durability` a {hardness 0, hp/hpMax nulos} e remover a flag. A base do material não existe no livro e continua em branco. Atores (inclusive os «Teste») não foram tocados.
