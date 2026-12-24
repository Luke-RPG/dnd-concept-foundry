# Bateria de Testes no Foundry — plano completo

> Documento de método. A bateria **ainda não começou**. Ele diz o que testar, em que ordem, como gastar pouco tempo e pouco contexto, como corrigir o que falhar e como saber que acabou.
> Companheiros: [PENDENCIAS-BATERIA-DE-TESTES.md](PENDENCIAS-BATERIA-DE-TESTES.md) (o que não consegui consertar), [bateria/RESUMO.md](bateria/RESUMO.md) (contagens atuais), [bateria/PROGRESSO.md](bateria/PROGRESSO.md) (diário de bordo para retomar entre sessões), `scripts/bateria-ledger.mjs` (livro-razão por item).
> Regras do projeto continuam valendo: [AGENTS.md](../AGENTS.md), livros em `Livros/` como fonte da verdade, nada de push, nada de texto de livro em arquivo do Git.

---

## 0. Em uma página

**Objetivo.** Provar, **dentro do Foundry real**, que todo item do mundo que **não** é interpretativo funciona como o livro manda, nos dois papéis (Mestre e jogador), sozinho e combinado com os outros.

**Como.** Em blocos, nesta ordem: smoke → Regras/Personagem → Raças → Classes (nível 1→20) + Habilidades → Equipamento → Itens mágicos → Talentos → Magias → Perigos → interações cruzadas → regressão final.

**Quando algo falha.** Reproduzir → corrigir na hora (código/tabela + teste automático) → reinstalar → testar de novo no Foundry. **Duas tentativas** sem sucesso: o item vai para `PENDENCIAS-BATERIA-DE-TESTES.md` e a bateria segue. Lucas só avalia as pendências no fim.

**Como economizar.** Um **harness** (script de apoio) roda no console do navegador do Foundry, cria os personagens `ZZ-*`, sobe níveis, usa habilidades e compara os números com o que o livro prevê, devolvendo **uma linha por item**. Screenshot só quando falha. Resultados vão para o livro-razão, não para a conversa.

**Decisões de Lucas (20/12/2026):** testar direto no Laboratório (só `ZZ-*`); multiclasse fora do escopo; pré-requisitos de talento só informam; descer de nível deve funcionar; Claude in Chrome liberado como jogador.

**Quando acaba.** Todo item do escopo está em `ok`, `corrigido`, `pendencia` ou `pulado` (com motivo); zero erro no console; `npm run check` verde; relatório final entregue (seção 15).

---

## 1. Escopo e números

Contagens geradas de `docs/PENDENCIAS.md` + itens do mundo (`node scripts/bateria-ledger.mjs --report`):

| Pasta do mundo (real) | Subpastas | Itens | No escopo | Fora ([i]/[f]) |
|---|---|---:|---:|---:|
| Classes | — | 42 | 42 | 0 |
| Raças | — | 43 | 43 | 0 |
| Habilidades | Classes 492 · Raças 172 | 664 | 613 | 51 |
| Talentos | — | 1196 | 1128 | 68 |
| Equipamento | Armas 57 · Armaduras 12 · Escudos 4 · Bens e serviços 157 · Minérios 38 · Poções 11 | 279 | 265 | 14 |
| Itens mágicos | 18 subpastas (Anéis 82, Pescoço 66, Face 56, Corpo 52, Cabeça 50, Ombros 49, Mãos 47, Itens de aventura 46, Pulsos 40, Escudos 39, Armas mágicas 35, Pés 34, Vestimentas 29, Bijuterias 27, Cintura 27, Propriedades de armas 25, Propriedades de armaduras/escudos 20) | 724 | 721 | 3 |
| Magias | Arcanas 431 · Divinas 226 · Silvestres 189 · Sombrias 100 | 946 | 945 | 1 |
| Perigos | Venenos 29 · Doenças 16 | 45 | 45 | 0 |
| Personagem | Divindades 43 · Domínios de clérigo 24 · Antecedentes 23 · Posições sociais 10 · Tendências 9 | 109 | 109 | 0 |
| Regras | Condições e efeitos 39 · Benefícios de equipe 33 · Habilidades incomuns 25 | 97 | 97 | 0 |
| **Invocações** (atores «creature», pasta «Invocações») | — | 46 | 46 | 0 |
| **Total** | | **4191** | **4054** | **137** |

**Conferido ao vivo no Foundry em 20/12/2026** (Foundry 14.371, sistema 0.52.2, mundo Laboratório, como Gamemaster): 4145 itens no mundo (todos dentro das 10 pastas; nenhum solto), 46 atores (todos modelos de invocação), 1 diário (registro de combate do sistema, não apagar), 1 cena («F3 — Arena de Testes»), 0 macros, 0 tabelas, 0 compêndios; usuários: Gamemaster (Mestre) e Player2 (jogador). Comparado com a exportação de 19/12: **1 item novo** (habilidade «Invocar Elemental Maior», Geomante) e **46 modelos de invocação** que o primeiro levantamento não tinha. Os números acima já incluem os dois.

Observações:
- O livro-razão tem uma linha por item do mundo. 23 nomes se repetem (60 cópias extras), quase todos habilidades de classe com uma cópia por classe (ex.: Proficiência com Armas ×13, Esquiva Sobrenatural ×4, Evasão ×3). Cada cópia é testada na sua classe; as repetidas aparecem como `Nome#2`, `Nome#3`.
- **A fonte é o mundo, não o catálogo de regras.** `content/rules-catalog.json` é só um índice de 24 regras. O livro-razão vem do catálogo **vivo** exportado do Foundry (`scripts/bateria-export-live.js` → `.local/bateria/live.json`) e das pastas reais. Reexportar no início de cada bloco: se a contagem mudar (Lucas adiciona itens no mundo), rodar `node scripts/bateria-ledger.mjs` de novo (preserva o que já foi marcado; item novo aparece com `novo: true`).
- **Fora do livro-razão por desenho:** diário de registro de combate (do sistema), cena de teste, itens embutidos dentro de fichas (cada modelo de invocação tem 1 item: testado junto com o modelo).
- **Item novo na conferência:** «Invocar Elemental Maior» (Habilidades/Classes/Geomante) entrou no mundo depois da exportação de 19/12; já tem linha de automação (2/dia, invocação de 6 rodadas) e foi usado com sucesso no B3.
- **Fora do escopo** = itens `[i]` (interpretativos/narrativos/guiados por nota) e `[f]` (teleporte, ordem de iniciativa, crafting). Eles recebem só um *smoke* (abre a ficha, sem erro) quando passarem pelo bloco.
- "No escopo" **não** significa "tem motor": vários itens (referências, regras, perigos, personagem) só têm texto. Para eles basta o smoke (abre, renderiza, links `@ficha` funcionam, sem erro no console).
- A coluna `mecanica` do livro-razão vem da tabela de automação (`passivo`, `condicional`, `usos`, `habilidade`, `escolha`, `arma`, `nota`, `sem-linha`). `sem-linha` quer dizer "não está em `item-table.ts`": a mecânica vem de outro lugar (progressão de classe/raça em `classData`/`raceData`, tabelas de magia em `spell-rules.ts`/`spell-fx-table.ts`, equipamentos nativos com campos próprios).

---

## 2. Regras de ouro

1. **Sempre dentro do Foundry.** Teste de Node/Vitest não vale como prova de funcionamento da bateria. Ele serve para *travar* uma correção depois que o Foundry mostrou o problema. Se algo só foi visto em código/testes, o relatório diz "comprovado em testes", não "testado".
2. **Os dois papéis.** Todo bloco passa como **Mestre** (GM) e como **jogador** (usuário não-GM, dono do personagem). O que só o Mestre pode fazer (aplicar dano em ficha alheia, aprovar pedidos) é testado como Mestre; o que o jogador faz na própria ficha é testado como jogador.
3. **Corrigir na hora.** Falhou? Reproduzir, achar a causa, corrigir, escrever o teste automático, reinstalar, repetir **no Foundry**. Não acumular "depois eu vejo".
4. **Duas tentativas.** Tentativa = uma mudança de código/dados + novo teste no Foundry. Passou na 1ª ou 2ª → `corrigido`. Não passou → `pendencia` (seção 12) e segue.
5. **Livro manda.** O resultado esperado vem do texto/tabelas em `Livros/` (ou do índice `docs/RULEBOOK.md` quando confirmado). Nunca "de memória", nunca D&D 5e. Regra ambígua → não inventar: vai para pendências marcada `[regra]`.
6. **Pode mexer nos motores.** Lucas autorizou criar, editar e apagar motores, tabelas e telas para chegar ao melhor resultado. Mantém-se: mudança pequena e justificada, teste automático, CHANGELOG, versão sobe, nada de dependência nova sem justificar custo/segurança.
7. **Nunca tocar em dado de jogo de verdade.** Só atores `ZZ-*` (e itens/cenas criados pela bateria com prefixo `ZZ-`). Apagar apenas o que começa com `ZZ-`. Ver seção 13.
8. **Console limpo.** Depois de cada passo relevante, ler o console (`read_console_messages`). Erro novo = falha, mesmo que a tela "pareça" certa.
9. **Nada de "funcionou" sem número.** Cada item registra o valor lido da ficha/chat e o valor esperado.
10. **Honestidade no relatório.** Pulou? Diz que pulou e por quê. Não conseguiu abrir o Foundry? Diz. Nunca marcar `ok` por inferência.

---

## 3. Preparação do ambiente (Etapa 0 — antes de qualquer item)

Fazer uma vez; repetir só o que mudar.

### 3.1 Backups e mundo de teste
- [ ] Backup integral do mundo `dandd-concept-laboratorio` (cópia da pasta `<pasta de dados do Foundry>\Data\worlds\dandd-concept-laboratorio` para `<pasta de dados do Foundry>\Backups\bateria-<data>\`). Verificar que a cópia abre (tamanho/arquivos).
- [x] **Decisão de Lucas (20/12): testar direto no Laboratório** (`dandd-concept-laboratorio`). Por isso a regra do `ZZ-` é absoluta: criar e apagar **somente** atores, itens, cenas e usuários com prefixo `ZZ-` (ou `Bateria-`). O backup acima é obrigatório antes de qualquer escrita em lote.
- [ ] Backup do sistema instalado fica por conta do `scripts/install-system.ps1` (já faz backup integral a cada instalação).
- [ ] Confirmar versão do sistema instalada = versão do repositório (`system.json`/`world.json: systemVersion`) antes de começar e depois de cada instalação.

### 3.2 Subir o Foundry
- Foundry 14.371, aplicativo em `<pasta do Foundry>\Foundry Virtual Tabletop.exe`, dados em `<pasta de dados do Foundry>`, porta 30000.
- Claude inicia o aplicativo em segundo plano (`Start-Process`), guarda o **PID que ele mesmo iniciou** e só encerra esse PID (nunca outros processos do Foundry). Antes de **instalar**, `tasklist | grep -ci foundry` precisa dar 0.
- Navegador do Mestre: **navegador embutido** (`mcp__Claude_Browser__*`) em `http://localhost:30000`. Entrar no mundo de teste como Mestre. Credenciais/chaves **nunca** vão para arquivo nem para o Git; se pedir senha, perguntar a Lucas uma vez.
- Navegador do jogador: segunda sessão com **usuário jogador** diferente. O cookie de sessão é por navegador, então: (a) Mestre no navegador embutido e jogador no **Claude in Chrome** (ou janela anônima), ou (b) alternar o login no mesmo navegador (mais lento, perde estado). Preferir (a). O mundo já tem **Gamemaster** (Mestre) e **Player2** (jogador). Usar Player2 como dono dos atores `ZZ-*` de jogador; se precisar de um segundo jogador, criar `ZZ-Jogador3`. Senhas nunca vão para arquivo; se o Foundry pedir, perguntar a Lucas uma vez.

### 3.3 Harness (a ferramenta que economiza o resto)
Primeiro entregável da bateria. Um arquivo `.local/bateria/harness.js` (fora do Git) colado/injetado via `javascript_tool` no console da página, definindo `window.BAT` com funções pequenas e sem texto de livro:

| Função | Faz |
|---|---|
| `BAT.novo(nome, {raca, classe, nivel, atributos})` | cria ator `ZZ-…` do tipo personagem, soma raça/classe do mundo, define atributos, devolve o ator |
| `BAT.nivel(ator, n)` | sobe/desce até o nível n pelo mesmo caminho do jogador (concessões de habilidade/escolhas incluídas); devolve o que foi concedido |
| `BAT.ficha(ator)` | resumo derivado em JSON curto: nível, PV, BBA, Fort/Ref/Von, CA/toque, deslocamento, perícias, espaços de magia, usos, efeitos ativos |
| `BAT.esperado(classe, n)` | lê a **tabela de progressão da própria classe** (o markdown `## Progressão por nível` da descrição) e devolve BBA/Fort/Ref/Von/habilidades/espaços do nível n |
| `BAT.comparar(a, b)` | diferença entre dois objetos (lista curta, só o que difere) |
| `BAT.usar(ator, "Nome", {escolha, alvo})` | aciona uma habilidade/item pela mesma função da ficha (`useItem`), responde diálogos previsíveis, devolve usos antes/depois e mensagens de chat novas |
| `BAT.atacar(ator, arma, alvo, {acao})` | percorre o fluxo de ataque/dano com dados determinísticos e devolve o resultado |
| `BAT.conjurar(ator, "Magia", {alvos, circulo})` | idem para magias |
| `BAT.dados(seq)` | fixa a sequência dos dados (`CONFIG.Dice.randomUniform`) para resultado repetível; `BAT.dados(null)` volta ao normal |
| `BAT.tempo(segundos)` | avança o relógio do mundo (`game.time.advance`) para testar duração/expiração |
| `BAT.descanso(ator)` | descanso longo pelo mesmo caminho do botão |
| `BAT.limpar()` | apaga **somente** atores/itens/cenas com prefixo `ZZ-` |
| `BAT.erros()` | devolve e zera o que foi para o console como erro/aviso do sistema |

Regras do harness: nunca escreve fora do prefixo `ZZ-`; cada função devolve **objeto pequeno** (nunca a ficha inteira); falhas viram `{ok:false, motivo}` em vez de exceção. Se uma função faltar durante a bateria, criar na hora e anexar ao arquivo.

### 3.4 Estado inicial a registrar em `docs/bateria/PROGRESSO.md`
Versão do sistema, data, commit, mundo usado, usuários de teste, se o harness está pronto, resultado de `npm run check`.

---

## 4. Ciclo de correção e reinstalação

```
falha vista no Foundry
  → reproduzir com o harness (comando mínimo)
  → localizar: tabela (.local/aut/tbl-*.txt) | motor (src/engine) | adaptador (src/foundry) | tela (templates/src/applications) | dado do mundo
  → corrigir + teste automático (tests/*.mjs) + `npm run check`
  → versão +0.0.1, CHANGELOG, `npm run build`
  → fechar Foundry (só o PID da bateria) → scripts/install-system.ps1 (com backup) → abrir Foundry → reentrar no mundo
  → refazer o teste que falhou (tentativa registrada)
```

Política de reinstalação (para não perder tempo reiniciando a cada pequena coisa):
- **Bloqueante** (impede o resto do bloco, erro de carga, ficha não abre): corrigir e reinstalar na hora.
- **Não bloqueante**: registrar a falha, **continuar o bloco**, juntar as correções e reinstalar **uma vez no fim do bloco** (ou a cada ~10 falhas). A tentativa conta quando o reteste acontece.
- Mudança **só de dado do mundo** (itens no Foundry) não exige reinstalar o sistema; mudança em `src/`, `templates/`, `lang/` ou na tabela de automação exige.
- Depois de cada reinstalação: smoke rápido (abrir 1 ator de cada tipo, 1 item, 1 magia) e conferir `systemVersion`.
- **Commit local por bloco** (nunca push): `git add -A docs src tests CHANGELOG.md STATUS.md package.json package-lock.json system.json lang templates` e mensagem `fix(BAT-<bloco>): …` com o trailer de coautoria do projeto. O commit retorna código 255 por causa de um aviso de CRLF; conferir com `git log --oneline | head -1`.

---

## 5. Como economizar tempo e tokens

1. **Dados, não telas.** Ler a ficha pelo `BAT.ficha()` (JSON de poucas linhas) em vez de `screenshot`. `get_page_text`/`read_page` só quando precisar ver texto da tela. **Screenshot apenas para: falha visual, layout novo, ou prova de uma tela nova** (a caixa de durabilidade, o pedido de aceite, etc.).
2. **Lotes de ações.** Usar `browser_batch` para encadear cliques/entradas previsíveis; usar `javascript_tool` para rodar sequências inteiras (criar ator → subir 20 níveis → ler 20 fichas) **numa chamada só**.
3. **Esperado calculado, não digitado.** Para classes/raças, o harness lê a tabela do livro **que já está na descrição do item** e compara por programa. Para equipamento, compara dado/crítico/CA do item com o campo estruturado. Para magias, compara dano/CD/área do texto estruturado com o card de chat. Menos digitação, menos erro.
4. **Teste por amostra + varredura.** Dois níveis por item:
   - **Varredura automática** (barata, todos os itens): cria o item num ator `ZZ-*`, confere que não há erro no console, que os efeitos passivos aparecem em `itemEffects`, que usos/menus carregam, que a ficha abre. Uma chamada percorre dezenas de itens e devolve só as exceções.
   - **Teste profundo** (caro, só onde há mecânica de verdade): usar a habilidade, atacar, conjurar, avançar tempo, descansar.
5. **Agrupar por mecânica**, não por nome. Itens da mesma família (ex.: os 4 «Rajada de Flechas», os 6 círculos de «Habilidade Arcana», as 20 condições de «Estado») usam **o mesmo roteiro com parâmetros diferentes**. Registrar um roteiro e variar.
6. **Dados determinísticos.** `BAT.dados([...])` torna dano/ataque previsível; sem isso, cada conferência exige ler o rolado e recalcular.
7. **Não reler o que já passou.** O livro-razão manda: `node scripts/bateria-ledger.mjs --next <Bloco> 25` mostra só os próximos itens pendentes. Nunca reabrir lista inteira.
8. **Saída curta.** Mensagens do harness com no máximo 1 linha por item (`ok` não precisa de explicação; falha leva valor lido × esperado).
9. **Retomável.** Atualizar `docs/bateria/PROGRESSO.md` a cada bloco e o livro-razão a cada lote de itens (comando `--set`, ou o harness escreve um JSON e um comando aplica em massa). Se a sessão acabar, a seguinte começa do livro-razão, sem refazer.
10. **Sessões por bloco.** Um bloco por sessão (ou parte de um bloco grande). Para Talentos e Magias, dividir por **grupo** (talentos de combate, magias de dano, etc.).
11. **Pesquisar só o necessário.** Para achar a regra: `node .local/aut/desc.cjs "Nome"` (trunca em 1400 caracteres) ou ler `.local/aut/world-items.json` com `node` e imprimir só o trecho. Nunca despejar o livro inteiro no contexto.
12. **Subagentes só se Lucas pedir.** O padrão é trabalhar na sessão principal com o harness.

---

## 6. Ordem das tabelas (blocos)

A ordem segue as **dependências**: o que alimenta tudo vem primeiro.

| Bloco | Pasta(s) | Por que nesta posição | Itens | Teste principal |
|---|---|---|---:|---|
| **B0** | — | Sem isso nada é confiável | — | ambiente, harness, smoke de carga |
| **B1** | Regras + Personagem | Fórmulas-base (atributos, perícias, resistências, CA, PV, BBA, condições, tipos de bônus, carga) e referências usadas por todo o resto | 83 + 167 | derivados e condições |
| **B2** | Raças | Entram em todo personagem: atributos, tamanho, deslocamento, sentidos, talentos raciais concedidos | 43 | criação com cada raça |
| **B3** | Classes (+ **Habilidades de classe**) | Progressão 1→20 e as habilidades que cada nível concede; é o maior risco | 42 (+ ~555) | subir 1→20 por classe |
| **B4** | Equipamento | Armas, armaduras, escudos, ferramentas, consumíveis: entram em ataque/CA/carga | 269 | ataque, defesa, uso, peso |
| **B5** | Itens mágicos | Dependem de B4 e de B1 (tipos de bônus, empilhamento) | 672 | efeitos, usos, cargas, refinamento |
| **B6** | Talentos | Dependem de classe, arma e magia; são a maior pasta | 1127 | por grupo (classe, geral, racial, combate, metamagia, perícia, 1º nível, cooperativo) |
| **B7** | Magias | Dependem de classe (espaços), talentos (metamagia) e B1 (condições) | 944 | por tipo de efeito |
| **B8** | Perigos | Independentes, mas usam dano/condições | 45 | aplicação de efeitos |
| **B8b** | Invocações | Modelos usados pelas magias/habilidades de invocar; dependem de B3/B7 | 46 | criar token, ficha, duração |
| **B9** | Interações cruzadas | Só depois que cada peça passou sozinha | matriz (seção 9) | combinações |
| **B10** | Multiusuário/permissões | Fluxos entre jogadores e Mestre (pedidos, aceite, desfazer) | roteiro | dois navegadores |
| **B11** | Regressão final + desempenho | Garante que as correções não quebraram o que já passou | todos | re-varredura e `npm run check` |

Notas da ordem:
- **Habilidades** (as 606 «feature») não ganham bloco próprio no começo: são testadas **junto da classe/raça que as concede** (B3/B2). As que sobrarem (concedidas por talento/item) são varridas ao fim de B3.
- **Talentos** de classe/raça já testados via B2/B3 contam como feitos; B6 cobre os demais e a **interação** com o que concedem.
- Se Lucas preferir outra ordem (por exemplo, jogar uma sessão real logo depois de B3), mudar aqui e no `PROGRESSO.md`.

---

## 7. Método por bloco

Cada bloco tem: **preparo**, **roteiro**, **o que conferir**, **critério de saída**. Todos os blocos repetem a rotina de papéis (seção 8) e o console limpo.

### B0 — Ambiente e smoke
- Foundry sobe, mundo carrega, sistema na versão certa, **0 erro** no console ao carregar.
- Criar um ator de cada tipo (personagem, criatura) e abrir; criar um item de cada categoria e abrir; abrir cada aba da ficha.
- `BAT.limpar()` funciona e só apaga `ZZ-*`.
- Harness testado com 1 personagem simples.
- **Saída:** ambiente anotado em `PROGRESSO.md`.

### B1 — Regras e Personagem (fundações)
- **Atributos → modificadores**; atributo base × bônus por tipo; **tipos de bônus** (mesmo tipo não soma; sem tipo = **sorte**, dano sem tipo = **concussivo**, ADR de padrões); penalidades; cap de Destreza por armadura.
- **Perícias:** graduações, atributo-chave, classe × fora de classe, bônus de itens, penalidade de armadura; limiares (docs/AUT-3).
- **Resistências, CA, CA de toque, BBA, iniciativa, deslocamento, carga** (docs/ARCHITECTURE/RULEBOOK).
- **PV:** dado de vida, Constituição, regra do 1º nível (ADR-071), descanso longo = só mod. de Constituição (ADR-072), PV temporários (linhas por fonte), morte/inconsciência.
- **Condições** (as 39 referências «condição»): aplicar cada uma e conferir as linhas de efeito e a nota; remover; combinar duas (ex.: agarrado + caído).
- **Propriedades de arma/itens** (45 referências «propriedade»): existem, abrem, são referenciadas pelos itens certos.
- **Personagem:** divindades, domínios, antecedentes, habilidades de referência, benefícios de equipe: smoke + conferir o que concedem quando escolhidos (domínio → habilidades; antecedente → bônus).
- **Saída:** tabela de fórmulas aprovada; qualquer divergência já corrigida ou em pendências.

### B2 — Raças (43)
Para cada raça: criar `ZZ-<Raça>` com atributos neutros e nível 1.
- Ajustes de atributo, **tamanho** (e efeitos: CA, ataque, dano por tamanho, carga), deslocamento (e tipos), sentidos, idiomas, perícias raciais.
- Habilidades/talentos raciais **concedidos** (conferir lista × livro), com usos e efeitos funcionando (usar cada habilidade racial).
- **Alteração de tamanho** (Forma Selvagem, magias): troca automática de categoria e efeitos.
- Raça com **escolha** (linhagem, elemento, etc.): cada opção.
- **Saída:** 43 raças `ok/corrigido/pendência`; habilidades raciais varridas.

### B3 — Classes (42) + Habilidades de classe (o maior bloco)
Para **cada classe**, criar `ZZ-<Classe>` e **subir do nível 1 ao 20 passo a passo** (não pular níveis), a cada nível:
1. **Tabela:** BBA, Fort, Ref, Von **iguais** à tabela do livro (`BAT.esperado`).
2. **PV:** dado de vida e Con; PV máximo = esperado (fórmula e ADR-071/072).
3. **Perícias:** pontos por nível, perícias de classe.
4. **Habilidades concedidas** no nível: lista = tabela; cada uma aparece na ficha; usos/dia corretos (`mod:xxx`, nível, grad.); **valores `{valor}`/`{dado}`** da tabela (ex.: dado de duelo, dado de canção) **mudam com o nível**.
5. **Espaços de magia / magias conhecidas / preparadas** (conjuradores), CD base, lista de tradição.
6. **Escolhas** que a classe pede (domínio, totem, juramento, patrono, estilo, essência…): fazer **cada opção** pelo menos uma vez; confirmar que a escolha entra na ficha e dá o que o livro diz; confirmar que não dá para escolher duas vezes quando o livro proíbe.
7. **Usar cada habilidade ativa** (com os dados determinísticos): gasto de uso, efeito, duração, expiração, recuperação por descanso/combate/hora.
8. **Descer de nível** (obrigatório, decisão de Lucas): as concessões voltam atrás sem sobras (habilidades, usos, espaços de magia, PV, escolhas); descer e subir de novo dá o mesmo resultado.
9. **Nível 20:** conferir o fim da tabela e que nível 21 é bloqueado.
Atenção especial: classes com **motores próprios** (Forma Selvagem, Canalizar Fé, Poderes Psiônicos, canções do Bardo, estandartes, rajadas, domínios, totens, pactos, invocações, estados de combate).
- **Multiclasse:** fora do escopo (decisão de Lucas). Não testar.
- **Saída:** 42 × 20 níveis conferidos por programa; relatório curto por classe (linha única: ok / divergências).

### B4 — Equipamento (269 no escopo)
Por tipo:
- **Armas (92):** dado M/G por tamanho do usuário, crítico (margem e multiplicador), tipo de dano, alcance/arremesso, empunhadura (uma/duas mãos), atributo de ataque/dano, proficiência (simples/marcial/exótica), ataque total, investida, duas armas, Ataque Poderoso, golpes extras. Rodar o fluxo completo de ataque → confirmação de crítico → dano → aplicação → desfazer.
- **Armaduras (45) e escudos (43):** bônus de CA, Des máx., penalidade de armadura, falha de magia, deslocamento, proficiência, peso/carga; empilhamento (um escudo, uma armadura).
- **Consumíveis (119):** usar, quantidade cai, efeito aplicado (cura, buff com duração, remover condição), item sem estoque bloqueia.
- **Ferramentas (9), outros (78):** peso/carga, bônus de perícia quando aplicável, uso.
- **Durabilidade (novo, 0.52.2):** PV/dureza do objeto, dano por golpe (com dureza) e por magia (exato), conserto, destruição; Ajustes Mecânicos.
- **Carga:** somar pesos, faixa leve/média/pesada e seus efeitos.
- **Saída:** todos os tipos com roteiro executado e a varredura passando.

### B5 — Itens mágicos (672)
- **Refinamento/aprimoramento:** bônus de ataque/dano/CA; **vincular/equipar** (ligado × desligado, espaço de corpo ocupado: dois itens no mesmo espaço).
- **Efeitos passivos** (68): aparecem em `itemEffects`, **empilhamento por tipo** (dois bônus do mesmo tipo não somam; tipos diferentes somam), condicionais (99): aparecem como opção no diálogo de ataque/magia e gastam usos quando devem.
- **Usos/cargas** (≈190 com `usos`): gasto, recarga por dia/combate/hora/semana, `carga` sem recarga automática; item sem usos bloqueia.
- **Habilidades ativas** (≈120 com menu/uso): cada entrada do menu.
- **Armas mágicas:** propriedades especiais (flamejante, etc.) viram dano extra/condição.
- **Magia em item** (varinhas, pergaminhos, `cast`): nível mínimo da magia, sem gasto de espaço, CD.
- **Itens sem linha de automação** (≈284): são texto/mundanos? Conferir se realmente não têm número; se tiverem e faltar motor → corrigir (é achado, não ok).
- **Saída:** varredura em lote + profundo nos usáveis.

### B6 — Talentos (1127 no escopo)
Dividir por **grupo** e por **tipo de mecânica** (coluna `mecanica` do livro-razão):

| Tipo | Como testar |
|---|---|
| `passivo` (≈254) | adicionar ao ator → números esperados na ficha (varredura automática compara `itemEffects` com o que a linha declara) |
| `condicional` (≈360) | aparece como opção no diálogo certo; **marcada** altera o resultado, **desmarcada** não; gasta uso se tiver |
| `usos`/`habilidade` (≈180) | usar, gastar, recarregar; menus; duração/expiração; efeito em aliados (`all`) com alvo marcado |
| `escolha` | cada opção |
| `arma` | no fluxo de ataque (dobrar dados, brutal, margem, etc.) |
| `nota`/`sem-linha` | conferir se **de fato** não tem número; se tiver, é achado |
- **Pré-requisitos:** só informam (decisão de Lucas): conferir que o aviso aparece quando o personagem não cumpre; não bloquear.
- **Metamagia (74):** cada uma na janela de conjuração; ajuste de nível, combinação (Maximizar/Potencializar/Intensificar não combinam), **Magia Perfeita**, **Ritual Sombrio**, Metamagia Nobre.
- **Talentos raciais (270):** só valem para a raça; conferir.
- **Combate (174)** e **cooperativos (18)**: com 2 personagens, flanquear, ordem de turno.
- **Saída:** por grupo; talentos que dependem de outro item são retestados em B9.

### B7 — Magias (944 no escopo)
Roteiro base (um caster `ZZ-Mago`/`ZZ-Clérigo`/`ZZ-Druida`/`ZZ-Bruxo` por tradição, nível alto, e alvos `ZZ-Alvo` com defesas diferentes):
- **Varredura de todas as 944:** conjurar cada magia contra o alvo padrão com dados fixos; esperar: sem erro, card de chat criado, círculo/tradição corretos, espaço gasto (ou preparado marcado), dano/cura/efeito do card = o do texto estruturado. Devolver só as exceções.
- **Por tipo** (profundo em amostra representativa **e** em todos os casos especiais):
  - **Dano** (123 com dados): ataque de toque (corpo a corpo/à distância) × teste de resistência (metade/anula) × área; crítico; evasão/evasão aprimorada; RM e penetração; redução de dano de magia; imunidade/vulnerabilidade/resistência por tipo; dano em objeto (novo).
  - **Cura:** quantidade, alvos máximos, PV máx., morto-vivo, estamina.
  - **Buff/efeito** (linhas `spell-fx`): aplica, **duração** (avançar o relógio), **expira**, empilha, dissipar (`dispel`), concentração (uma por vez; Conjuração Livre).
  - **Condições:** aplica e remove a condição certa.
  - **Invocação:** modelo criado, token no mapa, ficha lida do livro, duração, "nunca dois do mesmo tipo", talentos de zumbi.
  - **Utilidade/manual:** só garantir que a nota/ lembrete aparece (não são interpretativos?). Se a magia deveria ter automação e não tem, é achado.
- **Mecânicas de conjuração:** nível mínimo × nível de conjurador, espaço de círculo maior, preparação (preparar, gastar, recuperar), falha por armadura, conjuração defensiva (Concentração), metamagia, varinha/pergaminho (nível mínimo), Habilidade Arcana/Divina/Sombria, Espaços extras (talentos).
- **Saída:** varredura 944/944 + roteiros profundos por tipo; lista de magias com dano que divergem do livro.

### B8 — Perigos (45)
Aplicar cada perigo (armadilha/ambiental/doença etc.): CD, tipo de entrega, dano, condição resultante, teste de resistência; quando o sistema só mostra a ficha, registrar `pulado` com motivo (não é automatizado por desenho).

### B8b — Invocações (46 modelos)
Para cada modelo (Animal Mágico I–IX, Celestial, Zumbis, elementais, etc.): invocar pelo item/magia que o usa e conferir **ficha criada = bloco de estatísticas do livro** (PV, CA, BBA, ataques, deslocamento, tamanho), token no mapa, dono/controle do jogador, duração e remoção, limite de duplicatas, e que o modelo original **não** é alterado. Modelos com dois exemplares de mesmo nome (ex.: Animal Mágico — Convocar Aliado da Natureza II) são conferidos quanto a diferenças.

### B9 — Interações cruzadas
Matriz mínima (seção 9). Cada célula é um mini-roteiro de 2–4 passos com o harness.

### B10 — Multiusuário e permissões
Dois navegadores (Mestre + jogador A + jogador B quando necessário). Ver seção 8 (papéis) e 9 (matriz de fluxos).

### B11 — Regressão e desempenho
- Reexecutar as **varreduras automáticas** de todos os blocos (rápidas) depois da última correção.
- `npm run check` completo.
- Desempenho: abrir ficha com 200 itens, subir nível 20, varredura de 944 magias: sem travar nem estourar tempo razoável; sem vazamento visível de memória; console limpo.
- Converter **todo bug encontrado** em teste automático permanente (se ainda não houver).

---

## 8. Mestre × Jogador (checklists)

**Como Mestre (GM):**
- Cria/edita itens do mundo; edita qualquer ficha; aplica dano/cura em qualquer ator; desfaz operações; recebe e responde pedidos.
- Vê informação oculta (tokens ocultos, notas do Mestre); aplica magia em ficha de jogador; avança o relógio.
- **Nunca** "ganha" permissão para o jogador por acidente (ADR-037/041): conferir que nenhuma ação do Mestre altera a propriedade das fichas.

**Como jogador (dono da ficha):**
- Edita **só** a própria ficha; usa habilidades; ataca; conjura; descansa; sobe de nível; escolhe opções.
- **Não consegue**: editar ficha alheia, aplicar dano em ficha alheia sem pedido, ver informação oculta do Mestre, mudar permissões, apagar item de outro.
- Pedidos que dependem de outro dono (Partilhar a Carne, Ajustes Mecânicos) chegam por **mensagem privada** ao dono certo e só se concretizam com o aceite dele.

**Como jogador não-dono (observador/limitado):** ver o que a permissão dá; botões de escrita desabilitados; nenhuma operação muda dado.

Cada bloco registra, no mínimo, **uma passada em cada papel** nos itens `habilidade/usos/condicional/escolha` (os que têm interação). Para itens só passivos, basta o papel que cria o ator (Mestre) mais **uma** conferência do jogador de que a ficha mostra os mesmos números.

---

## 9. Matriz de interações (B9)

Cada linha: combinar A + B e conferir o resultado numérico e o texto no chat.

| Área | Combinações a testar |
|---|---|
| **Bônus** | mesmo tipo (não soma) × tipos diferentes (soma) × sem tipo (= sorte) × penalidades (sempre somam) × cap |
| **Tamanho** | Forma Selvagem (+1 categoria) + arma G + armadura/escudo + carga + alcance; Raça Grande + talento de arma |
| **Armas** | arma G × tamanho; dobrar dados × crítico × Ataque Brutal Aprimorado/Poderoso; margem de crítico + multiplicador; Golpes extras (Haste, Finalização) + Ataque Total |
| **Defesa** | CA + escudo + armadura natural + Ataque Incisivo (ignora armadura); RD + ignorar RD; resistência/imunidade/vulnerabilidade por tipo; Dom Celestial; Santíssimo Sacramento |
| **Magia × talento** | metamagia + magia de dano/cura/efeito; Ritual Sombrio + Prolongar; Magia Perfeita + 2 metamagias; Múltiplo de 5; Recuperação de Vida Matemática; Mente Inabalável; Espaços extras (Despertar Sangue Mágico) + Recurso Final |
| **Magia × item** | cajado/varinha com magia; bônus de item de CD/dano; item que dá espaço |
| **Concentração** | duas concentrações (Conjuração Livre); dano que exige teste; magia dissipada |
| **Duração** | efeito de habilidade + efeito de magia + condição; expiração em ordem; descanso longo (só mod. Con; Hibernar ×2); recuperação de usos por período |
| **Invocação** | Animar os Mortos + 3 talentos; Materializar Guia + Proteção do Guia; Invocar Totem; limites de duplicata |
| **Objetos** | Ajustes Mecânicos + arma corpo a corpo; dano de magia no objeto; destruição; expiração do ajuste |
| **Condições** | agarrado + caído + atordoado; condição + habilidade que cura condição; Formidável Língua + escapar |
| **Progressão** | subir nível com talento que dá `{n:}`/ladder (Saúde de um Urso); concessões duplicadas; remover item que concede |
| **Escolhas** | item com escolha + fórmula dependente (Essência Primal, Domínio, Juramento); trocar escolha onde for permitido |
| **Multiusuário** | Partilhar a Carne; Ajustes Mecânicos em ficha de outro jogador; Leal Além da Morte/Religar Espírito em aliado; desfazer dano de outro |

---

## 10. Registro, evidências e resultado

### 10.1 Livro-razão (por item)
Gerado por `node scripts/bateria-ledger.mjs` em `.local/bateria/ledger.json` (fora do Git, preserva o que já foi marcado). Campos: `nome`, `categoria`, `pasta`, `grupo`, `mecanica`, `status`, `tentativas`, `nota`, `quando`.

Estados: `pendente` → `ok` | `corrigido` (passou na 1ª ou 2ª tentativa depois de correção) | `pendencia` (falhou 2×) | `pulado` (fora do escopo ou só smoke, sempre com motivo).

Comandos úteis:
```powershell
node scripts/bateria-ledger.mjs --report                      # contagens → docs/bateria/RESUMO.md
node scripts/bateria-ledger.mjs --next Talentos 25            # próximos 25 pendentes do bloco
node scripts/bateria-ledger.mjs --set "feat|Ataque Incisivo" corrigido 1 "ignora-armadura na CA"
```

### 10.2 O que registrar por item (mínimo)
`status` + (se não `ok` direto) uma nota de **uma linha**: valor lido × esperado, ou a causa da correção. Nada de transcrição de chat.

### 10.3 Evidências
- **Sempre:** o resultado do harness (JSON curto) no diário do bloco.
- **Falha ou tela nova:** 1 screenshot (por falha) salvo em `.local/bateria/evidencias/` (fora do Git); citar o nome do arquivo na nota.
- **Console:** erro novo = anexar a primeira linha do erro à nota.

### 10.4 Relato ao Lucas durante o trabalho
Ao fim de cada bloco: contagens (`ok/corrigido/pendência/pulado`), correções feitas (1 linha cada), versão instalada, commit, e o próximo bloco. Sem perguntas "posso continuar?": a bateria segue sozinha, conforme o workflow ininterrupto autorizado.

---

## 11. Critérios para dizer "passou"

Um item só é `ok` quando **todos** valem:
1. Abre sem erro no console; renderiza a ficha/descrição.
2. Os **números** que ele muda na ficha conferem com o livro (ou com o que a linha de automação declara e o livro confirma).
3. Se tem **uso**: gasta o certo, bloqueia quando acaba, recarrega no período certo.
4. Se tem **duração**: aparece na lista de efeitos, expira no tempo certo e some sem deixar resto.
5. Se tem **escolha**: todas as opções funcionam; a escolha persiste ao reabrir o mundo.
6. Se tem **alvo/aliado**: funciona com alvo marcado, sem alvo (vale para si, quando o texto manda) e com alvo inválido (aviso claro).
7. Funciona **como Mestre e como jogador** (quando houver interação).
8. **Persiste**: fechar e reabrir a ficha/recarregar o mundo mantém o estado (flags, usos, efeitos).
9. **Desfaz/limpa**: remover o item, descansar, acabar o efeito deixa a ficha como era.
10. **Mensagem no chat** (quando existir) legível em PT-BR e com o número certo.

Item **sem mecânica numérica** (só texto): critério 1 apenas, anotado como "smoke".

---

## 12. Protocolo de falha e `PENDENCIAS-BATERIA-DE-TESTES.md`

1. **Tentativa 1:** causa provável → correção mínima → teste automático → reinstalar (conforme seção 4) → reteste no Foundry.
2. **Tentativa 2:** se falhou de novo, **reler o texto do livro** e a linha de automação do zero (muitas vezes a regra foi lida errada), tentar outra abordagem, reteste.
3. **Falhou duas vezes:** não insistir. Gravar a pendência (modelo em `PENDENCIAS-BATERIA-DE-TESTES.md`) com: item, bloco, papel, passos para reproduzir, esperado × obtido, tentativas feitas (o que mudou em cada uma), hipótese da causa, arquivos envolvidos, impacto (quem é afetado), e se é `[bug]`, `[regra]` (livro ambíguo/falta dado), `[motor]` (precisa de motor grande) ou `[ui]`. Marcar `pendencia` no livro-razão e **seguir**.
4. **Não é pendência (resolver na hora):** erro de digitação em tabela, valor errado, teste esquecido, ficha sem atualizar: isso é correção de 1 tentativa.
5. **Regra ambígua:** não conta tentativa; vai direto para pendências `[regra]` com a pergunta objetiva para Lucas.
6. **Efeito colateral:** se uma correção quebrar um item que já passou, o item volta a `pendente` e é retestado **antes** de seguir; a correção só fica se não regredir.
7. **Fim:** Lucas avalia só o arquivo de pendências, decide item a item (corrigir depois, aceitar o limite, mudar a regra).

---

## 13. Segurança e limites

- **Sem push**, sem publicar compêndio, sem migrar campanhas. Commits só locais.
- **Dados de usuário:** nunca alterar atores/itens/cenas que não sejam `ZZ-*` (ou do mundo de teste). Itens do mundo de teste podem ser editados quando for preciso consertar dado (ex.: item com campo errado), mas **registrar a alteração** (o que, por quê) e, se o item existe no mundo real do Lucas, avisar no relatório para replicar.
- **Instalar:** só com Foundry fechado + backup (o script já exige `-FoundryClosed` e faz o backup). Encerrar **apenas** o processo iniciado pela bateria.
- **Segredos:** senha/chave nunca em arquivo, comando versionado ou resposta. Usuários de teste usam senha de teste só no mundo de teste.
- **Livros:** não colar trecho de livro em documento do Git (nomes e contagens podem; texto não). Pendências e ledger usam nomes e descrições curtas **próprias**.
- **Dependências:** novas só com justificativa de custo/segurança no CHANGELOG.
- **Parar e avisar** se: um backup falhar, o mundo de teste não abrir, o instalador reportar hash divergente, ou uma correção exigir apagar dado que não seja `ZZ-`.

---

## 14. Retomada entre sessões (limite de contexto)

- `docs/bateria/PROGRESSO.md`: bloco atual, último item concluído, versão/commit, correções pendentes de reinstalação, decisões tomadas (com data), dúvidas para Lucas. Atualizar **ao fim de cada lote**, não só do bloco.
- Livro-razão em `.local/bateria/ledger.json` é a verdade por item.
- Cada correção → CHANGELOG + commit; assim qualquer sessão reconstrói o estado com `git log` e o ledger.
- Primeira ação de uma sessão nova: ler `STATUS.md`, `PROGRESSO.md`, rodar `--report`, conferir a versão instalada, abrir o Foundry.
- Para não estourar o contexto: não despejar listas grandes; usar `--next` e arquivos.

---

## 15. Conclusão e relatório final

A bateria termina quando: todos os blocos B0–B11 estão `concluídos`; todo item do escopo tem estado final; `npm run check` verde; console limpo na varredura final; pendências escritas.

**Relatório final** (arquivo `docs/bateria/RELATORIO-FINAL.md` + resumo no chat):
1. Contagens por pasta e por estado (`--report`).
2. Lista de **correções** feitas (item → causa → solução), agrupadas por motor.
3. **Pendências** (resumo; o detalhe está no arquivo próprio) com o que precisa de decisão de Lucas.
4. **Cobertura real**: o que foi testado como Mestre, como jogador, e em dois navegadores; o que ficou só em varredura; o que foi pulado e por quê.
5. **Limites conhecidos** do sistema descobertos.
6. Novos **testes automáticos** acrescentados à suíte.
7. Versão final instalada, commit, e `Beep` (`[console]::Beep(880,250); [console]::Beep(1175,250); [console]::Beep(1568,500)`).
8. Honestidade: "testado no Foundry real" só para o que de fato foi.

---

## 16. Recomendações extras (decisões e boas práticas)

**Decisões de Lucas:**
Respondidas por Lucas em 20/12/2026: (1) testar direto no Laboratório, só `ZZ-*`; (2) multiclasse fora do escopo; (3) pré-requisitos de talento só informam; (4) descer de nível deve funcionar; (5) Claude in Chrome liberado como jogador; (6) ordem dos blocos aceita; (7) nomes repetidos são habilidades de classe, uma cópia por classe.

**Boas práticas:**
- **Semente de dados fixa** para tudo que for numérico; só usar dados reais nos testes de "sem erro".
- **Teste de propriedade** onde der (ex.: para qualquer classe/nível, BBA derivado = BBA da tabela): vale mais que 20 testes manuais.
- **Famílias de itens:** testar uma instância profunda + varredura das demais com a mesma assinatura.
- **Reprodutibilidade:** cada falha vira comando do harness reproduzível em 1 linha (entra na pendência).
- **Não otimizar visual** nesta fase (ADR-038): só funcionalidade e clareza de mensagem.
- **Acessibilidade e idioma:** textos novos em PT-BR e chaves de `lang/` estáveis.
- **Backups curtos** antes de blocos com muita escrita (classes/itens em lote).
- **Rotina de higiene:** no fim de cada bloco, `BAT.limpar()` e conferir que não sobrou `ZZ-*` nem item órfão; no fim da bateria, o mundo de teste fica como estava ou é descartado.
- **Observar o relógio do mundo:** testes de duração mexem em `game.time`; restaurar no fim do bloco para não confundir os seguintes.
- **Cenas:** criar uma cena `ZZ-Arena` com grade, 1 token por ator de teste, para ataque/área/flanquear/invocação.
- **Medir:** anotar tempo e custo por bloco para ajustar a estimativa dos seguintes.
- **Parada limpa:** se houver falha sistêmica (muitos itens com o mesmo erro), **parar de testar itens** e consertar a causa raiz antes de continuar (evita dezenas de falhas repetidas).

---

## Apêndice A — Modelo de caso de teste (usar para cada família)

```
Família:     <nome>            Bloco: B<n>        Papéis: Mestre / Jogador
Itens:       <lista ou filtro do livro-razão>
Preparo:     ator ZZ-<...> nível <n>, atributos <...>, itens <...>, alvo ZZ-Alvo (<defesas>)
Dados:       BAT.dados([...])            Relógio: <inicial>
Passos:      1) ... 2) ... 3) ...
Esperado:    <números do livro, com página/tabela quando houver>
Obtido:      <preenchido pelo harness>
Resultado:   ok | corrigido(t) | pendencia
Nota:        <1 linha>
```

## Apêndice B — Modelo de pendência
(ver `PENDENCIAS-BATERIA-DE-TESTES.md`)

## Apêndice C — Esqueleto do diário (`docs/bateria/PROGRESSO.md`)
(ver o arquivo; é atualizado ao fim de cada lote)

## Apêndice D — Verificação automática de progressão (ideia do harness)
Para cada classe: ler a tabela `## Progressão por nível` da descrição (linhas `| Nº | BBA | Fort. | Ref. | Vont. | Habilidades |`), montar `esperado[n]`; subir o ator nível a nível; comparar `BBA/Fort/Ref/Von` derivados e a **lista de habilidades** (nomes entre `@ficha[...]{Nome}`) com as concedidas; diferença → falha com nível e campo. Isso cobre 42 classes × 20 níveis numa varredura.
