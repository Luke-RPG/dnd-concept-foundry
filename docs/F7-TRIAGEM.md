# F7-01 — Triagem dos livros (proposta para aprovação de Lucas)

**Data:** 18/12/2026 · **Estado:** proposta, nada foi importado nem implementado.
**Regra desta fase (decisão de Lucas):** primeiro catalogar tudo, salvo em pastas por tipo com todas as informações; só depois de tudo catalogado entra a automação (poção cura, talento altera a ficha etc.). Esta triagem só separa e conta.

## Como foi feito (comprovado)
- Texto extraído dos 6 PDFs com `pdftotext` (local, em `.local/livros-txt/`, fora do Git) e conferência de páginas em imagem renderizando o PDF.
- Contagens feitas por script sobre o padrão de cada livro (nome, etiqueta, "Círculo:", "Aura:"). São **aproximadas (≈)**: cada lote será conferido um a um na importação.
- Lista nominal preliminar (nome, tipo, página) em `.local/triagem/catalogo-preliminar.json` (privada, não vai ao Git).

## Fontes
| Livro | Rev. | Páginas PDF | Conteúdo para catálogo |
|---|---|---|---|
| Livro do Jogador | R95 | 523 (impressa = PDF) | raças, classes, talentos, equipamento, divindades, condições, venenos… |
| Livro dos Itens Mágicos | R09 | 109 | ≈630 itens e propriedades mágicas |
| Magias Arcanas | R23 | 104 | ≈431 magias |
| Magias Divinas | R23 | 46 | 226 magias |
| Magias Silvestres | R23 | 46 | ≈189 magias |
| Magias Sombrias | R23 | 21 | 100 magias (só círculos 0–4) |

Só os três primeiros estão em `sources/inventory.json`; os livros de magia divina, silvestre e sombria ainda precisam ser registrados (hash, revisão).

## Estrutura de pastas proposta
Cada pasta vira um compêndio (ou pasta dentro de compêndio) no Foundry. Entre parênteses: quantidade ≈ e páginas do livro.

**1. Raças e subtipos** (Jogador cap. III, p.39–82)
- Raças ≈43 (uma por página, p.40–82) · Subtipos (tabela p.16, em imagem — a contar na importação)

**2. Classes** (Jogador cap. IV, p.83–268)
- Classes 42 · Habilidades de classe (centenas; contadas por classe na importação) · Domínios de clérigo ≈24 (p.121–128, tabelas em imagem) · Listas de magias por classe (relação classe → magia por círculo; 7 classes em imagem: p.103, 161, 174, 191–193, 231, 241, 251)

**3. Personagem — apoio**
- Antecedentes 15 (p.37–38) · Posições sociais 10 (p.295–297) · Divindades 43 — 34 maiores, 9 menores (p.299–341) · Tendências 9 (p.387–389)

**4. Talentos** ≈1.183 (Jogador cap. XI, p.390–523), separados como o próprio livro separa
- 1º nível 37 · Raciais ≈265 (por raça) · De perícia 33 · De classe ≈404 (uma subpasta por classe) · Cooperativos 18 · Metamágicos 73 · Gerais 179 · De combate 174
- Talento que serve a mais de uma classe/raça = **um registro só** com várias etiquetas.

**5. Habilidades avulsas**
- Habilidades incomuns 21 (p.17–20) · Benefícios de equipe 29 (p.348–352)

**6. Magias** ≈946, pastas por natureza e depois por círculo
- Arcana ≈431 (círculos 0–9; 7 escolas) · Divina 226 (0–9) · Silvestre ≈189 (0–9) · Sombria 100 (0–4)
- Escola, descritores (ex.: bonificação, cura, fogo) e página viram campos/etiquetas.

**7. Equipamento comum** (Jogador cap. V, p.269–294)
- Armas ≈53 em tabela de imagem (p.274–275) + descrições ≈57 + maestrias · Armaduras 12 e escudos 4 (p.277–278) · Minérios: 17 para armadura/escudo e 20 para arma (p.279, imagem)
- Bens e serviços ≈180 linhas (p.280, imagem): itens de viagem ≈59, munição ≈45 (flechas/virotes/balas), alquímicos ≈19, bombas ≈13, proteções químicas 12, poções de ervas 14, poções de cura 5 / mana 3 / estamina 3, trajes 7, transporte 6
- Pergaminhos (10 faixas de preço por círculo) e varinhas (5) aparecem só como linhas de preço — ver pergunta 3.

**8. Itens mágicos** ≈629 (Itens Mágicos R09)
- Propriedades para armadura/escudo 20 (livro diz 20) · Propriedades para arma ≈25 (livro diz 21; conferir)
- Por espaço do corpo: cabeça 46 · face 56 · pescoço 52 · ombros 41 · corpo (armaduras/robes) 51 · escudos 39 · pulsos 33 · mãos 43 · anéis 72 · cintura 21 · pés 34 · vestimenta 23 · bijuteria 19 · aventura 19 · armas mágicas 35
- Cada item traz aura (arcana/divina/silvestre/sombria), preço (às vezes por variante +2/+4/+6), peso, espaço e pré-requisitos de construção. Tabela de raridade em imagem (p.3).

**9. Perigos**
- Venenos ≈31 e doenças 16 (p.378, imagem)

**10. Referência (não são itens; viram páginas/tabelas de consulta)**
- Condições 34 (p.370–373) · Efeitos de crítico e erro crítico (p.364–368, imagens) · Carga (p.375) · Materiais e dureza (p.376) · Tabelas de nível/subtipo · Perícias (39, já no sistema)

## Navegador de compêndios (referência: prints do PF2e enviados por Lucas, 18/12/2026)
Objetivo de Lucas: um compêndio completo e navegável como o do PF2e. Pelos prints, o modelo é: **7 abas no topo**, cada uma com busca por texto, ordenação, filtro por **traços** (etiquetas), **categorias**, e filtros próprios (tradição e círculo nas magias; tipo de inventário e filtros de armadura no equipamento; perícias nos talentos), mais **raridade** e **fontes**. Lista com ícone, nome, selo de raridade e valor. Isso é a interface (F7-02, depois dos dados); a triagem já precisa garantir que cada registro tenha os campos que esses filtros usam.

Mapa proposto (nossas 7 abas, mesmos nomes do PF2e):
| Aba | O que entra dos nossos livros | Filtros que os dados precisam permitir |
|---|---|---|
| Ações & Habilidades | habilidades de classe, habilidades incomuns (21), benefícios de equipe (29), manobras e complicações de combate | origem (classe/raça/geral), classe, nível, etiquetas |
| Bestiários | **vazia por ora**: os 6 livros não trazem criaturas | — |
| Campanha | raças e subtipos, classes, antecedentes, divindades, domínios, tendências, posições sociais, condições e tabelas de referência | tipo, raça/classe, divindade (tendência), fonte |
| Equipamento | armas, armaduras, escudos, minérios, bens, munição, alquímicos, poções, transporte, itens mágicos e propriedades | tipo de inventário (arma, armadura, consumível, equipamento, escudo, kit, munição, recipiente, tesouro), raridade (itens mágicos: incomum…artefato), aura, espaço do corpo, armadura leve/média/pesada, categoria da arma, preço |
| Talentos & Características | os ≈1.183 talentos | categoria (1º nível, racial, perícia, classe, cooperativo, metamágico, geral, combate), classe, raça, perícia, pré-requisito |
| Perigos | venenos e doenças | tipo (ingestão, ferimento, contato, inalação), CD de Fortitude, duração |
| Magias | ≈946 magias | natureza (arcana/divina/silvestre/sombria — o equivalente da "tradição"), círculo 0–9, escola, descritores, tempo de execução, teste de resistência, classe |

Em todas as abas: **fonte** = livro + revisão + página (para o filtro "Fontes"). Campos de filtro entram no esquema de cada tipo desde o início, mesmo antes de a automação existir.

## Atualização 19/12: equipamento é uma ficha só
Por decisão de Lucas, armas, armaduras, escudos, consumíveis, acessórios e itens mágicos usam **a mesma ficha de equipamento** com subtipo (já implementada na 0.13.0, ADR-049). Isso reduz as categorias novas necessárias; restam como categorias próprias apenas as que não são equipamento (antecedente, divindade, domínio, condição, veneno/doença, propriedade mágica, benefício de equipe, habilidade incomum).

## O que isso exige do sistema (hoje só existem 6 categorias de item)
Hoje: equipamento, característica, talento, magia, classe, raça. Faltam para esta triagem: **antecedente, divindade, domínio, condição, veneno/doença, munição/consumível, minério/material, propriedade mágica, benefício de equipe, habilidade incomum**. Isso será o desenho do esquema (F7-02), depois que você aprovar as pastas.

## Pendências e riscos (ditos com franqueza)
- **Tabelas em imagem** (armas, minérios, bens, venenos/doenças, domínios, listas de magias por classe, críticos): precisam ser transcritas lendo a imagem; risco de erro de leitura, por isso cada lote terá conferência visual.
- **Contagens aproximadas**: talentos, habilidades de classe e linhas de bens ainda serão conferidos um a um.
- **Itens mágicos**: o capítulo "X" aparece duas vezes (mãos e itens de aventura, p.66 e p.100); trato como erro de numeração do livro.
- **Direitos**: o conteúdo dos compêndios terá texto dos livros. Pelas regras do projeto, ele fica **só local**, fora do Git e do pacote `dist`.
- Não li ainda, para esta triagem, o conteúdo de cada classe/raça/magia: só estrutura e contagem.

## Decisões que preciso de você
1. As pastas acima e o mapa das 7 abas do navegador estão certos? A aba Bestiários fica vazia até haver livro de criaturas — ok? Falta algo que você viu nos livros?
2. **Talentos de classe**: uma subpasta por classe (41) com um registro por talento e várias etiquetas — ok?
3. **Pergaminhos e varinhas**: criar só modelos genéricos por círculo (15) e, na automação, "transformar magia em pergaminho/varinha", em vez de duplicar 946 itens — ok?
4. **Itens com variantes (+2/+4/+6, I/II/III)**: um registro com as variantes, ou um item por variante?
5. **Direitos**: confirmar que o catálogo com texto dos livros fica só na sua máquina (compêndio privado), nunca no Git nem em pacote público.
6. **Ordem de importação** sugerida (cada etapa só começa com o esquema do tipo aprovado): (a) armas, armaduras, minérios e poções — pequeno e já usa campos que o sistema tem; (b) bens, munição, alquímicos, venenos; (c) magias por natureza; (d) itens mágicos; (e) raças, classes, antecedentes, divindades; (f) talentos. Automação só no fim.

## Respostas de Lucas (19/12/2026)
2) talentos numa pasta só, com etiquetas; 3) pergaminho/varinha por botão na magia; 4) um registro por variante; 5) catálogo com texto só no PC dele; 6) ordem aprovada, mas **antes** todas as fichas de item (feitas na 0.14.0, ADR-050), depois o catálogo, por último a automação. Pergunta 1 (pastas/abas) sem objeção.
