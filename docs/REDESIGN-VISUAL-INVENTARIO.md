# Redesign visual — inventário de blocos (ficha atual × referências)

Estado em 22/12/2026, versão 0.77.0. Fonte: `templates/ui/actor.hbs`, `actor-sheet.ts`, referências DESIGN-01 a 11 (pasta fora do Git). Legenda: **M** mantém · **A** adapta · **D** descarta · **S** sugestão para Lucas (exigiria regra/dado novo — não implemento sem decisão).

## Estrutura geral
| Referência | Nossa ficha hoje | Decisão |
|---|---|---|
| Cabeçalho em vitral com nome, raça/classe, medalhão de nível | Cabeçalho com retrato, nome, linha raça·classe·tendência, estados, nível (botão `editLevel`), Editar / Rolar d20 / Vincular token | **A**: cabeçalho vira faixa de vitral; retrato vai para o painel lateral (sem filtro); nível no medalhão (continua clicável) |
| Painel esquerdo permanente | Já existe (`concept-sidebar`) | **M/A** |
| Seis atributos como relicários com lupa | Seis botões (`rollAbility`) + detalhes | **A** (rolar pelo modificador; lupa = detalhes/inspetor) |
| Navegação direita, 8 abas por ícone colorido | Abas horizontais no topo do centro (ícones FontAwesome) | **A**: vai para a direita (como na referência); teclado/ARIA mantidos |
| Rodapé "Salvar alterações / Descartar" | Existe | **M** (estilizar) |

## Painel lateral
| Bloco | Hoje | Decisão |
|---|---|---|
| PV (atual editável, máx., barra, dado de vida `rollHitDie`) | sim | **M**; marcas de 10/30/50% nas frações reais |
| PV temporários por fonte (`grantTempHp`, `removeTempHp`) | sim | **M** (barra azul segmentada por fonte, como a referência) |
| Estamina + Gastar (`spendStamina`) | sim | **M** |
| CA e CA de toque (escudos) + inspetor ⓘ | sim | **M** |
| Fort/Ref/Vont (`rollSave`) | sim | **M** |
| BBA, iniciativa (`rollInitiative`), deslocamento, DV, corrida, visão (`openSenses`), agarrar, RM, carga | sim | **M** (blocos pequenos) |
| Descanso longo (`longRest`), Estado (morto, imune a crítico, RD…) | sim | **M** |
| Recursos personalizados | sim | **M** |
| Condições no painel (referência) | só na aba Efeitos | **A**: mostrar as condições ativas (leitura) no painel; edição continua na aba Efeitos |
| **Favoritos** (referência) | **não existe** | **S**: não implemento. Os itens arrastados para macros/HUD (0.77) já cumprem o papel; um bloco "Atalhos" fixo na ficha é sugestão |
| Proteções especiais (referência) | RD/imunidades dentro de "Estado" | **A**: reaproveitar o espaço |
| Utilizar Estamina (botão) | `spendStamina` | **M** |

## Abas
**Personagem (general)** — Hoje: slots de Classe, Raça, Subtipos, Antecedente, Tendência, Divindade, Posição social, Tamanho, Altura, Peso, Idiomas; DV avançado; recursos personalizados; edição de dados. Referência: Identidade, Tendência, Antecedente, Posição social, Divindade, Idiomas e proficiências, Desenvolvimento. **A**: cartões com "Ver detalhes" para cada slot (`openSubtypes/openBackgrounds/chooseAlignment/chooseDeity/chooseSocial/openLanguage`). **D**: Inspiração/Pontos de Heroísmo e "Desenvolvimento/Inspiração" (não existem). Proficiências: só se já houver dado.

**Combate** — Hoje: ameaça, posturas (`toggleStance`), provocar (`provoke`), ataques (lista de armas com `attackWeapon/poisonWeapon`), bases de combate (estatísticas com "Fonte"), bônus passivos de itens. Referência: **Ações do turno** (padrão/movimento/total/livre/rápida/oportunidade), Armas e ataques com modo (padrão/total), Manobras, Habilidades de combate. **A**: "Ações do turno" → faixa de **Posturas** (as que existem); cartões de arma com Atacar/Envenenar; Manobras só se já forem ações do sistema (conferir); lista de habilidades de combate ligada à aba Habilidades. **S**: controle de ações gastas por rodada (exigiria regra de ação por turno).

**Perícias** — Hoje: tabela (treinada ★, nome rolável, graduações, ajuste, total, editar), busca, "Forçar", resumo de pontos. Referência: arquivo dos saberes. **M/A** (tabela mais limpa, atributo-chave em ícone).

**Inventário** — Hoje: moedas (platina/ouro/prata/cobre), carga (estado, limites), busca, filtros por tipo, seis tipos (armas, armaduras, acessórios, consumíveis, tesouro, outros) com **Navegar (lupa)**, linhas arrastáveis com quantidade ±, peso, equipar, guardar em recipiente, enviar ao chat, editar, apagar, expandir. Referência: carga, moedas, **boneco de equipamento**, armas empunhadas, pertences em mochilas, durabilidade e **sintonização**. **A**: o item já tem `bodySlot` (cabeça, rosto, pescoço, ombros, corpo, antebraço, pulsos, mãos, dedos, cintura, pés, vestimenta, berloque) e durabilidade (PV/dureza) — o boneco pode ser uma **visão** dos itens equipados por espaço (sem regra nova; só leitura + arrastar/equipar). **D**: sintonização (não existe), "não identificado". **S**: durabilidade na linha do item (dado existe; só exibir quando preenchido).

**Habilidades** — Hoje: seções de talentos/traços por origem com vagas (`taken/slots`), Navegar, usos (↺ `reloadUses`), Usar/Ativar, escolhas pendentes, progressão. Referência: Códice dos Legados. **M/A**.

**Magias** — Hoje: classe de conjuração, atributo-chave, espaços por círculo, concentração, magias ativas (`endSpell`), preparo (`openPreparation`), Navegar, Conjurar (`castSpell`), filtros/busca. Referência: abas Arcana/Divina/Silvestre/Sombria (tradições), círculos em medalhões, detalhe com componentes e área. **A**: círculos como medalhões de espaços (usados/total); detalhe da magia ao expandir. **D**: tradições Arcana/Divina… se não existirem como dado (conferir `spell-runtime`); mapa de área.

**Efeitos** — Hoje: reservas (gastar/recarregar), dono, condições (`toggleCond`, `addCondition`), situações (`toggleSituation`), efeitos de magia ativos (`endSpellFx`), efeitos de armadura. Referência: (aba Efeitos). **M/A**.

**Biografia** — texto (leitura/edição). **M** (pergaminho).

## O que nunca pode sumir
Arrastar item para a ficha / da ficha para macro e HUD · Navegar (lupa) · enviar para o chat · atacar, envenenar, usar, recarregar, conjurar, preparar, equipar, quantidade, apagar · modo jogo/edição + Salvar · rolar d20, dado de vida, forçar perícia · descanso · gastar estamina · vincular token · condições · inspetor ⓘ · escolhas pendentes · progressão · todos os `data-action`, `name=` e `data-sync` existentes.
