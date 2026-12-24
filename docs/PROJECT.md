# Escopo e requisitos — produto

## Objetivo

Sistema nativo D&D Concept para Foundry VTT que automatize as regras realmente definidas nos livros, reduza trabalho manual e permita a manutenção de conteúdo sem exigir programação para regras já suportadas. Em PT-BR, sem serviços externos obrigatórios, utilizável por jogadores e mestres. O objetivo de maturidade é comparável aos sistemas de referência; não equivale a prometer paridade funcional em uma primeira versão.

## Requisitos funcionais (IDs estáveis)

| ID | Requisito | Critério de aceite resumido |
|---|---|---|
| CORE-01 | Fichas e dados derivados | Alterar atributos, itens, nível e efeitos recalcula estatísticas uma vez, sem duplicação |
| CORE-02 | Rolagens | d20, modificadores, vantagem/desvantagem, visibilidade, detalhamento e exceções por tipo de teste |
| CORE-03 | Recursos | PV, estamina, usos diários, cargas, recursos específicos; consumo e recuperação coerentes |
| CORE-04 | Perícias | Treino, graduações, limites, CD situacional, inepto, Forçar conforme fonte |
| COM-01 | Ataque contra alvo | Selecionar token, resolver CA adequada, acerto e dano; operação registrada |
| COM-02 | Dano | Componentes tipados, redução, resistências, imunidades, cura e estados; prioridade validada |
| COM-03 | Crítico/brutal | Margens, multiplicadores, dados adicionais, confirmação e efeitos oficiais |
| COM-04 | Economia de ações | Ações padrão, movimento, rápidas, livres, totais e exceções conforme livro |
| COM-05 | Manobras e reações | Agarrar, investida, oportunidades, flanquear, escolhas e testes resistidos |
| COM-06 | Área e múltiplos alvos | Templates, seleção, efeitos e testes independentes; exceção/ajuste pelo mestre |
| COM-07 | Invocações e auras | Vínculos, duração, proprietário, proximidade e encerramento |
| ADV-01 | Criação de personagem | Raça/subtipo, atributos, classe, antecedentes, perícias, talentos e equipamento |
| ADV-02 | Progressão | Tabelas por classe, escolhas obrigatórias, pré-requisitos e histórico de concessões |
| ADV-03 | Conteúdo de classe | Dados por nível, escalas, recursos, escolhas, concessão de itens e proficiências |
| MAG-01 | Magias | Tradição, círculo, escola, tags, custo, alvos, resistência, duração, especializações |
| MAG-02 | Itens conjuradores | Varinhas, pergaminhos, cargas, exceções, consumo e testes |
| INV-01 | Inventário | Carga, quantidades, material, dureza, PV de item, espaços, equipar, sintonização |
| CRE-01 | Editor | Mestre cria, edita e duplica conteúdo com campos guiados e regras declarativas |
| CRE-02 | Validação | Predicados/fórmulas seguros, referências válidas, diagnóstico e indicação de suporte |
| LIB-01 | Compêndios | Busca, filtros, referências a regras e arrastar conteúdo para fichas |
| LIB-02 | Versionamento | ID estável, revisão por fonte, cópias locais preservadas, migrações explícitas |
| UX-01 | Inspetor | Exibe origem, valores aplicados/suprimidos e dependências |
| UX-02 | Histórico | Operações, alterações e reversão autorizada e verificável |
| UX-03 | Relógio | Tempo de mundo, duração, descanso, sintonização, biologia |
| UX-04 | Enciclopédia | Consulta de regras indexadas e vinculadas, sem expor dados restritos |
| UX-05 | Segredos | Proteção de dados de GM, itens não identificados, chat privado |
| UX-06 | Simulador | Estatísticas reproduzíveis de acerto/dano com hipóteses explícitas |

## Fichas
Personagem, NPC/monstro, invocação, companheiro, objeto, grupo e veículo quando as regras correspondentes estiverem verificadas. Podem ser subtipos próprios ou especializações de modelo compartilhado; escolha final via ADR. Fichas de jogador devem ser completas; NPCs enxutos. O Foundry permanece a interface de mesa, tokens, cena e chat.

## Escopo obrigatório e não obrigatório

Os nove pontos iniciais da proposta e as seis melhorias acima estão aprovados. Não são entregas obrigatórias: interface de laboratório independente para mestres, três modos globais de automação, compartilhamento comunitário dedicado e gerenciador amplo de regras alternativas. Teste interno, confirmação de escolhas obrigatórias, validação do Creator e preservação de conteúdo local continuam requisitos essenciais. Exportação/importação nativa básica poderá ser usada como infraestrutura de manutenção, não como plataforma de compartilhamento.

## Não funcionais
- Integridade: operações auditáveis, idempotentes, com autorização e conflitos detectados; nenhuma alteração silenciosa.
- Performance: caches apenas derivados, invalidação por dependências e medição em cenas de referência; não fixar números sem benchmark.
- Acessibilidade: teclado, contraste, texto em vez de cor isolada, layout compacto/responsivo.
- Compatibilidade: fixar uma versão estável alvo, testar migrações e não prometer suporte a gerações não testadas.
- Privacidade: informações restritas fora de campos sincronizados indevidamente; logs sem credenciais.
- Evolução: novo conteúdo que usa componentes existentes não exige alteração do código. Nova mecânica pode exigir extensão do motor. Indicar automação completa/parcial/manual por conteúdo.
- Direitos: conteúdo privado, autorização e revisão antes de distribuir.

## Definição de pronto para 1.0
Campanha piloto completa no escopo dos livros autorizados e auditados; matriz de cobertura publicada internamente; não há falhas críticas de integridade/segurança; migração e backup testados; instruções de instalação, criação de conteúdo e limitações claras. Recursos não suportados devem estar explicitamente identificados; decisões narrativas não serão automatizadas à força.
