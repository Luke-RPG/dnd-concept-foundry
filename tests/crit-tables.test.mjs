import test from "node:test"; import assert from "node:assert/strict";
import { CRIT_TABLES } from "../.local-tests/compiled/data/crit-tables.js";
import { critCandidates, fumbleTableFor, resolveRow, nextTrauma, traumaLevel, extraDamageFx, recoveryOf } from "../.local-tests/compiled/engine/combat/crit-effects.js";
import { parseEffects } from "../.local-tests/compiled/engine/effects/item-effects.js";
import { rulesFromText } from "../.local-tests/compiled/engine/items/spec.js";
import { conditionOf } from "../.local-tests/compiled/engine/items/automation.js";

test("cada tabela cobre 1..dado e o tamanho bate com o livro", () => {
  const sizes = { cortante: 20, perfurante: 20, concussivo: 20, fogo: 10, necrotico: 10, acido: 10, sonico: 4, energia: 4, veneno: 4, radiante: 4, frio: 10, eletricidade: 10, "e-clava": 20, "e-arco": 10, "e-mangual": 10, "e-laminas": 20, "e-lancas": 20, "e-polvora": 10, "e-natural-cortante": 6, "e-natural-concussivo": 6, "e-natural-perfurante": 6 };
  assert.equal(CRIT_TABLES.length, Object.keys(sizes).length);
  for (const t of CRIT_TABLES) { assert.equal(t.rows.length, t.die, t.id); assert.equal(t.die, sizes[t.id], t.id); }
});
test("linhas de efeito e condições das tabelas são válidas", async () => {
  for (const t of CRIT_TABLES) for (const [i, r] of t.rows.entries()) {
    const fx = await resolveRow(t, i + 1, async f => 1);
    if (fx.lines) { const p = parseEffects(fx.lines); assert.deepEqual(p.errors, [], `${t.id} #${i + 1}: ${fx.lines}`); }
    for (const c of fx.conds) assert.ok(conditionOf(c), `${t.id} #${i + 1}: condição ${c}`);
    if (fx.extraDice) assert.ok(rulesFromText(extraDamageFx(fx, t.id).join(" ; ")), `${t.id} #${i + 1}`);
  }
});
test("tabelas candidatas: um tipo, dois tipos, apelidos e tipos sem tabela", () => {
  assert.deepEqual(critCandidates(["cortante"]).map(t => t.id), ["cortante"]);
  assert.deepEqual(critCandidates(["cortante", "fogo:radiante"]).map(t => t.id), ["cortante", "fogo", "radiante"]);
  assert.deepEqual(critCandidates(["Ácido"]).map(t => t.id), ["acido"]);
  assert.deepEqual(critCandidates(["flamejante"]).map(t => t.id), ["fogo"]);
  assert.deepEqual(critCandidates(["psiquico", "forca"]), []);
});
test("erro crítico: grupo pelo nome da arma (a mais específica vence) e armas naturais", () => {
  assert.equal(fumbleTableFor("Espada Longa Flamejante +1", ["cortante"])?.id, "e-laminas");
  assert.equal(fumbleTableFor("Lança Curta", ["perfurante"])?.id, "e-lancas");
  assert.equal(fumbleTableFor("Mangual Pesado", ["concussivo"])?.id, "e-mangual");
  assert.equal(fumbleTableFor("Machado Grande", ["cortante"])?.id, "e-laminas");
  assert.equal(fumbleTableFor("Maça Pesada", ["concussivo"])?.id, "e-clava");
  assert.equal(fumbleTableFor("Arco Longo", ["perfurante"])?.id, "e-arco");
  assert.equal(fumbleTableFor("Garras (natural)", ["cortante"])?.id, "e-natural-cortante");
  assert.equal(fumbleTableFor("Golpe Desarmado", ["concussivo"])?.id, "e-natural-concussivo");
  assert.equal(fumbleTableFor("Pistola de Pólvora", ["perfurante"])?.id, "e-polvora");
  assert.equal(fumbleTableFor("Vara misteriosa", ["concussivo"]), null);
});
test("resolver: dano de atributo em dado, duração em rodadas, dano extra e maximizado", async () => {
  const per = CRIT_TABLES.find(t => t.id === "perfurante"), f = async x => x === "1d4" ? 3 : 1;
  const a = await resolveRow(per, 1, f); assert.equal(a.lines, "atributo:des -3 sem-tipo"); assert.match(a.text, /3 de dano em Destreza/); assert.equal(a.seconds, null); assert.equal(a.recovery.kind, "permanent");
  const cor = CRIT_TABLES.find(t => t.id === "cortante");
  const b = await resolveRow(cor, 8, f); assert.equal(b.extraDice, "2d10"); assert.deepEqual(b.conds, ["Sangrando"]); assert.equal(b.recovery.kind, "heal"); assert.equal(b.seconds, null);
  assert.deepEqual(extraDamageFx(b, "cortante"), ["dados 2d10 cortante"]);
  const m = await resolveRow(cor, 12, f); assert.equal(m.maximize, true); assert.deepEqual(extraDamageFx(m, "cortante"), ["maximizar"]);
  const son = CRIT_TABLES.find(t => t.id === "sonico"), s = await resolveRow(son, 1, f); assert.equal(s.seconds, 24); assert.deepEqual(s.conds, ["Surdo"]); assert.equal(s.sheetEffect, true); assert.match(s.text, /^Surdez/);
  const ins = await resolveRow(cor, 16, f); assert.equal(ins.sheetEffect, false); assert.equal(ins.recovery.kind, "instant");
});
test("erro crítico: texto sorteado, duração em turnos e evento instantâneo", async () => {
  const cl = CRIT_TABLES.find(t => t.id === "e-clava"), f = async x => x === "1d4" ? 2 : 1;
  const a = await resolveRow(cl, 2, f); assert.match(a.text, /voa 3 m/); assert.equal(a.sheetEffect, false);
  const b = await resolveRow(cl, 1, f); assert.equal(b.seconds, 24); assert.equal(b.lines, "fortitude -4 sem-tipo"); assert.equal(b.sheetEffect, true);
  const c = await resolveRow(cl, 20, f); assert.equal(c.sheetEffect, false);
  const d = await resolveRow(cl, 7, f); assert.deepEqual(d.conds, ["Trauma II"]);
  const pol = CRIT_TABLES.find(t => t.id === "e-polvora"), e = await resolveRow(pol, 5, f); assert.equal(e.seconds, 12); assert.deepEqual(e.conds, ["Caído"]);
});
test("Trauma sobe um nível por crítico confirmado: I, depois II (com o I), depois III", () => {
  assert.equal(traumaLevel([]), 0);
  assert.deepEqual(nextTrauma([]), { name: "Trauma I", level: 1, already: false });
  assert.equal(nextTrauma(["Trauma I"]).name, "Trauma II");
  assert.equal(nextTrauma(["Trauma II", "Trauma I"]).name, "Trauma III");
  assert.deepEqual(nextTrauma(["Trauma III", "Trauma II", "Trauma I"]), { name: "Trauma III", level: 3, already: true });
});
test("recuperação do livro é lida como manual", () => {
  assert.equal(recoveryOf("permanente", null).kind, "permanent");
  assert.equal(recoveryOf("5 rodadas", null).seconds, 30);
  assert.equal(recoveryOf("297 ou mais de cura ou 48h de descanso", null).kind, "heal");
  assert.equal(recoveryOf("instantânea", null).kind, "instant");
  assert.equal(recoveryOf("", 4).seconds, 24);
});
