# D&D Concept — Revisão focal 773feef e proposta F2-PERSISTENCE

Data: 16/12/2026. Estado: revisão focal concluída; proposta técnica pendente de aprovação. Não autoriza alteração de schema/flags, instalação, acesso a mundos, publicação ou F3.

## 1. Evidência independente

Archive: dnd-concept-F2-R-FIX-02-review-773feef.zip. Comentário Git: 773feef3b2c447702dafb55212aeac99594b5358. SHA-256 calculado: `a662ad6dd9e7d78c9f868fed43e9bf4579ab44a4ac0c0586c32149a5f671b6fe`. Integridade ZIP aprovada; hash não comparado ao JSON local não fornecido.

Ambiente independente Node 22.16.0 e TypeScript 5.8.3. Compilação adaptada (sem editar fontes): `tsc --lib ES2022,DOM,DOM.Iterable --noEmit false --outDir .local-tests/compiled`. Typecheck com `--lib ES2022,DOM,DOM.Iterable --noEmit` aprovado. Lista explícita de testes do package.json executada com `node --experimental-strip-types --test`: 479 aprovados, zero falhas, três grupos skipped por falta do Foundry V14.371 local. Todos os 22 novos testes de f2-audit-context-proof.test.mjs passaram. A primeira tentativa sem a opção experimental do Node não carregou os protótipos TypeScript; a execução adaptada corrigiu a incompatibilidade do ambiente, não o projeto.

`python scripts/check-kit.py`: OK, 23 arquivos essenciais; 11 JSON válidos; 24 regras catalogadas; 13 vetores de protótipo; 10 casos futuros.

Comparação com cópia 0.1.2: 162 cenários (6 tamanhos × 3 modos BBA × níveis 1/5/20 × 3 combinações de atributos, incluindo nulo e FOR65). Tanto deriveActor quanto deriveActorWithModifiers sem opt-in equivalem estruturalmente ao baseline em todos os cenários (324 comparações).

Sondas originais complementares: AUD-F2-09 lote sem âncora retorna pending/null; AUD-F2-10 CA null, contribuição pending, ponte fórmula pending; controle inativo externo preserva CA12; instância incompatível retorna invalid; eventos sem vínculo de Item retornam pending e zero intenções. Demo: FOR20, mod5, Fort8, Estamina21, PV40, perícia7.

Diferença das fontes desde 5167b05 concentrada em context-identity.ts, predicates/evaluator.ts, modifiers/integration.ts, formulas/integration.ts e events/dispatcher.ts. A/B, modelos e adaptador real permanecem intactos. As variantes scoped substituem fatos sem prova por unknown antes de decidir; metadados explícitos incompatíveis são rejeitados. O avaliador puro continua sem alegação de autenticidade. Não se verificou autoridade do host real, nem identidade completa de alvo contextual no adaptador real (ainda inexistente). Requisitos dessa fronteira são obrigatórios no próximo lote, não novos defeitos confirmados nesta revisão.

Parecer: aprovar AUD-F2-09/10/11 no escopo focal; 01–08 mantêm a cobertura anterior. Não equivale a auditoria exaustiva. Não reproduzidos Vite original, Edge/PowerShell, testes nativos/multiplayer; 518 Node, UI125+12 e installer12 são resultados reportados no ambiente original. F2 não aceita; versão instalada permanece 0.1.2. Cota informada 25%.

## 2. Proposta ADR — representação e fronteira de autoridade

Objetivo: corte vertical persistente verificável, sem liberar automação geral de campanhas. Preservar ADR-030/031; a presente proposta depende de aprovação. Não criar regra de RPG nova.

### P-A — Escolha de armazenamento

Comparar três opções: schema tipado do Actor (boa integração permanente, exige mudança de modelo/migração), ActiveEffect nativo (bom ciclo/documento, mas exige conciliar mudanças e duração nativas e gravações em documentos separados), flag versionada do Actor (corte experimental aditivo sem alterar campos F1). Recomenda-se, para o laboratório apenas, `flags.dnd-concept.corePilot` como um único agregado explicitamente versionado. Não é escolha definitiva de armazenamento de campanhas; após prova nativa decidir ADR permanente antes de expansão. Nunca manter duas fontes de verdade para o mesmo efeito. Não usar ActiveEffect.changes para o piloto, nem espelhar automaticamente estados entre dois armazenamentos.

Proposta de agregado: formatVersion=1, pilotId, subjectRef, revision, effects[] (EffectInstance validado e definition snapshot versionado), demoResource (ResourceSnapshot com unidade demo.point e referência demo), receipts[] (registro mínimo de operação com ID, fingerprint canônico de intenção, estado, revisão anterior/nova, evidência antes/depois). Não armazenar derivados, AST de origem desconhecida, segredo, dados privados ou caminho arbitrário. Limites: 256 efeitos e recibos como teto preliminar, teto agregado de bytes a definir e medir antes de escrita; usar limite menor se necessário. Ao atingir teto, bloquear novas operações e exigir decisão de arquivamento; não apagar recibos silenciosamente. Campos desconhecidos/revisão não suportada invalidam piloto sem reescrever dados. Actor sem flag: F1 intacta; nenhuma inicialização automática durante leitura. Criação do piloto somente por comando explícito sobre fixture nova. Não converter Actor real nem copiar automaticamente flags de compêndios; identidade duplicada/estrangeira bloqueada.

### P-B — Autoridade e identidade

Inicialmente apenas GM autenticado em sessão única de laboratório e Actor demo não sintético, exclusivo do GM. Validar world ID autorizado, Actor registrado e tipo esperado, isToken, ID e pilotId, ausência de outros Owners (não prova contra GM concorrente), permissão nativa canUserModify e game.user.isGM. Checar antes/depois de toda espera. Não expor socket/RPC ou GM proxy. Não confiar em IDs/custos/valores de cliente/conteúdo como autorização. Recolher fatos a partir do snapshot autorizado; ancorar consulta em sujeito, revisão, operação, origem de Item e, se houver alvo contextual, SubjectRef completa e identidade da ocorrência; bloquear alvo diferente/ausente e sintéticos até contrato/prova própria. Não aceitar rascunho não salvo como snapshot persistido. Sem segredo em flags de documentos distribuídos a jogadores. GM-only aqui é restrição funcional e de permissão nativa do piloto, não validação de regra de servidor nem proteção contra clientes com direitos de edição do documento.

### P-C — Commit e recuperação

Planejar em memória com APIs puras atuais; nova operação só após intenção explicitamente confirmada. Usar identificadores gerados pelo host, não reutilizados. Revalidar snapshot bruto relevante, identidade, revisão, permissão e ausência de conflito imediatamente antes de enviar. Uma mutação piloto por sujeito, sem escrita em hooks/prepareDerivedData. Para reduzir janela de inconsistência, enviar estado e recibo correspondente em uma única atualização de campo agregado (testar semântica de substituição/merge em V14.371 e preservar demais campos/flags; não assumir CAS/atomicidade de servidor). Usar API pública Actor.update; nunca updateSource como confirmação de banco. Validar retorno, estado pós-escrita e reinício; undefined/erro não prova ausência de gravação. Resultado ambíguo exige needsReview e reconciliação explícita do snapshot/recibo, sem reenvio automático. Operação idêntica com recibo confirmado retorna resultado anterior sem mutação; colisão de ID/payload rejeita; operação antiga ausente não é retomada automaticamente. Registro piloto é limitado ao agregado e não substitui histórico/undo durável geral F3-05. Não prometer dedupe global, CAS ou transações entre documentos; teste de duas sessões deve demonstrar limites, não mascará-los. Se conflito não controlável, manter bloqueio de operação real para esse cenário.

### P-D — Corte funcional e interface

Fixture nova de Actor Médio com FOR16 e efeitos demo aprimoramento +4/+2: FOR20, supressão de +2, ao desativar +4 FOR18, ao reativar FOR20. Renovação equivalente conserva effectId/valor e muda revisão e âncora; duração apenas explícita em fixture/ação GM, sem ligar relógio/turnos reais neste corte. Recurso demo 8, cap10, custo2 explicitamente cadastrado: 6 após confirmação; cancelamento deixa 8. Reabertura/reinício confirma persistência e não reenvia operação. PV/Estamina/atributos base e campos antigos intactos. Inspetor de leitura apresenta as duas fontes e decisão; sem cálculo duplicado, classificação explícita e sem dados ocultos. Não usar automaticamente esses efeitos em rolagens/cálculos de outros Actors; coleta opt-in restrita à fixture, mesmo snapshot para ficha/inspetor/check quando suportados. Sem autocoleta de Items reais, duração de sintonização, Forçar, dano, combate ou Creator completo.

### P-E — Aceite e autorização

Implementação de código e testes simulados após autorização explícita desta proposta; mutação real permanece bloqueada por padrão. Para prova nativa: build candidata separada, versão definida e autorizada, backups verificados do sistema e laboratório, Foundry fechado para instalar, somente mundo laboratório e Actor fixture aprovados. Não modificar campanha nem Actor demo anterior. Testes GM/Owner/Observer/sem acesso, revogação, sintético, edição externa antes do commit, duas sessões, desconexão, retorno undefined, colisão/replay, reinício, dados inválidos, limites, ausência de flag, preservação de outros campos, duração/refresh, supressão, cancelamento, privacidade, regressões F1. Cada caso observado vs esperado; distinguir fixture e prova real. Qualquer falha de autoridade bloqueia a ampliação. Aceite F2 definitivo somente após revisão, prova real e aprovação de Lucas; sem F3 antes disso.

## 3. Referências públicas conferidas

- Foundry V14, Documents: https://foundryvtt.com/api/v14/modules/foundry.documents.html — update incremental, campos aninhados, flags e substituição de arrays.
- Actor V14: https://foundryvtt.com/api/v14/classes/foundry.documents.Actor.html — update, toObject e APIs de documentos.
- ActiveEffect V14: https://foundryvtt.com/api/v14/classes/foundry.documents.ActiveEffect.html — ciclo nativo, duração e mudanças.
- System V14: https://foundryvtt.com/api/v14/classes/foundry.packages.System.html — flags/system e fronteira entre schema core no servidor e código do sistema.

A documentação não demonstra compare-and-swap nem autoridade mecânica do sistema no servidor. A prova local 14.371 continua necessária.
