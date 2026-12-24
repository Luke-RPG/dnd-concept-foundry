# Revisão final das imagens — resultado (versões 0.75.1 e 0.75.2)

Data: 22/12/2026. Escopo: todas as imagens do sistema (`assets/icones/`, 3.653 WebP; 3.651 depois de apagar 2 duplicadas), que cobrem ~4.150 itens com moldura no mundo. Só exibição; nenhuma regra mudou.

## Como foi feito
1. **Fase A (disco, em paralelo):** triagem automática (`scripts/icones/revisao-pranchas.mjs`) e 6 revisores, um por grupo de pastas, vendo todas as pranchas e ampliando as suspeitas. Retoque sem IA no próprio arquivo (backup fora do Git), pedido de troca de ligação e lista de "refazer".
2. **Correção em lote:** ligações e trocas de conteúdo, 67 desenhos refeitos (rodada 1) e retoques.
3. **Fase B (Foundry real, um revisor por vez):** moldura aplicada, painel de revisão dentro do mundo (`scripts/icones/revisao-foundry-painel.js`), amostras em 3 tamanhos (80 px, 44 px, 34 px) e ficha aberta. Quatro revisores: Equipamento + Itens mágicos; Magias; Talentos; Habilidades + Personagem + Regras + Perigos + Subtipos + Idiomas.
4. **Rodada 2:** só o que a Fase B achou; uma instalação; reconferência só do que mudou.

## Cobertura (imagens vistas, por pasta)
| Pasta | Vistas |
|---|---|
| armas | 57 |
| armaduras | 12 |
| escudos | 5 |
| consumíveis | 111 |
| ferramentas | 9 |
| outros | 67 |
| acessórios | 480 |
| magias | 947 |
| talentos | 1.138 |
| habilidades | 607 |
| referências | 220 |
| **Total** | **3.653** (todas) |

Na Fase B: Equipamento + Itens mágicos 904 miniaturas únicas (1.043 itens); Magias 945 (948); Talentos 1.196 de 1.196; Habilidades 624 de 664 + Personagem, Regras (97/97), Perigos (45/45), Subtipos e Idiomas (uma imagem cada). Verificação por script no Foundry: 4.278 itens, 4.150 com moldura (os 128 sem moldura são Classes 42, Raças 43 e divindades 43, por decisão), 3.651 URLs únicas respondendo 200, nenhuma quebrada.

## Defeitos por código (soma das duas fases)
- **D01, D17, D18:** nenhum.
- **D03 (desenho de outro item):** magias 22 + 4; talentos 7; habilidades 3 + 2.
- **D05 (texto/pseudoletras):** magias 16; talentos 18 + 1; habilidades 25; referências 2.
- **D07 (rosto/pessoa fora de lugar):** habilidades 27 fortes (+16 fracos, não refeitos); equipamento 2.
- **D09 (anacronismo):** equipamento 1; acessórios; magias ~15 + 3; habilidades 1; cápsulas (pergunta ao Lucas).
- **D10 (símbolo indevido, cruz etc.):** acessórios 5; consumíveis; magias 1 + 1.
- **D11 (silhueta some):** magias 8 + 18; acessórios ~20; talentos 3 + 5; habilidades 8 + 12; consumíveis 5.
- **D13 (aro duplo):** talentos ~35; habilidades ~6.
- **D14 (cor da tradição errada):** magias ~52 (38 corrigidas por rotação de cor, 14 refeitas).
- **D16 (quase repetição):** poucos casos; famílias intencionais mantidas.
- **D19 (moldura cobrindo/cortando):** Pérola do Poder, Manuais, losangos largos (3 ajustados); resto aceitável.

## Como cada um foi resolvido
- **Retoque (sem IA):** ~210 arquivos (texto apagado, borda, cor da tradição, gama em escuros, ampliação/deslocamento para aro duplo e plaquinha).
- **Ligação/troca de conteúdo:** 7 pares de magias, 6 cadeias de magias/talentos/habilidades, mais Transferência de Vida × Tranca Dimensional, Ressecar × Retalhar, Presas de Raposa → Serpente. 2 arquivos apagados (Passo das Brumas, Resistir ao Frio Maior) e depois Resistir ao Frio Maior recebeu desenho próprio.
- **Refeitos (último recurso):** 67 na rodada 1 + 19 na rodada 2 (14 magias, Retalhar, Resistir ao Frio Maior, Tiara do Futuro Próximo, Maximizar Magia, Desordeiros, Inspirar Dano, Escapar Ileso, Presas de Raposa).
- **Pendentes (não refeitos, ver "Perguntas para o Lucas"):** D07 fraco de 16 habilidades, D05 leve de ~7 habilidades e ~10 magias, rajadas sombrias (seringa), cápsulas modernas, cruzes em itens médicos.

## O que foi verificado no Foundry real e o que não foi
- **Verificado:** instalação 0.75.1 e 0.75.2 carregam; moldura automática em 4.150 itens; todas as URLs respondem; revisão visual completa de todas as pastas com moldura; tamanhos 80/44/34 px em suspeitos; uma ficha de item aberta (Pérola do Poder e Impacto de Ácido).
- **Não verificado:** nenhuma ficha de personagem aberta em jogo; Jogador (Player2) não testado; nenhuma regra (não era o escopo). Os atores Tet e hum não foram tocados.

## Perguntas para o Lucas
Ver `docs/ICONES-GUIA.md`, seção "Dúvidas abertas da revisão final".
