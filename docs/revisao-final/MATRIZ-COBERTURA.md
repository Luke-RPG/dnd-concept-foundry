# MATRIZ DE COBERTURA — o que foi conferido e com que prova

> Versão testada: 0.87.2 → corrigida até 0.87.5 · 23/12/2026. **Leitura de código e livro (E1)** foi feita pelos seis auditores; **prova no Foundry real (E4/E5)** está na coluna da direita. Nada abaixo foi publicado ou enviado ao GitHub.
> Legenda: E1 código+livro · E2 teste Node · E3 usou · E4 número conferido no Foundry real (Mestre) · E5 + Jogador também.

| # | Área | Documento | Regras analisadas (confere / diverge / não automatizado / ambíguo) | Prova no Foundry real | Situação |
|---|---|---|---|---|---|
| 01 | Rolagens, testes, CD | [01](01-rolagens-e-testes.md) | 29 → 22 / 1 / 1 / 5 | d20 fixo reproduzível (harness); fórmula de dado conferida | só leitura nos demais casos |
| 02 | Cálculos da ficha | [02](02-calculos-da-ficha.md) | 56 → 38 / 3 / 7 / 8 | **carga** 104/104 (E4); CA e BBA vistos na ficha de teste | parcial |
| 03 | Perícias | [03](03-pericias.md) | 32 → 18 / 4 / 6 / 4 | — | só leitura |
| 04 | Ataque e acerto | [04](04-ataque-e-acerto.md) | 40 → 27 / 2 / 7 / 4 | ataque d20 15 + BBA 2 + For 3 = 20 → acerto (E5) | parcial |
| 05 | Dano | [05](05-dano.md) | 35 → 25 / 2 / 3 / 5 | dano d8 + For, aplicar, PV certo (E5); alvo Imenso (E5) | parcial |
| 06 | Itens e aprimoramentos | [06](06-itens-e-aprimoramentos.md) | 88 linhas → 32 / 14 / 37 / 5 | Explosão por multiplicador só em Node (E2) | só leitura + Node |
| 07 | Inventário e consumíveis | [07](07-inventario-e-consumiveis.md) | 50 → 28 / 4 / 11 / 7 | **poção**: 2d6+2 = 10 PV, quantidade 2→1 (E4) | parcial |
| 08 | Magias | [08](08-magias.md) | 46 regras → 25 / 2 / 12 / 7; amostra de 60 magias → 39 / 10 / 8 / 3 | **Bola de Fogo** completa (área, alvos, salvaguarda, dano, PV) e **Escudo Arcano** (CA, duração) (E4) | parcial |
| 09 | Efeitos e condições | [09](09-efeitos-e-condicoes.md) | 51 → 37 / 3 / 8 / 3 | condição «Carga Média/Pesada» aplicada sozinha (E4) | parcial |
| 10 | Talentos, habilidades, classes, raças | [10](10-talentos-habilidades-classes-racas.md) | ~190 linhas (classes, raças, talentos, habilidades, progressão) | — | só leitura (OCR de 20 classes conferido à vista; ~20 só pela assinatura) |
| 11 | Descanso, tempo, perigos | [11](11-descanso-tempo-perigos.md) | 38 → 21 / 1 / 7 / 9 | relógio do mundo avançado 30 s / 70 s (E4) | parcial |
| 12 | Combate | [12](12-combate.md) | 34 → 21 / 0 / 9 / 4 | — | só leitura |
| 13 | Ficha do Grupo, HUD, chat | [13](13-grupo-hud-chat.md) | 20 casos | — | só leitura |
| 14 | Navegar e conteúdo | [14](14-navegar-e-conteudo.md) | 20 casos | Jogador lê os 4.278 itens (E5) | parcial |
| 15 | Imagens e ícones | [15](15-imagens-e-icones.md) | varredura dos 4.278 itens | 3.652 arquivos, 0 faltando (E3) | feito em lote |
| 16 | Textos e tabelas | [16](16-textos-e-tabelas.md) | varredura dos 4.278 itens | 0 links quebrados, 0 `undefined`, 1 descrição vazia (E3) | feito em lote |
| 17 | Interface, visual, acessibilidade | [17](17-ui-visual-acessibilidade.md) | 18 casos | — | só leitura (sem `:focus-visible` em vários painéis; ~106 fontes < 12 px) |
| 18 | Permissões e segurança | [18](18-permissoes-seguranca.md) | 24 casos | **jogador não altera/cria/apaga o que não é dele (E5)**; **furo de dano adulterado provado e corrigido (E5)**; jogador não grava o selo (E5) | feito nos pontos principais |
| 19 | Dados, migração, desempenho | [19](19-dados-migracao-performance.md) | 17 casos | — (desempenho **não medido**) | só leitura |
| 20 | Instalação e GitHub | [20](20-instalacao-e-github.md) | checklist | instalou 4 vezes com backup e hash conferido (E4) | checklist pronto, **nada publicado** |

## Resumo de achados por gravidade (auditores, antes das correções)
- **P0** (perde dado/trava): nenhum confirmado.
- **P1**: ~20 apontados; **7 corrigidos** (S-01, ACH-203, ACH-803, ACH-603, ACH-613/711, ACH-183 e M-02 como P2) e 2 **não se confirmaram** (ACH-1411, ACH-401/901). O restante está aberto em [ACHADOS](ACHADOS.md).
- **P2/P3**: ~150 nas listas das áreas.

## O que NÃO foi feito (honesto)
- A maioria dos casos de teste numéricos dos 20 documentos continua **pendente** como Mestre **e** Jogador; só os listados na coluna «Prova» foram executados.
- Desempenho (4.278 itens), zoom 150/200 %, contraste sobre o fundo real do vitral, importar/exportar, migração de campanha antiga: não medidos.
- As propriedades manuais de arma/armadura foram **avaliadas** (esforço por item em [06](06-itens-e-aprimoramentos.md), seção 2.4–2.5), não automatizadas nesta rodada, exceto Explosão por multiplicador.
