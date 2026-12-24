# AUT-3 — Limiares de perícia: levantamento para aprovação

Fonte: Livro do Jogador R95, capítulo II (perícias), p.22–29. Levantei **todas** as 23 linhas com limiar (mais 1 descartada) que citam um número de graduações. Nada foi codificado: a proposta (seção 7) pede a sua aprovação da lista antes. Os textos dos livros não são copiados; são resumos.

Legenda do tratamento: **A** = automática (entra no cálculo da ficha); **C** = condicional (bônus aparece no teste com a condição escrita e só vale quando o jogador/Mestre marca a condição); **V** = vantagem no teste da perícia (precisa do adaptador de rolagem suportar vantagem — a conferir); **I** = interpretativa (texto na ficha, sem automação); **P** = depende de outra fase.

| # | Perícia | Limiar | Condição extra | Efeito (resumo) | Tratamento proposto |
|---|---|---|---|---|---|
| 1 | Acrobacia | 5 graduações | lutando na defensiva | +1 de sorte na CA | C (a ação "lutar na defensiva" é marcada no combate) |
| 2 | Acrobacia | 10 graduações | defesa total | +6 de sorte na CA em vez de +4 | C (ajusta o valor da defesa total) |
| 3 | Arte da Fuga | 5 graduações | talento Furtivo | vantagem nos testes da perícia | V |
| 4 | Atletismo | 5 graduações | talento Atlético | vantagem nos testes da perícia | V |
| 5 | Atletismo | 10 graduações | armadura dentro d'água | +4 de competência para não perder a ação | C |
| 6 | Cavalgar | 5 graduações | — | libera 4 manobras de montaria | I (lista de manobras: fase de habilidades) |
| 7 | Concentração | 10 graduações | — | +3 pontos de estamina | **A** (soma na estamina máxima) |
| 8 | Furtividade | 10 graduações | penumbra | +4 de competência | C |
| 9 | Furto | 5 graduações | talento Mãos Hábeis | vantagem | V |
| 10 | Operar Mecanismos | 10 graduações | ferramentas de Ladino | vantagem | V + C (precisa do item) |
| 11 | Artes Mágicas | 5 graduações | objetos mágicos | +1 de competência em Avaliação | C |
| 12 | Avaliação | 10 graduações | — | +1 de competência em Obter Informação | **A** (entra na outra perícia) |
| 13 | Investigação | 10 graduações | procurar armadilhas | +4 de competência | C |
| 14 | Usar Instrumentos Mágicos | 5 graduações | talento Aptidão Mágica | vantagem | V |
| 15 | Medicina | 5 graduações | talento Autossuficiente | vantagem | V |
| 16 | Sobrevivência | 10 graduações | testes de Navegação | +4 moral | **A** (entra na outra perícia) |
| 17 | Blefar | 5 graduações | talento Enganador | vantagem | V |
| 18 | Diplomacia | 5 graduações | talento Persuasivo | vantagem | V |
| 19 | Disfarce | 10 graduações | kit de disfarces | vantagem | V + C |
| 20 | Intimidar | 5 graduações | talento Comportamento Ameaçador | vantagem | V |
| 21 | Manipulação | 10 graduações | Carisma ≥ 20 | vantagem | V (atributo vem da ficha) |
| 22 | Percepção | 5 graduações | talento Prontidão | vantagem | V |
| 23 | Sentir Motivação | 10 graduações | pessoas com vínculo | +4 de competência | C |
| 24 | (linha 1073) | — | — | texto de Obter Informação, sem limiar | descartada |

**Resumo (23 limiares):** 3 automáticas puras (7, 12, 16), 7 condicionais, 12 de vantagem (9 dependem de um talento citado pelo nome; usarão a chave estável da habilidade), 1 interpretativa; a linha 24 foi descartada (texto sem limiar). Seu exemplo (Usar Instrumentos Mágicos + Aptidão Mágica) é a linha 14.

## Pré-requisito técnico (a confirmar antes de codificar as 10 de vantagem)
A rolagem das perícias já existe (`rollActorCheck`), mas preciso conferir se ela suporta **vantagem/desvantagem** (2d20, o maior). Se não suportar, a primeira entrega da fase é esse suporte (testado), porque outras automações (Aptidão, Furtivo etc.) dependem dele.

## Situação
Aprovado por Lucas (19/12/2026): condicionais viram caixas na ficha (área Efeitos) e linhas ligáveis na janela de rolagem. **Implementado na 0.19.0 (ADR-059):** linhas 1–5 e 7–23, exceto a 6 (Cavalgar, interpretativa). Pendências: testar cada linha em jogo real; chaves estáveis para talentos e linhas de perícia (hoje por nome).
