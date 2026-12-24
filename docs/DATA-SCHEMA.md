## Estado real F2-LIVE-FINAL

Um piloto existente no laboratório, agregado corePilot v1 validado,10recibos/recurso8. Fonte única effects/demoResource/receipts; sem ActiveEffect duplicado ou alteração de schemas Actor/Item F1. Porta fechada. +4expired após teste explícito, +2active. Identidades reais somente em recibos locais, não no Git. Histórico abaixo.

## Estado de implantação — candidata0.2.0

Código instalado; nenhum agregado corePilot criado em Actor real. Mundo laboratório bloqueado antes de migração nativa obrigatória, aguardando autorização focal. Schema Actor/Item F1 permanece inalterado; nenhuma flag inicializada automaticamente. Histórico do desenho abaixo.

## corePilot v1 — implementado em código, não implantado

flags.dnd-concept.corePilot: formatVersion=1, pilotId, subjectRef Actor completo não sintético, revision, effects, demoResource, receipts. EffectInstance/ResourceSnapshot/proveniência existentes validados contra catálogo fechado demo v1. Recibo persistível próprio: id, fingerprint da intenção canônica validada (sem hash fraco), piloto/sujeito, revisão anterior/nova, evidência antes/depois e result committed; planejado só é confirmado com retorno/releitura. Sem derivados, AST, contexto bruto, segredos ou schema Actor/Item novo. Até256 efeitos/recibos/contribuições, 256KiB UTF-8, 24000 nós/profundidade16; tetos cumulativos, sem truncar. Ausência mantém F1; inconsistência bloqueia.

# Contratos de dados — desenho v0 (não API congelada)

## Concept Core — contratos efêmeros (16/12/2026)

Sem mudança persistida: Actor/Item, schemaVersion1, manifesto/serialização F1
preservados. Predicados/fórmulas/efeitos/recibos F2 não são gravados em Documents,
flags/settings/banco; contratos somente em memória e fixtures demo.

- A/B: IDs de contribuição/definição/instância/regra, política local, ativação e
  referência própria; validação runtime e decisões explicáveis.
- C/D: árvore trivalente, fatos explícitos, entries por contexto/partição de origem
  e descritor de check. Calculation recebe modifierResolution, predicateResults e
  integrationIssues opcionais; caminho F1 sem opt-in não os injeta.
- F2-02: AST inteira/NumericContext com classId explícito, grafo/revisão e valor de
  fórmula materializado. Nenhum resultado antigo é usado para quebrar ciclos.
- Eventos/efeitos: SubjectRef Actor/sintético, definição/instância, origem/política,
  âncora e planos revisados; não equivale a ActiveEffect persistido.
- Recursos: atual separado da capacidade, unidade demo/limites explícitos, plano
  de uma etapa e recibo de sessão; sem path livre ou clamp.
- Explicação interna separada de projeção, classificação completa/audiência/revisão.
  Documento já entregue a cliente não ganha sigilo por CSS.

API experimental: src/concept-core.ts. Persistência exige proposta/autorização e
teste próprios; nenhuma migração F2 autorizada. Tempo de sintonia excluído por F2-S-01.

## Implementação inicial F1-02

### Rolagens F1-04

Descritor de teste por IDs, snapshot das entradas e opções efêmeras. Perícia usa
`skill.ranks + mod efetivo selecionado + skill.base` (este último é ajuste manual,
não um bônus consolidado com atributo/graduação). Seleção no diálogo não altera a ficha.
CD opcional, modo de dados e visibilidade não se tornam atributos persistidos.
Chat contém apenas o teste solicitado, seus componentes e o Roll nativo; não copia
snapshot completo do Actor nem cria histórico/ledger de combate.

### Extensão compatível F1-03

Estrutura 1 recebe campos aditivos sem migrar mundos. `demo` continua vazio. Dados
manuais anteriores são conservados; os defaults são definidos pelo TypeDataModel.

- `bbaMode`: `auto` usa tabela de nível; `base` substitui a tabela por `bases.bba` e soma
  tamanho/contribuições; `total` usa só o valor consolidado, ignorando os demais termos.
  Se há `bases.bba` antigo, default é `base`; em ficha nova sem esse valor, `auto`.
- `direct`: contribuições de subtipo/outros ao BBA, diretos de resistências e bônus de PV.
  Fort/Vont base para Estamina continuam em `bases`, sem diretos nem atributos.
- `hpMode`: `manual` usa `bases.hp` como soma de DV **sem CON**; `grants` usa concessões.
  Campos manuais não são apagados ao trocar modo. Ficha nova usa concessões.
- `hpGrants[]`: ID estável, fonte, origem, nível, quantidade, faces, resultados persistidos
  e política (`explicit`, `first`, `subsequent`). Especiais/tamanho só aceitam `explicit`.
  Entradas incompletas podem ser guardadas como pendentes; resultados inválidos são rejeitados.
- CON padrão = nível × modificador de CON efetiva. `direct.hpConApplications` e sua
  fonte registram somente exceções expressamente autorizadas; nunca recebem total de DV.
  `direct.hpOther` tem fonte separada. Não há piso mínimo presumido para PV.
- `derived`: atributos base/tamanho/efetivo/modificador, CA, toque, BBA, resistências,
  Estamina, PV padrão, CON padrão/excepcional, quantidade de DV, concessões e deslocamento.
  Resultados incluem entradas/fontes/regras/decisões e passos; não são enviados pelo formulário.
- CON especial de tamanho fica em aviso (`sizeConPending`), sem bloquear o PV padrão.

`Actor.character` e `Actor.creature` compartilham `ConceptActorModel`; `Actor.demo`
conserva o schema vazio. Versão estrutural 1. Nenhuma migração automática é executada.
Entradas numéricas ausentes são `null`; não se presume pontuação inicial de atributos.

- `identity`: raça/subtipo/classe/tamanho/tendência/antecedente/TAGs como texto, nível explícito.
- `abilities.<str|dex|con|int|wis|cha>.base`: entradas inteiras, sem arredondar a digitação.
- `bases`: BBA, resistências de classe, componentes de CA, PV concedidos, DV e deslocamento.
  São concessões/ajustes manuais; progressão e equipamento não são calculados.
- `hp.current`, `stamina.current`: estado persistido, sem recuperação/clamp automático.
- `skills[]`: IDs estáveis, nome, atributo, graduações, bônus base manual e observações.
- F1-R-FIX: somente o botão de nova perícia inicia `base: 0`, `ranks: null`. Nenhum
  registro antigo com `base: null` é convertido; ausência continua pendente no motor.
- `resources[]`: IDs estáveis e contadores manuais; máximo manual explicitamente rotulado.
- `biography`: texto simples; inventário/habilidades/talentos/magias são Items incorporados.
  Efeitos usam Documents nativos somente para listagem, sem motor Concept nesta fase.
- `Item.basic`: categoria de organização, quantidade, descrição, notas e TAGs; texto simples,
  sem execução. Categoria não constitui automação oficial.

Campos derivados são expostos somente em memória, fora de `toObject()` e dos formulários.
Edição envia diferenças; conflitos já observáveis no mesmo campo
são rejeitados. A API nativa não oferece transação entre edições simultâneas de vários
clientes; isso não é um ledger nem uma garantia de serialização distribuída.

Na 0.1.2 a base da edição é conservada por caminho alterado e por array em edição;
campos intactos acompanham dados persistidos novos. O rascunho não é dado derivado nem
schema persistido. Leitura/derivados usam dados salvos atuais, sem apresentar a base antiga
como valor de leitura. Perda de edição descarta o rascunho e invalida callbacks antigos.
Arrays são enviados com IDs estáveis e comparação local integral, de forma conservadora:
adição/remoção concorrente detectada exige descarte/revisão. Não há merge distribuído novo.

O código futuro definirá modelos validados com TypeDataModel para subtipos Foundry, schemas de importação e tipos TypeScript. Este documento descreve a semântica, não pretende ser o schema final. Convenção interna: IDs e chaves em inglês estável, UI em PT-BR; preservar termos do Concept. `schemaVersion` (estrutura), `sourceRevision` (livro), `contentVersion` (entrada) e versão do sistema são independentes.

## Identidade e fontes
- `contentId`: namespace + categoria + slug estável; não reutilizar IDs removidos. Ex.: `concept.arcane.spell.ataque-certeiro`. `uuid`: referência Foundry específica de documento, não substitui ID canônico. `instanceId`: ID de item incorporado.
- `source`: `bookId`, `revision`, `printedPage` e opcional `pdfPage`, título de seção, `reviewStatus`. `origin`: `official`, `homebrew` ou `demo`. Não marcar `official` como publicação autorizada só por estar no livro.
- Cópia de item em ficha inclui revisão de origem; atualização explícita com diff e preservação de alterações locais. Links e dependências por ID estável resolvidos no carregamento.

## Actor (estado base persistido)

| Grupo | Campos conceituais | Validação |
|---|---|---|
| identidade | `kind`, `raceRef`, `subtypeRefs`, `size`, `tags` | enums/IDs verificados |
| atributos | `abilities.<id>.base`, fontes de alteração permanente | inteiro e limites conforme regra |
| progressão | `classes[]`, `levelEntries[]`, `advancementChoices[]`, `grants[]` | referência, nível, concessão única |
| perícias | `skills.<id>.ranks`, `trained`, origens | limites e pontos disponíveis |
| recursos | `resources.<id>.current`, base ou referência de fórmula, contadores | política de limites explícita |
| defesa/ataque base | ajustes manuais autorizados, fontes base | sem substituir fórmulas oficiais inadvertidamente |
| inventário | itens incorporados com quantidade, slots, estado de equipar, `equippedSince`, cargas, durabilidade | referências e contagem |
| efeitos | efeito, origem, alvo, duração, condição, cargas | controle de expiração e vínculos |
| metadados | `schemaVersion`, `recordRevision`, histórico de migração | incremento e validação |

Não armazenar CA, mod de atributo, estamina máxima e bônus finais como campos base independentes. Valores derivados são calculados e expostos por `derived`. Exceção: snapshots históricos e overrides explícitos com justificativa, não segunda fonte de verdade. PV atual, gastos, rolagens de ganho por nível e escolhas persistem. Não presumir clamp de PV (negativo pode existir), atributo ou estamina antes de verificar regra.

## Item/definição de conteúdo
Tipos previstos: `weapon`, `armor`, `shield`, `equipment`, `consumable`, `magicProperty`, `spell`, `feat`, `feature`, `class`, `race`, `background`, `condition`, `effect`, `material`, `action`, `deity`. Confirmar classificação de criatura e veículo (Actor) no design final.

Campos comuns: identidade/descrição, fonte/revisão, tags, visibilidade, requisitos, `rules[]`, `activities[]`, `automationStatus`, `grants[]`, `dependencies[]`. Equipamento: material, peso, valor, categoria, espaços, requisitos, PV/dureza, sintonia, propriedade. Arma: componentes de dano, tipo de ataque, alcance, margem e multiplicador, brutal, proficiência. Magia: tradição/escola/círculo, execução, componentes, alvos, área, duração, resistência, escalas e recursos. Classe: tabela por nível com progressões e escolhas declarativas.

`activities[]` representa ações executáveis; `rules[]` representa modificações passivas, efeitos e gatilhos. Não confundir efeito aplicado ao alvo com habilidade que o origina. `automationStatus`: `manual`, `partial`, `supported`, acompanhado de razões/pendências. `supported` só após testes de aceite.

## Contexto de resolução (efêmero)
`operationId`, `actorUuid`, `tokenUuid`, `activityId`, alvos por UUID, snapshot/revisão de origem e alvos, cena, opções de rolagem, escolhas validadas, `ruleVersion`, tempo/turno, autoridade, visibilidade. Saída: `checkResults`, `damageComponents`, `appliedModifiers`, `suppressedModifiers`, `effects`, `mutationPlan`, eventos e avisos. Não serializar segredos no chat público.

## Persistência e migração
Migrations sequenciais, idempotentes, com backup e teste em cópia. Nunca recalcular níveis antigos a partir de tabela nova sem autorização. Detectar conflitos e registrar antes/depois. Conteúdo não revisado não habilita automação silenciosamente. Versionar schemas de importação; uma importação inválida não altera dados existentes.
