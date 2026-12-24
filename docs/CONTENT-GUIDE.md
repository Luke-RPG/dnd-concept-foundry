# Biblioteca, conteúdo e revisões

## Três camadas
Core = código e componentes; Library = conteúdo baseado nos livros e versões; Homebrew = conteúdo local do mestre, preservado. A separação é lógica desde o começo. Empacotamento em um ou mais pacotes Foundry será decidido depois de direitos e testes de instalação. Creator é a interface de criação no próprio sistema. Não enviar PDFs para `dist`.

## Fluxo de ingestão (sem transcrição indiscriminada)

1. Inventariar título, revisão, arquivo, hash SHA-256, número de páginas, data de recebimento, origem e permissões. Não assumir que versão mais alta resolve todo conflito entre livros.
2. Extrair índice e texto por página usando ferramentas locais; conferir tabelas e imagens renderizadas no PDF. Anotar página impressa e página PDF (podem divergir).
3. Criar ficha de regra e dados estruturados por lotes pequenos: uma classe, categoria, família de magias. Registrar dúvidas e regras especiais; não completar lacuna por inferência.
4. Validar schemas, IDs, referências, fórmulas, pré-requisitos e cobertura de componentes. IA propõe estrutura, não determina regra oficial. Revisor humano verifica textos, números, tabelas e exceções.
5. Rodar testes, marcar status de automação (`manual/partial/supported`) e gerar compêndios nativos por ferramenta compatível com Foundry alvo. Não escrever diretamente em banco de dados de mundo em execução.
6. Instalar em mundo de teste; verificar busca, arrastar para ficha, efeitos, remoção, atualização e permissões. Só então incluir em versão candidata.

## Compêndios propostos
Raças, subtipos, classes, antecedentes, talentos, habilidades, magias por tradição/círculo, armas, armaduras, itens mundanos, mágicos, propriedades, materiais, condições, manobras, tabelas, monstros, invocações e conteúdo adicional conforme livros. Enciclopédia com referência de fonte/página e pesquisa. Identificadores canônicos permanecem estáveis quando nome muda.

## Atualizar uma revisão
Nunca sobrescrever o arquivo antigo: novo hash e revisão lado a lado. Gerar diff de dados e de interpretação, classificar (texto, dado, mudança mecânica, remoção, novo componente). Migrar schema separado de migrar conteúdo. Atualização de item em uso exige mostrar diff, preservar alteração local e permitir manter versão antiga. Não apagar conteúdo homebrew. Entrada removida vira tombstone ou alias revisado. A migração de personagens só ocorre quando autorizada; reprocessar dependências e testar ganho de nível antigo.

## Direitos
Manter `sources/private/`, extrações e dados licenciados fora do Git por padrão. Não incluir arte dos livros em releases sem autorização. Uma biblioteca que o usuário possui não autoriza automaticamente redistribuição. Definir política de uso privado com o titular. O código próprio deve ser licenciado separadamente de conteúdo e assets; consultar termos das referências antes de reutilização. O kit inclui apenas amostras estruturadas, não os PDFs nem um compêndio reproduzido.

## Qualidade
Cada item deve ter: ID, tipo, fonte, versão, status, dados e comportamento declarativo, teste quando automatizado e revisor. A importação deve falhar de modo explicável sem sobrescrever registro válido. Não aceitar conteúdo importado contendo macros executáveis, HTML inseguro ou fórmulas livres. Sem distribuição até autorização.
