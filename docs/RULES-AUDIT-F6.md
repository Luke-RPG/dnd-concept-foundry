# Auditoria de regras da F6 (magias)
Fontes: Livro do Jogador R95 cap. IX p.380–386 (conjuração, concentração, áreas, dano, resistência, RM); p.~365 "Conjurar na defensiva/montado/agarrado/submerso"; Livros de Magias R23. A página 385 não tem texto extraível e não foi lida como imagem.
## Implementado (comprovado em testes Node e/ou no Foundry real)
| Regra | Onde | Evidência |
|---|---|---|
| CD = 10 + círculo + mod. do atributo-chave (+ especialista) | `spellDc` | teste + real (CD 19) |
| Nível de conjurador entre o mínimo da magia e o atual | `casterLevelRange` | teste |
| Dado por nível com teto (Bola de Fogo) | `damageDiceAt` | teste + real (10d6) |
| Resistência: 1 natural falha, 20 passa; anula/metade | `saveSucceeds`, `saveOutcome` | teste + real |
| RM: 1d20 + nível de conjurador ≥ RM; só alvo único | `beatsSpellResistance` | teste + real |
| Concentração: dano 10+½dano+círculo; clima 9+c; movimento violento 13+c; defensiva 15+c | `concentrationDc` | teste + real (CD 18) |
| Bônus de dano do conjurador soma UMA vez | `spellDamageInput` | teste + real |
| Duração em rodadas/minutos/horas e expiração | `durationSeconds`, hook `updateWorldTime` | teste + real |
| Uma magia de concentração por vez | `addActive` | teste |
## Pendências para Lucas (nada foi decidido por conta própria além do marcado "adotado")
1. ~~Dano de Bola de Fogo~~ — **resolvido por Lucas (18/12/2026):** +1d6 por nível só ACIMA do nível em que a magia é adquirida (Bola de Fogo do Mago: 6º +1d6, 7º +2d6…), só conjurando por espaço; varinha e pergaminho usam o nível mínimo. Itens 2 e 3 (metade depois da mitigação; maior dos dois na concentração) e falha de magia gastar o espaço: **confirmados**.
2. ~~"Reduz à metade"~~ — **confirmado por Lucas (18/12/2026):** a metade vale sobre o total já mitigado (arredonda para baixo).
3. ~~Manter concentração ao sofrer dano~~ — **confirmado por Lucas:** vale o **maior** dos dois (CD 15 ou metade do dano).
4. ~~Falha de magia (chance %)~~ — **confirmado por Lucas:** a magia é perdida e o espaço, gasto.
5. **Penalidade de Machucado/Ferido no dano da magia:** não aplicada (só vale arma até Lucas decidir).
6. ~~RM do alvo~~ — **feito na 0.11.0:** campo RM na ficha (barra lateral); o teste de RM já vem preenchido com o valor do alvo e pode ser corrigido na hora.
7. **Especialista que troca o dado** (ex.: Raio de Fogo 1d4→1d8): o modelo só soma número fixo; editar à mão.
8. **Crítico de magia de toque:** 20 natural ameaça e confirma (x2 só nos dados), seguindo o texto de p.381.
9. **Preparar/aprender magias por classe** (Mago, Feiticeiro, Bruxo, Místico, Druida…): manual, sem controle no sistema.
10. **Cobertura, flanqueio, ataque de oportunidade, vantagem, auras, invocações, gabarito de área:** adiados.

## Campos novos da ficha (0.11.0, pedidos de Lucas em 18/12/2026)
| Campo | Regra / fonte | Estado |
|---|---|---|
| Agarrar = BBA + mod. de Força | R95 p.14 (lista de BBA); ficha de exemplo (+4 −1 = +3) | implementado; **pendente:** o livro lido não cita modificador de tamanho no Agarrar — não foi aplicado |
| Carga média/pesada por Força (1 a 26) | R95 p.375 (tabela); estado leve/média/pesada | implementado só **informativo**; as penalidades (deslocamento, iniciativa, CA, ataque) não são aplicadas automaticamente |
| "Força+" acima de 26 | R95 p.375 ("x10 kg") | **pendente:** texto ambíguo; acima de 26 a carga fica indefinida |
| Peso das moedas 0,01 kg | R95 p.270 | implementado (PL, PO, PP, PC) |
| Idiomas | ficha de exemplo | texto livre |
| Peso do item (kg) | — | campo novo; item sem peso não entra na soma e é avisado |
| RM | R95 p.386 | campo numérico (0 = sem RM) |
