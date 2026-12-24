# 16 — Textos, descrições e tabelas

> Versão 0.87.2 · Método: [README](README.md). Evidência: E1 código · E2 teste Node · E3 usou sem conferir número · E4 conferido no Foundry real · E5 + Mestre e Jogador.

## 1. Escopo
Descrições dos 4.278 itens do mundo (campo `system.description` e `system.notes`), links entre fichas (`@ficha[...]`, `@UUID[...]`), tabelas em Markdown (tabela de progressão das classes, tabelas de crítico/falha), negrito, textos de interface em PT-BR (`lang/pt-BR.json`), erros acionáveis, palavras acentuadas.

## 2. Como o texto é mostrado (E1)
`src/engine/content/rich-text.ts` converte o texto simples em HTML **escapado** (nunca HTML cru): títulos, parágrafos, listas, negrito, tabelas. Links por chave `@ficha[classe.x.habilidade]{Nome}` são trocados por `@UUID[Item.<id>]{Nome}` na hora de mostrar (`resolveKeyLinks`); chave sem ficha vira só o nome. Testes: `tests/rich-text.test.mjs`.

## 3. Varredura em lote (Foundry real, Mestre, 23/12/2026; E3)
| Verificação | Resultado |
|---|---|
| Descrições vazias | **1** — «Escada (3m)» |
| Links `@UUID[Item.…]` para item que não existe | **0** |
| `undefined`, `NaN`, `[object Object]`, `{{ }}` vazando no texto | **0** |
| `**` (negrito) sem fechar | **0** |
| HTML perigoso (`<script>`, `<iframe>`, `on…=`) no texto | **0** |
| Linhas duplas de espaço | 0 |
| Chaves `@ficha[...]` usadas | 662 chaves em 85 fichas (classes e raças) — resolvidas na hora de mostrar |
| Ficha de classe «Alquimista» aberta | 25 links clicáveis, **0** marcadores crus na tela (E4) |
| Palavra «á» no lugar de «a» (crase indevida) | **32 itens** (ver 4) |
| Tabela de progressão com número de colunas diferente do cabeçalho | **4 classes** (ver 4) |

## 4. Achados
| ID | Grav. | Achado | Como corrigir |
|---|---|---|---|
| T-01 | P3 | Em 32 itens aparece « á » entre números: «1 d 4 á 2 d 10» (Acuidade Ninja), «+1 á +5» (5 Anéis de Proteção), «15 á 20» (Anel para Evitar a Morte), «01 á 25» (Confuso, Confusão) etc. Provável cópia do livro. | Decidir com Lucas: trocar por «a» (e «1d4 a 2d10») no conteúdo do mundo. Só texto, sem efeito mecânico; checar que `dice-text.ts` não depende da grafia. |
| T-02 | P3 | Tabela de progressão de **Autocrata, Inquisidor, Magimodelador e Patrulheiro**: o cabeçalho tem 7 colunas e as linhas dos níveis 1–2 têm 6 (falta a célula «Magias por dia»). Na tela a coluna pode ficar deslocada. | Acrescentar célula `—` nas linhas 1º e 2º dessas 4 classes. |
| T-03 | P3 | «Escada (3m)» sem descrição. | Escrever a descrição do livro. |
| T-04 | P2 | Duas magias com o mesmo nome «Estação dos Ousados» (círculos 3 e 4): qualquer lógica por nome pode pegar a errada. | Garantir que o código use ID/slug (já é a regra); acrescentar teste que lista nomes duplicados com mecânica ligada. |

## 5. Casos de teste ainda por rodar
| ID | ★ | Passos | Esperado | Mestre | Jogador | Evid. |
|---|---|---|---|---|---|---|
| RV-TXT-T01 | ★ | Abrir a ficha de 1 item de cada categoria e ler a descrição na tela | sem marcador cru (`@ficha`, `@UUID`, `**`) | feito só em «Alquimista» | pendente | E4/E0 |
| RV-TXT-T02 |  | Colar `<script>alert(1)</script>` na descrição de um item de teste | aparece como texto; nada executa | pendente | pendente | E0 |
| RV-TXT-T03 |  | Clicar num link `@ficha` de classe | abre a ficha do poder | pendente | pendente | E0 |
| RV-TXT-T04 |  | Comparar a tabela de progressão de 5 classes com o livro | números iguais | pendente | — | E0 |
| RV-TXT-T05 |  | Percorrer chaves de `lang/pt-BR.json` usadas no código (script) | 0 chave sem texto | pendente | — | E0 |
| RV-TXT-T06 |  | Provocar 10 erros comuns (sem alvo, sem espaço de magia, sem permissão) | mensagem em PT-BR que diz o que fazer | pendente | pendente | E0 |

## 6. Melhorias
- Teste automático (Node) que roda a varredura da seção 3 sobre o catálogo exportado e falha com qualquer link quebrado, `undefined` ou tabela irregular.
- Linter de ortografia só para as palavras sabidas (« á », «nao», «voce»).

## 7. Status
Varredura em lote concluída (E3). Achados T-01 a T-04 registrados em [ACHADOS](ACHADOS.md). Conferência visual de uma amostra por categoria: pendente.
