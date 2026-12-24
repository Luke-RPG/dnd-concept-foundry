## Candidata0.2.0 — estado posterior

Porta nativa interna pilot-port e controlador pilot-laboratory preparados. Ativação somente por diálogo do GM na combinação autorizada de mundo/Actor/piloto/sessão; criação nova explícita. Nenhuma inicialização em leitura ou autocoleta F1. Revalida API nativa, ownership, snapshot e recibos, sem CAS. Histórico abaixo preserva o estado anterior.

## Piloto experimental — P-A…E (não implantado)

engine/persistence valida catálogo demo e agregado único versionado; services/pilot-authority e pilot-operations separam host, intenção, plano, confirmação e recibo persistível. Adaptação nativa a preparar na revisão integrada autorizada. Sem mudança em modelos F1, matemática A/B, hooks de mutação ou autocoleta. Tetos e decisões em ADR-033. Provas locais são fixtures; instalação0.1.2 preservada neste checkpoint.

# Arquitetura técnica

## Concept Core no checkout — 16/12/2026

A/B preservadas; C/D, F2-02A/B/C, F2-03A/B/C e F2-04A/B implementadas no motor puro.
Módulos em engine/modifiers, predicates, formulas, events, effects, resources,
operations e explanations. Guardas de dados/proveniência não dependem do Foundry.

D é opt-in: pontuação antes do modificador/derivados, BBA antes de Estamina e checks
por descritor exato. Sem opção/lote vazio, F1 estruturalmente equivalente. Grafo
inclui dependências F1 sem duplicar fórmulas e preserva componentes independentes.
Eventos produzem intenções; efeitos/durações/recursos produzem planos. Serviços
separam autorização, confirmação e recibo simulado; sem CAS/ledger durável/socket.
Adaptador real bloqueado; sem listeners mecânicos em prepareDerivedData/rolagens F1.

Inspetor consome resultados e projeções; não calcula regras. Revalida sessão/revisão
nas esperas/renders; hooks apenas invalidam leitura. Interface real inicial restrita
a GM local/F1 não sintético; demo pública separada. ApplicationV2 pública conferida
na 14.371. Build exporta ConceptCore/openCoreDemoInspector, sem coletores/storage F2.

Instalação 0.1.2 original preservada; F2-03D simulado, F2-04C com aceite real pendente,
F2-05C preparada. ADR-030/031 e tests/F2-VALIDATION.md detalham limites/evidências.
Proposta 0.2.0 depende de revisão/aceite/autorização; F3 não iniciada.

## Histórico — planejamento integral F2 anterior à implementação

F2-01/02 preservadas; F2-03 separa envelope, dispatcher, duração, plano de mutação e recibo. Motor puro sem relógio/RNG/documentos; duração recebe fatos explícitos, refresh conforme F2-Q-04 e exceções, sem sintonização temporal. F2-04 consome Calculation e trilhas do resolvedor, projeta por audiência antes de enviar, sem recomputar na UI. F2-05A valida autoridade/armazenamento/visibilidade antes de ponte real; F2-03D limita corte inicial a uma mutação explícita em um sujeito demonstrativo, sem sockets, sem transação distribuída ou retry cego. Se segurança ou persistência insuficientes, manter simulação/manual e aceite real pendente. APIs públicas V14 conferidas apenas para planejamento, verificar 14.371 local. Contratos e limites nos tickets F2-03/04/05; sequência no F2-IMPLEMENTACAO.md. Nenhuma dessas propostas está instalada na 0.1.2.

Estado efetivo: 0.1.2 (F1-R-FIX) instalada com autorização e backups verificados;
aceite final da Fase 1 concluído no escopo validado (ver `tests/F1-ACCEPTANCE.md`). Fundação F1-02 a F1-04 e redesign F1-R
implementados. Código existente em `src/data`, `src/engine`, `src/models`, `src/applications`
e `src/foundry`; o desenho abaixo inclui componentes futuros ainda não implementados.
Motor de combate, Creator, progressão completa e serviços avançados continuam fora da Fase 1.

## Estado das fichas — F1-R-FIX

`SheetState` mantém separadamente documento persistido atual, base de comparação e
rascunhos textuais efêmeros. A leitura e os derivados usam a versão persistida atual.
A base se atualiza nos campos intactos, conservando a origem dos campos alterados;
arrays com rascunho continuam unidades inteiras de conflito, com seus IDs originais.
Inputs pendentes recebem destaque/descrição e há aviso de atualização externa.

O fechamento público de ApplicationV2 é interceptado antes do fechamento nativo, com
DialogV2: salvar e fechar, descartar, continuar. Submeter/validar/renderizar ocorre antes
de entrar no fechamento nativo, evitando aguardar um render dentro de seu semáforo.
Falha/conflito mantém a janela e o rascunho. Descarte limpa estado e não grava documento.

Perder edição descarta o rascunho, sai da edição e invalida a geração dos callbacks de
diálogo/seletor/rolagem. Recuperar ownership não reativa a geração antiga. A seleção de
imagem se sincroniza com o campo em cada render e detecta mudança concorrente da imagem.
Permissões são rechecadas antes/depois de operações assíncronas; o servidor continua
autorizando Documents. Operação já enviada não recebe garantia nova de cancelamento.

`skillCalculation` apenas extrai a soma já aprovada em `checks.ts` para reutilização por
rolagem e listagem. Não cria camada de consultas da F2, modificadores ou regra nova.
Schema e matemática permanecem inalterados. Auditoria independente preservada em
`tests/F1-ARCHITECTURE-REVIEW.md`; evidências locais em `tests/F1-R-FIX-VALIDATION.md`.

## Preparação da F2 — especificação autorizada, sem implementação

F2-Q-01 a 05 aprovadas pelo responsável; contrato proposto em `docs/tickets/F2-01.md`.
Separar contribuições aditivas, políticas de acúmulo e ciclo de efeitos. Referências de
regra devem aceitar Itens R09 sem atribuir indevidamente fontes à estrutura F1 restrita
a Jogador R95. Não ampliar schema persistido ou integrar automaticamente em F2-01A.

- Modificadores individuais tipados com proveniência, contribuição aplicada/suprimida
  e política de acúmulo auditada; não substituir entradas agregadas existentes sem transição aprovada.
- Predicados e seletores declarativos allowlist, sem código executável de conteúdo.
- Contextos explícitos de ação/rolagem e consultas de estatísticas; medir recomputações
  antes de otimizar, preservando a mesma fonte de resultados da UI e do adaptador.
- Limites operacionais de profundidade, quantidade, tamanho de entrada e avaliação.
- Autoridade autenticada, intenções/commits separados, deduplicação/revisões e falhas
  parciais. A comparação local de ficha não é compare-and-swap nem transação distribuída.
- Dependências e ordem de cálculo, diagnóstico de ciclos, fontes e estados pendentes.

Estas necessidades não são entregas da 0.1.2. Q-002, F1-Q-03-T e outras regras ambíguas
precisam de resolução antes de qualquer automação dependente. F2-01 em auditoria/especificação; sem código F2 ou F3 iniciado.

## Decisão fundamental
Sistema nativo independente; referências PF2e (Rule Elements) e DnD5e (Activities/Advancement), sem dependência dos seus motores. Não copiar código, arte ou dados sem verificar licenças. Foundry V14 estável é a geração proposta; build, tipos de APIs e toolchain serão fixados após diagnóstico e spike de instalação.

## Camadas e dependências

```text
Foundry VTT: Documents, Roll, Combat, Canvas, Chat, Compendium
                 │ adaptadores / integração
ApplicationV2, fichas, Creator, enciclopédia, cartões de chat
                 │ solicitações / view models
Serviços: Workflow, Authorization, Clock, Audit, Content, Advancement
                 │ comandos e consultas
Motor puro: Stats, Modifiers, Predicates, Damage, Checks, Resources
                 │ modelos e contratos
Catálogo versionado + conteúdo local + estado persistido do mundo
```

O motor puro não conhece `game`, `canvas`, HTML ou APIs Foundry. Recebe snapshots e rolagens injetadas; retorna resultados explicáveis, intenções de alteração e eventos. Só o adaptador autorizado executa `Document.update` e outras mutações. A interface lê view models, nunca recalcula regras. O Foundry é o armazenamento operacional; não introduzir banco ou backend extra sem necessidade comprovada.

## Modelos e serviços

- `Actor` (personagem, criatura e extensões): estado próprio, itens incorporados, efeitos, dados base. `Item`: dados de conteúdo e instâncias; efeitos ativos podem usar ActiveEffect quando adequado, sem dois motores aplicando o mesmo bônus.
- `TypeDataModel`: schemas, defaults, validação e preparação de dados. `prepareDerivedData` sem alterações persistentes, sem rolagem e sem ciclos. Para cálculo contextual de ataque, usar contexto de origem/alvo fora de stats gerais.
- `RuleRegistry`: componentes allowlist e validação; `PredicateEvaluator` e `FormulaEvaluator` com tipos explícitos, limites e dependências; `ModifierResolver`: grupos de acúmulo, explicação e prioridades.
- `ActionWorkflow`: máquina de estados; `RollAdapter`: API de dados Foundry; `TargetResolver`: token/actor UUID, alcance e cena; `CommitService`: permissões, operações e conflitos; `HistoryService`: log/undo; `ClockService`: turnos e tempo de campanha; `ContentService`: IDs, revisão, validação e importação; `AdvancementService`: plano de escolhas e concessões.
- `SecretService`: referências a dados GM-only. Não confundir ocultação por CSS com segurança. Testar permissões e sanitização de dados da V14; evitar armazenar segredo em documentos enviados ao jogador. Não prometer sigilo contra administrador do servidor.

## Ordem de preparação de estatísticas
1. Snapshot de base e itens, raça, classe, níveis, equipamentos e recursos.
2. Normalização e validação de IDs, condições de ativação e dependências.
3. Regras estruturais (concessões processadas fora de preparação), modificadores estáveis, limites e cálculos derivados em ordem topológica.
4. Resolver acúmulo, devolver decomposição; contexto de rolagem adiciona modificadores situacionais.
5. Recomputar quando entradas relevantes mudarem; cache descartável por revisão.

Se uma dependência circular surgir, parar com diagnóstico, não aplicar valores silenciosamente. Condições que dependem de estatística derivada precisam de fase e contrato explícitos. Tabelas e regras de precedência de Concept ainda serão auditadas.

## Segurança multiplayer e concorrência
O cliente solicita ação com ID único, UUID de origem/alvos, atividade, escolhas e revisão esperada; o mestre/autoridade validada reobtém os dados, valida identidade, ownership e regras e resolve resultado. Não aceitar do jogador o dano final, custo ou permissões como fatos. Verificar meios de autenticação da origem do pedido disponíveis na V14; nunca confiar apenas em um `userId` enviado pelo cliente. Se não houver forma segura de distinguir solicitantes para operações privilegiadas, exigir aprovação GM em vez de execução automática. Mensagem de chat não é autoridade.

- Eleger um único GM ativo autorizado para operações entre fichas, com fila por mundo/atores e ordem determinística; tratar ausência, troca de GM e desconexão sem elevar permissões. Não supor que socket customizado autentica origem ou garante entrega.
- Revalidar snapshots antes do commit; mesmo ID não aplica duas vezes. Registros `pending/committing/committed/failed/compensating` persistidos em local autorizado, com estado de cada etapa e recuperação de commit parcial.
- Foundry pode não garantir transações atômicas entre documentos; implementar escrita por etapas, pré-condições, registro e compensação apenas quando segura. Se conflito com alteração posterior, bloquear undo automático e pedir revisão GM. IDs de tokens não vinculados devem referenciar o Actor sintético correto.
- Limitar profundidade e ciclos de eventos, máximo de operações por ação e alvos; cancelar em erro explícito. Não executar fórmulas/importação com código arbitrário.
- Estado sensível (resistências desconhecidas, descrições reais de item) mantido em documentos com permissões adequadas e validado na sessão de jogador; chat público recebe somente dados permitidos.

## Repositório pretendido (parcialmente implementado em 0.1.0)

```text
dnd-concept-foundry/
  docs/ sources/private/ content/ tests/ templates/ scripts/
  src/
    engine/           # regras puras
    models/           # contratos e TypeDataModel (adaptador)
    documents/        # Actor/Item/Combat e integração
    rule-elements/    # registro e componentes
    activities/       # intenções de ações
    advancement/      # progressão e concessões
    combat/           # workflow e resolução
    services/         # autorização, relógio, histórico, biblioteca
    applications/     # fichas, Creator, outras telas
    foundry/          # adaptadores Roll, tokens, hooks e socket
    migrations/       # versões de schema
  lang/ assets/ styles/ templates/ui/ packs/
  system.json package.json tsconfig.json vite.config.ts
  dist/               # pacote gerado, sem PDFs e sem segredos
```

Arquivos Markdown, templates de tarefa e provas de conceito já existem no kit. As pastas de código, manifesto e build serão introduzidas com o primeiro ticket de implementação, sem criar dezenas de módulos vazios prematuramente.

## Ferramentas
Proposta: TypeScript estrito, Node/npm em versão LTS compatível, lockfile, Vite para build/watch, Handlebars com ApplicationV2, SCSS/CSS, JSON, Vitest e Playwright quando adequados. Sem framework de UI adicional obrigatório. Git local desde o início; remoto privado opcional. Usar tipos Foundry compatíveis com build validada, não inventar pacote/versionamento.

## Referências técnicas
Ver `REFERENCES.md`. Public API da V14, arquitetura de sistemas, Rule Elements PF2e, Activities/Advancement 5e. A arquitetura deve continuar válida se precisarmos escolher V13 em ambiente limitado, mas adaptação de API terá ticket específico; não há suporte confirmado a V13 neste kit.

## Especificação proposta F2-01C

Ver `docs/tickets/F2-01C.md`: predicados puros e trivalentes com catálogo de fatos tipado, contexto efêmero, validação integral e limites. Fato desconhecido não equivale a false; erro de contrato distinto de pendência. A coleta de contexto e a projeção de informações autorizadas são fronteiras separadas. Nenhum novo serviço, schema ou regra foi implementado.

**F2-S-01:** tempo de sintonização é controle manual da mesa; não integra fatos, serviços temporais ou relógio. Ativação manual genérica não é medição de sintonia. Outros efeitos temporais e relógio de campanha permanecem no escopo aprovado.

## Especificação proposta F2-01D

Ver `docs/tickets/F2-01D.md`: integração pura opt-in, sem coleta automática de conteúdo ou mutação. Preservar caminho F1 sem modificadores, separar ajustes agregados, pontuação de atributo e bônus contextual, propagar dependências e explicar contribuições. Fronteiras conservadoras propostas para campos manuais; sem regra nova ou implementação.

## Especificação proposta F2-02

Ver `docs/tickets/F2-02.md`: AST inteira, referência por catálogo fechado, identidade/fase, validação integral, limites operacionais e grafo de dependências. Separar fórmula determinística de Roll e seletor de destino de referência de leitura. Níveis de classe e de personagem não são equivalentes. Sem ciclo, fallback para zero ou mutação; ponte pura opt-in após aceite de F2-01.
