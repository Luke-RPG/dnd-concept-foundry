# Pendências da Bateria de Testes

Itens que **falharam duas tentativas de correção** no Foundry real (ou dependem de decisão de regra). Lucas avalia este arquivo **só no fim** da bateria. Método: [BATERIA-DE-TESTES.md](BATERIA-DE-TESTES.md), seção 12.

Etiquetas: `[bug]` erro de código/dado · `[regra]` livro ambíguo ou sem dado, precisa de decisão · `[motor]` exige motor novo grande · `[ui]` tela/uso.
Não colar texto de livro: descrever com palavras próprias e citar livro/página.

## Resumo

| Etiqueta | Quantidade |
|---|---:|
| [bug] | 0 |
| [regra] | 0 |
| [motor] | 0 |
| [ui] | 0 |

## Modelo de entrada (copiar e preencher)

```
### <Categoria> — <Nome do item>   [etiqueta]
- Bloco / papel: B<n> · Mestre | Jogador
- Como reproduzir (comando do harness ou passos): …
- Esperado (livro, p.…): …
- Obtido: …
- Tentativa 1 (o que mudou, versão): …
- Tentativa 2 (o que mudou, versão): …
- Hipótese da causa: …
- Arquivos envolvidos: …
- Impacto / quem é afetado: …
- Decisão necessária de Lucas: …
```

## Entradas

Todas as entradas anteriores foram **resolvidas por decisão de Lucas em 21/12/2026** (ver ADR-073 em DECISIONS.md e CHANGELOG 0.53.0):

- Raças — Camazotz: tamanho Médio (campo preenchido no item).
- Equipamento — Soqueiras: criado o «Golpe Desarmado» (1d6 + Força, concussivo não letal); as soqueiras somam dano fixo e tipo a ele; quem só tem golpe desarmado não ameaça (sem ataque de oportunidade), nem mago sem arma ou arqueiro só com arco; Monge e o talento Golpe Desarmado fazem o soco ameaçar.
- Invocações: arma sem tipo de dano causa dano concussivo.

(sem pendências abertas)

## Abertas em 21/12/2026 (atualizado na 0.58.0)
Resolvido na 0.58.0 (ver ADR-075 e CHANGELOG): campo «Possui metal» nas armaduras/escudos, investida = ação total, Cimitarra (1 ataque), Arco do Impacto Profundo, Espada Curta da Sorte, 2º teste de efeito (surdez/queda/petrificação/atordoamento), áreas espalhadas, Labirinto de Espinhos, Espiral de Gelo e Morte, Magma Opus, Armadura Pulsante de Gelo, Oratório Santificado (cura), caixa «dano por turno» na ficha da magia, áreas de 4,5 m.

Resolvido na 0.60.0 (ADR-076/077): Magma Opus (raios, elemental já parseado, custo final), Espiral de Gelo e Morte (PV máx. −29, filtro morto-vivo e Sabedoria, condição Abalado), Oratório Santificado (2º conjurador com aceite), Arco do Impacto Profundo (teste de Força automático), efeitos sorteados (Leque Cromático, Padrões Cintilantes, Rajada Prismática, Purgar, Grito Primal), etiqueta de armadura de metal (Atração Chocante, Toque Chocante, Vida Procurando Passagem; Atrair Relâmpago já tinha o dano extra) e subtipos/antecedentes/idiomas como itens.

Abertas em 0.60.0:
- [regra] **Espiral de Gelo e Morte:** mínimo de 1 PV máximo, remover o efeito ao sair da área e o dado 1d10 de especialista: à mão. O pilar (CA 9, dureza 11, 27 PV) é objeto à mão.
- [regra] **Padrão Hipnótico:** filtro de «6 dados de vida ou menos» e a condição de parado (pula a vez) não estão automatizados; só o dano de especialista.
- [regra] **Leque Cromático / Padrões Cintilantes:** o filtro de tamanho (enorme ou menor) é à mão; Exausto soma níveis à mão se o alvo já tinha exaustão.
- [regra] **Idiomas:** o «grupo» de cada idioma (descrição do item) precisa ser preenchido por Lucas; o livro não traz a tabela.
- [teste] Magia sem PV no ator de teste não aplica dano: usar atores com PV máximos preenchidos. A confirmação do dono do 2º conjurador foi testada pelo Mestre (clique de quem é dono); falta testar com um Jogador real aceitando.
- [teste] Cartão do Oratório com 2º conjurador de outro jogador, Arco do Impacto Profundo com ataque real e Padrões Cintilantes (dano + atordoado juntos) não passaram no Foundry real; o resto desta lista passou.
- [UI] Botão «Dano» aparece em magias com dano só de especialista mesmo para quem não é (rola 0).

Ainda abertas:
- [regra] **Pulso de Chamas Divinas:** agora dano de dois tipos (fogo/radiante) que conta uma vez (ADR-075). A cura só vale se o pulso ferir alguém: à mão.
- [regra] **Guardião Solar:** o teletransporte (aliado a 57 m ou mais, só de dia) é à mão; o dano e o atordoamento estão no cartão.
- [motor] **Armadura Pulsante de Gelo:** o pulso se repete no início do turno de quem veste a armadura; hoje a área é cadastrada (emanação 6 m, Fortitude reduz à metade), mas cada pulso é conjurado/relançado à mão. Lentidão por Constituição ≤ 16 também à mão.
- [teste] Jogador: talentos, habilidades de classe, equipamentos e itens mágicos ainda não passaram pela lista inteira (só magias, condições e os itens desta rodada).
- [regra] Item 10 (conferir números exatos com o livro e combinações): Lucas disse que fica para depois.
- Danos «por turno/ao entrar na área»: agora há caixa na ficha da magia; quem «entra» na área no meio do turno continua à mão.
- O HUD do token lista as condições do sistema (não os status do Foundry). A fonte da verdade é a lista `spellFx` da ficha.
- Condições manuais por natureza (tempo/ambiente/Mestre): Trauma Emocional, Fome/Sede, Cansaço Corporal, Intempéries, Privação do Sono, Medo III; testes de visão/audição (Cego/Surdo) só avisam.
- Não retestado no Foundry real: Medo II/IV (correção da perícia em dobro), Medo IV/Paralisado/Petrificado/Indefeso no início do turno.
