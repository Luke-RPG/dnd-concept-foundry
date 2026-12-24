# 20 — Instalação, `system.json` e pacote para o GitHub

> Versão 0.87.2 · Lucas decidiu (ADR-087): **GitHub, licenças e `system.json` de instalação por URL só depois da bateria de testes.** Este documento lista o que falta; **nada foi publicado**.

## 1. Escopo
Instalador local (`scripts/install-system.ps1`), `system.json`, o que vai e o que não vai para o Git, peso do repositório, segredos, caminhos privados, o conteúdo do mundo (4.278 itens) em outro computador, licenças.

## 2. Estado hoje (E1, lido no código)
| Ponto | Estado |
|---|---|
| Instalador local | `scripts/install-system.ps1` exige `-FoundryClosed`, faz backup automático, copia `dist/` para `Data/systems/dnd-concept`. Testado muitas vezes (E4). |
| `system.json` | `id`, `version` 0.87.2, `compatibility` 14.371 (mín./verificado/máx.), `esmodules`, `styles`, `languages`, `documentTypes`. **Faltam** `url`, `manifest`, `download`, `license`, `readme`, `bugs`. A `description` fala de «Fase 1 / candidata de laboratório» (desatualizada). `authors` genérico. |
| `packs` | `[]` — **o sistema é publicado vazio**. Os 4.278 itens, 46 modelos de invocação, atores e cenas vivem só no **mundo** de Lucas. |
| Repositório | pacote git de ~384 MB; `assets/` 104 MB (7.574 arquivos); `m0.png…m9.png` na raiz e PNGs de protótipo versionados; pastas de livros e PDFs fora do Git (`.gitignore` ok). |
| Segredos | nenhum segredo achado na árvore nem no histórico (busca por padrões de chave); `.env*`, `*.key`, `*.pem` ignorados. |
| Caminhos privados | `<pasta do usuário>` e `<pasta do Foundry>` aparecem em 7 arquivos de doc/script (sem risco de segurança, mas ruim para outro PC). |
| Texto de livro no Git | aceito por Lucas (ADR-087); PDFs e texto integral continuam fora. |
| Licença das imagens | Flux: «a confirmar» em `assets/icones/CREDITOS.md`. |

## 3. Checklist «pronto para publicar no GitHub» (nenhum item foi feito)
| # | Item | Situação | Quem decide |
|---|---|---|---|
| G-01 | Bateria de testes concluída e achados P0/P1 corrigidos | em andamento | Claude |
| G-02 | Decidir **como o conteúdo (4.278 itens) chega a outro computador**: (a) compêndios no sistema; (b) arquivo de importação do próprio sistema (`item-io`) guardado fora do Git; (c) copiar o mundo | pendente | **Lucas** |
| G-03 | Preencher `system.json`: `url`, `manifest`, `download`, `license`, `description` nova | pendente | Lucas (URL do repositório) |
| G-04 | Escolher licença do código e confirmar licença das imagens geradas | pendente | **Lucas** |
| G-05 | Tirar `m0..m9.png` da raiz e PNGs pesados de protótipo do Git (ou aceitar o peso) | pendente | Lucas |
| G-06 | Tirar caminhos pessoais dos docs/scripts (usar variáveis/parâmetros) | pendente | Claude |
| G-07 | Fluxo de versão: `package.json`, `system.json`, `package-lock.json`, CHANGELOG, STATUS iguais | já é praticado | Claude |
| G-08 | Release com zip do `dist/` (`system.json` + `scripts` + `styles` + `lang` + `templates` + `assets`) | pendente | Lucas |
| G-09 | Testar instalação limpa em **outro computador/pasta** a partir do zip | pendente | Claude + Lucas |
| G-10 | README público curto (o que é, como instalar, aviso de «sem livros») | pendente | Claude |

## 4. Casos de teste
| ID | ★ | Passos | Esperado | Evid. |
|---|---|---|---|---|
| RV-INS-T01 | ★ | `npm run check` | testes, tipos, build e instalador verdes | E2 (verde em 0.87.2: 1.083 testes) |
| RV-INS-T02 | ★ | Instalar com Foundry fechado e abrir o mundo | versão nova no rodapé; sem erro no console | E4 (feito nas versões anteriores) |
| RV-INS-T03 |  | Rodar o instalador **com** Foundry aberto | recusa com mensagem clara | pendente |
| RV-INS-T04 |  | Conferir o backup criado | pasta existe e abre | E4 (feito antes da revisão) |
| RV-INS-T05 |  | Instalar a partir do zip numa pasta vazia | sistema aparece na lista de sistemas | pendente |
| RV-INS-T06 |  | Abrir mundo vazio em outro PC e importar o conteúdo | itens e ícones aparecem | pendente (depende de G-02) |
| RV-INS-T07 |  | Atualizar de 0.87.2 para a versão nova com o mundo existente | nenhum dado perdido | pendente |

## 5. Erros possíveis
| Erro | Detecção | Correção | Grav. |
|---|---|---|---|
| Instalar por cima com Foundry aberto | RV-INS-T03 | instalador já exige `-FoundryClosed`; falhar cedo | P1 |
| Sistema sem conteúdo em outro PC (`packs: []`) | RV-INS-T06 | decisão G-02 | P1 (para publicar) |
| `compatibility.maximum` 14.371 impede abrir em versão mais nova | ler `system.json` | alargar só depois de testar | P3 |
| Pacote git de 384 MB lento de clonar | `git count-objects` | G-05, depois considerar limpar histórico (só com OK de Lucas) | P2 |
| Texto de livro/PDF subir por engano | `.gitignore` + busca de PDFs rastreados | manter a regra; teste de CI simples | P2 |

## 6. Status
Checklist escrito; **nada publicado, nenhum push**. Os itens G-02, G-04, G-05 e G-08 dependem de decisão de Lucas e estão em [DECISOES-PENDENTES](DECISOES-PENDENTES.md).
