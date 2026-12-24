# 21 — Roteiro: tabela de crítico e de erro crítico (RR-CRIT)

Pedido de Lucas (23/12/2026): conferir se a tabela de crítico existe e deixá-la na bateria. **Ela existe** (feita em 22/12): `src/data/crit-tables.ts` (12 tipos de dano críticos, pp.364–366; 9 grupos de erro crítico, pp.367–368), `src/engine/combat/crit-effects.ts` e `src/foundry/critical-tables.ts`. Trauma sobe sozinho a cada crítico confirmado (ADR-083).

## Prova no Foundry real (0.87.6, Mestre) — E4
| Passo | Resultado |
|---|---|
| Espada Longa, d20 20 natural, confirma com 20 | cartão «Crítico confirmado», **Trauma I** entra na ficha do alvo, botão «Rolar tabela de crítico» |
| Botão com dado 7 (d20, Cortante) | «Corte preciso no tecido, alvo fica sangrando»; efeito «Crítico Cortante nº 7» + condição **Sangrando** na ficha; duração «manual» |
| d20 = 1 no ataque | cartão «Erro crítico» com botão «Rolar erro crítico» |
| Botão com dado 12 (Lâminas, machados e espadas) | «desajeitado por 2 turnos»; **Desajeitado** na ficha de quem atacou, 2 rodadas |

## Roteiro para repetir a cada versão (RR-CRIT)
1. Para cada um dos 12 tipos (cortante, perfurante, concussivo, fogo, necrótico, ácido, sônico, energia, veneno, radiante, frio, eletricidade): causar crítico, rolar a tabela com **cada face do dado** (d4/d10/d20) e comparar o texto, a duração e o efeito na ficha com a tabela do livro (a imagem da página, não o texto de OCR).
2. Para cada um dos 9 grupos de erro crítico: rolar cada face; conferir o grupo escolhido pela arma (ex.: Adaga → «Lâminas»).
3. Trauma I → II → III em críticos seguidos; «Nascido com a Sorte» imune a erro crítico.
4. Jogador (dono do atacante) rola o crítico no alvo que é do Mestre: sai cartão «aguardando o Mestre» com botão Aplicar (o jogador não escreve na ficha alheia).
5. Dano extra da tabela entra no **próximo** dano do golpe; dano máximo (`max`) respeitado.
6. Recuperação é manual (como o livro): conferir que o texto de duração aparece.

Pendente: passos 1–6 completos (só foi provado um caso de cada). As linhas da tabela foram transcritas das imagens: conferir cada linha contra o livro (E0 até lá).
