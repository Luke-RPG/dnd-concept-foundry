# Avaliação manual da Fase 1 — F1-R-FIX 0.1.2

Estado: **pendente de execução/confirmação do usuário**. Testes automatizados e prévia
estática não comprovam renderização, banco ou multiplayer no Foundry.

## Roteiro curto de estabilização (após instalação autorizada da 0.1.2)

Use somente registros demonstrativos do laboratório, sem módulos. Registre por ID
abaixo **aprovado**, **falhou** ou **não testado**, com a versão e o erro relevante.

1. **AUD-F1-01 — fechamento:** em Personagem e Item, altere um campo e tente fechar.
   **Continuar editando** e cancelar o diálogo devem manter a ficha/entrada. **Descartar
   alterações** deve fechar sem gravar; reabrir mostra o valor salvo. **Salvar e fechar**
   só fecha após sucesso. Para conferir validação, deixe o nome vazio antes de salvar e
   fechar: a ficha deve permanecer aberta com erro. Reponha o nome ao terminar.
2. **AUD-F1-01/05 — dados externos:** use duas sessões de usuários autorizados, cada qual
   com a ficha do mesmo Actor de teste (não dois servidores do Foundry). Edite o mesmo
   campo nas duas; salve A. B deve conservar seu rascunho destacado, mas mostrar na
   leitura o persistido de A e os derivados correspondentes. Salvar B deve rejeitar o
   conflito, inclusive por **Salvar e fechar**, mantendo a janela. Descarte o rascunho
   pelo rodapé para recuperar a leitura atual. Repita com campos diferentes: ambos os
   valores devem persistir, sem B reverter o campo salvo por A.
3. **AUD-F1-02 — ownership:** requer usuário não GM autorizado como Owner e outro GM.
   Com rascunho pendente, GM muda a permissão desse usuário para Observer. A ficha deve
   mostrar o persistido, sair da edição e impedir gravar/rolar. Ao devolver Owner, o
   rascunho descartado não deve reaparecer. Repita durante confirmação de fechamento e
   seletor de imagem; respostas antigas não devem executar a operação. Sem segunda
   conta, marque pendente; GM não é um caso válido para testar revogação de ownership.
4. **AUD-F1-03 — perícias:** nova linha deve ter ajuste **0** e graduação em branco.
   Com FOR +3, graduação 2, ajuste 0, espere **+5** na lista. Com DES +2, graduação 3,
   ajuste +1, espere **+6**; situacional +2 no diálogo resulta em **d20 +8**. Apagar
   graduações deve informar a causa da pendência. Registro antigo com ajuste vazio
   permanece pendente, sem virar zero. Treinamento/Inepto continuam manuais.
5. **AUD-F1-04 — retrato:** selecionar atualiza campo e imagem como rascunho; cancelar
   não altera nada. Faça outra alteração externa à ficha por uma segunda sessão:
   rerender deve manter caminho e prévia da seleção pendente. Descartar restaura a
   imagem salva; salvar/reabrir conserva a nova. Alterar a imagem na outra sessão com
   FilePicker aberto deve impedir aplicar a seleção antiga. Repita em Item.
6. **AUD-F1-05 — listas:** enquanto B altera uma perícia/recurso/concessão de DV, A
   adiciona ou remove uma linha e salva. B deve receber conflito ao salvar, sem perder
   a entrada ou sobrescrever a lista de A. Reabrir/descarte deve revelar a lista atual.
   Remoção confirmada depois de alterar externamente a mesma linha deve ser rejeitada.
7. **Regressão:** alterne abas/modos com rascunho, confira mensagens e números em 600,
   940 e 1200 px; conteúdo e controles devem caber. Confira uma rolagem pública e as
   visibilidades com usuários distintos conforme seção 4. Nenhuma ação deve consumir
   recurso, aplicar efeito, alterar Combat ou iniciar automação nova.

**AUD-F1-08:** a ausência informada do demo original permanece uma investigação
separada. Não restaurar, excluir ou criar substituto no mundo ativo. Se necessário,
autorizar primeiro inspeção de backup em cópia isolada, com hashes conferidos.

## 1. Abrir e preservar o laboratório

Após a instalação confirmada, abra o executável **Foundry 14.371** e confira D&D Concept
**0.1.2** no Setup; a instalação foi autorizada e concluída com backups verificados.
Use somente `dandd-concept-laboratorio`, como mestre, sem módulos.
Não use a instalação V12 antiga nem campanhas existentes. O tipo `demo` continua
registrado, mas a listagem informada não contém o original. Não presumir perda nem
restaurar/converter registros automaticamente; ver AUD-F1-08 acima.

Se houver erro do sistema no console, pare nesse ponto e envie a mensagem completa,
a versão e a etapa. A ausência de erro só será registrada como aceite após confirmação.

## 2. Personagem e cálculos (valores demonstrativos)

Crie um Actor **Personagem** chamado **Avaliação F1 (demo)**. Dados abaixo são fixtures
demonstrativas, não uma raça/classe oficial. Clique **Editar ficha**. Nos atributos,
abra **Detalhes** para acessar a base. Preencha:

- Nível **5**, tamanho **Médio**, raça/classe **demo**.
- Bases: FOR **16**, DES **14**, CON **18**, INT **10**, SAB **12**, CAR **8**.
- Em **Combate**, BBA **Automática: tabela do nível**. Fortitude base **3**, Reflexo base
  **1**, Vontade base **2**. Armadura, escudo, armadura natural, deflexão e sorte **0**.
  Ajustes diretos de BBA/resistências **0**. Deslocamento em branco para usar a tabela.
- Em **Geral → Dados de Vida e formação dos PV**, selecione **Soma manual anterior**,
  PV base sem CON **20**, quantidade de DV manual **5**. Outros bônus e aplicações
  excepcionais de CON **0**. Informe PV atual **17** e Estamina atual **8**.
- Clique **Salvar alterações**.

Resultado esperado:

| Resultado | Valor |
|---|---:|
| Modificadores FOR/DES/CON/INT/SAB/CAR | +3 / +2 / +4 / 0 / +1 / −1 |
| PV máximo padrão / CON padrão | 40 / +20 |
| Estamina máxima | 20 |
| CA / CA de toque | 12 / 12 |
| BBA | 2 |
| Fortitude / Reflexo / Vontade | 7 / 3 / 3 |
| Iniciativa / deslocamento | +2 / 9 m |

Reabra a ficha: valores editados devem persistir. Máximos são derivados; PV/Estamina
atuais continuam como digitados. Altere o nível para 18, 19 e 20: BBA automático deve
mostrar **6, 8 e 8**. Retorne ao nível 5. Teste os modos de BBA: base manual substitui
a tabela; total consolidado ignora tamanho/contribuições. A entrada manual deve ser
preservada ao alternar de volta para automático, sem somar as duas bases.

## 3. Concessões de DV, CON e tamanho

Opcionalmente teste os registros de DV no personagem demo:

1. Troque a origem dos PV para **Concessões registradas** e adicione uma concessão.
2. Fonte **demo: resultados finais para teste**, origem **Especial**, nível **5**,
   quantidade **5**, faces **8**, política **Resultados finais explícitos**,
   resultados **8, 4, 4, 4, 4**. Salve. Esperado: 5 DV, soma 24, CON padrão +20, PV 44.
3. Altere para quantidade **10**, resultados **8, 4, 4, 4, 4, 4, 4, 4, 4, 4**.
   Esperado: soma 44, CON ainda **+20**, PV 64. Os dados são demonstrativos e não
   pressupõem uma concessão oficial de raça/classe.
4. Altere CON base para **20**: CON padrão **+25**, PV **69**, sem mudar os resultados
   registrados. Volte para CON 18 ao terminar. A quantidade de DV não multiplica CON.
5. As políticas de máximo inicial e piso de metade só devem ser escolhidas em concessões
   padrão de raça/nível com a fonte apropriada. Especiais/tamanho recusam essas políticas.

Crie também um Actor **Criatura**, com as mesmas bases demonstrativas da etapa 2 e
tamanho **Grande**. Os valores físicos efetivos devem ser **20/12/20**, sem alterar
as bases **16/14/18**. Com as mesmas entradas de combate, espere BBA **4**, CA/toque
**10/10**, resistências **10/0/3**, Estamina máxima **26**, deslocamento **12 m**.
Com PV base manual 20, PV padrão **45**; a ficha deve avisar que a CON especial de
tamanho está pendente. Mudar tamanho não rola/cria/remove DV: concessões extras são manuais.
Avisos de limite não devem reduzir a base, matar o Actor ou aplicar condições.

## 4. Rolagens e chat

Use os brasões dos atributos, as resistências e a iniciativa no painel lateral e o
controle **Rolar d20** no cabeçalho. Rolar salva
primeiro os campos editados. Sem CD, espere apenas dados, modificadores e total, sem
sucesso/falha. Com CD, compare o total, com a política abaixo:

| Tipo | Naturais com CD |
|---|---|
| Resistência | 1 falha automática; 20 sucesso automático |
| Atributo | Só total contra CD (política provisória aprovada) |
| Perícia | Só total contra CD |
| Iniciativa / d20 simples | Só total contra CD |

Vantagem lança dois d20 e mantém o maior; desvantagem mantém o menor. Só o dado mantido
decide os naturais de resistência. Os testes determinísticos já cobrem 1/20; não é
necessário forçar dados ou executar macros para obtê-los nesta avaliação manual.

Em **Editar ficha → Perícias**, adicione **Perícia de avaliação (demo)**, atributo **Destreza**, graduações
**3**, ajustes manuais **1**. Com o personagem Médio da etapa 2, o bônus preparado é **6**.
No diálogo escolha ajuste situacional **2**: o resultado deve ser **d20 + 8**.
Trocar o atributo no diálogo altera só aquela rolagem; não reescreve a seleção persistida.
Treinamento, Inepto e situações específicas precisam de ajuste manual de bônus/CD.

Confira as quatro visibilidades. Para testar a cega para o autor é necessário um
usuário **não GM** autorizado a editar o Actor: GM autor vê a própria rolagem cega.

- **Pública:** resultado visível aos usuários pertinentes.
- **Mestre e autor:** conteúdo somente para GMs e quem rolou.
- **Cega:** GMs veem; autor não GM e demais não destinatários recebem conteúdo oculto nativo.
- **Somente eu:** conteúdo para quem rolou.

Sem usuário de teste, marque o teste entre contas como pendente. Não declarar proteção
multiplayer aprovada só com uma sessão GM. Cancelar o diálogo não deve enviar mensagem;
um clique duplo não deve duplicar a operação. Nenhuma rolagem consome Estamina/PV ou
atualiza Combat. Iniciativa é enviada ao chat, sem mexer na ordem de combate.

## 5. Item, navegação e persistência

Crie um **Item básico** chamado **Objeto de avaliação (demo)**, categoria Equipamento,
quantidade 2, descrição e TAGs demonstrativas. Salve/reabra. Arraste-o à ficha: deve
aparecer em Inventário e abrir pelo botão Editar. Categoria Habilidade/Talento/Magia
somente organiza as listas; não concede efeitos ou conjuração.

A ficha de Item começa em leitura. Use **Editar ficha** para acessar seus campos;
**Modo de jogo** retorna à leitura, conservando os campos não salvos na mesma janela.

Teste redimensionamento, foco por Tab, abas por teclado (setas, Home/End), campos e
contraste. Edição exige ownership; Observer deve poder navegar sem alterar dados.
Reinicie o Foundry, confirme persistência dos Actors/Item e que o demo anterior continua íntegro.

## 6. Revisão F1-R: jogo, edição e apresentação

1. Em Personagem e Criatura, confirme o modo de jogo inicial, cabeçalho com identidade/
   nível, painel esquerdo e navegação direita. Troque entre as oito abas: PV, Estamina,
   CA/toque, resistências, BBA, iniciativa, deslocamento e DV devem continuar acessíveis.
   Recursos longos podem exigir rolagem do painel, independente do conteúdo central.
2. Entre em edição, altere um campo de identidade e uma base de atributo em **Detalhes**.
   Confira o indicador **Alterações não salvas**. Alterne jogo/edição: as entradas devem
   permanecer. Não deve ocorrer salvamento ao alternar. Resultados usam dados salvos;
   salve e então confira o recálculo. Antes de fechar, salve explicitamente.
3. Altere PV atual para **−9**, depois para **80** com máximo **40**. Os números devem
   permanecer como digitados; a barra desenha 0%/100%, sem impor limite ou condição.
   Repita em Estamina/recurso personalizado. Com máximo zero/ausente, deve haver aviso
   de proporção indisponível. Volte aos valores demonstrativos após o teste.
4. Escolha imagem pelo retrato, usando um arquivo local já disponível no navegador do
   Foundry. Selecione/cancele e confirme: seleção muda a prévia, só **Salvar alterações**
   grava. Observer não seleciona, edita ou rola. O campo de caminho continua na edição.
5. Abra duas fichas do mesmo Actor. Faça rascunho no mesmo campo em ambas; salve uma.
   A outra deve manter a entrada pendente e rejeitar o conflito ao salvar, sem sobrescrever
   silenciosamente. Durante salvamento, novas entradas/submissões ficam bloqueadas.
6. Teste larguras aproximadas de **600, 940 e 1200 px**, inclusive em navegador maior.
   Atributos ficam em 3×2 na estreita e seis na larga. A navegação mostra nomes na mais
   larga e tooltips/nome acessível nas demais. Não deve haver transbordamento horizontal.
   Abaixo de 500 px, as abas passam ao topo. Em pouca altura, role os painéis sem perder abas.
7. Use Tab, setas para cima/baixo/esquerda/direita e Home/End nas abas. Confira seleção,
   foco visível e abertura do conteúdo correspondente. Teste Observer real somente com
   permissão de observação; deve navegar sem mutação. Detalhes informativos são consultáveis.
8. Confira os controles nativos superiores (menu, fechar e opções de token): ícones
   devem aparecer normalmente, sem quadrados. Compare outras janelas do Foundry para
   confirmar ausência de interferência. Se falhar, informe captura e versão do cliente.
9. Em Item, valide leitura e edição de categoria/quantidade/TAGs/descrição/notas, retrato,
   rascunhos e salvamento. Em inventário, confira imagem, quantidade, abrir e arrastar/
   soltar nativo. Textos longos/HTML digitado devem continuar texto, nunca execução.
10. Confira avisos de atributo incompleto e CON especial de tamanho: devem continuar
    visíveis. Abas sem registros devem mostrar estado vazio, sem ações de combate,
    conjuração ou efeitos aparentemente executáveis.

## Retorno para fechar o aceite

Informe versão, etapa aprovada ou falha e observações de visual/usabilidade. Envie apenas
o erro relevante completo quando houver. Para limpar os testes, exclua somente os registros
**demo criados nesta avaliação** pela interface; não exclua o Actor anterior ou o laboratório.

Próximo checkpoint: **Aguardando revisão visual, funcional e arquitetural do usuário e do
ChatGPT antes da autorização da Fase 2.** Nenhuma tarefa F2 foi iniciada.
