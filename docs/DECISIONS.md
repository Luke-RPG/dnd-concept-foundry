## ADR-040 — Transporte da intenção de combate, informação oculta e armazenamento (F3-06)

**Decisão (17/12/2026):** a intenção do jogador chega ao GM como ChatMessage sussurrada aos GMs com flag `dnd-concept.intent`; o remetente é o usuário informado pelo servidor em `createChatMessage`, nunca um campo do conteúdo. `socket` permanece `false`. Somente o GM designado executa; remetente deve ser GM ou Owner do atacante; o GM aprova ataques de jogadores salvo o setting `combatAutoApprove`. Cartão público não revela CA, PV nem CD do alvo; o detalhe vai por sussurro ao GM. O registro de operações fica num JournalEntry oculto (ownership padrão NONE) como JSON em texto; nunca em setting de mundo. Substitui a nota de ADR-037 sobre socket para intenções.

**Adendo F3-07 (17/12/2026):** o fluxo passou a ser por golpe (acerto → botões de confirmar crítico e dano). Cliques de jogadores usam o mesmo transporte (flag `followup`). O cartão público não contém CA/PV/CD; o Mestre vê esses dados porque o hook `renderChatMessageHTML` os injeta no DOM a partir do JournalEntry oculto (nada sigiloso viaja na mensagem). Mensagens de transporte são ocultadas no chat e apagadas pelo GM após o uso.

**Riscos aceitos:** sem CAS; sem atomicidade entre Actors; GM Assistente pode ser activeGM. Ver docs/tickets/F3-06.md.

## ADR-039 — Decisões autorais de combate (17/12/2026)

**Estado: APROVADA POR LUCAS** (respostas às pendências de RULES-AUDIT-F3). Complementam o livro onde ele é omisso; não alteram texto do livro.

1. **Fim da cadeia:** a última coisa atingida é sempre PV temporário e depois PV real.
2. **Dano maciço:** só avalia se o golpe foi **físico, único** e a parcela que **entrou em PV real** (não em PV temporário) é ≥ limiar (base do tamanho + valor de CON). Calculado **depois de todos os cálculos** do golpe.
3. **Ataque Extra (n):** n ataques adicionais, sem penalidade, utilizáveis somente em **ataque total** (ação total). Não é o −5 dos ataques múltiplos (p.17).
4. **Brutal** exige acertar a CA.
5. **Machucado/Ferido/Ferido Gravemente** valem ao **atingir** 50/30/10% (≤), para todas as criaturas; dados de dano são rolados **por golpe**.
6. **Estamina:** a decisão é sempre **antes da jogada**; o narrador pode permitir depois (decisão de GM registrada no recibo).
7. **Acúmulo:** bônus de **sorte e de circunstância acumulam** em tudo; demais tipos: vale o maior (como a CA, p.11) — confirmar com Lucas.
8. **Adendo (17/12/2026):** dado extra do alvo ferido entra **antes** das mitigações; imunidade, vulnerabilidade e reduções agem **depois** de todo o dano causado; dano maciço usa **somente o dano que entrou em PV real** (limiar e CD); vantagem+desvantagem **cancelam**; "Reflexo" de atacar item = valor total. Fórmula final: docs/DAMAGE-SEQUENCE.md.

## ADR-036 — Claude Code como agente principal (17/12/2026)

**Estado: APROVADA POR LUCAS.** ChatGPT/Codex deixam de ser obrigatórios; revisão independente adicional é opcional. Permissão ampla de Lucas para editar arquivos e instalar ferramentas de apoio, mantidas as barreiras de AGENTS.md (backup antes de instalar no Foundry, sem push/destruição sem pedido, dependências justificadas). Sem mudança de regras, código ou arquitetura.

## ADR-037 — Autoridade de combate: GM como executor (17/12/2026)

**Estado: APROVADA POR LUCAS (proposta A da auditoria inicial).** Jogador envia *intenção*; o cliente do GM valida (permissões, alvos, revisões, custos), rola/resolve e aplica. Sem GM conectado: operação fica *pendente* ou é rejeitada com explicação; nunca eleva permissões. Ledger por `operationId` (revisão, etapas concluídas) gravado no Actor afetado serve a idempotência e retomada; **não promete atomicidade** entre documentos. Undo = operação compensatória do GM. Rejeitadas: B (cada cliente aplica no que possui — não fere alvos alheios) e C (servidor/socket privilegiado externo — escopo e dependência). Proibido reutilizar a autoridade do piloto F2 como protocolo. Detalhes por ticket F3-05.

## ADR-038 — Ficha visual final só após ficha funcional (17/12/2026)

**Estado: APROVADA POR LUCAS.** Implementação do Códice de Obsidiana (DESIGN-01–16) ocorre depois da ficha totalmente funcional (mecânicas e automações para jogador e mestre, pronta para jogar). Até lá, UI funcional sobre a ficha F1-R com tokens CSS e componentes reutilizáveis, sem arte final. DESIGN-12 segue sem decisão. Os arquivos de imagens têm nomes divergentes; identificar por conteúdo/índice `LEIA-ME.md` quando chegar a hora, nunca pelo nome do arquivo. Roteiro: docs/PATH-TO-PLAYABLE.md.

## ADR-035 — Encerramento técnico F2 e ressalva visual (17/12/2026)

**Estado: APROVADA POR LUCAS.** Fonte: solicitação “D&D Concept — Encerramento definitivo da Fase2”, autoriza uma tentativa final objetiva e dispensa exclusiva do zoom real150/200% se houver bloqueio de ferramenta/autenticação/controle. Não solicitar novamente confirmação dessa dispensa.

Tentativa desta entrega: controlador documentado do Edge retornou “Browser is not available: edge” antes de abrir aba. Encerrada a tentativa, sem procurar outros meios indefinidamente, contornar autenticação, alterar permissões/dados ou usar CSS/viewport/escala lateral como equivalência.

Decisão: classificar ambos os níveis **NÃO VALIDADO — EXCEÇÃO ACEITA PELO RESPONSÁVEL**. Preservar fixtures de zoom e interface real100% aprovadas; transferir validação real ao backlog F8-02. A dispensa visual não reabre automaticamente F2 nem dispensa segurança, preservação ou persistência. Não foi identificado outro defeito impeditivo no conjunto de evidências revisado.

**F2 — IMPLEMENTAÇÃO E VALIDAÇÃO TÉCNICA CONCLUÍDAS, COM RESSALVA DOCUMENTADA DE ZOOM.** Aceite formal consolidado sujeito à revisão independente do novo pacote final pelo ChatGPT, sem reabrir automaticamente o requisito dispensado. Relatório vigente: F2-CLOSURE-REPORT.md.

Limites: somente Concept Core experimental/piloto controlado, sem CAS, transação distribuída, exclusão global ou sigilo garantido por flags; não generalizar para multiplayer. Nenhuma regra de jogo alterada, sem código novo, exceção de segurança ou nova porta geral. API geral bloqueada; experimental fechada. F3 não iniciada; transferência planejada para Claude antes de sua implementação, sem executá-la neste encerramento.

## ADR-033 — Piloto Actor versionado e autorização ampliada (16/12/2026)

Lucas aprovou flags.dnd-concept.corePilot v1, GM/laboratório, sem schema ou migração. Contrato fechado demo: efeitos FOR +4/+2, recurso demo 0..10, custo/recuperação 2, sem segredos. Tetos técnicos: 256 KiB UTF-8, 256 efeitos, recibos e contribuições agregadas; 24000 nós, profundidade 16. Pré-inspeção de descritores sem getters/toJSON, rejeição sem reparo; não constitui sandbox de Proxy JS. Ausência de flag mantém F1.
Autorização posterior F2-RELEASE-LIVE permite candidata0.2.0, backup/instalação/laboratório com gates, sem F3 ou aceite definitivo. ADR-030/031 preservadas historicamente; API geral continua bloqueada. No-op sem mudança não grava, não cobra e não cria recibo durável; IDs emitidos não são reutilizados. Portas de código e provas nativas serão registradas por lote.

# Registro de decisões — ADRs e questões abertas

## ADR-032 — Correções de fronteira F2-R-FIX (16/12/2026)

Implementação autorizada por Lucas para AUD-F2-01 a 08; nenhuma regra de RPG nova. Homogeneidade de sujeito/alvo nas extrações sem identidade agregada; comparação completa de SubjectRef sintética, sem deduzir alvo pela origem. A/B continuam aritméticos puros.
Identidades já validadas compartilham correlação de sujeito/fase/seletor/instância/operação/revisão. Incompatibilidade explícita é rejeitada/bloqueia a intenção dependente; falta de prova necessária permanece pendente. Constantes sem fatos não exigem contexto artificial. Operação/revisão de query e contexto não são inferidas de fatos fornecidos.
Refresh/expiração com mudança efetiva exigem revisão esperada atual e token novo injetado pelo host. Steps registram precondição/nova revisão; results projection planned não são snapshots confirmados. No-op não avança revisão. Sem gerador automático de revisão, histórico global, CAS ou recibo durável; autoridade futura deve impedir reutilização de tokens.
Status agregado de fórmulas considera componentes permanentes e fórmulas; components permite consultar independentes. Check selecionado combina seu estado. Trilhas de atributos/base permanente ficam em etapas; cada fonte aninhada exige classificação própria. Não recalcular na UI nem autorizar toda a etapa apenas por classificar a raiz.
ADR-030/031, F2-Q-01 a 05 e F2-S-01 preservadas. Relatório e novas regressões: tests/F2-R-FIX-VALIDATION.md. Integração persistida, contas reais, instalação/versão e aceite continuam separados.


## Proposta de entrega F2 — 16/12/2026

Proposta técnica de versão 0.2.0 por ampliar motor/API opt-in. Não aprovada como versão final nem aplicada ao manifesto/instalação. Build local candidata permanece 0.1.2, oito arquivos, hash em tests/F2-VALIDATION.md. Representação persistida/recibos, provas de autoridade e sigilo real, backup/instalação/laboratório e aceite exigem decisões/autorização específicas. Revisão independente do ChatGPT pendente; F3 não iniciada.


## ADR-031 — Contratos efêmeros e validação F2 (16/12/2026)

Implementação consolidada autorizada, sem alteração de schemas persistidos. A/B
preservadas; D opt-in introduz transformações antes dos dependentes F1 e metadados
opcionais de Calculation. Sem entrada F2, resultado estruturalmente equivalente.
Fórmulas usam BigInt com checagem a cada operação, piso na divisão; resolvedor B
preserva intermediários exatos e valida o total. Não são políticas novas de jogo.

Grafo inclui 28 nós F1 dentro do teto 256, arestas 1024; colisão entre ID de fórmula
e chave numérica é erro explícito da ponte inicial, nunca renomeação de conteúdo.
Explicações limitam 256 nós agregados, 1024 classificações/arestas, profundidade 32,
32768 itens e textos 512; estruturas extras são rejeitadas antes da projeção. Origem
vazia F1 permanece agregado desconhecido, sem referência inventada. Projeção exige
classificação completa e sessão/revisão correntes; UI não recebe payload negado.

Ledger/serialização de operações limitados a 256 recibos e uma operação por sujeito
na sessão. Nenhuma garantia entre clientes/reinícios. Descanso só termina efeito
do sujeito explícito; relógio por identidade separada da revisão. Habilitar/remover/
desabilitar são planos revisados, sem reativar efeito expirado automaticamente.
Evidências e diferenças técnicas em `tests/F2-VALIDATION.md`.

Primeira medição local (checkpoint F2-05B): D com 256 contribuições, mediana 11,6934 ms; lote máximo de predicados
117,6558 ms. Sem meta de tempo aprovada, cache persistente ou recomputação global.
Medição final identificada por ce37912 em `tests/F2-PERFORMANCE.json`; consultar
essa evidência antes de propor ampliação dos limites. Variação entre medições não
constitui mudança de orçamento ou promessa de melhoria.

## ADR-030 — Concept Core: autoridade e persistência (16/12/2026)

Investigação somente leitura da API pública e instalação 14.371 registrada em
[F2-05A-AUTHORITY.md](F2-05A-AUTHORITY.md). Sem garantia demonstrada de CAS/ledger
durável e sem autorização de armazenamento, F2-03D fica simulado. Sem sockets,
GM proxy ou hooks mutantes. Explicação interna exige projeção explícita completa;
interface inicial restrita a fixtures demo classificadas ou leitura F1 por GM local.
Persistência, contas reais e aceite de mundo permanecem pendentes. A autorização
consolidada de Lucas permite avançar sequencialmente nos módulos independentes;
substitui as paradas históricas após cada subticket, sem autorizar F3 ou instalação.

## Propostas técnicas complementares F2 (não novas regras aprovadas)

F2-03/04/05 detalhadas como propostas: eventos allowlist, chave explícita de refresh, duração por âncora, intenção/plano/recibo separados, fail-closed em autoridade, projeção antes de transmissão, limite de uma mutação em um sujeito no corte inicial. Sem CAS, ledger durável ou transação distribuída prometidos. F2-05A (spike) antecede mutação/visibilidade real; ADR de armazenamento e autorização ainda pendente. F2-Q-01 a 05 e F2-S-01 permanecem decisões do responsável. Reaplicação com valor/fonte distinta, PV temporários, limiares/recuperação de Estamina e precedência de gatilhos mecânicos permanecem dependentes de auditoria. Lucas autorizou consolidar documentação, não implementar todos os tickets simultaneamente. Nenhuma alteração de regra, schema ou mundo.

## Checkpoint vigente — 15/12/2026
- F1 aceita pelo responsável no escopo validado, incluindo F1-R e F1-R-FIX (40/40). ADR-026 e ADR-028 deixam de aguardar aceite no escopo testado. Ver `tests/F1-ACCEPTANCE.md`.
- Preparação F2-01 autorizada; decisões F2-Q-01 a 05 aprovadas por Lucas. Q-002 parcialmente resolvida: penalidades específicas, interações de sinais e exceções seguem auditadas por conteúdo.
- Histórico e status das decisões na época da implementação preservados abaixo.

Status: **Aprovado** por Lucas, **Proposto** para validar, **Pendente** necessita fonte/ambiente. Mudanças de escopo precisam de decisão explícita. Não apagar ADRs substituídas; marcar superseded e referência.

| ID | Status | Decisão e motivo |
|---|---|---|
| ADR-001 | Aprovado | Sistema independente Foundry, não módulo do 5e, para manter regras próprias |
| ADR-002 | Aprovado | Motor + Creator + Library separados logicamente, conteúdo sem código para mecânicas existentes |
| ADR-003 | Aprovado | Automação ampla de fichas, combate e progressão conforme livros; escolha humana preservada |
| ADR-004 | Aprovado | Seis melhorias: inspetor, histórico, relógio, enciclopédia, ocultação, simulador |
| ADR-005 | Aprovado | ChatGPT como principal; Codex opcional; macros como experimentos e diagnóstico |
| ADR-006 | Aprovado (alvo F1-01) | Foundry 14.371 confirmado; TypeDataModel público para demo. ApplicationV2/fichas em ticket posterior; integração manual pendente |
| ADR-007 | Aprovado (fundação) | TypeScript 7.0.2 estrito/Vite 8.4.3, Node 22.22.3/npm 10.9.8. SCSS, Handlebars, Vitest e Playwright adiados até necessidade concreta |
| ADR-008 | Aprovado (local) | Dados privados fora do Git; kit e código versionados localmente. Sem remoto, push ou publicação nesta tarefa |
| ADR-009 | Aprovado | `dnd-concept` como ID, `dnd-concept-foundry` como repo, sistema inicial 0.0.1 |
| ADR-010 | Proposto | Operações cross-actor com GM autorizado, deduplicação, log persistente e compensação segura; spike da API necessário |
| ADR-011 | Proposto | UI medieval funcional, tema escuro e claro; tokens/contraste a validar |
| ADR-012 | Proposto | Roll adapter e motor puro, sem IA/backend adicional durante sessão |
| ADR-013 | Proposto | Catálogo por ID e revisão, sem atualização automática de personagens; migração com diff e escolha GM |
| ADR-014 | Aprovado (escopo) | Laboratório dedicado, modos globais de automação, compartilhamento comunitário e gerenciador amplo de regras alternativas não são entregas obrigatórias; validação/testes e conteúdo local permanecem |
| ADR-015 | Implementado F1-01 | Tipos locais restritos às APIs públicas usadas, conferidos na documentação V14 e instalação 14.371; pacote comunitário consultado cobre V13. Não representam tipagem completa |
| ADR-016 | Implementado F1-01 | Actor `demo` com schema vazio; sem mecânicas, Item ou ficha própria. Teste com `renderSheet: false`; modelos definitivos em F1-02 |
| ADR-017 | Implementado F1-01 | Build com allowlist de três arquivos; watch só no checkout. Instalação explícita, Foundry fechado, hashes, rename no mesmo disco e backup integral obrigatório na substituição |
| ADR-018 | Implementado F1-02 | Actor character/creature compartilham schema validado; demo separado e preservado. Item básico manual. Fichas nativas ActorSheetV2/ItemSheetV2 + Handlebars, CSS isolado e textos escapados |
| ADR-019 | Implementado F1-02 | Campos inteiros usam NumberField sem limpeza por arredondamento e validador seguro; ausência é null. Testes usam TypeDataModel da instalação 14.371 sem copiar código ou acessar mundos |
| ADR-020 | Implementado F1-02 | Edição por diferenças e detecção de conflito nos mesmos campos, permissões Documents nativas (mínimo Observer para ficha, Owner para editar). Sem sockets ou escrita privilegiada |
| ADR-021 | Aprovado pelo responsável / F1-03 | Atributos físicos efetivos = base + tamanho, avisos sem clamp; modificadores pela fórmula contínua; maior par para resistências, diretos separados; regra e decisão acompanham o resultado |
| ADR-022 | Aprovado pelo responsável / F1-03 | CON padrão uma vez por nível, nunca por DV. Concessões/resultados/fontes independentes, políticas explícitas para máximo/piso; tamanho-CON especial continua pendente sem bloquear PV padrão |
| ADR-023 | Aprovado pelo responsável / F1-03 | BBA automático pela tabela publicada, salto 6→8 preservado; modos auto/base manual/total consolidado impedem dupla contagem e preservam a entrada antiga |
| ADR-024 | Implementado F1-04 | Rolagens usam somente três fórmulas fixas com parâmetros numéricos. Resolução pura valida d20 mantido/naturais por tipo/CD; adaptador público Roll/DialogV2/ChatMessage V14 usa messageMode e mantém visibilidade nativa |
| ADR-025 | Implementado F1-04 | Rolar pela ficha salva entradas editadas, valida ownership e snapshot antes/depois do diálogo e avaliação, impede clique duplicado e não faz retry automático. Não aplica dano, não consome recursos e não altera Combat |
| ADR-026 | Direção aprovada / implementada F1-R; aceite pendente | 0.1.1 refina apenas interfaces: layout híbrido, paleta própria escura, brasões geométricos, recursos permanentes e modos jogo/edição. Sem motor/modelos novos, F2 ou arte copiada das referências |
| ADR-027 | Implementado F1-R | Modo/rascunhos são estado efêmero da ficha. Alternância sem render/submit; salvar e ações já autorizadas mantêm o fluxo validado anterior. Snapshot original conserva detecção de conflitos após rerender. Durante gravação, entradas e submissão duplicada ficam bloqueadas. FilePicker seleciona rascunho, sem update direto; porcentagens visuais nunca limitam recursos persistidos |
| ADR-028 | Implementado F1-R-FIX; aceite pendente | Leitura e derivados usam o persistido atual; base de comparação conserva somente caminhos/arrays editados. Rascunhos ficam destacados, com aviso de dados externos. Fechamento público oferece salvar/descartar/continuar; erros preservam rascunho. Política na perda de edição: descarte local e invalidação da geração, sem reativar ao recuperar ownership |
| ADR-029 | Implementado F1-R-FIX | Perícia nova recebe ajuste neutro 0 e graduação null; null antigo permanece. Extração da soma existente em skillCalculation, sem alteração matemática, serve à lista e à rolagem. Retrato sincronizado no render; callbacks antigos/conflito de imagem rejeitados. Sem nova autoridade ou transação distribuída |

## Auditoria e estabilização — 0.1.2

Prompt F1-R-FIX autoriza corrigir AUD-F1-01 a 05 e documentar 06/07/08. O parecer
independente foi incorporado sem alterações em `tests/F1-ARCHITECTURE-REVIEW.md`;
SHA256 conferido com o anexo. Não equivale ao aceite manual nem à autorização da F2.
ADR-028 refina o comportamento da ADR-027, preservando o histórico da implementação anterior.

Na revogação, adota-se descarte do rascunho em vez de quarentena: evita cache de edição
antigo reaplicado a Observer ou em uma sessão de ownership posterior. Essa exceção de
segurança é explícita; falhas normais de validação/conflito conservam o rascunho.

Há revalidação depois das esperas, mas não cancelamento garantido de uma requisição
já enviada/confirmada pelo servidor. Eventos de permissão não observados entre dois
pontos de verificação não constituem protocolo de autoridade. Operações automáticas
futuras exigem o contrato próprio de F2/F3, não reaproveitamento desse guard como autoridade.

APIs públicas V14/14.371 conferidas na documentação e instalação:
[ApplicationV2.close](https://foundryvtt.com/api/v14/classes/foundry.applications.api.ApplicationV2.html#close),
[DialogV2.wait](https://foundryvtt.com/api/v14/classes/foundry.applications.api.DialogV2.html#wait),
[FilePicker](https://foundryvtt.com/api/v14/classes/foundry.applications.apps.FilePicker.html).

AUD-F1-08: responsável informou ausência do demo original na listagem. Isso não demonstra
perda durante instalação. Tipo demo continua registrado e sem mudança. Nenhuma leitura
de banco, restauração ou criação substituta foi feita nesta investigação. Verificação de
backup somente em cópia isolada, mediante autorização específica, se necessária.

## Refinamento F1-R — 15/12/2026

Escopo autorizado pelo prompt F1-R do responsável; a implementação não constitui aceite
visual. Mantidos schemas, semântica, motor puro e adaptador de rolagem/chat. Ajuste de
snapshot para arrays pertence à ficha: usa a mesma base exibida, evitando reconstruir
linhas por índices de uma lista concorrente diferente.

`button.header-control.icon.fa-solid` da V14 usa a própria fonte de ícones. A antiga regra
`.dnd-concept button { font: inherit }` atingia esses controles. Regras de formulário/botões
passam a exigir `.concept-shell`; os controles da janela permanecem nativos.

APIs públicas conferidas na documentação V14 e instalação 14.371:
[FilePicker](https://foundryvtt.com/api/v14/classes/foundry.applications.apps.FilePicker.html),
[ActorSheetV2](https://foundryvtt.com/api/v14/classes/foundry.applications.sheets.ActorSheetV2.html).
`changeTab` nativo é preservado; a ficha complementa `aria-selected` para `role=tab`.
Inspeção de fonte local e prévias não substituem o aceite da janela nativa no Foundry.

## Fechamento técnico F1-04

As políticas de F1-Q-07 são decisões aprovadas; naturais de atributo sem automáticos são
provisórios. Os tipos expostos são recortes das APIs públicas usadas. Testes do adaptador
simulam Roll/chat; privacidade e UI entre contas precisam de aceite manual. Nenhum socket
ou operação privilegiada cross-actor foi criado. A ausência de destinatário GM bloqueia
modo gm/blind, sem conversão silenciosa para público. Backups/instalação exigem consentimento.

## Registro técnico F1-01 — 15/12/2026

Autor: assistente técnico, no escopo aprovado por Lucas; dependências explicitamente
autorizadas. Motivo: mínimo instalável sem regras não auditadas e dependências prematuras.
Versões exatas, lockfile e scripts de instalação npm desabilitados. O Node do build é
separado do runtime embutido no aplicativo Foundry. Sem recursos copiados de outros sistemas.

Não se define iniciativa ou medida de grid por analogia a outro RPG; os padrões da
plataforma não representam regras aprovadas do Concept. `compatibility.verified` declara
o alvo técnico 14.371, não o aceite de mundo. Testes em `tests/F1-01-VALIDATION.md`;
fontes em `docs/tickets/F1-01.md`. ADR-015/016/017 são escolhas técnicas deste ticket;
integração real depende do teste manual documentado. Nenhuma API privada utilizada.

## Questões de regra em aberto (não decidir por analogia)

| ID | Questão | Ação |
|---|---|---|
| Q-001 | Ordem de mitigação, dano maciço, imunidades e substituição de dano | auditar Jogador e itens; criar matriz de precedência |
| Q-002 | Parcialmente resolvida por F2-Q-01 a 05; penalidades e exceções específicas | auditar conteúdo e interação de políticas conforme uso |
| Q-003 | Regra completa de crítico/ameaça/confirmação, 1/20 natural por tipo de rolagem | auditar combate; perícias já têm regra explícita |
| Q-004 | Tabelas de atributos/tamanho, PV/DV, progressão e multiclasses | extrair tabelas visuais e conferir com autor quando necessário |
| Q-005 | Tempo de recuperação, sintonização/remover item, concentração e expiração | validar todos os livros relacionados |
| Q-006 | Como classificar dano com múltiplos tipos (ex.: cortante e perfurante) | esclarecer antes de aplicar mitigação |
| Q-007 | Precedência entre revisões e erratas de livros distintos | confirmar política do autor |
| Q-008 | Direitos de código, dados, arte, nomes e distribuição | confirmar com titulares antes de publicar |
| Q-009 | Autoridade do socket e proteção de segredos na V14 | spike de segurança e sessões GM/player |
| Q-010 | Geração/build Foundry, hospedagem, OS, acesso a Data/systems | F0-01 |
| F1-Q-01 a 04 | Resistências, fórmula contínua, CON por nível e contribuições físicas de tamanho | Resolvidas pelo responsável na retomada; detalhes/fontes em RULES-AUDIT-F1.md. CON especial de tamanho segue na questão separada abaixo |
| F1-Q-03-T | Quantas aplicações adicionais de CON a concessão específica de tamanho fornece? | Pendente; não automatizar nem inferir por DV ou estatísticas prontas; cálculo padrão concluído independentemente |
| F1-Q-05 | Texto e tabela de BBA por nível divergentes na p. 14 | Resolvida pelo responsável: usar a tabela exata, incluindo salto de +6 para +8 |
| F1-Q-06 | PDFs de magias locais R23 versus pedido R22 | Silvestres R23 autorizado como evidência pontual de F1-Q-02; conjuração e revisão global dos catálogos permanecem fora desta fase |
| F1-Q-07 | Fórmulas gerais e naturais em testes | Resolvida pelo responsável: fórmulas e política por tipo no registro de auditoria; atributo sem naturais automáticos é decisão provisória aprovada |

## Decisões de regra F2-01 — 15/12/2026

Escopo: definições autorizadas por Lucas para o sistema; não são errata publicada nem validação integral dos livros.

| ID | Estado | Definição | Fonte / impacto |
|---|---|---|---|
| F2-Q-01 | Aprovado | Bônus positivos do mesmo tipo não cumulativo: somente o maior, salvo exceções explícitas. | Itens R09 p.5 (PDF 4), Jogador R95 p.11; resolve escolha geral do vencedor. |
| F2-Q-02 | Aprovado | Circunstância também acumula na CA. | Concilia a regra geral de Itens R09 p.5 com Jogador R95 p.11 por decisão do responsável. Não autoriza automaticamente aplicar qualquer bônus à CA de toque. |
| F2-Q-03 | Aprovado como política | Penalidades dependem do tipo, fonte ou efeito. | Itens R09 p.5 e Jogador R95 p.36 são exemplos específicos, não uma política universal. Ausência de política é pendência. |
| F2-Q-04 | Aprovado | Reaplicação do mesmo efeito não cumulativo renova a duração sem somar o bônus. | Decisão do responsável; ciclo de duração em F2-03 e fases dependentes. Não decide potência diferente, identidade de fontes distintas, cargas ou instante de expiração. |
| F2-Q-05 | Aprovado | Cada habilidade sem tipo declarado precisa definir sua política de acúmulo. | Sem fallback automático; política e grupo/escopo necessários antes de resolver. |

Q-002 permanece parcialmente aberta para interação de bônus e penalidades de mesmo tipo (fora dos casos expressos), políticas específicas e precedência de exceções incompatíveis. Nada disso deve ser inferido por analogia. Contrato e vetores propostos em `docs/tickets/F2-01.md`.

## Decisão de escopo F2-S-01 — 15/12/2026

**Aprovado por Lucas:** o tempo de sintonização de itens é organizado manualmente pelo narrador e jogadores. Não implementar controle temporal, contador, timestamp, validação de prazo, bloqueio automático ou integração de sintonia com o relógio. A regra do livro permanece válida na mesa. Estado genérico de ativação manual poderá ser utilizado sem introduzir campo específico de tempo. Não afeta equipar itens, predicados gerais, duração de outros efeitos ou relógio de campanha.

## Modelo de decisão
Data, autor/validador, contexto, alternativas, decisão, motivo, impactos, teste, fontes e status. Para regra ambígua, registrar resposta do autor/mestre com escopo (oficial, interpretação local ou regra da casa).

## Fechamento de contratos e evidências — 16/12/2026

ce37912 reforça as uniões discriminadas de evento/kind/payload e de fórmula/status/value, preservando validação e comportamento runtime. 463 testes, typecheck e build novamente aprovados; fonte da medição final registrada em F2-PERFORMANCE.json. Sem mudança em A/B, fórmulas F1, schemas persistidos ou manifesto. Diferença Git dos 237 testes anteriores e fontes A/B confirmada vazia desde4320f64.

### Complemento ADR-033 — payload

Update público incremental com caminho único flags.dnd-concept.corePilot e recursive:true/diff:false. Formato fechado inclui todas as chaves em cada gravação, duração fixa worldTime e arrays completos substituídos; não usa recursive:false sobre flags nem apaga namespace. Versões/campos extras prévios são rejeitados. Equivalência com substituição só neste formato fechado, sem CAS. Fonte local14.371: abstract/document.mjs:769, abstract/_types.mjs:145–148, abstract/data.mjs:690 e client-backend.mjs:246–267. updateSource será usado exclusivamente em fixture de semântica, nunca como confirmação persistente.

### Complemento ADR-033 — ativação nativa supervisionada

Autorização ampliada permite porta separada aberta somente por diálogo nativo do GM no ID do laboratório fixo; ID real do Actor/piloto e GM/sessão capturados no host. Novo Actor por create keepId, sem converter. Reabertura seleciona ID real explicitamente e revalida catálogo/F1/ownership. BroadcastChannel apenas revoga sessões concorrentes detectadas; não substitui exclusão de servidor. Sessão única supervisionada é limite operacional, sem CAS. Timeout15s requer revisão; no-op sem recibo. Dados piloto ajustam somente ID de perícia fictícia para formato já exigido pelo schema F1. Nenhum schema/fórmula novo. API geral bloqueada.

## ADR-034 — LIVE-ISSUE-01: preservação após update próprio

Evidência nativa fornecida e conferida: estado/recibo persistiram; única diferença externa foi _stats.modifiedTime. Fonte pública local14.371: DocumentStatsField em common/data/fields.mjs4169/4196 declara modifiedTime administrado pelo servidor. Comparação integral permanece antes do commit; só após update próprio a porta nativa admite diferença nesse campo específico, válido e presente, preservando todos os outros metadados/flags/F1/ownership. Mesmo comparador usado na porta e confirmação do serviço por política injetada de host; portas sem essa política continuam estritas. Sem alteração de dados, revisão/recibo, schemas, fórmula ou autoridade. Erro/retorno divergente/revogação continuam needsReview e reconciliação não repete.

### Encerramento verificável ADR-034

Revalidação nativa da correção aprovada: disable/enable committed e nenhum falso needsReview. Registros F1 originais idênticos byte a byte após testes. Porta fechada e callback antigo bloqueado;10recibos preservados em disco após saída completa, contrato válido. Nenhuma sessão/race real insegura, segredo, novo piloto ou migração própria. Login/ownership manual e condições não disponíveis ficam pendentes em matriz específica, sem substituir por fixtures. Reabertura após interrupção sempre relê recibos e descarta callback sem prova atual.


## ADR-041 — Combate sem Mestre obrigatório (17/12/2026) — substitui partes da ADR-040
**Contexto:** Lucas decidiu que o jogo não pode depender de um Mestre online: como no PF2e, jogadores e Mestre rolam os próprios ataques e dano; o alvo é opcional (sem alvo, o sistema só lembra antes de rolar).
**Decisão:** (1) Quem possui o atacante (ou o Mestre) rola acerto, confirmação de crítico e dano **no próprio cliente**; não há aprovação do Mestre nem mensagens de transporte (intenção/follow-up). (2) O estado do golpe vive nas **flags da própria mensagem do chat** (autor ou Mestre a atualizam); o JournalEntry oculto passa a guardar só o registro de operações do Mestre (painel/retomar). (3) O PV é aplicado por **quem tem permissão OWNER no alvo** (Mestre ou dono), pelo mesmo executor com ledger idempotente no Actor (`directAuthority` na porta); a regra do GM designado continua valendo quando essa autoridade não é declarada. (4) Quem rola mas **não** tem permissão no alvo deixa o dano "aguardando aplicação"; o Mestre clica "Aplicar dano": as **mesmas rolagens** são reaproveitadas (replay) sobre o estado atual do alvo; se o alvo mudou a ponto de exigir dados diferentes, falha e pede nova rolagem. Sem Mestre nem dono, o dano espera. (5) Sem alvo: rolagens com alvo neutro, nada é aplicado; crítico manual pelo botão "Dano (crítico)".
**Não eleva permissões:** o sistema nunca concede acesso a documentos alheios (ADR-037 mantida no ponto de permissões).
**Riscos aceitos:** um cliente adulterado pode forjar rolagens e cartões (nível PF2e); CA/PV continuam legíveis no console (sem sigilo por flags); replay pode falhar com "estado mudou"; sem CAS entre clientes.


## ADR-042 — Regras de item declaradas na ficha (F4-01, 17/12/2026)
**Contexto:** o Creator (F4) precisa permitir regras de arma sem script. O motor de predicados da F2 está preso a seletores de *testes* (`check.*`) e a F2 está fechada.
**Decisão:** (1) O item guarda até **4 regras fixas** (`system.rules.r1..r4`), cada uma com tipo (`none`, bônus de ataque, bônus de dano fixo, dano extra de dados), valores e **condição opcional por tag do alvo** (exige / proíbe). Slots fixos, e não lista dinâmica, porque o mecanismo de rascunho da ficha compara campos por caminho; "adicionar regra" fica para a F4-03. (2) A condição é um **subconjunto simples** (tag do alvo); migra para o motor de predicados na F4-03 sem mudar os dados guardados. (3) Os valores são **declarados pelo usuário** e somados sem tipagem de bônus (o acúmulo entre fontes segue pendente, F3-R-15); a ficha avisa isso. (4) **Dano extra de dados NÃO dobra no crítico** (decisão de Lucas, 17/12/2026); o motor já multiplica só os dados da arma. (5) Dano extra de outro tipo vira componente próprio (resistência/imunidade avaliadas por tipo). (6) Sem alvo, regras condicionais por tag **não se aplicam**. (7) Tags = campo "TAGs" da ficha, normalizadas (minúsculas, sem acento, espaço vira `-`).
**Não faz:** efeitos com duração, gatilhos, condições, vantagem/desvantagem.
**Riscos:** erro de digitação em tag (mitigado pela normalização e por mensagem clara); limite de 4 regras.


## ADR-043 — Bônus passivos de item pelo motor de modificadores (F4-02, 17/12/2026)
**Decisão:** (1) O item guarda até 4 bônus passivos fixos (`system.passive.p1..p4`: estatística, tipo de bônus, valor inteiro ≥ 1) e o estado `auto|on|off` (automático = talento e característica ligados, equipamento desligado). (2) `ConceptActorModel.prepareDerivedData` lê os itens do próprio Actor e usa `deriveActorWithModifiers` (F2); o acúmulo por tipo é o aprovado (F2-Q-01/02). (3) Falha ou slot inválido **nunca derruba a ficha**: slot é ignorado e listado; erro do motor cai no cálculo sem itens e é mostrado. (4) **Decisão de Lucas (17/12/2026): o item substitui o valor digitado à mão** dos tipos tipados da CA (armadura, escudo, armadura natural, deflexão, sorte): enquanto houver item ligado desse tipo mirando CA/CA de toque, o campo manual não conta (só no cálculo; o dado guardado não é apagado) e a ficha avisa. Para ajustes diretos agregados (Fortitude/Reflexos/Vontade/BBA/PV) vale a proteção da F2: bloqueia e avisa, porque o campo é um agregado sem tipo e substituí-lo apagaria outros ajustes sem aviso. (5) Escopo: CA, CA de toque, Fortitude, Reflexos, Vontade, BBA e iniciativa; sem perícias (F5), penalidades (F2-Q-03 pendente) nem condições (F4-03). (6) Cópia do item no personagem vale como editada à mão; itens-base virão de compêndios (F7) como modelos a copiar (decisão de Lucas). (7) Hooks `create/update/deleteItem` recalculam o Actor dono e redesenham a ficha.
**Riscos:** recálculo ao mudar item só comprovado no Foundry real após teste; fichas com valor manual do mesmo tipo ficam em "pendente" até mover o valor para um item.


## ADR-044 — Condições ricas, validação na tela e conteúdo local (F4-03/F4-04, 17/12/2026)
**Decisão:** (1) Cada regra de item ganha condições opcionais: tag do atacante (exigida/proibida), ação (qualquer/ataque simples/total/investida) e tipo de dano da arma; todas só leem dados declarados na ficha. **Não** foram criadas condições de "tipo de arma" nem "mão usada": o livro não foi consultado para uma taxonomia e a mão por golpe só existe na F6 (duas armas por golpe); ficam `pendente`. (2) Regra ou bônus passivo inválido **não salva** na ficha do item: a tela mostra todas as correções em PT-BR (`validateRules`/`validatePassive`, puros); a importação usa as mesmas validações. Escrita direta por API continua protegida no ataque (erro acionável). (3) Conteúdo local do mundo: exportar um item em JSON (`dnd-concept-item` v1, sem ids) e importar JSON ou **tabela de armas CSV** preenchida por Lucas a partir de um modelo gerado pelo sistema (sem valores de livro). A importação valida tudo, recusa campos desconhecidos, cria só Itens do MUNDO (nunca compêndio, nunca altera item existente) e só após confirmação; uma linha inválida cancela tudo. (4) Duplicar item continua sendo o recurso nativo do Foundry. (5) A lista dinâmica "adicionar regra" foi **descartada**: 4 slots fixos bastam e evitam estado oculto (ADR-042).
**Riscos:** o arquivo CSV depende do Excel salvar em UTF-8 (o modelo já vem com BOM e separador `;`); arredondamento do Força ×1,5 segue pendente.

## ADR-045 — Progressão como dados: classe, raça/subtipo, perícias e Forçar (F5, 17/12/2026)
**Decisões de Lucas (17/12/2026):** Força ×1,5 arredonda **sempre para baixo**; com ameaça de crítico e alvo, **confirmar o crítico antes do dano** (sem ameaça, dano direto); itens passivos também **substituem** os ajustes diretos digitados de Fortitude/Reflexos/Vontade/BBA (como já faziam com a CA).
**Decisões técnicas da F5:** (1) **Classe** e **raça/subtipo** são Itens do personagem (categorias `class` e `race`, tipo `basic`), com dados declarativos: tabela de 20 níveis (BBA e resistências BASE, texto curto das habilidades), pontos de perícia por nível, atributo somado, perícias de classe; e a linha de raça/subtipo. Nada é código; importação/exportação reutilizam o JSON `dnd-concept-item` (validado campo a campo). O módulo puro `engine/progression` calcula; o modelo do Actor só aplica **no cálculo** (nada derivado é gravado). (2) Com classe e nível 1–20, BBA e resistências base vêm da linha do nível e **substituem** os valores base digitados (aviso na ficha). Raça soma modificadores de atributo à pontuação digitada (digitar SEM o modificador racial), bônus de BBA/resistência às bases; o "BBA de subtipo" digitado deixa de contar. Uma classe por personagem (multiclasse: pendente, o livro não foi verificado). (3) **Tabela geral por nível** (R95 p.15) em dados: talento, treino em perícia nova, talento racial/de classe, ponto de atributo ou talento, ataque extra. (4) **Perícias:** auditoria (pontos gastos × (base + mod) × nível, graduação máxima nível+3, treinos escolhidos × permitidos, perícias de classe como treinadas por nome); catálogo do livro como atalho (não obrigatório); **Inepto** é só marcador (valor da penalidade não consta no texto extraído: pendente). (5) **Forçar** (R95 p.36): rerrola com +1d6; falha acumula status por grupo (físico→Exausto→Fortitude; mental→Estressado→Reflexos; social→Frustrado→Vontade), −2 por acúmulo nas perícias do grupo e no teste de resistência ligado; guardado como flag do ator, zera no "Descanso completo". A penalidade entra como parte da rolagem (fora do motor de modificadores da F2, que não aceita penalidades: F2-Q-03). (6) **Subir de nível**: diálogo mostra diferenças e concessões do nível, pede o dado de vida e grava nível + concessão de PV (`origin: "level"`, política "subsequent") numa única atualização, com conferência de que o nível não mudou durante o diálogo; registro no chat. **Assistente de criação**: cria o Actor nível 1 com cópias dos itens de classe e raça. (7) Amostras (Guerreiro, Ladino, Mago; subtipos humano, anão, alto elfo) só com números/nomes de tabela, marcadas "conferir com o livro".
**Pendências para Lucas:** texto de p.21 cita treino no 11º nível, mas as tabelas marcam o 9º (usado o 9º); penalidade de "Inepto"; multiclasse; pontos de perícia no 1º nível; catálogo de perícias/atributo de Atletismo; quando vale o "+N talento" do subtipo.

### ADR-045 — addendum: respostas de Lucas às pendências (17/12/2026)
(1) Treino em perícia nova vale pelas **tabelas** (2,5,7,9,10,13,14,17,19); o texto de p.21 (11º) está errado. (3) **Multiclasse não existe**: uma classe por personagem; fora do escopo. (4) Pontos de perícia no 1º nível = igual aos demais: (base da classe + mod. de Int) × nível; sem bônus nem mínimo. (5) **Catálogo** conferido com o livro (p.22–35) e a ficha de exemplo de Lucas: 39 perícias, grupos como na ficha (Concentração é física, Con); cada campo de Conhecimento é uma perícia (10); Linguística (Int ou Car, o maior) e Profissão (maior atributo) entram com a regra "especial" em nota; Ofícios e Profissão têm especialidades livres. Atletismo = Força ou Destreza (escolhe-se ao rolar). **Inepto:** vale para perícia com **graduação 0**, por grupo; o valor está "junto à ficha" (ficha de exemplo: Físicas −1, Mentais −3, Sociais −1), então é **digitado por personagem** (0 = não aplica) e entra como parte visível da rolagem e do total mostrado; o talento Conhecimento Trivial remove o das mentais (manual, por enquanto). Origem desses valores (classe? raça? nível?) segue como pergunta aberta. (6) O "+1 talento" do subtipo vale **já no 1º nível** (ou ao adquirir a raça). (7) **Pré-requisitos de talentos: um a um**, quando Lucas abrir esse trabalho (cada talento tem o seu, em formatos variados).

## ADR-046 — Magias como dados e conjuração no cartão de chat (F6, 18/12/2026)
**Decisão de Lucas (18/12/2026):** tempo de sintonização e inventário avançado **não** entram: são manuais (jogadores e narrador). Preparar/aprender magias por classe também fica manual nesta fase.
**Decisões técnicas:** (1) Item `spell` ganha `spellData` declarativo (sem texto de livro, sem script): círculo, escola, tradição, descritores, tempo, componentes, alcance, área, duração (com "por nível" e "secreta"), ataque de toque, resistência (anula/metade/especial), RM, dano com dados por nível e teto, bônus de especialista (+CD, +dano). Classe ganha `castAbility` e "Magias/dia" por nível (`4/3/2`). (2) Contas puras em `src/engine/spells/*` (CD, nível de conjurador, dados por nível, resistência, RM, Concentração, dano pelo motor da F3, duração, espaços e magias ativas). (3) `src/foundry/spell-runtime.ts`: diálogo, cartão por alvo com estado na PRÓPRIA mensagem (como o golpe da F3), PV gravado pelo mesmo executor/ledger (`commitHpOp`), sem permissão de escrita no alvo o dano fica "aguardando o Mestre". Espaços gastos e magias ativas em flags do ator (descanso zera os espaços). (4) `CONFIG.time.roundTime = 6`: uma rodada de combate avança 6 s do relógio do mundo e a duração das magias expira por `updateWorldTime` (só o Mestre ativo escreve). (5) Valores pendentes (tamanho/atributo) **bloqueiam** a conjuração com aviso; nunca viram 0.
**Limites:** sem sigilo por flags (CA de toque/RM ficam legíveis no estado da mensagem); sem CAS/ledger global (limites da F2); fluxo de jogador sem Mestre online não testado em sessão real de dois usuários.
**Pendências para Lucas:** ver docs/RULES-AUDIT-F6.md.

### ADR-046 — addendum: decisões de Lucas após a 0.10.0 (18/12/2026)
(1) **Dano por nível:** "+1d6 por nível" conta só **depois** do nível em que a magia é adquirida (Bola de Fogo do Mago, nível 5: 6º +1d6, 7º +2d6…), e só para magia conjurada por **espaço**; **varinha e pergaminho** usam sempre o nível mínimo da magia (caixa "Varinha ou pergaminho" no diálogo de conjurar; não gasta espaço). Implementado em `damageDiceAt(d, nível, nívelMínimo)`. (2) Confirmados: metade vale sobre o total já mitigado; concentração usa o maior dos dois valores; falha de magia gasta o espaço. (3) RM vira campo da ficha; o diálogo de RM do alvo vem preenchido.

## ADR-047 — Remodelo visual das fichas e campos de carga/Agarrar/RM (F6b, 0.11.0, 18/12/2026)
**Decisão de Lucas (18/12/2026):** autorizou refazer a organização e a estética das fichas (personagem e item) inspirada na ficha de outro sistema vista em prints, mantendo **nossas regras**; isso **supera a restrição da ADR-038 só para esta etapa** (a ficha funcional já existe). Sem marca, logo ou arte de terceiros: só a ideia de organização.
**Decisões técnicas:** (1) Personagem: barra lateral vinho fixa (PV, Estamina, CA, resistências, BBA/iniciativa/deslocamento, Agarrar, RM, estado de carga), faixa azul com abas redondas por ícone (a aba ativa mostra o nome), conteúdo em pergaminho. Atributos agora ficam na aba Geral. (2) Inventário: moedas, carga, busca, grupos recolhíveis (Armas / Equipamento), quantidade − / +, peso, editar e excluir (com confirmação). Aba Magias: busca, grupos por círculo com contador de espaços e botão Conjurar por linha. Ataques das armas na aba Combate. (3) Item: abas **Descrição / Detalhes / Regras**; "Regras" reúne regras de dano e bônus passivos e será a base do futuro sistema de efeitos (não criado agora). (4) Dados novos: `actor.system.magicResistance`, `languages`, `coins` (platina, ouro, prata, cobre) e `item.system.weight` (kg, opcional); motor puro `engine/inventory/load.ts`. Campos antigos intactos (sem migração de dados). (5) Contraste: tema claro/escuro por região usando as mesmas variáveis; sem cores novas fora delas.
**Limites:** carga só informativa; Força acima de 26 indefinida; tamanho não entra no Agarrar até confirmação; zoom 150/200% segue não validado.
**Riscos:** layout real só comprovado depois do teste no Foundry (a pré-visualização estática cobre 600/940/1200 px).

## ADR-048 — Ajustes de ficha antes da F7 (0.12.0, 18/12/2026)
**Decisões de Lucas (18/12/2026, após testar a 0.11.0):** (1) toda ficha já nasce com as perícias do livro; (2) perícias em lista compacta, com botão de treino à esquerda (linha amarelada) e gaveta para graduações e bônus; graduação ≥ 1 já remove o Inepto; (3) o botão Forçar sai da ficha e vai para o cartão de chat da rolagem; o cartão mostra só perícia, personagem e dado, e o resto abre sob clique (um por vez); (4) a progressão de classe não fica na ficha: acontece sozinha quando o nível sobe; classe, raça e subtipo aparecem em encaixes; (5) retrato no cabeçalho, PV temporário sob os PV e estado de combate na lateral; (6) Ataque Extra não é digitado: vem do nível (I no 5º, II no 14º, III no 20º, igual para todos); (7) item muda por categoria (talento e magia não mostram peso/quantidade); regras e bônus passivos ficam recolhidos; equipamento ganha tipo, grupo, material, refino e propriedades.
**Decisões técnicas:** (a) Perícias do livro semeadas por `preCreateActor` (graduação 0, ajuste 0); fichas antigas vazias usam o botão "Adicionar perícias do livro". Perícia nova manual também começa com graduação 0. (b) Treino: perícia de classe aparece treinada (não desmarca); as demais usam o campo `trained`. (c) Subir nível: hook `preUpdateActor` (só no cliente de quem editou) cria a concessão de Dado de Vida de cada nível novo com o dado do último nível, rolado na hora e avisado no chat; sem dado anterior, avisa e não inventa; descer de nível não apaga concessões. (d) Ataque Extra deriva do nível (`extraAttacksAt`); o campo antigo `combat.extraAttacks` fica no modelo sem uso (sem migração). (e) Cartão do teste: `flags.dnd-concept.check` guarda ator e perícia; o botão Forçar só existe para quem é dono. (f) `system.gear` (tipo, grupo, material, refino +N, propriedades, preço): **anotações sem automação**; regras de refino/material entram com o catálogo (F7).
**Limites:** concessões extras da tabela geral (talentos, treinos) seguem manuais; resumo fica recolhido na aba Talentos. O cartão antigo de Forçar manteve o formato anterior.

## ADR-049 — Ficha única de equipamento com subtipo (0.13.0, 19/12/2026)
**Decisão de Lucas (19/12/2026):** novas categorias de item só quando necessário; equipamento é **uma ficha só** com subtipo escolhido na própria ficha (arma, armadura, escudo etc.), e a ficha se adapta ao subtipo.
**Implementação:** `system.gear` ganhou campos do livro por subtipo: comuns (raridade, aura, grupo, material, refino, propriedades, preço); espaço no corpo (acessório, armadura, escudo); arma (categoria, empunhadura, dano Grande, alcance, arremesso, especial, maestria, mais o bloco de dados/crítico já existente); armadura/escudo (tipo leve/média/pesada, bônus de CA, bônus máx. de Destreza, penalidade, falha de magia, redução de deslocamento, Força necessária — nomes de Jogador R95 p.276–278); consumível (efeito em texto). Trocar o Tipo mostra/esconde os blocos sem recarregar; o modo de jogo lista só campos preenchidos. Valores numéricos vazios ficam `null` (não assumo 0). **Tudo é dado/anotação: nada é calculado** (CA da armadura continua pelos bônus passivos até a fase de automação). Os subtipos futuros (munição, kit, recipiente, tesouro, ferramenta) entram na lista só quando houver campo próprio.

## ADR-050 — Fichas dos demais tipos de item e pergaminho/varinha (0.14.0, 19/12/2026)
**Decisões de Lucas (19/12/2026):** talentos todos numa pasta (talento de várias classes = um registro, com etiquetas); pergaminho e varinha **criados a partir da magia** por botão (varinha com 40 cargas), gastando o valor; item com variantes = **um registro por variante**; o catálogo com texto dos livros fica só no PC dele como base e deixa de ser necessário depois de estar no Foundry; **primeiro todas as fichas, depois o catálogo, por último a automação**.
**Implementação:** (1) `system.source` (livro, revisão, página) em todo item. (2) Talento: `featData` (categoria do livro, pré-requisito, classes, raças, perícia). (3) Nova categoria única **referência**, com subtipo que adapta a ficha: antecedente, divindade, domínio, condição, veneno/doença, propriedade mágica, benefício de equipe, habilidade (`refData`). (4) Equipamento ganhou cargas e "magia contida". (5) Botões "Criar pergaminho"/"Criar varinha" na ficha da magia: preços de Jogador R95 p.280 (lidos da imagem, conferir), pergaminho 0º–9º, varinha 0º–4º com 40 cargas; dentro de um personagem cobra em PO (sem PO suficiente não cria; só a moeda PO é usada, sem conversão), fora dele cria sem cobrar; o item guarda a cópia dos dados da magia para a automação futura. Usar o item ainda não conjura. Tudo continua anotação sem cálculo.

## ADR-051 — Fichas completas e adaptação instantânea (0.14.1, 19/12/2026)
**Pedido de Lucas:** terminar as fichas de todos os tipos; trocar o subtipo deve adaptar a ficha na hora, sem salvar.
**Causa do defeito na 0.13/0.14.0:** os blocos usavam o atributo `hidden`, mas a regra de grade do CSS (`display: grid`) vencia o atributo, então nada sumia. Corrigido com regra `[hidden]` forte para os blocos de subtipo; verificado no Foundry real medindo o que está visível (não só a propriedade).
**Fichas:** raça (`profile`: dado de vida racial, tamanho, deslocamento, idade, altura/peso, idiomas), classe (proficiência com armas e armaduras, natureza da magia), magia (componente material em texto, classes que a usam), condição (família e grau, ex.: Medo II), habilidade (origem, classe/raça, nível), todas com **fonte**. O dado de vida vem da raça (não da classe), como no Jogador R95 p.40. Tudo é anotação; os cálculos de progressão não mudaram.

## ADR-052 — Fonte padronizada, varinha 0,5 kg e exemplos completos (0.14.3, 19/12/2026)
**Decisões de Lucas:** (1) toda ficha e toda importação em massa levam a fonte no padrão `Nome do livro_versão, p.página` — o Livro do Jogador R95 chama-se **DnD Concept_95**; os demais perdem hífens e prefixos do arquivo (ex.: "Livro dos Itens Mágicos_09", "Livro das Magias Arcanas_23"). (2) Varinha pesa **0,5 kg** (pergaminho 0,25 kg). (3) A cobrança em PO do botão de pergaminho/varinha foi autorizada para teste.
**Implementação:** `engine/content/source.ts` (`checkSource`, `bookLabel`); a importação de itens (JSON e tabela de armas, que ganhou a coluna "Fonte") **exige** fonte válida em toda linha; a ficha aceita fonte vazia (itens criados à mão), mas, se preenchida, o padrão vale na importação.
**Verificado no Foundry real:** personagem com 400 PO criou pergaminho de 3º círculo (375 PO descontados, saldo 25); varinha recusada com 25 PO; com 2.600 PO a varinha foi criada (2.500 descontados, 40/40 cargas, 0,5 kg). **Exemplos** (pasta "exemplos"): classe completa (Inquisidor, tabela de 20 níveis e magias por círculo), domínio, veneno e doença, além dos anteriores. Hipótese pendente: o formato de espaços de magia usa a posição 0 para o círculo 0; o Inquisidor não tem círculo 0, então ficou 0.

## ADR-053 — Ficha de arma/magia enxuta, personagem novo completo e Inepto automático (0.14.5, 19/12/2026)
**Pedido de Lucas:** a ficha de arma era redundante (perguntava "é uma arma?", dano em duas caixas, seção separada). Personagem novo deve nascer com CA base 10; Inepto deve contar sozinho nas rolagens: quem não tem ao menos 1 graduação é inepto.
**Feito:** (1) Arma: uma seção só dentro de Equipamento; dano em **uma caixa** ("1d8", validada; formato errado avisa e não altera); a pergunta "É uma arma" foi removida — o subtipo Arma liga o ataque (outros subtipos desligam; sem subtipo mantém o que existia). (2) Magia: uma seção só, em grupos (Identificação, Conjuração, Alcance e duração, Efeito, Dano), dano em uma caixa ("6d6") e resumo no modo de jogo. (3) Personagem novo: tamanho Médio, atributos 10 (modificador 0), bônus de armadura/escudo/natural/deflexão/sorte 0 — a CA base 10 aparece já na criação; revisa a decisão antiga de "atributos ausentes sem default" (que deixava a CA em branco). (4) Inepto: graduação em branco ou 0 = inepto; valores padrão Físicas −1, Mentais −3, Sociais −1 (ficha de exemplo de Lucas); personagens antigos com os três valores em 0 recebem os padrões ao carregar (`migrateData`, só em memória até salvar). Graduação em branco deixou de ser "pendência" e vale 0 na rolagem. Verificado no Foundry real: Percepção (em branco) e Intimidar (0) rolam com "Inepto (sem graduação): −1"; Atletismo (2 graduações) não.


## ADR-054 — Descrição única com formatação e links; habilidades concedidas por raça/classe (0.15.0, 19/12/2026)
**Pedido de Lucas:** ficha sem "(texto simples)" nem Observações (tudo dentro da Descrição); texto organizado (parágrafos, listas, tabelas); links entre fichas; raça e classe colocam as habilidades do nível na ficha do personagem; personagem novo nasce no nível 1; pastas coloridas.
**Descrição:** formato simples e seguro, tudo escapado antes (`engine/content/rich-text.ts`, testado): linha em branco = parágrafo; `## Título`; `- lista`; `**negrito**`; tabela `| a | b |`; link `@UUID[Item.<id>]{Nome}` (o Foundry transforma em link clicável; o id de 16 caracteres é a chave, não o nome). Na edição há "Inserir link" (digite o nome da ficha; só vale se o nome for único no mundo). O campo Observações some da ficha; o campo continua no modelo por compatibilidade e, quando preenchido, foi anexado à descrição.
**Habilidades concedidas:** campo novo `system.grants` na raça/classe: lista `idDaFicha@nível` (`engine/progression/grants.ts`, testado). Ao colocar a raça/classe numa ficha, e a cada aumento de nível, o dono da ficha recebe uma cópia de cada habilidade devida, uma vez só (marca em flags `dnd-concept.grant`); apagar a raça/classe apaga as cópias. Só quem mudou a ficha executa (sem socket, sem elevar permissão — ADR-037). Habilidades são fichas comuns de categoria "habilidade" (origem raça/classe, nível). Personagem novo (`character`) nasce no nível 1.
**Riqueza inicial** (`profile.startingWealth`) entrou na classe (40 de 43 classes têm no livro p.269). Proficiência passou a caber 600 caracteres.
**Limites:** os ids das habilidades são do mundo atual; trocar para compêndio exige regerar `grants` (UUID de compêndio já é aceito pelo link, mas ainda não pela concessão). Nível que diminui não remove habilidades. Efeitos mecânicos das habilidades (bônus automáticos) continuam para a etapa de automação.

### Emenda à ADR-054 (0.15.1, 19/12/2026) — habilidades por chave, nível que baixa, subtipo da raça
**Pedido de Lucas:** o sistema deve funcionar em qualquer mundo; ao baixar o nível, as habilidades de nível somem; o subtipo da raça entra sozinho na ficha.
**Chave estável:** toda habilidade tem `refData.key` (ex.: `raca.celeste.poder-celeste`, `classe.barbaro.furia`: origem, nome da raça/classe, nome da habilidade, sem acento). `grants` passou a listar `chave@nível` e os links de descrição usam `@ficha[chave]{Nome}` (resolvidos na hora de exibir). Assim nada depende de ids do mundo: levar fichas a outro mundo/compêndio mantém concessões e links. Ids de 16 caracteres ainda funcionam (compatibilidade). Busca hoje só no mundo; compêndio fica para quando o catálogo for empacotado.
**Nível que baixa:** ao mudar o nível, cópias concedidas que não valem mais no nível novo são removidas e as devidas são criadas (idempotente). Ajustes manuais nessas cópias se perdem na remoção.
**Subtipo da raça:** campo `profile.subtype` na raça, copiado para `identity.subtype` do personagem quando a raça entra (e limpo se a raça sair e o valor ainda for o dela). O livro não traz o subtipo de cada raça em texto (só a tabela de bônus por subtipo); o campo está vazio e depende de Lucas informar o mapeamento. Visão e idiomas ficam para a etapa de automação.

## ADR-055 — Automação: traços por fonte (sentidos, deslocamento, idiomas, RM) (0.16.0, 19/12/2026)
**Decisões de Lucas (proposta de automação, seção 16):** aceitas todas; ajustes: magia sobre personagem aplica o efeito automaticamente, inclusive em área; jogadores podem receber permissão do mundo para criar token/área/criatura da magia e posicioná-los; a **Visão é uma escolha** numa tabela de sentidos (não texto livre), preenchida por raça, habilidade, talento, magia ou item.
**Modelo:** a fonte (hoje a raça) guarda dados declarativos (`profile.senses` "escuro:18 faro", `moveLand/Fly/Swim/Climb` em metros, `rmBase` + `rmHalfLevel`, `languages`); o ator **calcula** (`prepareDerivedData` → `system.traits`, nunca gravado) juntando as fontes com a origem de cada traço (`engine/traits`, puro, testado). Tirar a raça tira só o que veio dela. Sentidos marcados à mão ficam em `system.senses` (sem fonte).
**Sentidos:** só os que o livro nomeia — Visão na Penumbra, Visão no Escuro, Faro, Sentido Sísmico, Ecolocalização, Ver o Invisível, Visão Verdadeira; acrescentar um é uma linha na lista. Maior distância entre fontes vale; sem distância = sem limite informado. Janela "Sentidos" (botão no campo Visão): caixas de raça travadas com a origem, as demais editáveis.
**Deslocamento:** o valor manual da ficha (`bases.speed`) vence; sem ele vale o da raça; senão o do tamanho. **RM:** soma das fontes (raça: base + metade do nível, para baixo) + RM digitada. **Idiomas:** união por idioma com origem; "escolher um regional" fica para a fase de escolhas.
**Limites:** RM da Pixie (15 + mod. Carisma) e demais RM com atributo ficam pendentes (caso único; regra "exceção não é regra"). Bônus de percepção ligados a sentidos continuam texto até a fase de habilidades.

### Emenda à ADR-055 (0.17.0, 19/12/2026) — RM com modificador de atributo
**Pedido de Lucas:** a RM da Pixie (15 + modificador de Carisma) é variação da mesma regra, não exceção; o campo continua sendo RM. A fonte ganhou `profile.rmAbility` (atributo opcional): RM da fonte = base + modificador do atributo + metade do nível (cada parte só se a fonte pedir). O modificador vem da ficha já calculada (segunda passada em `prepareDerivedData`; sem ele a RM mostra só a base). Regra de trabalho registrada: variação de uma regra existente cabe no campo; exceção é o que muda a natureza do campo.

## ADR-056 — Proficiência no uso de armas, armaduras e escudos (AUT-2a, 0.17.0, 19/12/2026)
**Contexto:** o livro (p.276) diz que usar armadura ou escudo sem o talento adequado dá 2 pontos de exaustão e corta os bônus pela metade; as classes listam armas/armaduras/escudos em texto livre (`profile.proficiency`). Para armas o livro não traz consequência mecânica (nada foi inventado). **Descoberta:** a ficha ainda não tem "equipar" nem CA automática por armadura (o item "ligado" = `passive.active: on`, e armaduras do mundo não têm bônus passivo preenchido).
**Decisão:** (1) campo novo `profile.profs` (texto 400) em classe, raça, talento e habilidade: tokens `arma:simple|martial|exotic`, `arma:simple:one` (só uma mão), `armadura:light|medium|heavy`, `escudo:buckler|light|heavy|body|all` e nome da base (`arma:adaga`, `armadura:brunea`). Nome = *slug* do nome da base; variante mágica usa a base ("arma base: Adaga"). (2) `engine/proficiency` (puro, testado) compara o item (classe de arma/armadura, mãos, base) com as fontes do personagem e devolve ok/origem. (3) A ficha marca "sem proficiência" na lista de equipamento; ao ligar um item sem proficiência e ao atacar com arma sem proficiência aparece aviso (não bloqueia; bloqueio fica para opção do mundo, decisão de Lucas na proposta). (4) A penalidade do livro (exaustão e metade dos bônus) **não é aplicada ainda**: depende de a armadura entrar na CA e de uma regra de arredondamento da metade que o livro não dá — fica pendente (AUT-2b).
**Dados:** 41 classes estruturadas pelo texto do livro; Samurai sem proficiência no livro (campo vazio, pendente); talentos Usar Armadura Leve/Média/Pesada, Usar Armas Exóticas e Usar Escudo; armas comuns das raças. "Usar Escudo" segue o texto literal (leve, pesado e de corpo; broquel não citado).

## ADR-057 — Equipar armadura/escudo, CA automática e penalidade de proficiência (AUT-2b, 0.18.0, 19/12/2026)
**Decisões de Lucas:** botão Equipar; bônus pela metade **sempre para baixo**; confirmou o Samurai pelo print do livro e que o "sabre" do Meio-Elfo é o Sabre Serrilhado (espada grande = Montante).
**Equipar:** botão "Equipar/Equipado" nas linhas de armadura e escudo do inventário; usa o estado já existente do item (`passive.active` on/off). Equipar um desequipa os outros do mesmo tipo (bônus do mesmo tipo não se somam).
**CA:** armadura/escudo equipados contribuem com bônus de armadura/escudo = bônus-base do item + refinação (Livro dos Itens Mágicos: a refinação "soma-se à CA que o item proporciona"); o item ativo substitui o valor digitado à mão (ADR-043). **Limite de Destreza:** o menor "bônus máximo de Destreza" entre as armaduras equipadas limita o Destreza na CA (livro, "Bônus Máximo de Destreza") e, **por hipótese a confirmar**, também na CA de toque (o livro só fala de "CA"); iniciativa e Reflexos não mudam (o livro diz que a restrição não afeta Reflexos); a regra da carga continua como estava.
**Sem proficiência (livro p.276):** o bônus de CA do item vale **metade, para baixo** (calculado, nada gravado). Os **2 pontos de exaustão não são aplicados**: o sistema ainda não tem exaustão como estado (só o texto/aviso); fica pendente até existir o modelo de exaustão. Penalidade de perícias da armadura, falha de magia e redução de deslocamento continuam pendentes.

## ADR-058 — Concentração: +3 de estamina com 10 graduações (AUT-3, primeira entrega, 0.18.1, 19/12/2026)
**Decisão de Lucas:** Concentração com 10 ou mais graduações soma +3 direto na estamina máxima. **Implementação:** `concentrationBonus` em `engine/stats.ts` (puro, testado), entra no cálculo da estamina com a origem "skill.concentracao". A linha da perícia é reconhecida pelo nome do catálogo do livro ("Concentração", sem acento/maiúscula), porque as linhas de perícia da ficha não têm chave estável; renomear a linha desliga o bônus (limitação registrada; resolver junto da fase de chaves de perícia). Demais limiares: aguardam a aprovação da lista em docs/AUT-3-LIMIARES-DE-PERICIA.md.

## ADR-059 — Janela de rolagem com modificadores, situações, penalidades de armadura e limiares de perícia (AUT-2c/AUT-3, 0.19.0, 19/12/2026)
**Pedido de Lucas:** a rolagem deve parecer a do print (lista de modificadores com tipo e interruptor, adicionar modificador, "manter mais alto/normal/mais baixo", visibilidade, botão com o total); bônus condicionais (ex.: Furtividade na penumbra) ligáveis na própria ficha, na área Efeitos, sem religar a cada rolagem; penalidades de armadura, falha de magia e redução de deslocamento na ficha; verificar a CA de toque; seguir para os próximos passos.
**Janela de rolagem:** linhas só-leitura da base (graduações, atributo, ajuste manual, forçar/inépcia) e linhas **ligáveis**: penalidade de armadura/escudo (perícias de Força/Destreza), efeitos do livro disponíveis para a perícia, e modificadores digitados na hora (nome, valor, tipo). Acúmulo `engine/rolls/modifiers`: sorte, circunstância e sem tipo somam; nos outros tipos vale o maior bônus; penalidades somam. O botão mostra o total ao vivo; modo vantagem/normal/desvantagem (já existente) com vantagem pré-marcada quando um efeito do livro a concede (o jogador pode trocar). Valores vindos do cliente são revalidados (inteiros, tipos da lista, máximo de 20 linhas).
**Situações** (`system.situations`): caixas na aba Efeitos, só as que alguma regra disponível usa; cada rolagem começa com o estado da ficha e pode ser alterada naquela rolagem. Situações de CA (defesa total, lutando na defensiva) entram direto na CA (sorte).
**Limiares do livro** (`engine/situations/catalog`, 22 efeitos, cada um com requisito de graduações/talento/atributo e situação): Acrobacia (+1 sorte CA na defensiva; defesa total +4 sorte, +2 extra com 10 graduações), Atletismo, Furtividade, Artes Mágicas→Avaliação, Avaliação→Obter Informação, Investigação, Sobrevivência→Navegação, Sentir Motivação e as 10 vantagens (Furtivo, Atlético, Mãos Hábeis, Aptidão Mágica, Autossuficiente, Enganador, Persuasivo, Comportamento Ameaçador, Prontidão, Operar Mecanismos/Disfarces com o kit, Manipulação com Carisma 20). Cavalgar (libera manobras) ficou interpretativo. Talentos são reconhecidos pelo nome (cópias sem chave estável).
**Armadura/escudo (livro p.275–276):** penalidade de perícia (soma dos itens; dobrada sem a Força mínima), deslocamento reduzido pela tabela do item ("9m→6m"), Força mínima (bônus de CA pela metade, mínimo 1; penalidades dobradas; o +9 kg de peso **não** foi aplicado — pendente), falha de magia: equipamento sem proficiência = falha automática (a janela de conjuração já vem com 100% de falha; o Mestre pode editar). Tudo aparece na aba Efeitos.
**CA de toque (correção):** o livro define 10 + Destreza + tamanho + deflexão + sorte, sem armadura/escudo/natural; o limite de Destreza da armadura vale só para a CA comum (a hipótese anterior da ADR-057 foi revertida).

## ADR-060 — Escolhas em habilidades e talentos (AUT-4, 0.20.0, 19/12/2026)
**Contexto:** ~177 habilidades citam "escolher"; só algumas têm menu fixo (Poder de Linhagem, Arquétipo do Patrulheiro/Pirata, Estilo de Combate, Totem Primal). Lucas aprovou (proposta, seção 16 nº 7) renomear a cópia com a escolha, mantendo a identidade pela chave.
**Decisão:** campo `system.choices` (habilidade e talento): uma opção por linha; a 1ª linha pode ser "? pergunta". Ao entrar na ficha (concessão automática, arrastar ou criar), o dono vê uma janela com a tabela de opções; a resposta fica na **cópia** (`flags.dnd-concept.choice.id`, id estável derivado do rótulo) e o nome vira "Nome (Opção)". A ficha original não muda. Cancelar deixa a escolha **pendente** (selo na lista de habilidades, nada é bloqueado); botões "Escolher"/"Trocar escolha" na ficha. Uma janela por vez (fila). Só quem criou a cópia vê a janela (sem sockets). Como a identidade é a chave (`refData.key`), renomear não quebra concessões nem referências.
**Limites:** a opção escolhida ainda **não concede efeitos** (só registra e nomeia); efeitos por opção entram nas fases de habilidades (E). Pré-requisitos continuam em texto — a estruturação (89 casos que citam outra ficha por nome) fica como etapa seguinte, antes de validar requisitos automaticamente. Escolhas em tempo de jogo ("escolha um inimigo", "escolha uma magia") e menus que vêm de outros itens (Domínio do Clérigo) ficam fora por ora.

## ADR-061 — Efeitos de habilidades, talentos e raças (AUT-5, 0.21.0, 19/12/2026)
**Decisão:** campo `system.effects` (habilidade e talento), uma linha por efeito: `alvo valor tipo | quando` (alvos: perícia por id, resistência/fortitude/reflexo/vontade, CA, ataque, iniciativa; valor +N/−N ou "vantagem"; tipos em português mapeados aos tipos do motor; tipo omitido = sem tipo, que soma). Validação em PT-BR na ficha do item; no máximo 12 efeitos por ficha; linhas inválidas são ignoradas e listadas.
**Efeito sem condição:** CA, ataque, iniciativa e resistências (bônus positivos) entram no motor de modificadores (acúmulo por tipo da F2); armadura natural por efeito substitui o valor digitado, como os itens (ADR-043). Bônus de perícia somam no total mostrado na ficha e entram na rolagem como linha ligada. Vantagem sem condição pré-marca "manter o mais alto".
**Efeito com condição:** nunca vale sozinho; vira linha desligada na janela de rolagem de perícia/resistência (ADR-059). CA/ataque/iniciativa com condição e vantagem condicional ficam como dica de texto.
**Ativação:** habilidades e talentos só contam se estão ligados (automático = ligado), então a concessão por nível/raça/classe já controla quando valem. Efeito de habilidade apagada some junto.
**Limites:** sem penalidades incondicionais em CA/ataque/iniciativa; ataque/dano condicionais ainda sem linha na janela de ataque; efeitos vindos de escolhas (ADR-060) ainda não ligam opção a efeito. Lote 1 em `docs/AUT-5-LOTE-1.md` (57 raças + 18 classes).

## ADR-062 — Magias: dados extraídos do texto, efeito em alvo e área de efeito (AUT-6/AUT-7, 0.22.0, 19/12/2026)
**Dados (AUT-6):** `engine/spells/extract.ts` (puro, testado) sugere ataque, teste de resistência, área e dano a partir do texto da magia, **só em campos vazios** e só quando o texto traz um bloco inequívoco (um tipo de teste, uma área, um bloco de dano com tipo reconhecido; "NdM por nível (máx. XdM)" e "+NdM a cada nível" viram dados por nível com limite). Casos ambíguos geram nota e ficam à mão. Ferramenta do Mestre `game.system.tools.suggestSpells({apply:false|true})` (relatório; `true` grava em lotes de 50). Aplicado no mundo: 186 magias (28 testes, 34 ataques, 123 danos, 23 aumentos de CD de especialista, 17 áreas) — **o Mestre revisa o lote** (relatório: tipos de dano e CDs conferidos por histograma).
**Efeito em alvo (AUT-6):** a magia usa o campo `system.effects` (linguagem da ADR-061). No cartão aparece "Aplicar efeito" por alvo; grava no alvo a flag `spellFx` (id da conjuração, magia, linhas, fim = hora do mundo + duração) e o motor soma os efeitos como as outras fontes. Mesma magia não acumula; o Mestre ativo remove ao vencer a duração (aviso no chat); "Encerrar" na aba Efeitos do alvo. Sem permissão de escrita no alvo: fica "aguardando" como o dano (ADR-041). **Não semeado:** "Resistência" fala em "bônus divino", tipo que o motor não tem — pendente de decisão de Lucas.
**Área (AUT-7):** `engine/area/squares.ts` calcula os quadrados pela **figura do livro (R95 p.385)**: explosão/emanação/dispersão = círculo de raio N quadrados pelo centro da origem (6 m = 69 quadrados, conferido com a figura), cone nas duas formas simétricas da figura (reta e diagonal), linha em 8 direções; token grande entra se **qualquer** quadrado toca a área; altura pela distância vertical ≤ tamanho da área. O Foundry só dá clique, grade e posições. Cartão ganha "Posicionar área": clique no mapa (também sobre token; Esc cancela) = origem (explosão) ou direção a partir do conjurador (cone/linha); os tokens atingidos viram linhas do cartão. Magia em área **não usa Resistência à Magia** (livro p.386). Cena com grade ≠ 1,5 m: calcula com 1,5 m e avisa.
**Limites:** não verifica linha de efeito/cobertura (Mestre confere; aviso no cartão); duas das quatro formas de cone da figura (variações de posicionamento) não são geradas; dispersão trata como explosão (sem contornar quinas); sem prévia visual da área antes do clique; aceitar/recusar pelo dono do alvo (cartão "Aceitar") continua pendente. Comprovado no Foundry real 14.371 (GM): Bola de Fogo (burst 6 m, 2 de 4 tokens, dano 9d6+mod aplicado), Cone de Frio (18 m, clique sobre token), efeito de Resistência (saves +1, expira com `game.time.advance`).

## ADR-063 — Tipos de bônus completos, área no mapa, efeito automático (AUT-7 fecha, 0.23.0, 19/12/2026)
**Tipos de bônus.** A lista do livro (Itens R09 p.5) já estava inteira (16 tipos). Os textos dos livros usam ainda **divino** (ex.: magia *Resistência*: "+1 de bônus divino em todos os testes de resistência"), **alimentício** (comidas) e **melhoria** (armas). Catálogo v2 (18 tipos): criados `divine` e `food`; "melhoria" é tratado como o mesmo tipo de **aprimoramento** (`enhancement`). Regra de acúmulo padrão do livro (não acumula o mesmo tipo; vale o maior; os demais ficam **suprimidos** e aparecem como tal na explicação; só sorte e circunstância somam; penalidades somam) vale para os novos. Na linguagem de efeitos: `divino`, `alimenticio`, `aprimoramento`. **Pendente de Lucas:** se "divino" deveria ser tratado como "sagrado". *Resistência* recebeu `resistencia +1 divino` no mundo (lote do mestre; conferir).
**Espaços de magia (auditoria, sem erro).** As tabelas das 23 classes conjuradoras no mundo foram comparadas com as do Livro do Jogador R95 (Feiticeiro p.146 e as demais): **todas batem**. Feiticeiro: 4º círculo no nível 8, 5º no nível 10; quem ganha o 4º no nível 7 e o 5º no 9 é o **Mago**.
**Área no mapa.** Prévia que **segue o mouse** durante "Posicionar área" (camada de interface do Foundry, sumiu ao clicar/Esc); depois do clique, uma **Região** visível a todos com a área exata (retângulos que cobrem os quadrados), removida ao fim da duração (magia instantânea: 1 rodada) ou ao apagar o cartão. Só grade quadrada. **Explosão ≠ dispersão** (livro p.384–385): explosão/emanação só atinge quadrados com **linha de efeito** desde a origem (o efeito não faz curvas); **dispersão contorna** quinas e obstáculos por vizinhança a partir da origem, sem atravessar barreiras; cone/linha nunca contornam. Obstáculos vêm das **paredes e portas do Foundry** pelo teste de colisão de movimento (`CONFIG.Canvas.polygonBackends.move`; porta fechada bloqueia, aberta não; fumaça/escuridão não são paredes): motor puro recebe `{clear, passable}`. **Limites:** a altura/cobertura parcial continua do Mestre; parede "só de luz" ou "só de som" não é distinguida (usa a de movimento); comprovado no Foundry real 14.371 (GM) com parede entre os alvos (explosão não atinge quem está atrás da parede); jogador (Player2) **não testado**.
**Efeito automático, sem cartão "Aceitar" (decisão de Lucas, 19/12/2026).** Magia só de benefício (sem ataque nem teste) aplica o efeito **sozinha** em quem for alvo/atingido pela área, quando quem conjura tem permissão de escrita no alvo; sem permissão fica pendente para o Mestre (ADR-041). O botão "Aplicar efeito" continua para os demais casos. Substitui o item 9 da seção 16 da proposta.

## ADR-068 — AUT-9 lote 2: escolha em tempo de execução (0.27.0, 19/12/2026)

Regras declarativas por nome normalizado (`engine/spells/spell-rules.ts`; **hipótese**, vale só se o campo `effects` da magia estiver vazio): modelo de efeito com `{e}` (elemento) e `{A|B}` (especialista), limite de alvos e «desfaz efeitos». Novas linhas de efeito `resistencia-dano <tipo> <N>` e `imunidade-dano <tipo>`, somadas às defesas da ficha em `viewOf` (suprimidas por Dissipar não valem). Elementos oferecidos: fogo, frio, ácido, elétrico, sônico (**hipótese** — o livro não lista; os ids seguem os do dano das magias). **Pendências honestas:** 32 magias ficam à mão com motivo; faltam no sistema (a) cura automática de PV (Palavra de Fé, Folhas Restauradoras), (b) bônus de atributo na linguagem de efeitos (Em Busca da Grandeza, Estação dos Ousados), (c) deslocamento de token pela magia (Telecinese, Teletransporte). Esses três são os candidatos a lote próprio.

## ADR-067 — AUT-9 lote 1: Dissipar Magia (0.26.0, 19/12/2026)

Texto do livro: teste de Inteligência, CD 15 + nível de personagem do alvo (especialista em abjuração: 10 +); Maior: 10 + nível, especialista atinge até 6 alvos; sucesso suprime o efeito por 1 hora. Implementação: `engine/spells/dispel.ts` (regras por nome normalizado da magia — **hipótese**, o conteúdo não tem id estável de tipo); efeito de magia ganha `suppressedUntil` (fora dos cálculos enquanto valer; limpo pelo Mestre ao passar a hora). Só efeitos de magia registrados na ficha do alvo; itens mágicos (CD 25 / 10 + círculo) e efeitos de criaturas ficam **pendentes/à mão**. Próximos lotes sugeridos (por sinal da triagem): escolha em tempo de execução (107), controle/compulsão (39), ilusão (40), mudança de forma (22), terreno/objeto (21).

## ADR-066 — Invocação como modelo + token solto, ficha de criatura, vínculo de token, dano em token solto (0.25.0, 19/12/2026)

**Decisão de Lucas.** (1) Cada criatura invocada do livro tem um **ator-modelo** fixo (pasta «Invocações»; uma por magia + ficha + tipo de dano de arma natural; criado na 1ª conjuração ou em lote pelo botão do menu Atores). Conjurar cria apenas um **token não vinculado** (cópia temporária; dono = quem conjurou) e o remove ao fim da duração; nada fica em Atores. (2) Ficha compacta para `creature` (uma tela: defesas, PV, testes, atributos, ataques, perícias treinadas, efeitos, notas); «Ficha completa» abre a ficha de edição. (3) Botão «Vincular token»; personagens novos nascem com token vinculado. (4) **Dano em token não vinculado:** o executor de combate passa a aceitar sujeito sintético quando a porta declara `supportsSynthetic`; a escrita vai ao Actor sintético do próprio token (`token.actor`), conferindo cena, token e id do ator-base — nunca ao Actor-base (F2-05A). O desfazer automático de dano fica indisponível para alvo sintético (hipótese: ledger vive no delta do token). (5) Descanso: zera marcadores gravando zeros (token solto não "apaga" chave do base). (6) Talentos: filtro «só os que posso pegar» (padrão ligado) lê o texto «Pré-requisito» (atributo, BBA, nível, graduações, «nenhum atributo menor que N», talento exigido, classe/raça dos dados); o que não reconhece fica «não conferido» e nunca bloqueia. Companheiros animais do livro: **pendente** (não há ficha estruturada no texto lido).

## ADR-064 — Criatura invocada e triagem de magias complexas (AUT-8/AUT-9, 0.23.0, 19/12/2026)
**A magia é o modelo.** Em vez de atores-modelo duplicados, a ficha da criatura é **lida do texto da própria magia** (`engine/summons/stat-block.ts`, parser estrito; fonte única, sem duplicar texto do livro no sistema). 36 magias, **47 fichas, 47 lidas** (nada adivinhado: o que não bate vira "problema" e a ficha não é oferecida). Cabeçalhos variam ("– 5º nível C/N", "– 5º L/N", milhar "1.148", ataque com "(obra-prima) [+1]", crítico "19-20/x3", "ataque extra (1)").
**Criação.** Botão "Invocar criatura" no cartão: escolhe variante e quantidade (a rolagem de quantidade/variante do texto da magia, p.ex. d4 e especialista, ainda é **do jogador**), clica no mapa (prévia segue o mouse) e o sistema cria, por criatura, um ator `creature` na pasta **Invocações** (dono = donos do conjurador + quem conjurou; nunca eleva permissão, ADR-037), uma arma por ataque e um token (tamanho pela ficha; quadrados livres mais próximos, sem atravessar parede). Some sozinha (ator + tokens) ao vencer a duração; duração instantânea/concentração: o jogador remove à mão (aviso no cartão).
**Números do livro = totais.** O motor soma sozinho ajuste de tamanho nos atributos, BBA (usa `bbaMode: total`) e resistências, o maior atributo (Fort: For/Con; Ref: Des/Int; Von: Sab/Car) e Con × nível nos PV; `creatureData` desfaz isso para o derivado bater com o livro. A CA do livro manda: a diferença para 10+Des+deflexão+tamanho vai em armadura natural (avisa quando o livro é incoerente, p.ex. "+2 des" com Des 16). Armas: bônus de ataque = BBA + Força + restante (foco/obra-prima); dano = dado + restante; crítico do próprio ataque ou **20/x2** (livro R95: armas naturais são "95% das vezes" 20/x2). Ataque extra → `combat.extraAttacks`. **Tipo de dano das armas naturais não consta na ficha** (e o livro não o diz): a janela oferece cortante/perfurante/concussivo ou "deixar pendente" (o ataque pede que se defina). Verificado no Foundry real: *A Fúria* (grande: PV 102, CA 11, BBA 7, Fort +10, Ref +5, Von −3, atributos 18/13/16 = livro), ataque de Garras +12 = livro, 2 zumbis arqueiros em quadrados distintos, remoção ao vencer a duração.
**Fora desta etapa:** iniciativa/turno próprio das criaturas ("agem no fim do turno do dono"), limite "só invocar mais quando todos sumirem", observador do modelo (ADR-037), aliança; habilidades especiais das criaturas ficam no texto da ficha (biografia). Jogador (Player2) **não testado** (criar ator/token exige permissão do mundo).
**AUT-9 (triagem).** `game.system.tools.automationReport()`: classifica cada magia em *automática* (tem dados e nenhum sinal de complexidade), *parcial* (dados + sinais: ilusão, forma, escolha, encadeamento, controle, terreno, ressurreição, dissipar), *complexa* (só sinais) ou *texto*. Não grava nada; serve para escolher **caso a caso** o que automatizar depois. As complexas continuam manuais.

## ADR-065 — Efeito após o resultado, aba Efeitos, preparação de magias, dado de vida, nível e descanso (0.24.0, 19/12/2026)
**Divino = sagrado (Lucas).** Um só tipo de bônus, chamado **Divino** (`divine`); `sacred` e a palavra "sagrado" viram apelidos (`canonicalBonusType`) e empilham como o mesmo tipo.
**Efeito só depois do resultado.** A magia com ataque, teste de resistência ou RM aplica o efeito **na hora em que o resultado sai**, sem botão: ataque acertou; RM superada; teste de resistência **falhado** (sucesso anula, exceto "metade"). Quem rola é quem tem o alvo (ADR-041); o PV/efeito é gravado por quem tem permissão, senão fica pendente para o Mestre. Penalidades (valor negativo) agora entram nos cálculos.
**Aba Efeitos.** Cada efeito de magia é um cartão com nome, origem, tempo restante e estado: **ativo (verde)**, **parcialmente suprimido (laranja)** e **suprimido (vermelho)**, lido da resolução de modificadores (mesmo tipo de bônus: vale o maior).
**Cartão de magia.** Chips (escola, concentração, dano, área), CD, "Teste de resistência de todos" e "Rolar dano de todos" (cada jogador rola os seus alvos), tabela por alvo com o que cada um leva.
**Dado de vida.** Os PV passam a nascer só da ficha em modo "concessões": botão **Rolar dado de vida** abaixo dos PV enquanto falta o dado de algum nível. Dado = o da raça (linha "Dado de vida | dN" do texto) ou o maior `dado-de-vida dN` de habilidade/talento; nível 1 = máximo, demais = rolado com mínimo de metade (R95 p.10, regra do motor existente). O resultado vai ao chat com **Aceitar** (grava a concessão) ou **Rerolar**. Diminuir o nível apaga as concessões dos níveis perdidos. A tabela de concessões manual virou "Avançado".
**Nível.** Editável pelo selo de nível (janela); caixa removida de Identidade.
**Descanso longo.** Botão que recupera todos os espaços de magia, magias preparadas e recursos personalizados e tira os status de Forçar. PV **não** são restaurados (o livro não define; pendente).
**Preparação de magias (revisa a ADR-046).** Classes marcadas "prepara magias" (`classData.prepares`; do livro: Clérigo, Druída, Geomante, Guardião, Invocador, Magus, Mago, Mediador, Místico, Natiespírito, Oráculo, Professor, Sacerdote, Xamã) escolhem na janela "Preparação de Magias" a magia de cada espaço; a mesma magia pode ocupar vários espaços e espaços de círculo maior. Conjurar gasta o espaço e a magia fica riscada até o descanso. Quem só conhece (Autocrata, Bruxo, Feiticeiro, Inquisidor, Lâmina Maldita, Magimodelador, Paladino, Patrulheiro, Ritualista) usa a aba como antes. Conjurar em círculo maior que o da magia pede confirmação; a CD sobe 1 por círculo acima do da magia (decisão de Lucas).
**Navegar.** Botão de lupa por tipo (classe, raça, talento, habilidade, magia) abre lista pesquisável dos itens do mundo; "Adicionar" copia para a ficha.
**Penalidades (decisão de Lucas, 19/12/2026).** Penalidade tem tipo como o bônus: do mesmo tipo vale a pior; tipos diferentes somam; bônus e penalidade do mesmo tipo valem cada um por si. Sem tipo = circunstância (soma).
**CD em círculo maior (Lucas).** A CD usa o círculo em que a magia é conjurada (+1 por círculo acima do da magia). "Preparação de Magias" passou a se chamar **Grimório**; o Navegar de magias tem filtros (círculo, escola, tradição), agrupa por círculo e tem botão Detalhes; linhas de magia/talento expandem a descrição ao clicar no nome.
**Místico:** marcado como classe que prepara, mas sem atributo de conjuração fixo na tabela (escolhido no 1º nível), então ainda não usa a janela de preparação — pendente.
**Fora desta etapa / pendente:** botões Dano/Metade/Dobro/Bloqueio estilo PF2e (o sistema usa tabela de resultado por alvo); arrastar magia para espaço vazio (hoje: janela de preparação); o tipo do talento (raça/classe/geral) não é gravado no item, então o contador de espaços de talento é o total.

## ADR-069 — AUT-10: itens, condições, cura e atributos (0.28.0, 19/12/2026)

**Tabelas declarativas** em `src/data/item-automation.ts` (usos, condições, efeitos vestidos), ligadas ao item por **nome normalizado** — hipótese registrada (o conteúdo importado não traz id estável); `system.effects` do próprio item sempre vence a tabela. **Curadoria manual**: o extrator por regex gerava falsos positivos e foi descartado como fonte. Só entram bônus passivos incondicionais; condicionais (contra X, por dia, ação, escolha do jogador) ficam fora e continuam texto. Variante «+N» usa o modelo da base com `{v}`.
**Cura:** uma rolagem para todos os alvos de cura em massa (hipótese: o livro não diz). PV não passa do máximo; ator morto não recebe; sem PV máximo calculado, bloqueia com aviso. **Condições:** só o que é número vira linha de efeito; vantagem/desvantagem, PV máximo reduzido e restrições ficam em nota. **Pendente:** ~370 acessórios com efeito só condicional/ativo, armas e armaduras mágicas especiais, bombas, habilidades/talentos/raças/classes (auditoria), magias de ilusão, controle, forma, terreno.

## ADR-070 — AUT-10: automação dentro do item, usos e tabela curada (0.29.0, 20/12/2026)

**Decisão:** a automação de um item vive no próprio item (`system.autoId` estável + `system.auto` JSON validado, com efeitos, usos, uso, nota e regras de arma); a tabela curada (`src/data/item-table.ts`, formato `Nome :: usos :: efeitos :: uso(JSON) :: nota :: regras`) é só o ponto de partida e o fallback por nome. Prioridade: `auto` do item → tabela por `autoId`/nome; `system.effects` escrito à mão sempre vence. **Usos:** `N/dia`, `mod:<atributo>/dia`, `1+mod:des~max4/dia`, `nivel`; dia/combate/hora restauram no descanso longo. **Condicionais** seguem o padrão de habilidades (on/off no teste); com usos, mostram restantes/máx e gastam 1 ao ligar. **Gravação em massa** só pelo Mestre, com confirmação e backup JSON, tocando apenas `autoId`/`auto`. **Limites:** `cast` de item é lembrete; alvos «other» ainda não são consumidos pelo motor; só a maior RD vale; conteúdo interpretativo fica como nota. Nenhum texto de livro reproduzido (notas são resumos de mecânica).

**Adendo ADR-070 (0.30.0):** a gravação é automática (`preCreateItem` + preenchimento silencioso pelo Mestre no `ready`; só campos vazios). `cast` usa a magia do mundo por nome normalizado; sem classe de conjurador, nível = nível do personagem e CD sem atributo (pendente de decisão de Lucas). Fora desta rodada por serem interpretativos ou dependerem de motor ainda inexistente: munição e coberturas alquímicas (sem sistema de munição), classes/raças/talentos de texto composto (curadoria caso a caso), efeitos que dependem do Mestre.

**Adendo ADR-070 (0.31.0, decisão de Lucas 20/12/2026):** magia conjurada por item usa o atributo indicado no item ou o maior entre Sabedoria, Inteligência e Carisma, e o nível do personagem como nível de conjurador. «Armar»: flag de ator `armed` (munição/cobertura), regras de arma somadas nos espaços livres r1..r4 (excedente avisado); +1 elemental de munição é somado como dano comum (tipo vai na nota; RD por tipo à mão).

**Adendo 0.32.0 (ADR-070):** `dano-magia`/`cd`/`nc`/`cura` consumidos em `castSpell` (`src/engine/items/spell-fx.ts`); condição avaliada sozinha para tradicao/escola/descritor/circulo, senão caixa de marcar. Regras de arma ganham `critico`, `brutal`, `confirma +N`, `dano +N <tipo>`. Condicionais de CA/ataque/iniciativa/PV: flag de ator `condOn` (aba Efeitos). Materiais especiais: campo `gear.material` aplica linhas "<Material> (armas|armaduras e escudos)" da tabela. Fica manual: ataque extra, penetração de RM, redução de dano genérica (magia/queda/%), reações.

### Adendo ADR-070 (0.36.0–0.37.0, 20/12/2026) — auras, companheiros, dano dividido
- Auras e efeitos em outros (`aura/aliados/inimigos/companheiros`) são calculados em cada cliente a partir das fichas e dos tokens da cena; nada é gravado nem enviado (ADR-041).
- Dano dividido (`divide-dano`): se quem aplica o dano não é OWNER da ficha do parceiro, o dono recebe a pergunta por mensagem de chat sussurrada e responde com outra mensagem (sem sockets); aceitar aplica a parte dele no cliente dele; negar ou 60 s sem resposta cancela a divisão nos dois. Mestre aplicando sozinho não pergunta.
- Duração por rodadas (`rounds`, 1 rodada = 6 s), PV temporários e cura por fórmula, `spends` e reservas da classe (`poolSpent`) são dados da habilidade, não código.

### Adendo ADR-070 (0.41.0, 20/12/2026) — efeito mecânico vale, texto interpretativo não
- Decisão de Lucas: só o **efeito mecânico** de magia/talento/habilidade entra na automação; o texto de ambientação (cor da pele, "forma de camaleão"…) é ignorado. Pele de Camaleão = +1 moral em Furtividade.
- Efeitos de magia ficam numa tabela curada (`src/data/spell-fx-table.ts`, gerada de `.local/aut/tbl-sp.txt`) e entram como regra por nome (`spell-rules.ts`) quando a magia não tem `effects` próprio. Marcadores: `{A|B}` (normal|especialista), `{nc:A+B/N:MAX}` e `{ncs:A,5:B,7:C}` (nível do conjurador). Nova linha `pv-temp N|NdM+K` (PV temporários da magia, removidos ao fim) e alvo `regeneracao N`.
- Regeneração (R95): no início do turno da criatura, cada fonte devolve seus PV, só com PV > 0; roda no Mestre ativo (`combatTurnChange`).
- Talentos por nível: cada nível dá um tipo (talento, racial, de classe ou «atributo ou talento»). A ficha mostra cada vaga com o nível e o tipo; o navegador e o arrastar só deixam escolher o tipo com vaga livre (Mestre não é restringido). Talento comum que excede vira ocupante de «atributo ou talento».
- Arrastar magia para espaço vazio prepara a magia ali (entra no grimório se não estiver). Magia de círculo maior que o espaço é recusada.
- Geomante: não pode haver dois elementais do mesmo tipo ao mesmo tempo (R95 p.150); o Elemental Maior não tem texto introdutório no livro (sem usos/duração: pendente de Lucas).

### Adendo ADR-070 (0.42.0, 20/12/2026) — estados, metamagia e melhorias
- Elemental Maior (Geomante): 2 usos por dia e 6 rodadas, como o Menor (decisão de Lucas).
- Linhas novas da linguagem de efeitos (ignoradas pelo motor de bônus, lidas por `engine/spells/fx-lines.ts`): `estado`, `falha`, `reviver`, `limpar`, `reducao-magia`, `reducao-magia-unico`. «Estado» é um rótulo ativo na ficha; as consequências que o livro não define em números (ex.: o que a invisibilidade muda no ataque) ficam à mão — não inventadas.
- `falha N` rola d100 no cliente de quem ataca, só contra arma sem refinamento (não mágica); acerto vira erro e o cartão avisa.
- `reviver N` só age em alvo morto, devolve N% dos PV totais e apaga os efeitos de magia ativos; morto-vivo falha. Penalidades de ressurreição (atributo/estamina) seguem à mão.
- Metamagia (`engine/spells/metamagic.ts`): talento metamágico possuído vira caixa na janela de conjuração; o espaço escolhido precisa ser ≥ círculo + soma dos ajustes. Maximizar/Potencializar/Intensificar não se combinam (livro). Cura com metamagia e efeitos de alvo (Antidefesa, Lentidão…) ficam como lembrete no cartão.
- Melhoria de habilidade: `bonus:<habilidade> +N` agora soma também aos números positivos dos efeitos passivos da habilidade; melhorias do tipo «passa de X para Y» entram como o valor maior do mesmo tipo (RD, armadura natural, racial) ou como a diferença.

## ADR-071 — Mente/Sabedoria sobre Matéria: PV do 1º nível (20/12/2026)
- Regra do livro (texto do talento): no 1º nível o modificador de Inteligência (Mente) ou Sabedoria (Sabedoria) substitui o de Constituição só no cálculo do PV; dos níveis seguintes em diante volta a Con. Os demais PV seguem F1-Q-03.
- Implementação: `hitPointSummary` recebe o modificador alternativo e soma uma vez `alt − Con` (`firstLevelSwapDelta`); a ficha detecta o talento pelo nome e passa `hpFirstLevelAbility` (não persistido). +1 PV por talento metamágico (Mente) ou de classe (Sabedoria) vai na tabela de efeitos (`pv-max +1xtalentos-…`). Teste em `tests/fx-lines.test.mjs`.

## ADR-072 — Descanso longo recupera só o modificador de Constituição (20/12/2026)
- Decisão de Lucas: o descanso longo deixa de restaurar todos os PV; recupera o modificador de Constituição (mínimo 1), sem passar do máximo. Substitui a regra anterior «PV totalmente restaurados».
- Hibernar e Descanso de Urso: o descanso longo recupera o dobro (não acumulam entre si). A parte de Descanso de Urso sobre recuperar +1 ponto de Constituição afetada depende do motor de dano de atributo (pendente).
- Implementação: `restHealing` em `hit-points.ts`; `longRest` em `hit-die.ts`. Descanso curto/dados de vida de cura não existem no sistema.

## ADR-073 — Golpe desarmado, ameaça e dano sem tipo (21/12/2026, decisão de Lucas)
- Toda ficha de personagem ganha a arma «Golpe Desarmado» (1d6 + Força, concussivo não letal; texto do talento Golpe Desarmado, Livro do Jogador). Soqueiras na ficha somam dano fixo (e o tipo, se tiver) a ele; não são arma própria.
- Ameaça (poder dar ataque de oportunidade): só com arma corpo a corpo ou natural. Mago sem arma, quem só tem golpe desarmado e o arqueiro só com arco/besta NÃO ameaçam; com uma adaga qualquer um ameaça. Monge e o talento Golpe Desarmado fazem o soco ameaçar. A ficha mostra a situação na aba de combate; o motor de ataque de oportunidade em si continua manual.
- Arma sem tipo de dano causa dano concussivo (padrão do projeto).
- Camazotz: tamanho Médio.

## ADR-074 — Condições automáticas (21/12/2026, pedido de Lucas)
- O HUD do token lista as condições do sistema (não os status do Foundry). A fonte da verdade é a lista `spellFx` da ficha; o ícone é um espelho (`src/foundry/conditions.ts`).
- Números simples ficam nas linhas de `CONDITION_FX_RAW`; o resto (vantagem/desvantagem, perda de Destreza na CA, falha automática, deslocamento, PV máximos, dano recebido, dados tirados do dano, perda de turno, teste de Concentração) fica em `src/engine/conditions/condition-rules.ts`, uma regra por condição, copiada do texto do livro.
- Ligar um nível liga os anteriores (Exausto II exige I; Trauma II exige I) e o que a condição traz (Exausto V → Enjoado; VI → Sangrando). Desligar tira o que veio junto.
- Escolhas simples (sem texto do livro que diga o contrário): Trauma II/III somam com o anterior (ataque −1, depois −3, depois −12); chance de perder a conjuração soma por nível (10/30/70%); o dano a menos (1d8, 2d12) é rolado e subtraído; Medo III, Trauma Emocional, Fome/Sede, Cansaço Corporal, Intempéries e Privação do Sono (testes periódicos) seguem manuais.
- Investida NÃO é bloqueada por Zonzo (o livro não diz que ela é «ação total»; pendente de Lucas). Testes de visão/audição (Cego/Surdo) só avisam: quais perícias dependem do sentido é decisão do Mestre.

## ADR-075 — Metal em armaduras, investida, itens diários e efeitos secundários (21/12/2026, decisão de Lucas)
- **Metal:** campo `gear.metal` («Possui metal») em armaduras e escudos, preenchido pela tabela do Livro do Jogador (p.277+): com metal — Corselete de Couro Batido, Brunea, Cota de Malha, Meia Armadura, Peitoral de Aço, Cota de Talas, Loriga Segmentada, Armadura Completa de Batalha; escudos Broquel, Leve, Pesado e Grande de Corpo. Sem metal — Acolchoada, Corselete de Couro, Camisão de Cota de Malha, Gibão de Peles. As etiquetas de alvo são `armadura-metal` e `escudo-metal`. Variantes mágicas herdam a base pelo nome; escudos mágicos sem base conhecida ficam sem metal (não inventar).
- **Investida** é ação total (bloqueada pelas mesmas condições do ataque total).
- **Cimitarra da Destruição:** o +3d4 vale para UM ataque e só contra alvo Caído; o armado é gasto mesmo que o alvo não esteja Caído; 2 usos/dia.
- **Arco do Impacto Profundo:** o uso arma o próximo ataque com «dano {for}» (o marcador vira o modificador de Força no uso); 3 usos/dia. **Espada Curta da Sorte:** botão «Refazer ataque» no cartão de um ataque que errou, gasta o uso diário e fica com a nova jogada.
- **Traumas se somam** (já era assim).
- **2º teste de efeito:** campos `secondSave/secondCondition/secondRounds/secondNeedsFail` na magia; botão «2º teste (efeito)» no cartão; falha liga a condição (com duração em rodadas, se houver). Sem teste (`secondSave none` + `secondNeedsFail`) a condição vem direto da falha no 1º teste. «A|B» sorteia uma condição.
- **Área espalhada** (`scatter`, `areaPicks`): o conjurador marca o centro e depois clica quadrado a quadrado dentro do raio (Esc termina antes do limite).
- **Dano de dois tipos (decisão de Lucas, 21/12/2026):** magia com dois tipos (ex.: Pulso de Chamas Divinas = fogo/radiante; escreve-se `fogo/radiante` no campo de tipo) causa o dano UMA vez. Resistência, fraqueza e imunidade olham os dois tipos: fraqueza em um ou nos dois dobra uma só vez; fraqueza + resistência (ou imunidade) no outro tipo = dano normal; resistência em um ou nos dois reduz uma vez (vale a maior); imune aos dois = 0. Escolhas minhas onde Lucas não disse: imune a só um dos tipos não reduz o dano (só cancela uma fraqueza); resistindo aos dois, vale a maior redução.


## ADR-076 — Subtipos, antecedentes e idiomas como itens (21/12/2026, pedido de Lucas)
- **Itens:** a categoria do item «basic» ganhou `subtype`, `background` e `language`. Subtipos reaproveitam o bloco `raceData` (dados de vida, atributos, talento, BBA, resistências). Os 60 subtipos vêm da tabela da p.16 do Livro do Jogador (R95), conferida célula por célula; 23 antecedentes (p.37–38, +1 de sorte em duas perícias, um por personagem) e 51 idiomas (nomes tirados dos textos das raças; o «grupo» do idioma é preenchido por Lucas, o livro não traz tabela).
- **Soma:** bônus efetivos = raça + todos os subtipos da ficha. Regra de compatibilidade (sem migração): o subtipo igual ao `profile.subtype` da própria raça NÃO é somado de novo enquanto a raça embutida ainda carrega números diferentes de zero (fichas antigas). As raças da biblioteca do Laboratório foram zeradas depois do cadastro; a tabela da p.16 manda quando diverge do capítulo da raça (Draconato, Humano, Kor, Meio-Gigante, Pandarem, Thrall: avisado a Lucas).
- **Dados de vida:** por nível, `1 + soma de dvBonus` dados da face da raça (exemplo de Lucas: leonino Humanoide + Aberração rola 4d8 por nível; o `dx` é o dado da raça). 1º nível = máximo; depois rola cada dado e o menor valor é metade do dado. Mudar a quantidade de dados reabre os níveis para rolar de novo.
- **Ficha:** soltar um subtipo/antecedente/idioma na ficha o coloca na área certa (ganchos `createItem`/`deleteItem`); o subtipo da raça entra sozinho (marca `subtypeFrom`, fora do `grant`); antecedente novo substitui o anterior; antecedente próprio fica só na ficha. Idiomas: permitido = ⌊graduações de Linguística ÷ 10⌋ + «escolher um regional» da raça; ao cruzar um múltiplo de 10 o jogador é avisado e o botão «Adicionar idioma» pisca enquanto houver vaga.
- **Acesso:** itens da biblioteca com `ownership.default = 2` (observador) para o jogador ver e escolher; só o Mestre cadastra (botão no diretório de itens, idempotente).
- **Etiquetas:** o nome do subtipo gera etiquetas de alvo (nome inteiro, primeira palavra, conteúdo entre parênteses e `morto-vivo`), usadas por `requireTag`/`alvo=` e pelos filtros de magia.

## ADR-077 — Magias com filtros de subtipo, efeitos sorteados e magia conjunta (21/12/2026)
- **Regras novas de magia** (`engine/spells/spell-rules.ts`): `exclude` (etiquetas que a magia não afeta), `wisMax`, `damageCondition`, `endCost` (sacrificar espaços ou dano direto ao fim), `attackVsTag`, `healByTag`, `heal.pair`.
- **Efeito sorteado** (`engine/spells/second-effects.ts`): `secondCondition` = alternativas `A|B|C`; cada uma junta partes com `+`; parte = `Condição`, `Condição:rodadas` ou `dano:N:tipo[:extra de especialista]`. O sistema rola o `1dN` no chat e aplica; dano fixo passa pelo pipeline normal (resistências do alvo). `secondNeedsFail` também vale para magias sem teste (Rajada Prismática).
- **Dano só de especialista:** bloco extra com `requireTag: "especialista"`.
- **Magia conjunta (Oratório Santificado):** o conjurador escolhe o 2º; o dono dele aceita num botão do cartão e o aceite é uma mensagem de chat dele (sem sockets, ADR-041; o autor da mensagem é a prova); a cura só sai depois, com o mod. de Sabedoria do 2º somado.
- **Magma Opus:** raios = duas magias auxiliares do mundo (Raio de Energia / Raio de Fogo, até 4 alvos); fim da duração (6 rodadas) posta cartão com «Sacrificar 3 espaços» (escolha dos círculos) ou «Sofrer 66 de dano» (direto, sem redução).
- **Arco do Impacto Profundo:** dano ≥ 18 rola o teste de Força CD 27 do alvo sozinho; empurrar 1,5 m é à mão (decisão de Lucas).
- **Limites:** o mínimo de 1 PV máximo da Espiral de Gelo e Morte, a saída da área e a CD de especialista com 1d10 continuam à mão; Padrão Hipnótico não filtra «6 dados de vida ou menos» nem aplica a condição de parado.

## ADR-078 — Ficha: identidade, recipientes e idiomas com grupo (21/12/2026)
- **Identidade:** a seção fica logo após os atributos; Tendência é escolhida numa lista das nove do livro (cap. 10) e gravada como texto em `system.identity.alignment`; Tamanho e Idiomas continuam; Tags e Notas/referências saíram da tela (os campos do modelo ficam, ninguém os usa em cálculo).
- **Recipientes:** sem mudar o modelo do item; a marca é a flag `dnd-concept.container` no item guardado (id do recipiente). Capacidade pela etiqueta `recipiente:<kg>` ou, na Mochila Extra-planar, pelo tipo no nome (I 125, II 250, III 500, IV 750 kg; Livro dos Itens Mágicos, cap. X). O peso do conteúdo vai para o recipiente, não para a carga; a mochila em si pesa o que o livro diz. Sem aninhar recipientes; só equipamento.
- **Idiomas:** `LANGUAGE_TABLE`/`REGIONAL_LANGUAGES` guardam significado e grupo (p.33); a descrição do item de idioma passa a ser «significado. Grupo: …».
- **Apagar:** talentos e magias usam o mesmo `deleteItem` do inventário (com confirmação); as entradas de preparo da magia apagada são ignoradas/limpas.

## ADR-079 — Ferimentos, estamina e espaços de magia pelo atributo (21/12/2026)
- **Ferimentos (p.10):** três condições automáticas exclusivas (Machucado/Ferido/Ferido Gravemente) mantidas por `foundry/vitals.ts` a cada mudança de PV, estamina ou itens do ator; quem altera sincroniza. As penalidades de cada nome **substituem** as do anterior (o livro lista cada estado completo); só os dados de dano recebido se somam (já no motor de dano, `woundState`). Falha de conjuração 5/10/15% entra na chance da janela de conjuração; velocidade pelas regras de `condition-rules.ts`.
- **Estamina (p.12):** `Estamina Reduzida` com estamina ≤ metade do total (-3 em ataque/resistência/perícia/atributo, -1 CA, -3 m); estamina 0 liga Exausto IV uma vez (marcada por flag; sai ao recuperar). Decisão técnica: bônus de ataque contam no cálculo da estamina máxima, penalidades temporárias não (evita o ciclo «ferido → BBA menor → estamina menor»).
- **Espaços por atributo (p.5–7):** tabela «Magias Adicionais» reproduzida por fórmula `floor((mod − círculo)/4) + 1` (conferida linha a linha de +0 a +24; acima disso segue o mesmo padrão). Vale só para círculos em que a classe já tem espaços; truques não ganham. Classes: **toda classe que conjura** (decisão de Lucas, 21/12/2026, ampliando o mapa inicial Mago/INT, Sacerdote e Druida/SAB, Feiticeiro e Bruxo/CAR), usando o atributo de conjuração da própria classe (`castAbilityOf`); só em círculos que a classe já liberou.
- **Não automatizado (pendente):** gatilhos de perda de estamina (p.12), gastos da p.13, tag «determinação» (p.8: ignora os redutores), manobras físicas (-1/-2/-3, informativo) e o efeito «incapaz de conjurar» com atributo ≤ 9 (só aviso).

## ADR-080 — Calendário, Ferramentas do Mestre, gasto de estamina e visão do token (21/12/2026)
- **Calendário:** usa o relógio nativo do Foundry 14 (`game.time.worldTime`, em segundos) e o calendário configurável (`CONFIG.time.worldCalendarConfig`); só os nomes dos meses são do mundo, o resto segue o gregoriano (bissexto a partir do ano 8, como o padrão do Foundry). `CONFIG.time.roundTime = 6` já existia: o Foundry soma 6 s ao mudar de rodada, e fora disso o relógio só anda pelo Mestre — por isso «em combate o relógio fica parado e soma 6 s por rodada» não exige código novo. Durações de magia, condições e efeitos continuam lendo `worldTime`. Eventos em configuração do mundo (`dnd-concept.calendarEvents`, só o Mestre grava). Luas: ciclo de 29,53 dias com lua nova no dia 1 do ano 0 (marco arbitrário; troque `SYNODIC_DAYS`/`moonPhase` se Lucas quiser outro marco). A base não é o Simple Calendar: nada depende de módulo.
- **Ferramentas do Mestre:** o calendário abre por esta aba e, para todos, pela faixa do relógio no topo do chat (pedido de Lucas, 21/12/2026; jogadores só leem). O resumo da cena agrupa por pasta de ator; a pasta «Party» (criada pelo sistema se não existir, só para personagens de jogadores) vem sempre primeiro e personagens de jogadores ficam em destaque. Aba própria na barra lateral (`Sidebar.TABS` + `CONFIG.ui`), só GM; resumo da cena lê apenas dados já na ficha (PV, estamina, CA, condições).
- **Gasto de estamina:** bônus como efeito temporário de 1 rodada na lista `spellFx` (mesma das magias), na linguagem de efeitos do ADR-061, sem JS de conteúdo. Pontos: +1 por ponto nos «bônus de sorte»; «proporção de 2 pontos» = +2 de dano ou +5% a cada 2 pontos — **[?] interpretação a confirmar com Lucas**. Livramento ofensivo e % de livramento crítico só avisam (efeito manual). O descanso longo devolve a estamina inteira (decisão para simplificar; o livro fala em 1 ponto por 20 min).
- **Visão:** `engine/vision` converte os sentidos da ficha (ADR-055) em modo de visão/alcance do token (Visão no Escuro → «darkvision»; Penumbra → «lightAmplification»; Ver o Invisível/Visão Verdadeira → «seeInvisibility»; Sísmico → «feelTremor»; Ecolocalização → «seeAll»). Faro não tem equivalente no Foundry. As distâncias estão em metros (unidade da cena). **Padrão de 26 m** para qualquer tipo de visão (básica, escuro, penumbra e modos de detecção) quando a ficha não informa distância (decisão de Lucas, 21/12/2026): o token enxerga 26 m à frente se a iluminação servir ao tipo de visão dele. Distância escrita à mão na ficha vale por cima da raça (`mergeSenses`); o diálogo de Sentidos deixa digitar o alcance também nos sentidos que vêm da raça. `true-sight` passou a usar a mesma sincronização para um não apagar o outro.
- **Relógio rodando (0.63.1):** configurações do mundo `clockRunning`, `clockSync` (padrão ligado: para junto com a pausa do Foundry) e `clockSpeed` (1, 10 ou 60 s de mundo por s real). Só o Mestre ativo avança `game.time` (1 passo por segundo real, com fração acumulada e salto máximo de 5 s por passo); em combate não anda (cada rodada soma 6 s, ADR-080). Registrado como decisão simples: o padrão de «Pausar com o Foundry» é ligado.
- **0.63.2 (pedido de Lucas, 21/12/2026):** o relógio não tem mais velocidade (só 1×). A sincronia com a pausa do Foundry é **nos dois sentidos** (relógio rodando ⇔ jogo despausado; fora de combate). Lembretes de evento: sempre sussurro ao Mestre + som de notificação do Foundry (`CONFIG.sounds.notification`), sinalizados por `flags.dnd-concept.calendarEvent`. Visão padrão: **12 m** (substitui os 26 m). Iniciativa dos inimigos: fórmula do rastreador `1d20 + @derived.initiative.value`; «inimigo» = token com ator que não é personagem de jogador e cuja disposição não é amistosa; empates e ordem seguem o Foundry (ordem de iniciativa continua fora da automação).

## ADR-081 — Ficha do Grupo, posturas, oportunidade, venenos, necessidades e morrendo (0.64.0, 21/12/2026)
- O grupo é a pasta «Party» (sem ator novo). A Ficha do Grupo é uma janela que só lê as fichas; Estoque mostra quem carrega o quê (não há estoque de grupo).
- «Defesa Parcial» = «Lutar na Defensiva» do livro (p.361). Posturas são condições; Defesa Total acaba no início do turno (Mestre ativo executa).
- Flanquear e aviso de oportunidade usam geometria em quadrados (`engine/combat/opportunity.ts`); o sistema avisa, o dono do oponente decide e ataca.
- Necessidades: avisos individuais só até 1 h de salto de tempo; acima disso, um resumo (pedido de Lucas).
- Venenos/doenças: dados dos itens de referência; estado na ficha (`flags.dnd-concept.hazards`); efeitos de atributo como linhas «for -N» em `spellFx`.
- Morrendo: condição automática ligada pelos PV (`foundry/vitals.ts`), teste de morte no início do turno (`condition-turns.ts`).

## ADR-082 — HUD do sistema e modo Explorando (0.65.0, 22/12/2026)
- A HUD é uma barra HTML própria (não uma janela), só chama funções existentes e nunca decide regra. Substitui a hotbar escondendo-a por CSS; desligável por configuração de cliente.
- Quem aparece: fixado > token selecionado > (Mestre) combatente da vez que não é de jogador > personagem do jogador.
- Lembretes de necessidades só com «Explorando» ligado; o Mestre ativo continua sendo o único a anunciar (ADR-041).

## ADR-083 — Tabelas de crítico e erro crítico; Divindade e Posição Social (0.66.0, 22/12/2026)
- Dados das tabelas em `src/data/crit-tables.ts` (transcritas das imagens do livro e conferidas na tela); o motor puro `engine/combat/crit-effects.ts` escolhe tabela, resolve a linha e monta as linhas de efeito; o Foundry só rola, mostra e grava (`foundry/critical-tables.ts`).
- Efeito de crítico/erro crítico = entrada na lista `spellFx` (mesma de condições, magias e venenos) + condições da lista; duração em rodadas vira `endsAt`; «permanente» e «N ou mais de cura» ficam sem fim (recuperação manual).
- Trauma: um nível por crítico confirmado (`nextTrauma`), automático; a tabela é opcional (botão). Sem dono da ficha do alvo → cartão para o Mestre aplicar (sem sockets, ADR-041).
- Divindade/Posição Social: categorias de item `deity` e `social` (como `background`/`language`), uma por ficha; divindades vêm dos itens de referência existentes.

## ADR-084 — Redesign visual da ficha: modelo «Catedral de Vitral» (22/12/2026)
- Lucas escolheu o **modelo A «Catedral de Vitral»** entre três mockups (`docs/REDESIGN-VISUAL-MODELOS.md`). A ficha inteira segue esse estilo; ordem: ficha (aba a aba) → chat → HUD.
- Só visual: nenhuma regra, fórmula, motor, dado ou `data-action`/`name=` muda. Texto e números continuam HTML/CSS; imagens só para moldura, vitral, textura e ícone, em WebP leve (`assets/ficha/`).
- Estilo: obsidiana + bronze + vitral escuro, brilho contido; **áreas de leitura lisas** (sem vitral atrás de texto). Guia: `docs/FICHA-ESTILO-VITRAL.md`.
- Blocos de referência sem regra correspondente (ações do turno, sintonização, inspiração, favoritos, tradições como abas) **não viram interface**; ver `docs/REDESIGN-VISUAL-INVENTARIO.md` e sugestões ao Lucas.
- Entrega por versão (0.78.x…), uma aba por vez; custo das imagens em `docs/REDESIGN-VISUAL-CUSTOS.md`.

## ADR-085 — Várias RD, estamina sem bônus temporários, carga automática, comida/água (0.85.0, 23/12/2026)
- **[?] Várias RD:** o livro não define o que acontece quando o personagem tem mais de uma RD. Escolha mais simples: não somam; em cada golpe vale a que mais reduz entre as aplicáveis (campo `rdExtra` + RD de efeitos). Decisão de Lucas pendente.
- Estamina máxima usa só a base de ataque (sem bônus temporários); isso substitui a parte «bônus de ataque contam» da ADR-079.
- Carga (p. 375): condições «Carga Média»/«Carga Pesada» criadas e removidas automaticamente pelo peso carregado (`src/foundry/load-sync.ts`); só ficha com limites calculáveis. Exaustão por hora de carga pesada segue manual.
- Alimentação: ração = 4 h por pessoa; cantil = 9 h (p. 374).
- Boneco de equipamentos: somente exibição e atalho para equipar/desequipar; limites de espaço (dedos 2, bijuterias 3, demais 1) só decidem qual item sai ao equipar.

## ADR-086 — Aprimoramentos de armas, armaduras e escudos (0.87.0, 23/12/2026)
- Aba «Aprimoramentos» (`src/foundry/upgrade-ui.ts`) + motor puro `src/engine/items/upgrades.ts`; dados novos em `system.upgrades` (apelido, propriedades por id estável, valor/refinação/minério/raridade originais). Refinação e minério continuam em `gear.enhancement` / `gear.material`.
- O nome do item nunca é reescrito (a automação procura por nome): a ficha mostra o nome composto «Base Propriedades +N» (padrão do livro) ou o apelido.
- Valor = valor original + minério (preço do item de minério) + refinação + propriedades; sempre recalculado a partir do original. Preços de refinação e propriedades: tabelas do livro em `src/data/upgrade-prices.ts` (informadas por Lucas em 23/12/2026). **[?]** Interpretação: cada degrau da tabela (Impactante Menor/Maior/Superior etc.) é o preço do produto inteiro; por isso só o degrau mais alto cobra, e a refinação cobra a diferença entre o nível novo e o original.
- Raridade pelas faixas do Livro dos Itens Mágicos (incomum 101–5.000 PO, raro até 20.000, muito raro até 60.000, lendário acima).
- Propriedades sem motor ficam «manual» (listadas na ficha e na nota do item).

## ADR-087 — Decisões de Lucas na revisão final (23/12/2026)
- **Fora de escopo da revisão e da automação:** teleporte, ordem de iniciativa e crafting (mesma lista de `docs/PENDENCIAS.md`).
- **Carga com Força 27 ou mais** (a linha «Força+» do livro p.375 não traz o número): carga média = Força × 13 kg; carga pesada = Força × 19 kg (`src/engine/inventory/load.ts`). Até a Força 26 vale a tabela do livro.
- **Texto do livro no Git:** Lucas aceita trechos do livro em testes, tabelas de automação e documentos do repositório (mensagem de 23/12/2026). PDFs, texto integral dos livros, dados de mundo e chaves continuam fora do Git. Esta decisão prevalece sobre a frase «Não reproduzir texto dos livros em artefatos públicos» de `AGENTS.md`; `AGENTS.md` ajustado por pedido de Lucas na mesma data.
- **Imagens de raça, classe e divindade** (sem desenho hoje): depois da bateria de testes.
- **Licença das imagens (Flux), `system.json` para instalação por URL, conteúdo do mundo em outro computador e configuração do GitHub:** depois da bateria de testes.
- **Revisão final:** todas as melhorias da proposta aceitas (`docs/revisao-final/README.md`). Todo teste vale só no Foundry real, como Mestre e como Jogador, de preferência ao mesmo tempo; teste em Node só trava correção.

## ADR-088 — Atualização 1.1.0: valor base separado dos bônus, defesas automáticas, obra-prima à parte (27/12/2026)
- **Valor base de atributo** = valor digitado (por tipo) + concessões de raça/subtipo + ajuste de tamanho gravado. **Bônus** de item/efeito/magia ficam fora dele, cada um com o seu tipo (sem tipo = sorte). A janela «Detalhes» do atributo mostra valor base, cada bônus com o tipo e a origem, e o total; as rolagens mostram o tipo de cada bônus entre colchetes.
- **Só o valor base** entra em: graduações por nível (modificador de Int), PV (Constituição), estamina, espaços extras de magia por Int/Sab/Car, pré-requisitos de talento e CD «de existir». CA, resistências, perícias, iniciativa e ataque usam o total. Cura do descanso longo (mod. de Con) e carga (Força) usam o **total** (decisão de Lucas, 27/12/2026).
- **Livros de atributo** (Manual da Força/Destreza/Constituição/Inteligência/Sabedoria/Carisma +N) somam ao valor base, de forma permanente, mesmo quando o texto do item não diz (campo `baseUp` da tabela). O livro some (quantidade −1).
- **Item guardado na mochila** é desequipado sozinho e não pode ser equipado de dentro dela.
- **Escudo** (mágico ou não) ocupa sempre o antebraço quando equipado.
- **Obra-prima** deixou de ser um «minério»: é um interruptor próprio (`gear.masterwork`) na aba Aprimoramentos e convive com um minério. Nome composto «Obra-prima de <minério> …»; o preço soma obra-prima + minério. Item antigo com «Obra-prima (…)» no campo Material é convertido ao abrir.
- **PV máximo editável** direto na ficha (vira «ajuste manual» sobre o valor calculado; zerar o campo volta ao calculado).
- **Dados de vida pendentes** (vários de uma vez): a ficha pergunta «todos de uma vez» ou «um a um»; em lote soma tudo num cartão só para aceitar.
- **Defesas automáticas** (RD, resistência elemental, imunidade) de raça, classe, talentos, itens vestidos e magias ativas passam a ser **listadas na ficha** (aba lateral «Estado de combate» e janela «Defesas de dano»), cada uma com a origem. Elas já valiam no cálculo do dano; faltava mostrá-las. Os campos da janela continuam só para ajustes à mão.
- **Tipo «eletricidade»**: a janela de defesas gravava `eletricidade`, mas o dano elétrico circula como `eletrico`; agora tudo vira `eletrico` (resistência/imunidade/fraqueza à mão passavam sem efeito).
- **Itens que dão espaços de magia** (Chapéu da Capacidade Mágica, Bracelete da Reserva Mágica, Escudo de Espaço Mágico, talentos Arquivo Mental, Prodígio em Conjurações, Preparar Magias Adicional) entram na tabela de automação (`espacos:N +K`). **Bracelete da Reserva Mágica:** +1 espaço em cada círculo do 0º ao 5º — o 0º círculo (truques) também tem espaços (decisão de Lucas, 27/12/2026).
- **Resistência física de magia** («resistência 3 a danos perfurantes e cortantes de armas não mágicas», Proteção Contra Lâminas) e RD/resistência condicionadas a um atributo (Esfera Protetiva, Int ≥ 18) **não** foram automatizadas: o motor aplica resistência elemental só a dano não físico e ignora a condição das linhas de defesa. Ficam à mão. **[?]**
- **Dicas de cálculo (27/12/2026):** passar o mouse sobre o nome de uma perícia ou sobre a CA / CA de toque mostra cada parcela (graduações, atributo, ajuste, inepta, base, armadura…) e cada bônus com o seu tipo e origem; o que não soma (outro do mesmo tipo é maior) aparece riscado.
- **Recuperar espaços de magia à mão (27/12/2026):** na aba Magias, por círculo, «+1» (devolve um espaço gasto) e «↺» (restaura o círculo), mais «Restaurar todos». Dono da ficha e Mestre; também desmarcam as magias preparadas já conjuradas do círculo.
- **Espaços de magia editáveis (27/12/2026, Lucas):** o contador «atual / máximo» de cada círculo é um botão que abre a janela de ajuste manual (atual e máximo por círculo; máximo digitado fica em `spellSlotMax` e vence o automático; igual ao automático volta a segui-lo). Ao lado, ↺ restaura o círculo. Substitui os botões soltos da versão anterior. Dicas do mouse: 1,2 s em toda a ficha (ajustado por Lucas); a das perícias abre para baixo; sem dica nas abas; via `data-tooltip-delay` (`src/foundry/tooltip-delay.ts`). Botão de PV máximo só no modo edição.

## ADR-089 — Menu em tela cheia nativo do sistema (28/12/2026)
- **Pedido de Lucas:** o mesmo menu do módulo `km-menu` (Grupo, Lore, Mundo, Dramatis Personae, Quests), mas **nativo do sistema**, em seção própria, porque o menu do Concept receberá modificações específicas. O módulo `km-menu` continua independente e sem alteração.
- **Seção própria:** `src/menu/` (TypeScript estrito), `styles/menu.css`, `assets/menu/` (fontes OFL, texturas e sons CC0; créditos em `assets/menu/CREDITOS.md`). Entrada única: `registerMenu()` + `activateMenu()` em `src/dnd-concept.ts`. Descrição completa: [docs/MENU.md](MENU.md).
- **Grupo = personagens da pasta «Party»** (`partyActors()`), pois o sistema não tem ator de grupo; `mapActors` permite ao Mestre indicar outros atores cujo token representa o grupo no mapa.
- **Dados no mundo, não no navegador:** configuração de mundo `menuData` (só o Mestre grava) + diário secreto do Mestre para NPCs não revelados (nunca chegam ao jogador). Chaves de texto em `DNDCONCEPT.Menu.*`.
- **Pacote:** `system.json` ganhou `styles/menu.css`; `scripts/package-validation.mjs` e `vite.config.mjs` aceitam `assets/menu/{fonts,img,sounds}` (só .ttf, .jpg e .ogg, com nomes simples). Versão **1.2.0**.
- **Sem conteúdo de campanha:** o menu começa vazio (uma aba «Histórias»; NPCs em Aliados/Inimigos/Neutros). Nada de Kingmaker foi copiado.
- **Verificação:** testes Node, `tsc`, build e simulador de navegador (Mestre e jogador). **Não testado no Foundry real**; instalar só com o Foundry fechado e com backup (AGENTS.md).

## ADR-090 — Menu com o visual «Catedral de Vitral» (28/12/2026)
- **Pedido de Lucas:** remodelar o menu inteiro no estilo do sistema. O menu passa a seguir o guia da ficha (ADR-084, `docs/FICHA-ESTILO-VITRAL.md`): obsidiana, couro escuro, bronze, ouro envelhecido e vitral só em peças decorativas.
- **Fundo:** o vitral da ficha (`assets/ficha/cab-vitral.webp`), desfocado e escurecido, com vinheta; o cenário de montanhas e castelo em SVG foi retirado.
- **Abas:** peças de vitral coloridas (textura `vidro.webp` com a cor girada por CSS), borda de bronze e contorno dourado na ativa; título com a divisória ornamental da janela (`jan-divisor.webp`).
- **Grupo:** cartões em arco gótico com moldura de bronze (o mesmo recorte do retrato da ficha) no lugar dos painéis diagonais; nome, raça, classe e nível numa placa escura na base.
- **Painéis** (estante do Lore, janela do NPC, Quests, lado do Mundo): couro escuro com filete de bronze; botões, campos e abas internas com as cores da ficha. Quests deixaram de ser pergaminho: áreas de leitura lisas e escuras. O livro do Lore continua em pergaminho (com capa de couro), por causa do efeito de desenho sépia nas imagens.
- **Só visual:** nenhuma classe, função ou dado mudou (exceto o nome do personagem, que passou para dentro da placa do cartão). Nenhum arquivo novo: reaproveita `assets/ficha/` (vitral, vidro, couro, divisória, textura). Versão **1.2.1**.

## ADR-091 — Menu 1.3: árvores genealógicas, vínculos no texto e aba Idiomas (28/12/2026)
- **Pedido de Lucas:** copiar para a Lore a «Árvore genealógica» do app Cythera (estudada no app aberto), ligar árvores a famílias, locais e eventos como numa wiki, permitir vincular um trecho de texto da Lore a um NPC ou a outra parte da Lore, e criar uma sexta aba «Idiomas» (vazia por ora). De quebra: o Grupo volta às imagens em diagonal, com o contorno dourado que ele gostou.
- **Do Cythera:** várias árvores em abas; cada pessoa é uma ficha única (aqui: título, casa ou família, idade, texto) e as árvores só escolhem quem mostram; parentes se acrescentam a partir da pessoa selecionada (pai/mãe, cônjuge, filho ou filha — com escolha do cônjuge quando há vários —, irmão ou irmã, «Trazer a família»), escolhendo alguém que já existe ou digitando um nome novo; posição automática por geração com casais lado a lado e linhas em ângulo reto; estilos Diagrama, Retrato e Banner; zoom, arrastar, centralizar, desfazer e refazer. Ficou de fora o estilo Pergaminho e a cor de linha por pessoa.
- **Dados (v4):** `people[]` (cadastro único do mundo: nome, imagem, títulos, idade, casa, texto, `parents` ≤ 2, `partners`, `npc` para ligar ao Dramatis Personae) e `trees[]` (nome, estilo, membros). `normalize` limpa ids soltos, repetidos, pai de si mesmo e ciclos de ancestralidade, e deixa cônjuges nos dois sentidos; dados v3 continuam válidos.
- **Código:** `tree-layout.ts` (posição automática, puro), `tree-ops.ts` (parentescos com recusa de ciclo, mais de dois pais, irmão sem pais; puro), `tree.ts` (tela, câmera, ficha lateral), `refs.ts` e `links.ts` (vínculos). Só o Mestre em modo edição altera; jogadores leem.
- **Vínculos no texto:** o Mestre seleciona um trecho e escolhe o alvo (NPC, pessoa da árvore, entrada ou página da Lore, quest). Guardado no próprio texto como `[[trecho|tipo:id]]` — sem estrutura paralela para desalinhar. O trecho vira botão para todos; para o jogador, vínculo a NPC oculto ou a alvo apagado aparece como texto comum (não entrega que havia segredo). Também vale nos campos «Quem é» e «História» do NPC e no «Sobre» da pessoa. As fichas mostram «Citado em», com as páginas que as mencionam: é a teia de lore. Novos tipos (família, local, evento) entram acrescentando um tipo em `refs.ts`.
- **Ligar árvores a famílias, locais e eventos:** esta versão entrega a base (casa/família como campo da pessoa, vínculos de qualquer texto para pessoas, NPCs, entradas e quests, «citado em»). Famílias, locais e eventos como entidades próprias ficam para a próxima etapa, usando o mesmo mecanismo.
- **Idiomas:** sexta aba, ao lado da Lore, só com um aviso «em breve». As abas passam a ser Grupo, Lore, Idiomas, Mundo, Dramatis Personae e Quests (as cores das abas foram redistribuídas).
- **Grupo:** cartões em diagonal (`polygon(22% 0, 100% 0, 78% 100%, 0 100%)`) com contorno dourado em moldura recortada; nome, raça, classe e nível na placa escura da base continuam.
- **Verificação:** testes Node (layout, relações, normalização, vínculos, textos) e simulador como Mestre e jogador. Não testado no Foundry real.

## ADR-092 — Menu 1.4: parentescos livres, linha do tempo, caixa de vínculos e pacote de conteúdo (28/12/2026)
- **Pedido de Lucas (por voz):** nem todo filho é do casal (bastardos, pai desconhecido): vincular e desvincular parentescos pessoa a pessoa; trazer NPC do Dramatis para a árvore só com nome e imagem; linhas coloridas como no Cythera; títulos nos personagens; caixa de vínculos maior e separada por categorias; uma linha do tempo na Lore (inspirada na do Cythera, pensando no calendário do jogo); e montar a Lore, as árvores e os personagens a partir de três PDFs.
- **Parentescos:** ao acrescentar filho(a) de quem tem cônjuge, o menu pergunta «Quem são os pais?» (só ele/ela, ou ele/ela e o cônjuge). Na ficha, cada pai/mãe, filho(a) e cônjuge tem um × que desvincula (`unlink`); irmãos vêm dos pais em comum. `relate` continua recusando ciclo, mais de dois pais e irmão de quem não tem pais.
- **Do Dramatis para a árvore:** botão «Trazer do Dramatis» (`importNpc`): cria a pessoa só com nome e imagem e a liga ao NPC (`person.npc`); se já existe pessoa ligada, reaproveita. O NPC ganha o botão «Ver na árvore genealógica». NPC e pessoa ligada contam como a mesma coisa nos vínculos e no «citado em»; clicar numa pessoa ligada a um NPC visível leva ao Dramatis; NPC oculto cai na pessoa da árvore.
- **Linhas coloridas** (`tree.colors`, padrão ligado): cada família usa a cor de quem a origina (cor estável por id). **Títulos** aparecem em todos os estilos e têm campo próprio.
- **Caixa de vínculos:** janela grande com busca e abas: Pessoas (Dramatis e árvore sem repetir quem é a mesma pessoa), uma aba por seção da Lore (Locais, Facções… as seções do próprio Mestre), Linha do tempo e Quests. Novo tipo de vínculo `event` (evento da linha do tempo).
- **Linha do tempo** (`timeline: { now, events[] }`, evento = ano, fim opcional, data em texto livre, título, texto com vínculos): eixo de anos com zoom e arrastar, marcadores em quatro faixas, períodos, bandeira «Agora», clique no eixo para marcar (Mestre) e lista dos eventos em ordem. Só anos por enquanto; o campo «data» fica pronto para o calendário do jogo, que ainda não existe. Do Cythera ficaram de fora Meses/Dias e o filtro, que dependem de um calendário.
- **Pacote de conteúdo** (`bundle.ts`, botões Exportar/Importar do Mestre): arquivo JSON com lore, árvores, pessoas, linha do tempo, quests e NPCs (inclusive ocultos). Importar JUNTA: o mesmo código substitui, o resto fica; nada é apagado; seções e abas existentes mantêm o nome. Serve também de cópia de segurança.
- **Conteúdo de Alexandria:** gerado a partir dos PDFs em `.local/menu-alexandria/` (fora do Git, como o resto do conteúdo de campanha). Segredos das casas ficam só nos NPCs, que entram ocultos; a Lore e as árvores são visíveis a todos.
- **Verificação:** testes Node (parentesco, importar NPC, linha do tempo, pacote, vínculos) e simulador como Mestre. Não testado no Foundry real.

## ADR-093 — Menu 1.5: pastas na Lore e nas árvores, só banner, linha do tempo que acompanha o eixo (28/12/2026)
- **Pedido de Lucas (por voz):** qualquer entrada da Lore pode ser também uma pasta (Alexandria contém Torre Estrelada e Bosquedouro); as árvores também ficam em pastas (Alexandria reúne as casas); «Citado em» recolhido na linha do tempo; os cartões da linha do tempo seguem o eixo em vez de descer pela página; árvore só em banner com nome e títulos completos; «Trazer do Dramatis» com a mesma caixa grande dos vínculos; imagens extraídas dos PDFs.
- **Subentradas:** `LoreBook.parent` (id de outra entrada da mesma seção; vazio = lista principal). `normalize` manda para a raiz o pai que não existe, é a própria entrada ou forma ciclo; dados antigos ficam na raiz. A estante mostra as subentradas recuadas, com ▸/▾ (primeiro clique abre, clicar de novo na aberta recolhe; a pasta da entrada aberta abre sozinha). O Mestre tem «＋ Subentrada» e «Mover para…» (não deixa mover para dentro de si mesma). Excluir uma entrada NÃO apaga as subentradas: elas sobem para a pasta dela. A caixa de vínculos mostra o caminho («Alexandria › Torre Estrelada»).
- **Pastas de árvores:** `treeFolders[]` (um nível) e `Tree.folder`. Primeira fileira de abas: pastas (📁) e árvores soltas; segunda: as árvores da pasta aberta. Sem árvores soltas, a primeira pasta abre sozinha. Excluir a pasta devolve as árvores à lista principal. Desfazer/refazer das árvores inclui as pastas.
- **Só banner:** `TREE_STYLES = ["banner"]`; o seletor de estilo sumiu, o campo `style` continua gravado por compatibilidade. Cartão 176×330: retrato em cima, nome e títulos embaixo com quebra de linha, sem reticências (o texto pode passar do cartão em vez de ser cortado).
- **Linha do tempo:** o evento em foco (o mais perto do centro do eixo, ou o clicado) fica no centro com 2 vizinhos de cada lado; os demais ficam ocultos até o eixo passar perto deles. Arrastar ou dar zoom no eixo muda o foco; clicar num marcador ou num cartão lateral desliza o eixo até ele; ◀ ▶ andam de evento em evento. «Citado em» virou `<details>` recolhido.
- **Trazer do Dramatis:** usa `pickKey` (a caixa dos vínculos, agora genérica) com uma aba por categoria do Dramatis, busca e selo «oculto». Substitui o `DialogV2` com lista simples.
- **Conteúdo de Alexandria:** 12 retratos e 4 imagens (brasões, Torre Estrelada, Bosquedouro) extraídos dos PDFs para `Data/assets/alexandria/` do Foundry de Lucas (arquivos dele, fora do pacote do sistema e do Git); o gerador em `.local/` aponta para esses caminhos. Seção «Histórias» usa o id padrão `s1` para não duplicar a aba.
- **Verificação:** testes Node (subentradas, pastas, pacote) e simulador como Mestre (estante, mover/excluir, pastas, banner, picker, linha do tempo). Não testado no Foundry real.

## ADR-094 — Menu 1.6: cor linha a linha na árvore, pastas no Dramatis, atitude dos NPCs (28/12/2026)
- **Pedido de Lucas (por voz):** escolher a cor de cada linha da árvore (clicando nela), com a cor da família como padrão e opção de voltar a ela; pastas e subpastas nas abas do Dramatis (Alexandria reunindo as casas); evento em foco da linha do tempo em vermelho; contorno do cartão do NPC verde/amarelo/vermelho, mudado pelo Mestre; campos «Quem é» e «História» maiores; pastas Alexandria em Casas e Histórias.
- **Cores das linhas:** `Tree.lineColor` (cor da família; vazio = automática estável) e `Tree.lines` (chave → `#rrggbb`). Chaves: `m:a+b` (casal), `f:p1+p2` (a barra dos filhos de um casal ou de um pai/mãe só) e `c:filho` (a descida de cada filho). Cor efetiva = `lines[key]` → `lines[grupo]` (para a descida de um filho) → cor da família. O layout agora devolve cada linha com `key` (e `parent`); a descida de cada filho é um traço à parte, por isso pode ter cor própria. No modo edição, clicar numa linha abre uma janelinha com amostras, «Outra cor…» e «Usar a cor da família»; na barra da árvore há o seletor da cor da família e ↺ para apagar todas as cores escolhidas. O botão ◐ continua ligando/desligando as linhas coloridas. Esta cor por linha substitui a cor automática por pessoa do 1.4 (que o Mestre não conseguia mudar). Importar de novo não apaga as cores escolhidas.
- **Dramatis em pastas:** `NpcCat.parent` (vazio = aba principal), mesma regra das subentradas da Lore (pai inexistente, próprio ou em ciclo volta à raiz). Uma fileira de abas por nível aberto; pasta mostra 📁 e o total de NPCs de dentro; jogadores só veem pasta se algo dentro aparece revelado. Mestre: «＋ Subaba», «Mover aba para…»; excluir uma aba faz as subabas subirem. Seletores de aba mostram o caminho («Alexandria › Casa Valedorn»). Importar dá a pasta a abas que já existiam, sem renomeá-las.
- **Atitude:** `MenuNpc.attitude` ("", ally, neutral, enemy). Vazio segue a aba (Aliados/Neutros/Inimigos) e, fora delas, não pinta. O Mestre escolhe na janela do NPC; o contorno do cartão fica verde, amarelo ou vermelho.
- **Correção do pacote de Alexandria:** o gerador gravava os campos dos NPCs deslocados em uma coluna, então no 1.4 todos caíram em «Neutros» e «Quem é»/«História» ficaram trocados. Agora cada NPC vai para a aba da sua casa (Alexandria › Casa Valedorn/Serrane; fiancés em «Outras casas»), «Quem é» traz o título e «História» a idade, a personalidade e o que a casa esconde (do PDF). Importar de novo atualiza os NPCs que já existem (mesmo código).
- **Conteúdo:** pasta «Alexandria» em Casas (Valedorn, Serrane, Caelmont dentro) e em Histórias (Resumo cronológico dentro).
- **Linha do tempo:** o marcador do evento em foco é vermelho e maior (também a barra de período e o rótulo), visível mesmo afastado.
- **Verificação:** testes Node e simulador como Mestre (clique na linha → cor → voltar ao padrão; pastas do Dramatis; atitude). Não testado no Foundry real.
- **Grupo:** clicar no retrato abre a ficha SEM fechar o menu; a janela da ficha é levantada acima do menu (z-index ≥ 100). O teclado do menu já ignora janelas do Foundry em primeiro plano.

## ADR-095 — Halo de efeitos em volta do token (28/12/2026)
- **Pedido de Lucas (por voz):** ter no Concept, de forma nativa, o que o módulo «PF2e Effects Halo» faz: as condições e efeitos ativos aparecem em círculo em volta do token, em vez de em colunas no canto. Não instalar o módulo; copiar a funcionalidade.
- **Origem:** o módulo está em `Data/modules/pf2e-effects-halo` (v8.0.0, MIT, 7H3LaughingMan; ele mesmo veio do PF2e Dorako UX). Li o código-fonte e reescrevi do zero em TypeScript, sem libWrapper, com o aviso da licença MIT em `docs/LICENCAS-DE-TERCEIROS.md`.
- **Como funciona:** `src/foundry/halo-geometry.ts` (puro, testado em Node) calcula a forma em volta do token (círculo, ou elipse se largura ≠ altura) e a posição de cada ícone; quando uma fileira enche, começa outra mais para dentro. `src/foundry/effects-halo.ts` troca `Token._refreshEffects`, `_refreshSize` e `_drawEffect`: cada ícone vira um disco (fundo + borda + imagem recortada) guardado numa folha de texturas de 2048 px (128 px por ícone), e o ícone de «derrotado» continua grande por cima. Se a classe Token do Foundry mudar e faltar algum desses métodos, o halo se desliga com um aviso no console e o jogo segue com o padrão.
- **Opções (Configurações do sistema):** ligar/desligar o halo, raio geral, espaço entre ícones e entre fileiras (todas do mundo, pedem recarregar); cor de fundo e de borda dos discos (de cada jogador). O Mestre ajusta um ator específico pelo botão «Halo de efeitos» no cabeçalho da ficha (raio do halo e se vale o raio geral), gravado em flags do ator.
- **Diferença do módulo:** o espaço entre fileiras agora é folga de verdade (uma fileira = diâmetro do ícone + espaço); no original ele era somado ao contrário e as fileiras se sobrepunham um pouco. Sem as regras do PF2e (autoescala).
- **Verificação:** testes Node da geometria; `npm run check`. **Não testado no Foundry real** (precisa de uma cena com token e uma condição).

## ADR-096 — Clique na linha da árvore não chegava à linha (28/12/2026)
- **Sintoma (1.6.0/1.7.0 no Foundry real):** Lucas clicava numa linha da árvore e a janelinha de cor não abria. No simulador funcionava porque o teste usava `click()` por script.
- **Causa:** o painel da árvore chamava `setPointerCapture` já no `pointerdown` (para arrastar). Com o ponteiro capturado, o navegador entrega o `click` ao painel, não ao elemento sob o mouse; a linha (e qualquer coisa fora de cartão) nunca recebia o clique.
- **Correção:** o ponteiro só é capturado depois que o mouse se move mais de 3 px (arrasto de verdade). Clique sem mover chega ao alvo. Verificado no simulador com clique real do mouse (abre a janela, salva a cor, e o arrasto do fundo ainda move a árvore).
- **Halo sem ícones (mesma versão 1.7.1):** no Foundry real o halo não aparecia porque as condições do Concept nunca apareciam no token: `reconcile` criava o ActiveEffect sem `showIcon`, e o padrão do Foundry (`CONDITIONAL`) só mostra o ícone se o efeito tiver duração. Agora o efeito nasce com `showIcon = ALWAYS` e os que já existem são corrigidos quando o Mestre abre o mundo (mesma rotina que atualiza os ícones). O halo só desenha o que o Foundry já mostra no token (condições e efeitos com ícone); token sem nenhum efeito continua sem halo.
- **Linha do tempo:** o nome do evento aparece inteiro (quebra em linhas, caixa de 152 px; mais espaço vertical e entre marcadores da mesma faixa).

## ADR-097 — Visão na Penumbra e no Escuro em cores (28/12/2026)
- **Pedido de Lucas:** a Visão na Penumbra deve ter a mesma cor da visão normal; só a Visão no Escuro enxerga em preto e branco, com exceção do anão, que enxerga cores no escuro.
- **Penumbra:** o modo `lightAmplification` do Foundry pinta de verde e dessatura pela metade. `src/foundry/low-light.ts` o substitui por uma versão que continua clareando (penumbra → luz plena, luz plena → ofuscante) sem tingir nem dessaturar.
- **Escuro:** continua o modo `darkvision` do Foundry (preto e branco). Para anões (raça ou sub-raça «Anão…», lida de `identity.race` e da raça nos traços) o plano de visão usa o modo novo `dndDarkvisionColor` (mesma regra de clareamento, sem dessaturar). Quem tem Visão no Escuro e Penumbra continua usando Escuro, como antes. O modo vai para os tokens pela mesma sincronização que já existe (ADR-080); o Mestre pode forçar em todas as cenas no painel «Ferramentas do Mestre».
- **Verificação:** testes Node do plano de visão; **não testado no Foundry real** (precisa de uma cena com paredes e luz).

## ADR-098 — Importar pacote: NPCs de uma vez (28/12/2026)
- **Sintoma:** ao importar o pacote de Alexandria de novo, só 3 dos 14 NPCs foram para as casas (Casa Valedorn 3, «Neutros» 11): a importação atualizava um NPC por vez (uma gravação no diário secreto para cada um) e parou/perdeu o resto.
- **Correção:** `planNpcImport` (puro, testado) monta as duas listas finais (reveladas e ocultas) de uma vez e `Store.importNpcs` grava em até 3 passos: primeiro onde o NPC passa a existir, depois tira de onde saiu (nunca perde um). NPC com o mesmo id é atualizado (aba, «Quem é», «História»); os que não vêm no pacote ficam como estão. Verificado no simulador: 14 NPCs em «Neutros» → 6 Valedorn, 5 Serrane, 3 Outras casas.

## ADR-099 — Atributo pelo valor total; base só nas graduações (28/12/2026, Lucas)
- Revoga a parte da ADR-088 que fazia PV, estamina, magias adicionais e pré-requisitos usarem o valor base. Regra: **tudo usa o valor total** do atributo (base + raça/tamanho + itens/habilidades/magias); só os pontos de graduação por nível (Int) usam o base. Habilidades e talentos que o livro escreve como «valor natural/base» (Graça Real, Linhagem Górgona, Odalisca, trance, Manter-se Firme…) são tratados caso a caso.
- CA de toque: bônus de **sorte e deflexão** de itens, habilidades e situações valem também na CA de toque (R95 p.13); armadura, escudo e armadura natural não.
- Draconato: o +1 de Fortitude da tabela de subtipos é o mesmo bônus racial do Parentesco Dracônico; só o racial (tipado) conta. Vale para fichas antigas (`subtypeBonusesOf`).
- Perícias: graduações (`grad:`) usam só as graduações; o total da perícia soma atributo total + itens + habilidades.
- Empunhadura e tamanho da arma (28/12): `weapon.grip` (auto/1 mão/2 mãos) e `weapon.size` (média/grande) por arma, alternados no inventário. «auto» = mãos da ficha do livro (`gear.handed`). 2 mãos = Força ×1,5 no dano; arma grande = dado «Dano (G)» (tabela ou ficha da arma) e, para portador não Grande sem Empunhadura Primata, −8 no ataque e desvantagem. Dobrar preço/peso/dureza da arma grande fica manual (pendente).
