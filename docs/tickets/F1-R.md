# F1-R — redesign e refinamento das fichas

Estado: implementado e instalado; aceite pendente | Build: 0.1.1 | Dependência: F1-04 | 15/12/2026

## Escopo autorizado

Layout híbrido com cabeçalho compacto, painel permanente, atributos em brasões e
navegação à direita. Modo de jogo inicial e edição explícita sem perda na alternância.
Mesma identidade em personagem, criatura e Item. Sem novas mecânicas, dependências,
arte externa, mudanças no motor/modelos, migração ou F2. Actor demo preservado.

## Arquivos envolvidos

`src/applications/{actor-sheet,item-sheet,sheet-state}.ts`, recorte público de APIs,
`templates/ui/{actor,item}.hbs`, CSS, localização, versões/validador, testes de interface
e documentação (STATUS, changelog, decisões, roadmap, design e avaliação manual).

## Aceite

- [x] Recursos/defesas/rolagens acessíveis entre abas; valores negativos conservados.
- [x] Alternância local de modos, salvamento explícito e indicação de entradas pendentes.
- [x] Dados/IDs, permissões e conflitos conservados nos testes; base nativa de drop e adaptador de rolagem preservados.
- [x] Seletor de imagem nativo; CSS protege fontes dos controles superiores.
- [x] Oito abas, teclado, foco e estados vazios sem ações futuras simuladas.
- [x] Templates e prévias 600/940/1200 px; testes/tipos/build/check aprovados.
- [x] Documentação preparada, sem pacote, motor ou schema novo.
- [x] Autorização, backups verificados e instalação pelo instalador existente.
- [ ] Aceite visual/funcional/arquitetural no Foundry; nenhuma prévia comprova integração real.

Evidências: 99 testes Node (92 anteriores preservados), 12 cenários do instalador e
64 verificações DOM/CSS no Edge. `tests/F1-R-VALIDATION.md` delimita mocks e testes reais.
Scripts de prévia opcionais geram arquivos apenas em `.local`, sem acessar mundos.

Instalação autorizada após conclusão/testes, com confirmação de Foundry fechado.
Laboratório integral e sistema anterior 0.1.0 preservados em backups conferidos;
origem do mundo idêntica antes/depois. Oito arquivos de 0.1.1 iguais à build e pacote
validado no destino. Recibo privado `.local/installation-f1r.json`. Sem migração.

Riscos: altura disponível do painel em janelas pequenas, fontes dos controles nativos,
rascunhos versus atualizações concorrentes e aceite real no Foundry ainda pendente.
CON especial de tamanho e treinamento/Inepto continuam nas políticas anteriores.
