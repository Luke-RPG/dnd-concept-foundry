# F3 — Fechamento (17/12/2026) — versão 0.5.3 (0.5.2 instalada)

**Estado:** F3 **concluída tecnicamente**; **aceite é de Lucas**. Critério de saída do roteiro ("combate ponta a ponta entre 2 Actors, GM + jogador reais") comprovado no Foundry real (rodadas na 0.4.0 e na 0.5.0, Gamemaster no app + Player2 no navegador embutido).

## Entregue (e como foi comprovado)
| Item | Evidência |
|---|---|
| Alvos e tokens (vinculado / não vinculado, auto-alvo, morto) | Foundry real |
| Ataque simples, ataque total (Ataque Extra, duas armas −6), investida (+2, brutal) | Foundry real |
| Crítico: ameaça → **Confirmar crítico** (nova jogada); imune sem botão; falha vira dano simples | Foundry real |
| Dano: RD (mín. 1), imunidade/vulnerabilidade/resistência, PV temporário, dado extra de ferido, dano maciço, estado de vida (morrendo/morto) | Foundry real (RD, maciço, morrendo); demais em Node |
| Ledger idempotente por operação, clique duplo seguro, **Desfazer** (exato/delta) | Foundry real |
| CA/PV só para o Mestre (injetados no cartão); jogador vê só acerto/erro | Foundry real (limite: legível no console — sem sigilo por flags) |
| **Sem Mestre obrigatório** (ADR-041): jogador rola acerto e dano; dano pendente até o Mestre aplicar; alvo opcional com lembrete; sem alvo = só rolagens | Foundry real (inclusive com `activeGM = null`) |
| Mestre aplica dano pendente (replay das mesmas rolagens) | Foundry real |
| Pedido forjado por jogador sem posse do atacante | Foundry real (recusado) |
| Painel do Mestre, kit de teste (macros), roteiro `F3-LIVE-TEST.md` | Node/macros; painel não exercitado no real |
| Campo **"Soma ao dano"** da arma (Força ou Força ×1,5, duas mãos), padrão "nada" | Node + **Foundry real** (Força); Força ×1,5 só Node |
| Painel do Mestre (listar, Desfazer) e aplicar dano pendente em cartão antigo (defeito do `ready` achado e corrigido na 0.5.2) | Foundry real |

## Não comprovado no Foundry real
- Jogador aplicando dano em alvo que ele **possui** (só Node; o mundo de teste não tem alvo assim).
- Janela abaixo de 1024×768; "Retomar" pelo painel; Força ×1,5 no Foundry real.

## Adiado de propósito (não bloqueia o aceite) → destino
| Pendência | Por que não entra na F3 | Destino |
|---|---|---|
| **Tabelas de efeito de crítico e erro crítico** (por tipo de dano, rolagem d20/d10, durações: ~Livro do Jogador pp. 364–367) | Cada efeito é uma condição com duração (sangramento, derrubado, −4 em testes…) que depende do motor de efeitos/relógio; sem isso, só seria texto copiado do livro | **F6-04** (relógio/expiração) + **F7** (compêndio). Ao implementar: dado do efeito rolado antes do dano (o livro manda) |
| **Tabela de armas** (dano, margem, multiplicador, alcance, especial) | É conteúdo, não motor: o motor já aceita todos os campos por arma; o Mestre/jogador digita ou o Creator cria | **F4-04** (conteúdo local) / **F7** |
| Penalidade de CA do ataque total e da investida (−3/−2 "calculada, não aplicada") | Precisa de efeito com duração (até o próximo turno) | F6-04 |
| Vantagem/desvantagem de fontes reais (flanquear, condições), arma não proficiente (−4 e desvantagem), arma de categoria grande (−8) | Dependem de condições e de proficiência da progressão | F5 / F6 |
| Ataque de oportunidade, Bote, ações rápidas/padrão/completa e custos de Estamina | Exigem economia de ações e reações | **F6-03** (reações/manobras) |
| Estamina gasta em ataque (+dano, evitar crítico etc.), momento e limite | Regra aberta (R-STA-004): decisão de Lucas | Decisão de Lucas → F6 |
| Arredondamento do **Força ×1,5** | O livro não diz; assumi "para baixo" | **Decisão de Lucas** (trivial de mudar) |
| Confirmação de crítico com "proteções que exigem rolagem extra" | Pedido de Lucas: abordar depois | F6 |
| "Dano antes de Confirmar" vale como golpe normal | Escolha de UX minha | Lucas decide se bloqueia |

> **Decisão de Lucas (17/12/2026):** cobertura, flanqueio, ataque de oportunidade e vantagem/desvantagem automáticos ficam para a **F6**.

## Riscos aceitos (ADR-037/040/041)
Sem CAS entre clientes; sem atomicidade entre Actors; cliente adulterado pode forjar rolagens/cartões (nível PF2e); CA/PV legíveis no console; replay de dano pendente falha com "estado mudou" se o alvo mudou a ponto de exigir dados diferentes.

## Próximo passo
1. **Lucas:** fechar o Foundry para instalar a 0.5.1 (backup verificado) e rodar o roteiro curto abaixo.
2. **Lucas:** responder as 3 decisões (Força ×1,5 arredondamento; bloquear Dano antes de Confirmar; ordem F4).
3. Claude: F4 Creator (editores de item/atividade/componente sem programar), conforme `PATH-TO-PLAYABLE.md`.

### Roteiro curto de aceite (10 min, GM + jogador)
1. Jogador ataca Golem → Dano → fica "aguardando"; Mestre clica **Aplicar dano**.
2. Jogador sem alvo: aviso → "Rolar sem alvo" → Dano (nada muda).
3. Item com **Soma ao dano = Força**: dano sobe pelo modificador (sem repetir no "dano fixo").
4. Painel do Mestre abre e lista a operação; **Desfazer** devolve o PV.
