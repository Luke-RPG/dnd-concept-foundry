# Relatório final da Bateria de Testes (21/12/2026)

Sistema D&D Concept 0.52.5 no Foundry 14.371, mundo «Laboratório». Contagens por item em [RESUMO.md](RESUMO.md); diário em [PROGRESSO.md](PROGRESSO.md); o que ficou para Lucas decidir em [../PENDENCIAS-BATERIA-DE-TESTES.md](../PENDENCIAS-BATERIA-DE-TESTES.md).

## Resultado

| | Itens |
|---|---:|
| No escopo | 4054 |
| OK (testado no Foundry real) | 4044 |
| Corrigido durante a bateria | 6 |
| Pendência para Lucas | 4 |
| Fora do escopo (interpretativos/teleporte/ordem de iniciativa/crafting) | 137 |

## O que foi testado no Foundry real (e como)

- **Tudo abre sem erro:** 296 itens de referência, 958 equipamentos, 1196 talentos, 946 magias, 45 perigos, 46 modelos de invocação, 42 classes, 43 raças.
- **Classes:** 42 classes de 1 a 20 e descendo (10, 5, 1): BBA, Fortitude, Reflexos, Vontade e concessões conferidos contra a tabela da classe: 0 divergências.
- **Raças:** 43 raças aplicadas e removidas (atributos, tamanho, deslocamento).
- **Habilidades:** 575 habilidades de classe em nível 20; as ativas (234 de classe e 21 de raça) usadas pelo botão real.
- **Armas:** 57 comuns e 35 mágicas atacam e dão dano contra um alvo marcado.
- **Armaduras e escudos:** 88 vestidos; CA, limite de Destreza e deslocamento conferidos.
- **Itens de uso:** 164 (poções, bombas, alquímicos…) e 305 mágicos com botão usados sem erro; poções de cura e estamina conferidas.
- **Talentos:** 251 com uso usados; 642 passivos registram o efeito na ficha; 394 opções de escolha pela janela real.
- **Magias:** 945 lançadas pelo botão real, 0 erros; Cura Leve conferida até o PV.
- **Multiusuário:** Mestre e Jogador ao mesmo tempo (duas abas): ataque, magia, poção, habilidade, armadura e mudança de nível pelo jogador; o dano espera o Mestre aplicar.

## Correções feitas (versões 0.52.3 a 0.52.5)

1. 0.52.3: o tamanho da raça agora vira o tamanho da ficha (Gnomo, Halfling, Nukuri, Pixie).
2. 0.52.4: dano de arma com tipo duplo («perfurante/cortante»: Adaga, Alabarda, Mangual…) falhava no botão Dano.
3. 0.52.5: itens de equipamento com escolha (Capa da Resistência Única, Anel da Resistência à Energia…) não abriam a janela de escolha.
4. 0.52.5: talentos com dois grupos de opções iguais (Raciocínio Apurado) ficavam com o segundo grupo vazio.

## Para Lucas decidir (resumo; detalhes na lista de pendências)

- **Camazotz:** qual o tamanho? (falta no dado)
- **Soqueiras (3):** não há «golpe desarmado» como ação; criar esse motor?
- **Invocações (45 modelos):** as armas naturais não têm tipo de dano no livro; manter o aviso ou definir um padrão?
- Observações (não são falhas): jogador não abre itens do mundo (permissão padrão); condições são só texto; munição comum não desconta quantidade; 8 itens têm «N/dia» sem efeito de uso; armadura só vale com o passivo ligado.

## O que NÃO foi testado (honestidade)

- O resultado numérico exato de cada habilidade, talento e item (só presença do efeito, uso sem erro e amostras conferidas à mão).
- Dano, testes e áreas de cada magia depois da conjuração (conferidas só Cura Leve e a emissão da ficha das demais); preparo de magias de Mago/Clérigo.
- Todas as combinações entre itens, talentos e habilidades.
- O jogador usou apenas Guerreiro e Feiticeiro; as demais classes e itens foram testados como Mestre.
- Itens fora do escopo e multiclasse (a seu pedido).
- O registro de chat do mundo Laboratório tem mais de 2400 mensagens dos testes (nada foi apagado).
