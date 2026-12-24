# F3 — Roteiro de teste real (GM + jogador)

> **Atualizado para a 0.4.0:** o ataque agora rola só o acerto; o dano sai pelo botão **Dano** do cartão, e o crítico pelo botão **Confirmar crítico**. Onde o roteiro diz "atacar e ver o dano", clique também no botão Dano. O Mestre vê a CA no cartão; o jogador não.

Quem faz: Lucas (humano) com Claude preparando. **Nada abaixo foi executado no Foundry real ainda.**

## Antes (Claude faz, com você presente)
1. Você **fecha o Foundry** e confirma.
2. Claude faz backup verificado da pasta `dnd-concept` instalada e roda o instalador com `-FoundryClosed` (versão 0.3.0, 8 arquivos conferidos por SHA-256).
3. Você abre o mundo **de laboratório** e entra como Mestre; abra uma segunda janela/navegador como **Player2** (Owner do atacante).

## Preparar dados (automático)
1. No Foundry, como Mestre, crie um macro tipo **Script** e cole o conteúdo de `macros/f3-test-kit-create.js` (qualquer editor de texto abre). Execute.
2. Escolha qual jogador será dono do **Aldo Teste** (ou ninguém) e confirme. O macro só roda no mundo de laboratório, só cria (nunca altera o que existe) e marca tudo como "kit de teste".
3. Para apagar o kit depois: macro com `macros/f3-test-kit-remove.js` (apaga só o que tem a marca; mostra a lista e pede confirmação).

**O que o kit cria** (valores de TESTE, não regra oficial; todos começam com PV/Estamina cheios):
| Ator | Papel | Destaques |
|---|---|---|
| Aldo Teste (jogador) | atacante | PV 50, CA 18, Ataque Extra 1; armas: Espada Longa (1d8+3, ameaça 19), Adaga (1d4+1, Destreza), Tocha Flamejante (fogo, elemental), Maça Devastadora (4d12+40, para dano maciço) |
| Orc Teste | alvo comum / atacante do Mestre | PV 36, CA 13; Machado 1d12+3 ×3 |
| Golem de Pedra Teste | defesas | PV 96, CA 13, grande; imune a crítico, RD 5 (exceto adamantina), imune a veneno, vulnerável a sônico, resiste fogo 5 |
| Rato Frágil Teste | morte rápida | PV 4, pequeno |
| Boneco de Treino Teste | dano maciço / combate longo | PV 300, CA 10 |
Cena **F3 — Arena de Testes** (sem visão de token): um token vinculado por ator mais um token **não vinculado** do Orc.

**Mapa dos casos:** 1–3 Aldo×Orc; 4 Ataque total (Espada); 5 investida; 6 PV temporário no Orc; 7–8 desfazer; 9 token não vinculado; 10 Mestre ausente; 11 informação oculta; 12 recarregar; 13 Maça Devastadora no Boneco (dano maciço: limiar 50+10=60); 14 apague as faces da arma de um item. Extras: Tocha no Golem (resistência), Espada no Golem (RD e crítico imune), Adaga no Rato (morte), Orc atacando o Aldo (Mestre executa; PV do jogador).

## Casos (marque ✔/✘ e anote o que viu)
| # | Ação | Esperado |
|---|---|---|
| 1 | Player2: Aldo → Atacar → marcar Orc (T) → Ataque | GM recebe pedido de aprovação; ao aprovar, cartão público com d20/acerto/dano, sem CA nem PV |
| 2 | GM: ver sussurro de detalhe | mostra CA, PV antes → depois; PV do Orc na ficha bate |
| 3 | Repetir até obter crítico/erro/acerto/erro comuns | resultado coerente com margem 19, 1 natural sempre erra |
| 4 | Ataque total com Ataque Extra 1 | 2 ataques; para se o alvo morrer |
| 5 | Investida | 1 ataque, +2 no ataque, brutal/crítico ×3 conforme regra |
| 6 | Conceder PV temporário ao Orc e atacar | PV temporário absorve primeiro |
| 7 | Painel de combate → Desfazer o último ataque | PV volta; entrada marcada como compensada; segundo desfazer recusado |
| 8 | Mudar o PV do Orc à mão e Desfazer | pergunta se devolve só PV real (delta) |
| 9 | Atacar token não vinculado | rola, mas PV não muda ("alvo não vinculado") |
| 10 | Mestre desconectado, Player2 ataca | aviso "ataque ficou pendente"; ao voltar, aparece em "Intenções pendentes" |
| 11 | Player2 abre o console e lê `game.settings.get("dnd-concept","combatOps")` | não deve existir; jogador não vê o registro nem PV do Orc |
| 12 | Recarregar a página do Mestre e abrir o painel | operações recentes continuam, sem repetir efeitos |
| 13 | Dano suficiente para dano maciço (Orc com PV alto, dano grande) | teste de Fortitude aparece no cartão |
| 14 | Aldo atacando sem preencher algo (ex.: faces do dado) | erro explica o que falta |

Reporte falhas com o texto exato da notificação e (se possível) o console do navegador (F12). Claude corrige e repete só os casos afetados.

## Resultados executados pelo Claude no Foundry real (17/12/2026, 0.4.0, Gamemaster no app + Player2 no navegador embutido)
Comprovado no Foundry real: aprovação do Mestre por diálogo; cartão de ataque sem CA para o jogador e com "(CA N)" no Mestre; Confirmar crítico (nova rolagem, cartão de confirmação, botão some); alvo imune a crítico sem botão nem texto de ameaça; Dano com clique duplo gera um único cartão e um único lançamento no ledger; Desfazer (PV restaurado, original `compensated`); RD do Golem (5 e mínimo 1); ataque total (um cartão por golpe); estado "morrendo" no cartão do Mestre; token não vinculado (dano rolado, nada alterado); dano maciço (falha → Morto); mensagens de transporte apagadas.
Achado: as flags do registro oculto (inclui CA e PV) são legíveis no console de um jogador. O sigilo é da interface, não contra quem abre o console (limite já aceito na F2: sem sigilo por flags). Botão Desfazer estava ilegível: corrigido em CSS (próxima versão).
2ª rodada, também no Foundry real: investida (+2, bônus 7, brutal sem crítico); confirmação que falha ("Crítico não confirmado", só botão Dano); pedido forjado por jogador com atacante que ele não possui (recusado, sem rolagem nem PV); ataque contra alvo já morto (recusado); duas armas em ataque total (4 golpes, penalidade −6 aplicada; Aldo restaurado para twoWeapon=off).
Não testado: Mestre desconectado (exige Lucas fechar o app do Mestre), clique de botão por jogador sem posse em golpe alheio (mesma checagem de dono do pedido forjado), janela abaixo de 1024×768 (o Foundry avisa).
Estado do mundo após o teste: Rato (−6), Boneco (228, Morto), Golem (85) e Orc (−8) alterados; recriar com os macros de remover/criar kit.


> **0.5.0:** a aprovação do Mestre e a fila de intenções deixaram de existir (ADR-041). Teste agora: (a) jogador sem Mestre online rola acerto e dano; (b) dano em alvo que o jogador não possui fica "aguardando" e o Mestre aplica; (c) alvo que o jogador possui é aplicado na hora; (d) sem alvo: lembrete, rolagens sem aplicar, Dano (crítico) manual.

## Resultados reais da 0.5.0 (17/12/2026, Gamemaster no app + Player2 no navegador embutido)
Comprovado no Foundry real: jogador rola o acerto sozinho (sem diálogo de aprovação); dano em alvo que não é dele fica pendente (PV intacto, jogador não vê Aplicar); Mestre vê CA e botão Aplicar legível e aplica com as mesmas rolagens (Golem 80→79, ledger, cartão vira aplicado); lembrete sem alvo (cancelar não rola; rolar sem alvo gera cartão); dano e crítico manual sem alvo não alteram nenhum PV.
Correções após o teste: chave de idioma ausente do estado pendente; rótulo do crítico manual ("Dano de crítico").
Mestre desconectado, comprovado no Foundry real (activeGM = null, mundo ativo só com Player2): o jogador rolou acerto (golpe 2 acertou) e dano; o PV do Golem ficou 79 e o cartão ficou "aguardando o Mestre" sem botão Aplicar para o jogador. Dano pendente de 4 no Golem aguarda aplicação do Mestre.
Não testado ainda: jogador aplicando dano em alvo que ele possui (só em Node).

> **0.5.1:** teste também o campo "Soma ao dano" do item (Força / Força ×1,5): o dano sobe pelo modificador; não repita a Força no "dano fixo". Roteiro curto de aceite em tickets/F3-FECHAMENTO.md.

## Resultados reais da 0.5.2 (17/12/2026, GM no app + Player2 no navegador)
- **Defeito achado na 0.5.1:** botões e dados do Mestre não funcionavam em cartões que já estavam no chat ao abrir o mundo (gancho ligado no `ready`, depois do desenho do chat). Corrigido na 0.5.2 (gancho no `init`).
- Aplicar dano pendente criado na sessão anterior (Golem 79→75): OK. Jogador não vê mais o botão no cartão antigo; Mestre vê CA e nota de imune a crítico.
- **Soma ao dano = Força** (Aldo, FOR +3): dado 7 + fixo 3 + Força 3 − RD 5 = 8 aplicado (Golem 75→67). Comprovado.
- **Painel do Mestre:** lista operações recentes; **Desfazer** devolveu 67→75. Comprovado.
- Ainda sem teste real: jogador aplicando dano em alvo que ele possui; janela abaixo de 1024×768.

## Resultados reais da 0.6.0 — F4-01 (17/12/2026, GM no app + Player2 no navegador)
- Editor de regras no item (aba Regras, 4 espaços): preenchido e salvo pela tela; resumo em modo de jogo: "+2 no ataque · +1d6 de dano extra se o alvo tem “morto-vivo”". Comprovado.
- Alvo com TAGs `Morto Vivo, humanoide` (normalizadas): cartão com etiqueta "Regras do item +2"; dano rolou 1d8 + 1d6 (+3 fixo) = 7; Mestre aplicou, Orc 36→29. Comprovado.
- Crítico confirmado: 2d8 (dobra) e **1d6 uma vez só** (não dobra). Comprovado.
- Condição não atendida (tag que o alvo não tem): rolou só 1d8, sem o d6. Comprovado.
- Não testado no real: regra de dano extra de OUTRO tipo (componente separado, só Node), "proíbe tag", sem alvo (só Node), alvo com resistência ao tipo extra.

## Resultados reais da 0.7.0 — F4-02 (17/12/2026, GM no navegador embutido; Foundry aberto por Claude)
- Anel de deflexão +1 ligado: CA do Aldo 18→19; desligado 18; segundo anel +3: vale o maior (21, não 22). Recalcula sozinho ao criar/editar/apagar item (sem reabrir a ficha). Comprovado.
- Armadura de couro (armadura +2, Fortitude +2) com "Armadura = 4" digitado: o item **substitui** o campo (CA 19, Fortitude 7→9, CA de toque intacta); desligado volta o valor digitado (21); editar o valor do item para 5 recalcula (22); apagar um item recalcula (20). A ficha mostra "Bônus de itens" com a origem e o aviso "Armadura digitado à mão (4) não está contando". Comprovado.
- Não testado no real: bloqueio de Fortitude/Reflexos/Vontade/BBA com ajuste direto digitado (só Node); ataque real contra a CA nova (o combate lê `system.derived`, comprovado no código; CA 20 vista na ficha).

## Resultados reais da 0.8.0/0.8.1 — F4-03 e F4-04 (17/12/2026)
- **Defeito achado na 0.8.0:** a ficha do item salvava regra inválida (formulário envia caminhos achatados). Corrigido na 0.8.1 (módulo puro `item-validate`, teste F4-03-08).
- 0.8.1: regra 3 com valor 0 e regra 4 "Nenhuma" com campo preenchido: **não salvou**, mostrou as duas correções em PT-BR, manteve o rascunho; depois de corrigir, salvou. Comprovado.
- Condição por tag do atacante: sem a tag o cartão mostra "Regras do item +2"; com o atacante "Paladino", "+3". Comprovado. Condição por ação (investida) e por tipo de dano da arma: só Node (testes F4-03-01..07).
- Importar tabela de armas CSV (3 armas, separador `;`, com BOM, "força 1,5"): diálogo de confirmação, 3 itens criados com os valores certos. CSV com linha ruim: "Nada foi importado" com linha e coluna, 0 itens criados. JSON de item exportado pela ficha reimportado: regras e arma idênticas. Botão Exportar dispara o download. Comprovado.
- Não testado no real: o conteúdo do arquivo baixado (só o formato em Node); importação por jogador sem permissão de criar item.

## F5 — resultados reais (0.9.0, 17/12/2026, GM no navegador embutido; Foundry aberto/fechado pelo agente)
- Migração 0.8.1→0.9.0 do mundo Laboratório (com backup do Foundry) e carga sem erro. As 6 amostras (Guerreiro, Ladino, Mago, subtipos humano/anão/alto elfo) foram aceitas pelo modelo de dados do Item. Comprovado.
- **Assistente de criação** (botão no diretório de Atores): criou "Brann F5" (Guerreiro anão, atributos digitados 16/12/14/10/10/12, d10): 28 perícias do livro, itens de classe e raça copiados, nível 1. Con 14+2=16 (+3), Car 12−2=10 (0), BBA 1, Fortitude 4 (1 da classe + 3 de Con). Comprovado.
- **Painel Progressão** na ficha: classe, raça, nível, talentos/treinos/pontos pela tabela geral, pontos de perícia (4 de 4), graduação máxima 4, habilidades até o nível. Comprovado.
- **Subir de nível 1→2**: diálogo mostra diferenças e concessões; d10 rolado (7): concessão de PV de nível 2 (política "subsequent") gravada, PV 23 (10 + 7 + 3×2), mensagem no chat. Comprovado.
- **Forçar** (Atletismo, CD 60): falha → "Exausto ×1: −2 em Físicas e em Fortitude" e flag `force.physical=1`. Perícia comum seguinte rolou com "Forçar (falhas acumuladas) −2" (8+2+3−2 = 11). **Descanso completo** zerou a flag. Comprovado.
- **Defeito achado e corrigido (0.9.1):** as rolagens da ficha usavam os dados crus e ignoravam classe, raça e itens (Fortitude "pendente" para quem tinha só a tabela da classe; Constituição sem o bônus racial). Agora usam os valores já calculados da ficha.
- **Decisões de Lucas, no real:** com ameaça de crítico e alvo o cartão mostrou só "Confirmar crítico"; depois de confirmar (crítico não confirmado) apareceu "Dano". Item passivo com Fortitude +2 substituiu o +5 digitado (7 → 9; o aviso listou o valor substituído); removido o item, voltou a 7. Comprovado.
- Não testado no real: Inepto (só marcador, 0.9.1), item da classe pelo importador visual (testado em Node e por criação direta), subir de nível por jogador sem permissão, níveis 3–20.
- Dados de teste deixados no mundo Laboratório: ator "Brann F5" e 6 itens de amostra (podem ser apagados).
- **0.9.1 no real:** depois de reinstalar, teste de Fortitude do Brann rolou com +4 (classe 1 + Con 3) e Constituição com +3 (14+2 racial); antes dava "pendente" e ignorava o bônus racial. Comprovado.

## 0.9.2 no real (18/12/2026)
- Migração 0.9.1→0.9.2 e carga sem erro. Botão "Adicionar perícias do livro" numa ficha nova: 39 perícias, 10 de Conhecimento, Linguística com a nota "Inteligência ou Carisma, o que for maior". Comprovado.
- Inepto: Mentais −3 digitado; Artes Mágicas com graduação 0 rolou 10 + 0 + 1 − 3 = 8, com a linha "Inepto (sem graduação) −3" no chat; o total preparado da ficha mostrou −2 (1 − 3) e o marcador "Inepta −3". Comprovado. Dados de teste removidos (ator "Teste Catálogo 0.9.2" apagado, Inepto zerado no Brann).
- Incidente: a primeira tentativa de instalar foi recusada pelo próprio instalador ("Foundry em execução"); nada foi escrito. Fechei o Foundry, confirmei 0 processos e instalei.

## 0.10.0 — F6 magias no real (18/12/2026)
Ator de teste "Mago F6" (Mago nível 5, Int 18) e 4 itens de amostra no mundo Laboratório; alvos da arena F3 (Orc, Golem). Navegador embutido logado como Gamemaster.
- Ficha: aba Magias mostra espaços por círculo (0º 4, 1º 3, 2º 2, 3º 1) e atributo-chave; **comprovado**.
- Raio de Fogo (0º, ataque de toque à distância): conjurou (espaço 0º gasto), d20 15 acertou, dano 1d4 + dano extra do alvo ferido aplicado ao Orc (29→24) pelo ledger da F3; **comprovado**.
- Bola de Fogo (3º, Reflexos reduz metade, especialista): CD 19 = 10+3+4+2; dois alvos; Orc passou (19) e levou metade (21), Golem falhou e levou 38 (com a resistência a fogo dele); 10d6 compartilhados entre os alvos; **comprovado**.
- Luz de Teste (10 min/nível, nível 3): magia ativa com fim em 1800 s; após avançar 1799 s continuou, após +2 s expirou com aviso no chat; **comprovado** (`CONFIG.time.roundTime = 6`).
- RM: Raio de Fogo com RM; RM 99 digitada bloqueou (d20 7 + 5 = 12), sem botão de dano; **comprovado**.
- Concentração: dano 11, círculo 3 → CD 18; rolou 12 (Con) e falhou; **comprovado**. Falha de 100%: magia perdida e espaço gasto; **comprovado**.
- Ficha do item (magia): 30 campos, salvar mudança de teto; teto menor que os dados foi **recusado** com mensagem PT-BR; **comprovado**. Importação das amostras: testes Node.
- Achado e corrigido: sem BBA/Destreza/atributo (pendentes) o código usava 0; agora a conjuração/ataque são bloqueados com aviso (comprovado só no código). Erros com chave de tradução aparecem traduzidos (comprovado só no código; o teste real de Concentração mostrou a chave crua na 0.10.0 inicial).
- **Não testado no real:** jogador sem permissão no alvo (dano "aguardando o Mestre") e Mestre aplicando; concentração única; descanso zerando espaços (botão acionado, estado não conferido); níveis de conjurador acima de 5; magia de Mestre com duração secreta.
- Dados de teste deixados: ator "Mago F6" (e token na arena) e mensagens de chat.

## 0.11.0 — F6b remodelo das fichas no real (18/12/2026)
Comprovado no Foundry real (Gamemaster, mundo Laboratório, ator "Mago F6"): ficha nova (barra lateral vinho, abas redondas); Agarrar +1 (BBA 2 + Força −1), RM salva (15) pela edição; inventário com moedas (4112 PO + 291 PP = 44,03 kg), carga "Pesada" (55,53 kg com Força 8: média 26,5 / pesada 40), item sem peso avisado, +/− de quantidade, excluir com confirmação (cancelar mantém o item); aba Magias por círculo com contador de espaços; conjurar com "Varinha ou pergaminho" não gastou espaço; item com abas Descrição/Detalhes/Regras, peso salvo (3,25). Varredura de contraste (4,5:1) nas 8 abas e nas abas do item, modo jogo e edição: nenhum texto abaixo. Não testado no real: jogador sem permissão, 150/200% de zoom, preenchimento automático da RM no diálogo de RM (só código), dano por nível acima do nível mínimo (só testes Node).

## 0.12.0 — ajustes de ficha antes da F7 no real (18/12/2026)
Comprovado no Foundry real (Gamemaster, ator novo "Teste 0.12"): ator criado já com 39 perícias (graduação 0); classe e raça arrastadas aparecem nos encaixes; lista compacta de perícias (4 de classe amarelas), treino pela estrela (+1 treinada), graduação editada na gaveta (2 → total +3); sem botão Forçar na ficha; cartão de chat com perícia, personagem e dado, detalhes recolhidos (`details name`), botão Forçar abre o diálogo e rola +1d6; subir o nível 7 → 9 criou as concessões de DV do 8º e do 9º (rolagem 5 e 7, aviso no chat); Ataque Extra 1 no nível 9; item talento sem peso/quantidade; equipamento com tipo/grupo/material/refino/preço; regras e bônus passivos recolhidos. Correção achada no teste: \`evaluateSync\` devolve 0 para dados, então o DV usa \`CONFIG.Dice.randomUniform\`. Não testado no real: jogador sem permissão, aumento de nível feito pela própria ficha (modo edição + salvar), arrastar item por cima do encaixe, zoom 150/200%.
