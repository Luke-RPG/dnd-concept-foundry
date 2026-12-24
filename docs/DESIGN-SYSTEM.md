# Design system — F1-R, estabilização 0.1.2

Direção aprovada em F1-R e conservada na 0.1.2 instalada, **sem aceite visual final**.
Referências PF2e/5e orientam organização e ergonomia, nunca regras ou cópia de
código, logotipos, ilustrações ou recursos gráficos. Actor demo continua fora da ficha própria.

## Identidade e tokens

Fantasia medieval sombria, obsidiana, couro e bronze. Títulos em Georgia/serif; corpo e
números em Segoe UI/sans-serif local. Numerais alinhados em recursos e modificadores.
Textura geométrica discreta e gradiente no cabeçalho, preparado para futura composição
ilustrada. Nenhuma fonte remota, dependência gráfica ou arte externa.

Todos os tokens ficam em `styles/dnd-concept.css`, sob `.dnd-concept`.

| Token `--concept-` | Valor | Uso |
|---|---|---|
| bg | #171614 | obsidiana, fundo |
| raised | #29231C | couro, superfícies |
| border | #716047 | bronze, ornamentos/divisórias |
| accent | #D5B681 | ouro envelhecido, títulos/ações |
| text | #E9DDC6 | pergaminho, texto |
| hp | #B95149 | barra de vitalidade |
| stamina | #BC9A45 | barra de Estamina |
| magic | #7297B7 | barras personalizadas, sem significado mecânico automático |
| benefit | #668D73 | reservado a benefícios futuros |
| muted | #C5B9A5 | informação secundária |
| control-border | #968062 | contornos de campos, separados do bronze ornamental |
| danger | #EEA29B | texto de aviso/validação; nunca somente cor |
| focus | #F0D6A6 | foco visível |

Escala: espaçamento principal 12 px, intervalos 6–18 px, campos de pelo menos 34 px,
ações de navegação 40 px. Título 27 px, modificador 29 px, corpo 14 px, legendas 11–12 px.
Contraste e teclado foram inspecionados em prévia; não se declara conformidade WCAG
integral. Zoom, tema do cliente, tecnologias assistivas e janela real exigem avaliação.

## Composição de personagem e criatura

- Cabeçalho compacto: nome, raça/classe, subtipo/tamanho, nível em escudo, edição e d20.
  Controles de token, menu e fechar são os nativos da janela, fora do escopo dos botões próprios.
- Coluna esquerda: retrato clicável, PV/Estamina numéricos e barras, dois escudos distintos
  para CA/toque, resistências clicáveis, BBA, iniciativa clicável, deslocamento, DV e recursos
  personalizados. Sem inventar estados vitais ou favoritos funcionais.
- Centro: seis brasões com abreviação, modificador e pontuação efetiva, botão de rolagem
  e detalhes (base/tamanho/limite). Em edição, o detalhe também contém o campo base.
- Direita: oito abas por ícones nativos, nome acessível e tooltip; seleção com fundo,
  borda e indicador lateral. Em janelas largas, nome também visível.
- Conteúdo e painel lateral possuem rolagem independente. A navegação entre abas conserva
  os recursos acessíveis. Em alturas menores ou com muitos recursos pode ser necessário
  rolar o painel; não reduzir fontes indefinidamente nem esconder estatísticas.
- Criatura usa os mesmos contratos/componentes, identificação própria e retrato menor,
  priorizando leitura do mestre. Não há novo tipo NPC/companheiro/invocação.

## Jogo, edição e persistência

Jogo é o modo inicial. Permite ler, rolar e alterar recursos atuais; campos técnicos
ficam na edição. Modo é local à janela, sem alterar o documento ou criar flags.

Alternar modos muda somente a apresentação e conserva os campos no DOM. Entradas
pendentes ficam em memória para rerenders da mesma janela, com indicador explícito.
Resultados mecânicos continuam usando dados salvos; barras podem acompanhar a entrada
atual apenas como proporção visual. Na F1-R-FIX 0.1.2, fechar com rascunho abre confirmação:
salvar e fechar, descartar ou continuar. Falha/conflito mantém a ficha aberta. Campos
intactos acompanham atualizações externas; leitura e derivados usam o persistido atual.

Salvar é explícito. Rolar/adicionar/remover linhas mantêm o salvamento prévio validado
da F1-04. Durante a gravação, entradas e ações de mutação são bloqueadas para evitar
submissões duplicadas ou novas entradas sobrepostas. Erros preservam o rascunho.
O snapshot original e os IDs das linhas sustentam o mecanismo existente de conflitos;
não há nova garantia de transação distribuída.

Retrato abre FilePicker público da V14. Seleção muda o campo de imagem e a prévia local;
somente o submit autorizado grava. Retorno revalida permissão e conexão do campo.
Observer navega e consulta; não altera/rola. Esconder campos não constitui autorização.

F1-R-FIX: revogação descarta rascunhos e invalida callbacks antigos, sem reaplicar ao
recuperar ownership. Caminho e retrato sincronizados no render, seleção pendente
identificada. A paleta, o layout e a identidade não mudam nesta correção.

Recursos negativos, acima do máximo e máximos ausentes/zero continuam representáveis.
A barra desenha entre 0–100% sem alterar números. Sem proporção válida, mostra aviso
textual. PV não aplica morte/condições/clamp; CON especial de tamanho continua visível.

## Abas e Item

Geral contém identidade/antecedentes/TAGs e configurações de recursos/PV na edição.
Combate apresenta estatísticas e entradas técnicas recolhíveis na edição. Perícias
mostram nome, atributo/modificador, graduações, ajustes e rolagem; cadastro manual sem
classificações físicas/mentais/sociais não existentes no contrato.

Inventário usa imagem, nome, quantidade e edição; listagens de habilidades/talentos/magias
mantêm a categoria existente. Arrastar/soltar usa o comportamento nativo de ActorSheetV2.
Efeitos são apenas listados, incluindo estado desativado; biografia prioriza leitura com
quebras preservadas e edição de texto simples. Estados vazios não oferecem ações inexistentes.

Item compartilha tokens, cabeçalho, retrato e modos, mas usa corpo de leitura/edição em
coluna única. Categoria, quantidade, TAGs, descrição e observações conservam seus campos.

## Responsividade e interação

Breakpoints pela largura da própria aplicação, sem depender de maximizar o navegador:

| Largura | Organização |
|---|---|
| acima de 1100 px | painel 200 px, centro flexível, navegação 116 px com rótulos |
| 861–1099 px | painel 184 px, seis atributos, navegação 58 px por ícones |
| 501–860 px | painel 166 px, atributos 3×2, navegação 48 px |
| até 500 px (mínimo 420 px) | abas horizontais no topo, painel 140 px, centro flexível |

Teclado: Tab para controles; setas horizontais/verticais e Home/End nas abas. Foco
visível e `aria-selected` acompanham a seleção nativa. Tooltips usam o mecanismo nativo
`data-tooltip`; nomes acessíveis não dependem deles. Contornos claros distinguem campos;
hover/seleção/desabilitação permanecem consistentes. Ícones Font Awesome vêm do Foundry,
sem copiar fontes para o pacote. CSS de botões exige `.concept-shell`, protegendo o frame.

## Extensões futuras, sem implementação nesta etapa

Favoritos, estados vitais, resistências a dano, fraquezas/imunidades, motor de condições,
inspetor completo, ações/ataques, habilidades utilizáveis, conjuração e cabeçalho configurável.
Sem espaços permanentes ou botões inoperantes para demonstrá-los. Cartão/diálogo de
rolagem preserva regras e privacidade da F1-04; Creator/Library e progressão não foram iniciados.

Aceite e evidências: `docs/tickets/F1-R.md`, `tests/F1-R-VALIDATION.md` e
`docs/VALIDATION-F1-MANUAL.md`. Novo tema claro não é entrega desta revisão escura.
