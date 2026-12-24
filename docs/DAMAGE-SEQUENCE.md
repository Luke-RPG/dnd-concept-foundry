# Sequência de dano — fórmula de referência (F3)

**Estado:** APROVADA por Lucas em 17/12/2026 (ADR-039 e adendo). Documento de especificação; sem código. Rolagens injetadas, tudo com origem registrada.

## Entradas
Golpe que acertou (brutal/crítico já resolvidos). Componentes `i`: `{tipo, categoria (físico|elemental|outro), dados, fixos, origem}`. Alvo: `imune[]`, `vuln[]`, `RD(x/tipo)`, `resist[tipo]`, `PVtemp[]` por fonte, `PV`, `CON` (pontuação), tamanho. Atacante: penalidades de estado.

## Etapas (ordem final)

**A. Dano causado, por componente**
`D_i = dados_i·m + brutal_i + fixos_i − penalAtacante_i + extraAlvo_i`
- `m`: multiplicador de crítico, **só nos dados da arma** (p.342). `brutal_i`: +1 dado **puro** da arma (p.353).
- `penalAtacante`: dano reduzido de Machucado/Ferido/Trauma, rolado **por golpe**.
- `extraAlvo`: dados extras que o alvo ferido recebe (+1d4/+1d8/+1d12 cumulativos; Trauma +4/+6/+9). **Entram antes** das mitigações, para poderem ser reduzidos por elas.
- Piso 0; divisões arredondam para baixo (p.4).

**B. Mitigações — todas depois do dano causado**, por componente:
1. Imunidade: tipo imune → `D_i = 0`.
2. Vulnerabilidade (fraqueza): `D_i = 2·D_i` (p.18).
3. Redução: físico `D_i −= RD` (só físico, p.19); elemental `D_i = max(0, D_i − resist)` (pode zerar).
4. Percentuais globais (incorpóreo, enxame) sobre a soma, com floor.
Regra do mínimo da RD: golpe físico anulado só pela RD ainda causa 1 (p.19).
*(A ordem interna 1→2→3 é a mais natural; se Lucas quiser outra, mudar aqui e no teste.)*

**C. Soma:** `S = Σ D_i`.

**D. Aplicação (por último na cadeia):** PV temporário (fontes separadas, do menor para o maior valor; mesma fonte não soma, p.11), depois PV real. `entrouReal` = parte do golpe que entrou em PV real.

**E. Dano maciço (depois de tudo):** golpe **físico e único**, alvo vivo e não imune (imenso/colossal imunes).
`limiar = base(tamanho) + CON` com base 30/50/60/90.
Se `entrouReal ≥ limiar` → Fortitude `CD = 13 + ⌊entrouReal/4⌋`; falha = morte. **Só o que entrou em PV real conta** (limiar e CD).

## Casos fixados
- Dano só em PV temporário nunca ativa dano maciço.
- Zero de dano: nada acontece.
- Recibo guarda `D_i` por etapa (auditoria/desfazer, ADR-037).

## Pontos para teste e decisão futura
- Tipo do `extraAlvo` para fins de RD/resistência/imunidade: **assumido o tipo do componente principal do golpe** até decisão de Lucas (afeta F3-03).
- "Reflexo" de atacar item = valor **total** de Reflexo (decisão: Lucas, 17/12/2026); manobra fora do 1º corte.
