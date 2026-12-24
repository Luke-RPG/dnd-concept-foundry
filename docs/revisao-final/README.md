# Revisão final — D&D Concept (índice e método)

> Versão em revisão: **0.87.2** · Foundry 14.371 · mundo «D&D Concept — Laboratório» · início: 23/12/2026.
> **ESTADO: APROVADO por Lucas em 23/12/2026 (ADR-087). Análises feitas (leitura) e testes em andamento no Foundry real; veja [MATRIZ-COBERTURA](MATRIZ-COBERTURA.md), [ACHADOS](ACHADOS.md), [DECISOES-PENDENTES](DECISOES-PENDENTES.md) e [RELATORIO-FINAL](RELATORIO-FINAL.md).**
> Objetivo: provar, **dentro do Foundry real**, que tudo o que o livro permite automatizar **está** automatizado, que a automação **funciona de verdade** (muda a ficha, cria a área, calcula alvos, testes e dano) e que o pacote está pronto para o GitHub. Regras do projeto: [AGENTS.md](../../AGENTS.md). Nada é publicado nem enviado sem Lucas pedir.

## 1. Análise da proposta de Lucas e melhorias adotadas

A proposta pede: equipe de revisão, documentação do que analisar / erros possíveis / como corrigir / melhorias, e a **regra geral** «se o livro permite automatizar, tem que estar automatizado **e** funcionar de verdade». Isso está certo no objetivo. O que faltava para a proposta ser *executável e confiável*:

| # | Lacuna na proposta | Risco se ficar assim | Melhoria adotada |
|---|---|---|---|
| 1 | «Se o livro permitir automatizar» não é decidível sozinho | Cada revisor decide diferente; o que é interpretativo vira «bug» | **Classificação fixa por regra**: **A** automatizável · **P** parcial · **I** interpretativo (só texto) · **F** fora de escopo (teleporte, ordem de iniciativa, crafting) · **[?]** ambíguo (pergunta a Lucas). Mesma lógica de `docs/PENDENCIAS.md`. |
| 2 | Não diz qual é o «gabarito» | A bateria de 21/12 comparou classes com a **própria tabela da classe** (circular): se o dado estiver errado, o teste passa | **Oráculo independente**: 4 auditores só-leitura leem o **livro** (não o código) e calculam o valor esperado à mão; o teste real compara o Foundry com esse valor. Relatórios em «Fontes dos casos». |
| 3 | Sem lista do que já foi coberto | Retrabalho (a bateria 0.52 já abriu 4.054 itens e usou 945 magias) | **Matriz de cobertura** [MATRIZ-COBERTURA.md](MATRIZ-COBERTURA.md): regra → motor → teste em Node → teste no Foundry real → resultado numérico conferido? Marca explicitamente «só abre/usa sem erro» ≠ «número conferido». |
| 4 | «Funciona de verdade?» são dezenas de perguntas soltas | Esquecer uma | **Roteiro de realidade (RR-1…RR-10)**, aplicado a toda automação (seção 3). |
| 5 | Sem prioridade | Gastar tempo em ícone enquanto o cálculo de dano está errado | **Severidade P0–P3** e ordem por risco: cálculo/dano/permissões primeiro, imagem por último (seção 4). |
| 6 | Não separa tipos de evidência | Declarar «testado» o que só foi lido no código | **Níveis de evidência E0–E5** (seção 2), os mesmos de AGENTS.md. Relatório final só afirma o que tem E4/E5. |
| 7 | Só «criar usuários» | Falta testar o que o jogador **não** pode fazer | **Papéis**: Mestre · jogador dono · jogador sem posse (observador/nenhum) · jogador sem Mestre online · Assistente? (ver [18-permissoes-seguranca.md](18-permissoes-seguranca.md)). |
| 8 | Sem repetibilidade | Cada correção pode quebrar outra coisa | **Harness repetível** `scripts/revisao-harness.js` (casos com ID, resultado em JSON) + `npm run check` (1083 testes) a cada lote. Todo bug corrigido ganha teste Node quando possível. |
| 9 | Dados e imagens só «olhar» | 4.278 itens não cabem em olhar | **Linters de dados** (imagem, descrição, duplicados, pasta, campos) em lote sobre o mundo real — [15](15-imagens-e-icones.md), [16](16-textos-e-tabelas.md). |
| 10 | Sem teste de «sobrevive ao recarregar» | Automação que só vale até o F5 | RR-6 (persistência) e RR-7 (desfazer reverte) em todo efeito. |
| 11 | Sem orçamento de desempenho/acessibilidade | Mundo com ~4.300 itens lento; teclado inutilizável | Orçamentos numéricos e checklist em [17](17-ui-visual-acessibilidade.md) e [19](19-dados-migracao-performance.md). |
| 12 | Publicar no GitHub não está no escopo | Vazar livro/chave, repositório gigante, licença das imagens | **Checklist de publicação** em [20-instalacao-e-github.md](20-instalacao-e-github.md) (inclui licença do Flux, 104 MB de imagens, PDFs, segredos). |
| 13 | Decisões de regra ficam espalhadas | Lucas perde o fio | **Lista única de decisões [?]** em [DECISOES-PENDENTES.md](DECISOES-PENDENTES.md), cada uma com opção recomendada. |

| 14 | Teste só no Node ou só como Mestre | Automação que funciona para o Mestre e quebra para o jogador (ADR-037/041: o Mestre aplica, o jogador só rola) | **Regra de Lucas (23/12/2026): todo teste vale só se feito no Foundry real, como Mestre E como Jogador, de preferência ao mesmo tempo** (duas abas: Mestre em `localhost:30000`, Player2 em `127.0.0.1:30000`). Teste em Node/leitura de código só «trava» uma correção; nunca conta como «testado». Cada caso do harness guarda o resultado dos dois papéis. |

**Decisões que tomei sem perguntar (todas reversíveis):** teste direto no mundo Laboratório só com clones `ZZ-*` (mundo copiado antes: `…\Backups\dnd-concept-development\dandd-concept-laboratorio-antes-revisao-final-0.87.2`); Player2 em origem separada (`127.0.0.1:30000`); correção só de bugs com regra clara no livro; propriedades de arma/armadura só viram motor se o livro der número fechado.

## 2. Níveis de evidência (o relatório só usa estes)

| Nível | Significa |
|---|---|
| **E0** | hipótese / lido em documento |
| **E1** | comprovado **lendo o código** (arquivo:linha) |
| **E2** | comprovado em **teste Node** (`tests/*.test.mjs`) |
| **E3** | **abriu/usou no Foundry sem erro**, mas o número não foi conferido contra o livro |
| **E4** | **Foundry real**: número conferido contra o valor **calculado do livro** (oráculo independente) |
| **E5** | E4 + **sobrevive a recarregar + reverte ao desfazer + Mestre e Jogador** |

## 3. Roteiro de realidade (aplicado a toda automação)

Para cada automação que o livro permite, as 10 perguntas abaixo (Lucas pediu «muda a ficha? cria a área? calcula alvos, resistência e dano?» — aqui estão todas):

| ID | Pergunta | Como verificar no Foundry |
|---|---|---|
| RR-1 | A **entrada** é real? (botão da UI, não só função interna) | clicar o botão/menu real; `api.runItem` só como atalho |
| RR-2 | O **número** bate com o livro? | oráculo calculado à mão, dados fixos (`CONFIG.Dice.randomUniform`) |
| RR-3 | A **ficha muda** (documento do ator, não só o chat)? | ler `actor.system`/`items`/`effects` antes e depois |
| RR-4 | O **chat mostra o mesmo número** que a ficha e o diálogo? | comparar rótulo do diálogo, total da mensagem e valor da ficha |
| RR-5 | **Alvos certos** (área, alcance, aliados/inimigos, token oculto)? | posicionar tokens em lugares conhecidos, conferir quem entrou |
| RR-6 | **Persiste** ao recarregar (F5) e ao trocar de cena? | recarregar e reler |
| RR-7 | **Desfazer/remover reverte** exatamente (sem sobra)? | remover efeito/item/condição e comparar com o estado inicial |
| RR-8 | **Idempotente** (clicar 2×, 2 Mestres, reconectar)? | clique duplo; reaplicar |
| RR-9 | **Permissão** certa (Mestre aplica, jogador só o próprio; ADR-037/041)? | repetir como Player2 e como observador |
| RR-10 | **Sem erro** no console e sem aviso espúrio? | `BAT.erros()`/console antes e depois |
| RR-0 | Foi feito **no Foundry real, como Mestre e como Jogador, ao mesmo tempo**? | duas abas abertas; o Jogador age, o Mestre vê/aplica, os dois conferem o mesmo número |

## 4. Severidade e critérios de aceite

| Sev. | Definição | Exemplo | Prazo |
|---|---|---|---|
| **P0** | Perde/corrompe dado de usuário, expõe informação oculta, quebra a abertura do mundo ou da ficha | ficha não abre; PV de NPC visível ao jogador | corrigir antes de qualquer outra coisa; **bloqueia GitHub** |
| **P1** | Resultado mecânico **errado** (cálculo, dano, CA, teste, efeito) ou automação que não funciona de verdade | CA ignora escudo; dano sem RD | corrigir nesta revisão; **bloqueia GitHub** |
| **P2** | Automação possível pelo livro mas **manual**; UI confusa; erro recuperável; texto errado que muda a regra | propriedade «Vorpal» manual | corrigir se for lote pequeno; senão registrar com decisão |
| **P3** | Visual, texto, imagem, polimento | imagem faltando, typo | corrigir se barato; Flux só com OK de Lucas |

**Aceite por área:** nenhum P0/P1 aberto · todo P2 corrigido ou com decisão registrada · casos críticos (marcados ★) em **E4+** · `npm run check` verde · sem erro de console no fluxo normal.

## 5. Equipe de revisão (papéis)

| Papel | Quem/como | O que entrega |
|---|---|---|
| Coordenador | esta sessão | documentação, harness, correções, relatório |
| Auditor A — Ficha e perícias | subagente só-leitura (lê livro + código) | `auditoria-A-ficha-pericias.md` (notas) → casos RV-FIC/RV-PER |
| Auditor B — Combate e dano | subagente só-leitura | `auditoria-B-combate-dano.md` → casos RV-ATK/RV-DMG/RV-CMB |
| Auditor C — Magias e áreas | subagente só-leitura | `auditoria-C-magias.md` → casos RV-MAG |
| Auditor D — Itens e aprimoramentos | subagente só-leitura | `auditoria-D-itens-aprimoramentos.md` → casos RV-ITM/RV-UPG |
| Testador GM | harness no Foundry (aba Mestre, `localhost:30000`) | resultados JSON por caso |
| Testador Jogador | aba separada `127.0.0.1:30000` como Player2 | casos RR-9 |
| Linter de dados | script Node sobre exportação do mundo | [15](15-imagens-e-icones.md), [16](16-textos-e-tabelas.md) |

Anotações brutas dos auditores ficam fora do Git (pasta de notas da sessão); o que importa vira caso de teste, achado ou decisão aqui.

## 6. Índice das áreas (um arquivo por área)

Cada arquivo tem: **escopo · regras do livro · casos (ID) · erros possíveis · como detectar · como corrigir · melhorias · status**.

| # | Área | Arquivo |
|---|---|---|
| 01 | Rolagens, testes e CD | [01-rolagens-e-testes.md](01-rolagens-e-testes.md) |
| 02 | Cálculos da ficha (atributos, CA, BBA, salvaguardas, PV, estamina, carga, deslocamento, RM, RD, resistências) | [02-calculos-da-ficha.md](02-calculos-da-ficha.md) |
| 03 | Perícias | [03-pericias.md](03-pericias.md) |
| 04 | Ataque, acerto, crítico e confirmação | [04-ataque-e-acerto.md](04-ataque-e-acerto.md) |
| 05 | Dano (tipos, RD, resistência, vulnerabilidade, dados extras, tabelas) | [05-dano.md](05-dano.md) |
| 06 | Armas, armaduras, escudos, itens mágicos e aba Aprimoramentos | [06-itens-e-aprimoramentos.md](06-itens-e-aprimoramentos.md) |
| 07 | Consumíveis, usos, cargas, durabilidade, contêineres, boneco | [07-inventario-e-consumiveis.md](07-inventario-e-consumiveis.md) |
| 08 | Magias (conjuração, espaços, CD, área, alvos, dano, duração, efeitos, dissipar, invocação) | [08-magias.md](08-magias.md) |
| 09 | Efeitos e condições | [09-efeitos-e-condicoes.md](09-efeitos-e-condicoes.md) |
| 10 | Talentos, habilidades, classes, raças, subtipos, progressão, escolhas | [10-talentos-habilidades-classes-racas.md](10-talentos-habilidades-classes-racas.md) |
| 11 | Descanso, comida/água, calendário, perigos | [11-descanso-tempo-perigos.md](11-descanso-tempo-perigos.md) |
| 12 | Combate (iniciativa, ações, oportunidade, posturas, morrendo, grupos de cena, visão) | [12-combate.md](12-combate.md) |
| 13 | Ficha do grupo, HUD, chat/cartões | [13-grupo-hud-chat.md](13-grupo-hud-chat.md) |
| 14 | Navegar, importação/exportação de conteúdo | [14-navegar-e-conteudo.md](14-navegar-e-conteudo.md) |
| 15 | Imagens e ícones | [15-imagens-e-icones.md](15-imagens-e-icones.md) |
| 16 | Textos, descrições e tabelas | [16-textos-e-tabelas.md](16-textos-e-tabelas.md) |
| 17 | UI/visual (modelo A «Catedral de Vitral»), responsividade, acessibilidade | [17-ui-visual-acessibilidade.md](17-ui-visual-acessibilidade.md) |
| 18 | Permissões e segurança | [18-permissoes-seguranca.md](18-permissoes-seguranca.md) |
| 19 | Dados persistidos, migração, performance | [19-dados-migracao-performance.md](19-dados-migracao-performance.md) |
| 20 | Instalação e pacote para o GitHub | [20-instalacao-e-github.md](20-instalacao-e-github.md) |

Transversais: [MATRIZ-COBERTURA.md](MATRIZ-COBERTURA.md) · [ACHADOS.md](ACHADOS.md) (bugs, severidade, status) · [DECISOES-PENDENTES.md](DECISOES-PENDENTES.md) · [RELATORIO-FINAL.md](RELATORIO-FINAL.md).

## 7. Como repetir a revisão

1. `npm run check` (deve estar verde).
2. Foundry fechado → `scripts/install-system.ps1 …` (backup automático) → abrir o mundo Laboratório como Gamemaster.
3. Servir o harness: `node scripts/bateria-serve.cjs`-equivalente (ver cabeçalho de `scripts/revisao-harness.js`) e carregar no console: `(0,eval)(await (await fetch("http://localhost:30557/")).text())` → `REV.rodar("tudo")`.
4. Ler o JSON de resultado; casos em vermelho viram linha em [ACHADOS.md](ACHADOS.md).
5. Limpeza: `REV.limpar()` apaga tudo que começa com `ZZ-` (atores, itens, mensagens, tokens, usuários de teste).
