# Auditoria focal — Fase 1

## Decisões aprovadas e escopo vigente — 15/12/2026

O responsável confirmou F1-Q-01 a 05 e 07 na retomada. As definições abaixo substituem
as interpretações provisórias do checkpoint anterior. As fórmulas de seleção de atributos,
CON padrão e a política provisória de testes de atributo são **decisões explícitas do
responsável**, distinguíveis das fórmulas/tabelas diretamente publicadas no livro.

- **F1-Q-01:** Fort = base + maior(FOR, CON) + tamanho + diretos; Reflexo usa maior(DES, INT);
  Vontade usa maior(SAB, CAR). Sempre modificadores dos atributos efetivos; nunca soma do par.
  Contrato puro aceita política fixa/maior para futura exceção autorizada, sem motor F2.
- **F1-Q-02:** piso((atributo−10)/2) continua acima de 59. Conferência adicional autorizada:
  Magias Silvestres R23, p. impressa 44 = **PDF 45**, Errante Colossal FOR 65 (+27).
  Não utilizar a criatura para deduzir regras de PV ou conjuração; não extrapolar utilizações de magias.
- **F1-Q-03:** PV padrão = soma de DV + **nível × CON efetiva** + outros bônus. Quantidade
  de DV é independente do nível. Resultados persistidos não são rolados ao recalcular.
  Exceções de CON são entradas separadas, com fonte obrigatória para produzirem resultado.
- **F1-Q-04:** bases físicas excluem tamanho. A tabela p. 14 contribui em memória para
  FOR/DES/CON; base nunca é reescrita. Limites naturais geram aviso, sem clamp, morte ou condições.
- **F1-Q-05:** BBA padrão segue literalmente a tabela p. 14: 1–3→1, 4–6→2, 7–9→3,
  10–12→4, 13–15→5, 16–18→6, 19–20→8. O salto é intencional. Somar tamanho e contribuições
  explícitas, sem somar a antiga base manual à automática. Modos de compatibilidade documentados no schema.
- **Estamina:** Fort/Vont base excluem atributos, tamanho, subtipo e outros bônus diretos.
  BBA e atributos efetivos são derivados; CON participa novamente se for o maior modificador.
- **F1-Q-07:** atributo = d20 + mod; perícia = d20 + graduação + mod escolhido + ajustes;
  resistência = d20 + resistência total; iniciativa = d20 + DES. Todos aceitam ajuste situacional.
  Sem CD, só resultado; com CD, comparar total. Somente resistências usam 1/20 automáticos.
  Atributos usam comparação provisória aprovada. Vantagem/desvantagem considera o dado mantido.

**Ressalva ainda aberta — F1-Q-03-T:** a CON adicional na concessão de tamanho da p. 14
não foi definida. Não aplicar uma vez por dado nem inferir de criaturas prontas. PV padrão
pode ser exibido com aviso dessa parcela não automatizada. DV especiais/tamanho exigem
resultados finais explícitos; máximo/piso não são generalizados a essas concessões.

Treinamento, Inepto, efeitos de condição e exceções específicas continuam manuais. Sem Forçar,
consumo de Estamina, progressão completa, aplicação de dano ou automação de conjuração.

## Histórico do checkpoint anterior (substituído pelas decisões acima)

Fonte principal: Livro do Jogador R95 local autorizado. Páginas impressas coincidem com
as páginas PDF nos trechos abaixo. Não constitui auditoria integral. Sem transcrição
de capítulos, arte ou conteúdo de compêndio. PDFs/extrações ficam fora do Git.

| ID | Página | Escopo verificado |
|---|---|---|
| F1-R-ROUND | 4 | Divisões arredondam para baixo |
| F1-R-ADVANTAGE | 4 | Dois d20; maior na vantagem, menor na desvantagem |
| F1-R-ABILITY | 5, tabela visual | Modificadores de 1 a 59; fórmula equivalente nesse domínio: piso((valor−10)/2) |
| F1-R-LIMIT | 5–7 | Limites físicos por tamanho; exceções por itens/efeitos temporários/manuais; não aplicar morte/condições automaticamente |
| F1-R-HP | 7, 10, 14 | CON retroativa por nível; primeiro DV máximo, seguintes com piso de metade; DV adicionais por tamanho. Integração do bônus de CON adicional pendente de decisão |
| F1-R-AC | 11 | CA comum soma 10, armadura, escudo, DES, tamanho, deflexão, armadura natural e sorte; componentes inseridos já resolvidos |
| F1-R-TOUCH | 14 | CA toque exclui armadura, escudo e armadura natural |
| F1-R-STAMINA | 12 | Base de tamanho + CON + Fort base + Vont base + BBA + maior modificador; CON pode participar duas vezes |
| F1-R-SIZE | 14, tabela visual | Ajustes de CA/BBA/Fort/Reflexo, DV adicionais e deslocamento por tamanho; sem progressão de raça/classe |
| F1-R-SAVE | 6–7, 15 | d20 + base + atributo pertinente; 1 natural falha e 20 sucesso nos testes de resistência. Escolha do atributo ainda solicitada |
| F1-R-SKILL | 21 | Perícias sem sucesso/falha automáticos em 1/20; treinamento/Inepto/graduações exigem contexto; infraestrutura manual, sem concessão de pontos |
| F1-R-INITIATIVE | 344 | d20 + modificador de DES; desempate DES, INT, CON, depois mestre; rolar na ficha não altera Combat nesta fase |

## Ambiguidades encaminhadas ao responsável

- **F1-Q-01:** p. 6 e 7 vinculam pares de atributos às resistências, p. 15 usa singular.
  Aguardar definição antes de escolher maior/soma/atributo contextual.
- **F1-Q-02:** tabela p. 5 termina em 59, mas os limites físicos atingem 160. Não extrapolar
  a tabela sem confirmação; valores não auditados permanecem pendentes.
- **F1-Q-03:** p. 7 aplica CON por nível; p. 14 lista DV adicionais com mais CON.
  Confirmar número de aplicações de CON por concessão de tamanho antes do total de PV.
- **F1-Q-04:** confirmar se bases físicas digitadas já incluem ajustes de tamanho, para não
  aplicar duas vezes nem impor limite sobre a entrada errada.
- **F1-Q-05:** BBA p. 14: texto sugere equivalência ao nível, tabela apresenta outra
  progressão (incluindo salto nos níveis finais). Nesta fase a base é manual, sem escolher
  silenciosamente entre texto e tabela; progressão completa fora do escopo.
- **F1-Q-07:** confirmar fórmula geral de teste de atributo e de perícia. As páginas
  iniciais consultadas descrevem d20, modificadores e situações, mas não foi localizada
  fórmula geral explícita; questão enviada ao responsável. Não inferir por outros sistemas.

## Implementado no checkpoint parcial de F1-03

Modificadores restritos à tabela auditada, limites físicos como aviso (sem clamp automático),
CA/toque com componentes já resolvidos manualmente, BBA base informado + bônus de tamanho,
Estamina com Fort/Vont **base** informadas (não totais com atributo), deslocamento da tabela
ou entrada manual explícita e modificador de iniciativa. Componentes não informados deixam
o resultado pendente; ausência não é convertida em zero. Bônus físicos de tamanho e seleção
das resistências não foram ativados enquanto aguardam decisão.

Concessões de DV têm função pura para máximo inicial e piso de metade em resultados
subsequentes, sem lançar dados; a integração ao PV máximo aguarda F1-Q-03.
Referências, entradas, origem e pendências acompanham os resultados em memória.

Magias locais disponíveis são R23, enquanto o pedido cita R22. Não utilizadas para
automação: F1 não implementa conjuração. Resolver revisão antes de futuro ticket de magias.
