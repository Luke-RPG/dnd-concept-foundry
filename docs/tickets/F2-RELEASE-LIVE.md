# D&D Concept — F2-PERSISTENCE, RELEASE e LIVE-VALIDATION

## 1. Ampliação da autorização

Lucas autoriza a continuidade consolidada da Fase 2 até a preparação, instalação controlada e validação real da versão candidata 0.2.0 no laboratório Foundry VTT.

A cota de cinco horas do Codex foi renovada para 100%, conforme informação do responsável.

Este prompt complementa o prompt F2-PERSISTENCE anteriormente enviado. Não reiniciar tarefas já concluídas.

A autorização agora inclui:

- Conclusão de F2-P-A a F2-P-E.
- Revisão técnica integrada e correções justificadas.
- Preparação da versão candidata 0.2.0.
- Backup integral do sistema instalado e do mundo de laboratório.
- Instalação controlada.
- Criação de personagem piloto exclusivo.
- Configuração da porta experimental de persistência.
- Testes reais autorizados no laboratório.
- Testes de permissões e multiplayer, quando tecnicamente possíveis.
- Correção de defeitos encontrados durante a validação.
- Preparação do relatório final e archive para auditoria independente.

Esta autorização substitui as restrições anteriores de encerrar obrigatoriamente antes da instalação e dos testes reais, exclusivamente dentro das condições estabelecidas neste prompt.

As portas técnicas de segurança continuam obrigatórias.

Não iniciar a Fase 3. Não declarar aceite definitivo da Fase 2.

## 2. Ambiente e checkpoint

- Sistema: D&D Concept.
- ID: dnd-concept.
- Foundry VTT: 14.371.
- Repositório: <repositório local autorizado>.
- Branch: codex/fase-1.
- Sistema instalado: <pasta de dados do Foundry>\Data\systems\dnd-concept.
- Mundo autorizado: dandd-concept-laboratorio.
- Versão instalada de referência: 0.1.2.
- Checkpoint anterior à persistência: 773feef.
- Baseline: 518 testes Node aprovados.
- UI F1: 125 verificações.
- Inspetor: 12 verificações.
- Instalador: 12 fixtures.
- AUD-F2-01 a AUD-F2-11 corrigidos e verificados independentemente.

Confirmar o estado efetivo do Git, instalação, versão, caminhos e progresso antes de executar qualquer etapa.

Não presumir que o checkpoint 773feef ainda seja HEAD.

Preservar os arquivos visuais não rastreados do responsável.

## 3. Documentação obrigatória

Consultar:

- AGENTS.md
- STATUS.md
- CHANGELOG.md
- docs/DECISIONS.md
- docs/ARCHITECTURE.md
- docs/DATA-SCHEMA.md
- docs/F2-05A-AUTHORITY.md
- docs/F2-REVIEW-773feef-E-PERSISTENCE.md
- docs/tickets/F2-PERSISTENCE.md
- docs/VALIDATION-F2-MANUAL.md
- Relatórios e tickets gerados durante F2-PERSISTENCE.

Preservar ADR-030/031, decisões de regras e relatórios históricos.

Registrar a nova autorização sem reescrever o histórico.

A documentação do projeto e os livros continuam sendo fontes de verdade. Não inventar regras nem importar mecânicas de outros sistemas.

## 4. Estratégia de execução

Executar os lotes seguintes:

1. F2-PERSISTENCE: conclusão A–E.
2. F2-INTEGRATION-REVIEW.
3. F2-RELEASE.
4. F2-BACKUP.
5. F2-DEPLOY.
6. F2-LIVE-VALIDATION.
7. F2-FINAL-REPORT.

Avançar automaticamente entre etapas quando todos os critérios técnicos forem satisfeitos.

Criar checkpoints e commits específicos.

Não exigir nova autorização para atividades expressamente autorizadas neste prompt.

Solicitar intervenção de Lucas somente quando houver necessidade real de interação humana, credenciais, confirmação de identidade do mundo, fechamento do Foundry, acesso indisponível ou decisão fora do escopo.

Não contornar permissões ou proteções do aplicativo.

Se houver bloqueador de segurança, interromper as etapas dependentes e registrar a causa.

## 5. F2-PERSISTENCE — Conclusão

Concluir os cinco subtickets definidos em docs/tickets/F2-PERSISTENCE.md.

Preservar integralmente seus requisitos, especialmente:

- Flags versionadas do Actor.
- Agregado único corePilot.
- Validação estrutural e cruzada.
- Identidade completa do sujeito.
- Revisões de agregado e instâncias.
- Efeitos demo permitidos.
- Recurso demo independente.
- Recibos persistíveis.
- Prevenção de replay.
- Reconciliação de operações incertas.
- Limites operacionais.
- Projeção autorizada.
- Imutabilidade dos dados de entrada.
- Ausência de mutação durante preparação de dados.

A API geral executeRealCoreOperation deve continuar bloqueada.

A porta experimental deve permanecer separada e restrita ao piloto autorizado.

Não transformar o piloto em mecanismo geral de operações.

## 6. F2-INTEGRATION-REVIEW — Revisão técnica

Antes da instalação, revisar as fronteiras entre:

- Modificadores.
- Predicados.
- Fórmulas.
- Dependências.
- Eventos.
- Efeitos.
- Recursos.
- Identidade e autoridade.
- Persistência.
- Recibos.
- Inspetor.
- Documentos Foundry.

Verificar especialmente os onze achados anteriores da auditoria.

Criar testes adicionais para interações entre componentes que não estejam suficientemente cobertas.

Investigar:

- Mistura de sujeitos e instâncias.
- Snapshots desatualizados.
- Revisões reutilizadas.
- Identidade de tokens sintéticos.
- Getters e estruturas hostis.
- Perda de proveniência.
- Operações duplicadas.
- Falhas após tentativa de gravação.
- Revogação de permissões.
- Vazamento de informações.
- Alterações externas concorrentes.
- Semântica de merge e substituição do agregado.

Confirmar que a implementação não presume CAS, atomicidade distribuída ou autoridade de servidor que o Foundry não oferece.

Corrigir defeitos confirmados com testes de regressão.

Não realizar refatoração geral sem necessidade demonstrada.

Executar a suíte completa antes de avançar.

## 7. F2-RELEASE — Versão candidata 0.2.0

Lucas autoriza a preparação da versão 0.2.0 exclusivamente para validação no laboratório.

A versão não representa lançamento público nem aceite definitivo.

Atualizar de forma coerente:

- Manifesto.
- package.json.
- Lockfile, somente metadados de versão quando necessário.
- Documentação.
- CHANGELOG.
- STATUS.
- Informações de build.

Não atualizar dependências.

Preservar compatibilidade com Foundry 14.371.

Gerar build limpa utilizando os comandos existentes.

Verificar:

- Arquivos públicos esperados.
- Ausência de arquivos de desenvolvimento no pacote.
- Ausência de credenciais, PDFs, backups ou informações privadas.
- Correspondência entre manifesto e build.
- Integridade dos arquivos.
- SHA-256 do pacote e arquivos instaláveis.

Registrar commit específico da versão candidata.

Não avançar se houver falha de build, typecheck, regressão ou incompatibilidade de versão.

## 8. F2-BACKUP — Proteção integral dos dados

Antes de qualquer alteração na instalação:

1. Confirmar os caminhos reais do sistema e do laboratório.
2. Confirmar que o mundo identificado corresponde ao laboratório autorizado.
3. Confirmar que o Foundry está fechado e não há processo utilizando os bancos de dados pertinentes.
4. Criar backup integral do sistema instalado 0.1.2.
5. Criar backup integral do mundo dandd-concept-laboratorio.
6. Gerar inventário de arquivos, tamanhos e SHA-256.
7. Verificar a integridade das cópias.
8. Registrar os caminhos e evidências.

Utilizar o mecanismo de backup e instalação já validado na Fase 1 sempre que possível.

Não sobrescrever backups anteriores.

Não incluir backups no Git.

Não acessar, copiar, migrar ou modificar outros mundos.

Se o Foundry estiver aberto, solicitar que Lucas o feche normalmente. Não encerrar à força processos com dados possivelmente não gravados.

Se não for possível comprovar integridade dos backups, interromper a instalação.

Preparar roteiro de retorno à versão 0.1.2.

Não restaurar automaticamente o banco do laboratório diante de falhas, pois isso pode sobrescrever alterações posteriores.

## 9. F2-DEPLOY — Instalação controlada

Após aprovação de todos os critérios técnicos anteriores e verificação dos backups, instalar a versão candidata 0.2.0 no caminho autorizado.

Utilizar o instalador existente, adaptado apenas se houver necessidade comprovada.

Não modificar outros sistemas.

Verificar os hashes dos arquivos instalados contra a build.

Confirmar manifesto, versão, compatibilidade e integridade.

Não iniciar migração geral de personagens.

Não inicializar flags F2 em Actors existentes.

Não modificar fichas ou dados de campanhas durante a instalação.

Abrir somente o mundo de laboratório autorizado, caso exista acesso técnico legítimo ao aplicativo.

Se a abertura ou autenticação depender de Lucas, fornecer instruções exatas e aguardar sua intervenção.

Não declarar instalação ou abertura bem-sucedida sem evidência.

## 10. Ativação experimental da persistência

Criar um novo Actor de laboratório exclusivo para o piloto.

Nome sugerido: Concept Core — Piloto F2.

O nome não constitui prova de identidade.

Registrar:

- ID real do mundo.
- ID e UUID do Actor.
- Identidade do piloto.
- Tipo de documento.
- Revisão inicial.
- Identidade autorizada do GM.

Não utilizar personagens anteriores como piloto.

Não restaurar ou investigar o Actor demo desaparecido da Fase 1.

Configurar explicitamente a autorização da porta experimental para esse mundo e Actor.

A autorização não pode depender exclusivamente de nome, argumento de console, booleano ou flag arbitrária de conteúdo.

Utilizar APIs públicas e verificações nativas de identidade e permissões.

O piloto deve ser:

- Actor não sintético.
- Exclusivo do narrador.
- Sem outros Owners.
- Sem informações ocultas.
- Sem dados de campanha.
- Sem equipamentos reais coletados automaticamente.
- Sem efeitos nativos duplicando o Concept Core.

A porta deve permanecer desabilitada fora da combinação autorizada de mundo, Actor e sessão.

Não habilitar socket próprio, RPC ou proxy automático de GM.

Não habilitar a API geral de mutações reais.

Se a segurança necessária não puder ser comprovada, manter a porta bloqueada e classificar os testes dependentes como pendentes.

## 11. F2-LIVE-VALIDATION — Testes reais

Executar testes no Foundry VTT 14.371 real, utilizando exclusivamente o laboratório.

Distinguir evidência nativa de testes Node, mocks, fixtures Edge e simulações.

### Grupo A — Inicialização e compatibilidade

- Confirmar carregamento do sistema 0.2.0.
- Verificar console e erros de inicialização.
- Abrir fichas de personagens e criaturas existentes.
- Confirmar preservação dos campos anteriores.
- Confirmar ausência de flags F2 criadas automaticamente.
- Comparar snapshots F1 antes e depois.
- Verificar funcionamento de atributos, perícias, resistências, CA, toque, BBA, PV e Estamina.
- Verificar rascunhos, fechamento, portrait picker e rolagens.
- Confirmar ausência de mutações automáticas inesperadas.

### Grupo B — Persistência de efeitos

No personagem piloto, configurar:

- FOR base 16.
- Aprimoramento +4.
- Aprimoramento +2.

Verificar:

- FOR efetiva 20.
- Modificador +5.
- Bônus +4 aplicado.
- Bônus +2 suprimido.
- Desativação de +4 produz FOR 18/modificador +4.
- Reativação produz FOR 20/modificador +5.
- Fontes suprimidas permanecem registradas.
- Atributo base permanece 16.
- Refresh equivalente conserva identidade e valor.
- Refresh atualiza revisão e âncora.
- Expiração planejada respeita revisão.
- Operação antiga não remove efeito renovado.
- Nenhuma duplicação por ActiveEffect nativo.
- PV e Estamina atuais permanecem inalterados.

Não automatizar tempo de sintonização.

Não introduzir relógio de campanha real neste corte.

### Grupo C — Recursos e recibos

Utilizar exclusivamente o recurso demonstrativo do piloto.

Valor inicial: 8/10.

Custo demo: 2.

Verificar:

- Cancelamento mantém 8.
- Consumo confirmado produz 6.
- Recuperação autorizada respeita a política demo.
- Operação inválida não altera recurso.
- Revisão antiga bloqueia operação.
- Recibo corresponde à intenção e resultado.
- Replay com mesmo ID e mesma intenção não consome novamente.
- Mesmo ID com intenção diferente é rejeitado.
- Limite do ledger bloqueia novas operações sem truncar histórico.
- No-op não gera custo indevido.
- Nenhum campo de PV ou Estamina é utilizado como recurso demo.

### Grupo D — Persistência após reabertura

Verificar:

- Fechamento e reabertura da ficha.
- Recarregamento do navegador.
- Nova sessão autorizada.
- Reinício controlado do Foundry, quando possível.
- Preservação dos efeitos.
- Preservação do recurso demo.
- Preservação das revisões.
- Preservação dos recibos.
- Ausência de reenvio automático de operações.
- Rejeição de replay indevido após reabertura.

Confirmar a persistência a partir de leitura nativa do documento, não apenas de memória ou estado da interface.

### Grupo E — Semântica real de gravação

Verificar a semântica pública de Actor.update no Foundry 14.371.

Confirmar:

- Atualização do agregado correto.
- Preservação das demais flags.
- Preservação dos campos system.
- Substituição/merge conforme planejado.
- Ausência de chaves antigas indevidas.
- Remoção de efeitos sem resíduos.
- Atualização coerente de arrays.
- Correspondência entre estado planejado e estado observado.

Não afirmar atomicidade transacional ou CAS com base apenas no sucesso desses testes.

### Grupo F — Autoridade e multiplayer

Utilizar contas de teste autorizadas no laboratório.

Verificar os papéis:

- GM.
- Owner.
- Observer.
- Usuário sem autorização.

Confirmar:

- Somente o GM autorizado pode operar o piloto.
- Outros usuários não recebem autoridade pelo simples acesso à interface.
- Outros Actors permanecem fora do escopo.
- Mundo diferente permanece fora do escopo.
- Actor sintético é bloqueado.
- Flag clonada para outro Actor é rejeitada.
- Revogação de autorização invalida callbacks antigos.
- Restauração de permissão não reenvia operações.
- Contextos antigos não produzem novas mutações.
- Sessões concorrentes detectáveis são bloqueadas.
- Nenhuma concessão automática de autoridade por ausência de GM.

Investigar duas abas ou sessões concorrentes em condições supervisionadas.

Não executar gravações concorrentes reais se a proteção disponível não for suficiente para garantir o isolamento necessário.

Documentar os limites da sessão única.

Não alegar que a exclusividade do GM comprova exclusividade de sessão.

Se não houver contas ou sessões suficientes, registrar os casos como não executados e preparar roteiro para Lucas.

### Grupo G — Falhas e recuperação

Testar, de maneira controlada e não destrutiva:

- Cancelamento.
- Alteração externa antes da confirmação.
- Revisão incompatível.
- Retorno inesperado da API.
- Revogação de permissão.
- Operação incerta.
- Reconciliação mediante leitura autorizada.

Não provocar corrupção do banco, interrupção forçada de processos ou falhas destrutivas.

Cenários que não possam ser reproduzidos com segurança devem permanecer simulados e identificados como tal.

Não executar retry ou rollback cego.

Não considerar erro de resposta como prova de ausência de gravação.

### Grupo H — Inspetor de cálculos

Verificar na interface nativa:

- Resultado coerente com a ficha.
- Base persistida.
- Modificadores aplicados.
- Modificadores suprimidos.
- Contribuições inativas.
- Pendências.
- Fórmulas.
- Referências.
- Proveniência permanente e contextual.
- Revisão do snapshot.
- Atualização externa.
- Revogação de acesso.
- Teclado e foco.
- Zoom de 200%.
- Contraste e rolagem.

O inspetor não pode salvar rascunhos, recalcular mecanicamente por conta própria ou executar operações.

Preservar a política de projeção autorizada.

Não persistir informações ocultas no piloto.

### Grupo I — Regressão F1

Reexecutar os cenários pertinentes do aceite anterior:

- Atributos.
- Perícias.
- Resistências.
- PV e Estamina.
- CA e toque.
- Modos de BBA.
- Tamanho.
- Vantagem/desvantagem.
- Naturais.
- Visibilidades de chat.
- Permissões.
- Rascunhos.
- Concorrência.
- Fechamento de ficha.
- Retrato.

Comparar os resultados com as decisões e evidências anteriores.

Não alterar fórmulas F1 para fazer um teste F2 passar.

## 12. Interação humana durante os testes

Se houver necessidade de intervenção de Lucas, apresentar uma instrução objetiva contendo:

- Ação necessária.
- Local exato.
- Resultado esperado.
- Forma de confirmar o resultado.
- Próxima etapa após a confirmação.

Não solicitar senhas no chat ou registrar credenciais.

Não presumir capacidade de controlar a interface do Foundry se o ambiente não disponibilizar essa funcionalidade.

Quando não for possível executar um teste visual ou multiplayer diretamente, preparar macro diagnóstica segura ou roteiro manual.

Macros devem ser utilizadas para diagnóstico e validação, não como substitutas da arquitetura definitiva.

Não apresentar macro executada em Node como evidência de execução no Foundry.

## 13. Correções durante a validação

Lucas autoriza corrigir defeitos confirmados dentro da Fase 2.

Para cada defeito:

1. Registrar cenário e evidência.
2. Identificar causa.
3. Criar teste de regressão.
4. Corrigir.
5. Reexecutar testes pertinentes.
6. Atualizar build e hashes.
7. Criar commit específico.
8. Reinstalar somente mediante preservação das condições de backup, isolamento e segurança.
9. Repetir o teste real afetado.

Se houver alterações nos dados do laboratório desde o backup anterior, criar novo backup verificado antes de reinstalações que possam afetá-los.

Não sobrescrever a instalação enquanto o Foundry estiver aberto.

Não modificar schemas persistidos ou realizar migração geral para resolver problemas do piloto.

Se a correção exigir alteração arquitetural relevante, nova regra, autoridade ampliada ou acesso a campanhas reais, registrar a proposta e aguardar autorização.

## 14. Validação automatizada final

Preservar a cobertura anterior e executar:

- npm test
- npm run typecheck
- npm run build
- npm run check
- npm run test:ui
- npm run test:core-ui
- npm run test:installer

Executar check-kit.py se houver Python disponível.

Não instalar Python ou dependências sem autorização.

Se Python continuar indisponível, registrar a limitação e preparar o archive para execução independente posterior.

Não utilizar a aprovação de um checkpoint anterior como evidência de execução no código novo.

Registrar:

- Quantidade de testes.
- Falhas.
- Skips.
- Cancelamentos.
- Ambiente.
- Comandos efetivamente executados.
- Medições de desempenho.
- Limitações.

## 15. F2-FINAL-REPORT — Documentação

Atualizar:

- STATUS.md
- CHANGELOG.md
- docs/ARCHITECTURE.md
- docs/DATA-SCHEMA.md
- docs/DECISIONS.md
- docs/ROADMAP.md
- docs/TESTING.md
- Tickets F2 pertinentes.

Criar ou atualizar:

- tests/F2-PERSISTENCE-VALIDATION.md
- tests/F2-LIVE-VALIDATION.md
- docs/F2-RELEASE.md
- docs/F2-SECURITY-LIMITATIONS.md
- docs/VALIDATION-F2-MANUAL.md

Preservar todos os relatórios históricos.

A matriz final deve distinguir:

- Aprovado em teste automatizado.
- Aprovado em fixture.
- Aprovado em simulação.
- Aprovado no Foundry real.
- Falhou.
- Não executado.
- Bloqueado por segurança.
- Dependente de intervenção humana.
- Fora do escopo.

Não marcar automaticamente como aprovados todos os vetores apenas porque a suíte Node passou.

## 16. Pacote para revisão independente

Preparar Git archive contendo somente arquivos versionados.

Incluir:

- Código-fonte.
- Testes.
- Documentação.
- Relatórios.
- Manifesto.
- Identificação do checkpoint final.

Gerar SHA-256 do ZIP.

Não incluir:

- node_modules.
- Bancos de dados.
- Backups.
- Credenciais.
- Sessões de navegador.
- PDFs privados.
- Informações de campanha.
- Arquivos visuais não rastreados.

Fornecer separadamente o inventário de evidências reais, sem dados privados.

Registrar hashes da build instalada e correspondência com o commit final.

## 17. Restrições permanentes

- Não iniciar F3.
- Não implementar combate.
- Não implementar Creator ou Library.
- Não importar compêndios.
- Não inventar regras.
- Não alterar fórmulas aprovadas da F1.
- Não automatizar tempo de sintonização.
- Não introduzir dependências.
- Não modificar outros sistemas.
- Não acessar ou alterar campanhas reais.
- Não migrar personagens existentes.
- Não habilitar mutações gerais do Concept Core.
- Não implementar transações entre múltiplos Actors.
- Não criar proxy automático de GM.
- Não armazenar informações ocultas no piloto.
- Não realizar push ou publicação.
- Não restaurar backups automaticamente.
- Não declarar garantias de segurança que não foram comprovadas.

A persistência experimental permanece limitada ao narrador, ao laboratório e ao personagem piloto.

## 18. Economia de créditos

Utilizar a cota renovada para avançar o máximo possível.

Evitar repetir auditorias integrais já realizadas.

Reutilizar contratos, testes, validadores e documentação existentes.

Realizar testes direcionados durante correções e suíte completa nos checkpoints relevantes.

Não gerar relatórios intermediários excessivamente extensos.

Manter STATUS.md atualizado com o próximo passo.

Se a cota acabar, preservar todos os commits, arquivos, backups e evidências.

Registrar se a instalação está em 0.1.2 ou 0.2.0, se o piloto está habilitado e quais operações permanecem bloqueadas.

Nunca deixar o estado da instalação ambíguo.

## 19. Relatório final obrigatório

Apresentar:

1. Estado dos sete lotes.
2. Arquivos criados e modificados.
3. Componentes implementados.
4. Testes automatizados e resultados.
5. Testes reais efetivamente executados.
6. Testes manuais ainda necessários.
7. Defeitos encontrados e corrigidos.
8. Limitações de autoridade e concorrência.
9. Evidências de persistência após reabertura/reinício.
10. Evidências de isolamento e preservação F1.
11. Versão instalada.
12. Identificação do laboratório e piloto.
13. Estado da porta experimental.
14. Caminhos e hashes dos backups.
15. Hashes da build.
16. Commits e estado Git.
17. Caminho e SHA-256 do archive.
18. Decisões técnicas adicionais.
19. Bloqueadores restantes.
20. Roteiro de aceite de Lucas.

Ao concluir os testes reais tecnicamente possíveis, desabilitar a porta experimental de gravação, preservando os dados do piloto para inspeção posterior.

Não declarar a Fase 2 definitivamente aceita.

Encerrar aguardando revisão independente do ChatGPT e aprovação de Lucas.

Não iniciar a Fase 3.

Prossiga a partir do checkpoint real atual.
## Checkpoint de execução — 16/12/2026

P-A…E/revisão integrada/release/backup/deploy executados em commits específicos. Instalação0.2.0,569 Node/UI125/inspetor12/installer12 aprovados. Aplicativo real chegou ao diálogo Iniciar Migração do laboratório; não confirmado por conflito com proibição de migração geral. Autorização focal pendente, nenhum piloto/porta ativado. Matriz em tests/F2-LIVE-VALIDATION.md; relatório docs/F2-FINAL-REPORT.md; STATUS contém retomada. F2 não aceita, F3 bloqueada.
