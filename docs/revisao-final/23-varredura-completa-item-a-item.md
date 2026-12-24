# 23 — Varredura completa, item a item, no Foundry real (0.87.6, 23/12/2026)

Pedido de Lucas: passar por **todos** os itens, testando de verdade. Feita como **Mestre** (lotes) e, para o fluxo de mesa, também como **Jogador** (aba separada). Harness: `scripts/revisao-harness.js` (`REV.varrerArmas`, `varrerArmaduras`, `varrerEfeitos`, `varrerMagias`). Prova = E4 (Foundry real, dados fixos).

| Varredura | Quantos | Como foi testado | Resultado |
|---|---|---|---|
| Armas | 89 de 89 | cada arma ataca (d20 fixo) e causa dano (dados fixos); conta feita fora do sistema: dados + Força + refinação | **89/89 certas** (22 pareciam diferentes só porque a refinação +N e os dados extras eram somados: conferido um a um) |
| Armaduras e escudos | 88 de 88 | cada peça equipada sozinha; CA = 10 + bônus + refinação + Destreza limitada | **88/88 certas** depois da correção do escudo (ver abaixo). Armaduras com Força mínima 18 e personagem com Força 16: bônus cortado pela metade, como o livro manda |
| Efeitos automáticos (CA, ataque, dano, resistências, iniciativa, deslocamento, perícias, PV, atributos) | 1.223 itens / 1.128 linhas | cada item entra numa ficha limpa; cada linha precisa virar efeito e o número da ficha mudar como o texto diz | **1.205 certos**; 18 explicados (efeito que depende de outros talentos, magias que só valem lançadas, e o achado F1 abaixo). Atributos: 69/69 itens com linha «atributo:» conferidos |
| Magias | 948 de 948 | cada magia lançada de verdade com alvo marcado; cartão conferido contra os dados da magia: círculo, área e botão de posicionar, resistência e CD, ataque, alcance, duração | **948 lançadas, 923 sem nenhuma divergência**; as 25 restantes: 23 são magias de ataque (a resistência vem depois do acerto: correto), 1 pede 2º conjurador (diálogo «Magia conjunta»: correto), 1 é nome repetido (F4) |
| Habilidades de classe | 42 classes no nível 20 / 575 habilidades / 234 ativáveis | cada habilidade usada pelo botão «Ativar» da ficha | 163 funcionam de primeira; 64 funcionam com alvo/token; **7 só gastam o uso sem efeito (F2)** |
| Consumíveis | 119 | cada um usado por ficha com 2 unidades | **89 gastam 1 e dão cartão**; os 30 restantes são munição (cartão sem gastar: só gasta ao atacar) |
| Acessórios e outros com uso | 205 | cada um usado | **205/205** deram cartão ou aviso |
| Fluxo do Jogador (aba 2) | — | Jogador lança Bola de Fogo; Mestre rola a resistência; Jogador rola o dano (25); Mestre aplica (PV 99→74); poção (2→1, +PV); Escudo Arcano (CA 14→18) | tudo certo; ver F3 |
| Crítico e erro crítico | 1 caso de cada | ver [21](21-roteiro-critico-e-erro-critico.md) | funciona |

## Corrigido nesta rodada (0.87.6)
- **Escudo com limite de Destreza** (Escudo Grande de Corpo, Escudo contra Explosões): a CA passava do limite (+2) do livro; agora limita.
- **Hibernar** recupera o dobro do VALOR de Constituição (livro), não do modificador.

## Achados novos (nada foi mudado no seu mundo)
- **F1 (P2)** 83 itens do mundo têm o campo manual «Efeitos» diferente da tabela do sistema, e o manual vale mais. Ex.: **Passo Ninja** perdeu «deslocamento +1,5»; **Bravura Incondicional** usa «resistencia» onde a tabela diz «vontade». Lista completa: [22](22-efeitos-manuais-divergentes.md). Decisão sua: manter ou apagar o campo manual.
- **F2 (P2)** Geomante (Invocar Elemental Menor/Maior/Superior, Manipular Água/Fogo/Madeira) e Alquimista (Experimento Eloquente) só têm contagem «2/dia»: o botão gasta o uso **sem cartão e sem efeito**. Pelo livro, dá para automatizar (dano em área e invocação).
- **F3 (P3)** «Rolar dano de todos os alvos» não faz nada, sem aviso, quando o alvo é do Mestre e quem clica é o Jogador (precisa usar o botão «Dano» de cada linha). E, para o Mestre aplicar o dano que o Jogador rolou, o botão se chama «Dano» (não «Aplicar»).
- **F4 (P3)** «Estação dos Ousados» existe duas vezes no mundo (3º e 4º círculo). Conferir qual é a do livro.
- **F5 (método)** o teste antigo de raças estava desatualizado (esperava ajustes de atributo num campo hoje zerado; eles vêm das concessões da raça): substituído pela checagem de linhas «atributo:».

## O que esta varredura NÃO prova (honestidade)
- **Dano de cada magia**: só conferi estrutura (círculo, área, CD, etc.) nas 948; o número do dano foi provado em amostras (Bola de Fogo, Escudo Arcano, Cura). Conferir o dado de cada magia contra o livro continua sendo trabalho de leitura (auditoria 08/09).
- **Talentos (1.196)**: testados só pelas linhas de efeito (618 com efeito) e pela concessão de classe; talento sem linha de efeito é texto.
- Referências (273), idiomas (71), subtipos (60), antecedentes (23): sem mecânica própria além dos efeitos acima.
- Tudo como Mestre em lote; o Jogador só no fluxo de mesa descrito.
