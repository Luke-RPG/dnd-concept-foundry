## Atualização de autorização/instalação — F2-PERSISTENCE

Lucas autorizou candidata0.2.0, backup/deploy e validação do laboratório em tickets/F2-RELEASE-LIVE.md. Sistema0.2.0 instalado com hashes verificados; 569 Node/UI125/inspetor12/installer12 aprovados. Abertura nativa encontrou diálogo obrigatório de migração de sistema0.1.2→0.2.0; não confirmado por conflito com proibição de migração geral. Aguarda decisão focal. Nenhum piloto/porta ativado; provas reais abaixo continuam pendentes. Roteiro específico: VALIDATION-F2-PERSISTENCE.md; resultados: ../tests/F2-LIVE-VALIDATION.md. Histórico preservado abaixo.

# Roteiro de aceite F2 — preparado, não executado no Foundry

Data: 16/12/2026. Testes reais **não executados**. Evidências automatizadas/simuladas
em [F2-VALIDATION.md](../tests/F2-VALIDATION.md). Este roteiro não autoriza instalação,
acesso a campanhas ou gravação. Fase 2 ainda não aceita; F3 não iniciada.

## Portas antes de testar no aplicativo

1. Revisão independente do ChatGPT, ADR-030/031, diferenças técnicas e commits.
2. Aprovar separadamente a versão candidata (proposta 0.2.0), representação persistida,
   backups, instalação e acesso ao laboratório. Manifesto/build continuam 0.1.2;
   a instalação atual não recebeu código F2.
3. Instalação futura somente com Foundry fechado, backup integral de sistema e
   laboratório com hashes e instalador existente. Exige comando/autorização próprios.
4. Somente laboratório autorizado, sem módulos/campanhas reais. Identificar GM,
   Owner, Observer e usuário sem autorização. Fixtures demo sem segredos; não
   restaurar/investigar o Actor demo anterior (AUD-F1-08 permanece fora do escopo).

## Teste pequeno disponível agora no checkout

Executar no terminal na raiz:

```powershell
npm test
npm run test:core-ui
```

Esperado: 463 Node aprovados, zero falhas/skips; 11 verificações DOM/teclado/zoom do
inspetor aprovadas. O segundo comando usa Edge headless em perfil separado e fixture
local; não conecta ao Foundry ou ao navegador do usuário. Não instalar pacotes diante
de falha; registrar a mensagem completa relevante.

Caso passivo sem abrir mundo, depois de npm test:

```powershell
node --input-type=module -e "import { ConceptCore } from './.local-tests/compiled/concept-core.js'; const d = ConceptCore.createCoreDemo(); console.log(JSON.stringify({forca:d.derived.abilities.str.score,mod:d.derived.abilities.str.value,fortitude:d.derived.fortitude.value,estamina:d.derived.staminaMax.value,pv:d.derived.hpMax.value,pericia:d.contextualCheck.spec.base}));"
```

Esperado: FOR 20, modificador 5, Fortitude 8, Estamina 21, PV 40, perícia 7. Dados fictícios
em memória; PV atual 17 e Estamina atual 8 não são alterados.

## Corte vertical e rastreabilidade

| Caso | Evidência executada | Verificação real futura |
|---|---|---|
| FOR16 +4, +2 suprimido | D03, I04-02/03, core demo | Detalhe FOR 20/mod 5 e fontes |
| Desativar maior recupera menor | M15, E03-17, transições simuladas | Operação real bloqueada; inspetor não aplica efeitos |
| Perícia contextual específica +2 | D23–27/36, demo7 | Snapshot autorizado, atributo persistido intacto |
| Classe7/total10/CAR4 resulta17 | F02-27 | Origem explícita de nível de classe |
| Classe ausente pendente | F02-28, I04-15 | Sem fallback para total/zero |
| Ciclo de dependência | F02-32/33, I04-16 | Cadeia e estatística independente preservada |
| Refresh +2/5 rodadas | E03-13 | Mesmo ID/âncora renovada, sem +4 |
| Expiração planejada | E03-19–28 | Revisão do plano, sem aplicação nativa automática |
| Recurso demo 8−2 | E03-30, S05-14 | Simulação 6 após confirmação; não recurso do Actor |
| Cancelamento/incerto | E03-36/39, S05-23 | Mantém 8 ao cancelar; needsReview sem retry |
| Inspetor sem recalcular | I04-01–24,11 DOM/Edge | Janela nativa, teclado, atualização e privacidade |
| Personagens anteriores | Invariância D01/02 e regressões F1 | Comparar snapshots autorizados antes/depois |

## Janela demo após instalação especificamente autorizada

No console do navegador do próprio Foundry, em sessão de teste autorizada:

```javascript
const conceptModule = await import("/systems/dnd-concept/scripts/dnd-concept.js");
await conceptModule.openCoreDemoInspector();
```

Abre apenas fixture efêmera de leitura. Não cria Actor/Item/efeito, não escreve
recursos nem rola dados. Essa exportação não existe na instalação 0.1.2 original;
**não instalar para executar sem autorização**. Conferir FOR 20/mod 5, +4 aplicado,
+2 suprimido, referência demo separada da fórmula F1, Fortitude 8/Estamina 21 em
consultas separadas. Seletor oferece 15 estatísticas permanentes. Fórmulas, contexto,
efeitos e recursos são demonstrados por testes/APIs puros; não há coleta real completa.

## Matriz manual — todos não executados nesta entrega

- GM: acesso discreto na CA/toque F1 não sintética. Abrir detalhe não salva rascunhos;
  leitura usa derivado persistido atual. BBA total conserva valor consolidado.
- Tab/Enter, detalhes/fontes/dependências, zoom 200%, larguras 600/940/1200, contraste,
  foco visível e rolagem; nenhuma operação mecânica ou rerrolagem na janela.
- Atualização externa: limpar leitura antiga, avisar revisão, exigir atualização
  explícita. Rascunhos e comportamento F1 continuam preservados.
- Revogação durante carga/janela aberta: limpar, invalidar callbacks e não reutilizar
  leitura antiga ao recuperar permissão. Conferir cada espera assíncrona.
- Owner/Observer/sem autorização: inspeção real F1 restrita a GM neste corte; demo
  pública separada. Ausência do botão não comprova sigilo de documento já recebido.
- GM-only/total inferível: nada negado em JSON, HTML, tooltip, data, aria, chat, console
  ou exportação. Projeção pura nega todo resultado dependente, sem contagem oculta.
- Actor base/token vinculado: conferir identidade. Sintético/não vinculado bloqueado,
  sem substituir pelo Actor base ou realizar atualização.
- Quatro visibilidades de chat F1/naturais, arrays, rascunhos, fechamento e erros de
  gravação: repetir com contas reais; inspetor não cria nova rolagem.
- Reinício: nenhuma operação F2 reenviada. Persistência F2 de efeitos/recibos não
  existe. Comparar personagens/manifesto/backups; sem migração ou rollback automático.

## Porta de mutação real ainda fechada

ConceptCore.executeRealCoreOperation retorna blocked/persistence-not-authorized.
Não remover a proteção para aprovar cenário. Adaptador simulado aceita recurso demo,
uma etapa/sujeito e política explícita; não prova CAS, autoridade de servidor,
sigilo universal ou concorrência entre clientes. Antes de propor implantação real,
documentar representação persistida de definição/instância/revisão/recibo/recuperação
e solicitar autorização específica. Nenhum schema/flags/campanha foi alterado.

## Registro do responsável

Registrar versão/build/hash, contas/papéis, vetor, esperado/observado, erro relevante
e captura quando útil. Não incluir dados privados no Git. Diferenciar aprovado,
falhou, não executado, simulado e dependente de autorização. Pendentes: Python/check-kit,
validação nativa/multiplayer, persistência/autoridade, versão/backup/instalação e aceite
explícito de Lucas. Revisão independente antes de qualquer avanço; não iniciar F3.
