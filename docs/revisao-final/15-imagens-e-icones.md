# 15 — Imagens e ícones

> Versão 0.87.2 · Método: [README](README.md). Evidência: E1 código · E2 teste Node · E3 usou sem conferir número · E4 conferido no Foundry real · E5 + Mestre e Jogador.
> Decisão de Lucas (ADR-087): desenhos de **raça, classe e divindade** entram **depois** da bateria; licença do Flux e GitHub depois também.

## 1. Escopo
Ícones de itens, magias, talentos, habilidades, condições, perigos, referências, molduras e imagens da ficha (`assets/ficha`). Como o ícone chega ao item (regra por nome, não gravada no `img`), peso, formato, falta de desenho, moldura e plaquinha de numeral. Guia de produção: [../ICONES-GUIA.md](../ICONES-GUIA.md). Skill: `dnd-concept-icones`.

## 2. Como funciona (E1)
- Todos os 4.278 itens do mundo têm `img = icons/svg/item-bag.svg` (padrão do Foundry). O desenho real vem de `src/engine/items/icon-rule.ts` (`iconeDoItem`) + `assets/icones/mapa.json`, aplicado na tela por `src/foundry/icon-frame.ts`. Imagem escolhida pelo usuário (qualquer `img` que não comece com `icons/svg`) sempre vence.
- Moldura por CSS (couro / metal / ouro / ametista / vitral / medalhão / hexágono / losango / arco / octógono / brasão / placa / pergaminho / runa / corda / esmalte) e plaquinha de numeral; opção de cliente `dnd-concept.iconFrame` (Nenhuma / Automática / forçar).

## 3. Resultado da varredura em lote (Foundry real, 23/12/2026, mundo Laboratório; script Node sobre exportação dos 4.278 itens)
| Verificação | Resultado | Evidência |
|---|---|---|
| Itens cujo desenho resolve para arquivo existente | **3.652 arquivos distintos, 0 faltando** | E3 |
| Peso | total 57 MB; maior arquivo 54 KB; nenhum > 200 KB | E3 |
| Itens **sem desenho** (ficam no ícone padrão) | classes 42 · raças 43 · divindades 43 (categoria «referência»); **nada mais** | E3 |
| Pacote no Git | `assets/` = 104 MB (inclui pastas `prontas/` com a moldura já assada) | E1 |

## 4. Casos de teste
| ID | ★ | Passos | Esperado | Mestre | Jogador | Evid. |
|---|---|---|---|---|---|---|
| RV-IMG-T01 | ★ | Para cada item do mundo, resolver o ícone e dar `HEAD` na URL | 0 × 404 | feito (Node + arquivos) | pendente (HEAD pela origem 127.0.0.1) | E3 |
| RV-IMG-T02 |  | Abrir a ficha de uma arma, armadura, magia, talento, habilidade, condição e perigo; olhar o ícone | desenho + moldura + plaquinha certos | pendente | pendente | E0 |
| RV-IMG-T03 |  | Trocar `iconFrame` para «nenhuma» e «metal» e recarregar | molduras mudam; sem erro | pendente | pendente | E0 |
| RV-IMG-T04 |  | Item com imagem própria (`img` escolhido) | a imagem do usuário aparece, sem moldura automática | pendente | pendente | E0 |
| RV-IMG-T05 |  | Criar item novo sem desenho no mapa | cai no ícone padrão, sem erro no console | pendente | pendente | E0 |
| RV-IMG-T06 |  | Abrir Navegar e rolar a lista de 948 magias | miniaturas carregam; sem travar | pendente | — | E0 |
| RV-IMG-T07 |  | Renomear item (ex.: «Poção de Cura II» → outro) | desenho some (a ligação é por nome/slug) — documentar | pendente | — | E0 |

## 5. Erros possíveis
| Erro | Como detectar | Como corrigir | Grav. |
|---|---|---|---|
| Arquivo do mapa renomeado/removido | varredura HEAD (RV-IMG-T01); `tests/icon-rule.test.mjs` | corrigir `mapa.json` ou restaurar arquivo | P2 |
| Ícone errado por nome parecido (ex.: variante mágica usando desenho-base errado) | amostragem visual por pasta (prancha) | trocar a chave em `mapa.json` | P3 |
| Item renomeado perde o ícone | RV-IMG-T07 | decisão: manter ligação por nome (hoje) ou gravar `img` | P3 |
| Moldura que não bate com a regra (arma simples = couro, marcial = metal, exótica/mágica = ouro) | prancha de amostras por tipo | `icon-rule.ts` + teste | P3 |
| Imagem pesada demais / formato errado | tamanho > 200 KB ou não `.webp` | reduzir com o fluxo da seção 3 do guia | P3 |
| Classe/raça/divindade sem desenho (já sabido) | linter de itens | gerar com Flux **depois da bateria** (decisão) | P3 |
| Caminho com acento/espaço quebrando em Linux (outro computador) | rodar o sistema em outro PC; slug usa só `[a-z0-9-]` | manter slugs ASCII | P2 |
| Texto de crédito/licença do gerador pendente | `assets/icones/CREDITOS.md` | decidir antes de publicar (depois da bateria) | P2 (publicação) |

## 6. Melhorias
- Desenhos para 42 classes, 43 raças e 43 divindades (após a bateria; usar skill `dnd-concept-icones`; custo em [../REDESIGN-VISUAL-CUSTOS.md](../REDESIGN-VISUAL-CUSTOS.md); pedir OK a Lucas acima de ~US$ 1).
- Teste automático que falha se um item do catálogo exportado ficar sem desenho (já existe para o catálogo local; ampliar para as categorias novas).
- Lazy-load das miniaturas no Navegar (ver [19](19-dados-migracao-performance.md)).

## 7. Status
Varredura em lote feita (E3). Itens visuais RV-IMG-T02..T07 pendentes de execução no Foundry (Mestre + Jogador). Nenhuma imagem faltando; 128 itens sem desenho por decisão.
