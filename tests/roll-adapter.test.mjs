import assert from "node:assert/strict";
import { test } from "node:test";
import { demoData } from "./fixtures/actor.mjs";
import { rollActorCheck } from "../.local-tests/compiled/foundry/roll-adapter.js";

function setup({ dice = [12], answer = {}, mismatch = false } = {}) {
  const data = demoData();
  const calls = { rolls: [], messages: [], templates: [] };
  const actor = { id: "demo", name: "Actor demo", isOwner: true, system: { toObject: () => structuredClone(data) } };
  const env = { data, actor, calls, onDialog: null, onEvaluate: null };
  const values = { mode: "normal", situational: 0, dc: "", messageMode: "public", ability: "dex", ...answer };
  class FakeRoll {
    constructor(formula, bonus) { this.formula = formula; this.bonus = bonus; calls.rolls.push(this); }
    async evaluate(options) {
      this.options = options; this.dice = [{ faces: 20, results: dice.map(result => ({ result })) }];
      const kept = this.formula.includes("kl1") ? Math.min(...dice) : Math.max(...dice);
      this.total = kept + this.bonus.base + this.bonus.situational + (mismatch ? 1 : 0);
      env.onEvaluate?.(); return this;
    }
    async render() { return '<div class="dice-roll">native demo</div>'; }
    async toMessage(message, options) { calls.messages.push({ message, options }); return { id: "chat-demo" }; }
  }
  globalThis.game = { user: { id: "u1", isGM: false }, users: { contents: [{ id: "gm1", isGM: true }] }, settings: { get: () => "public" },
    i18n: { localize: key => key, format: (key, data) => key + JSON.stringify(data) } };
  globalThis.foundry = {
    dice: { Roll: FakeRoll }, documents: { ChatMessage: { getSpeaker: ({ actor }) => ({ actor: actor.id }) } },
    applications: { api: { DialogV2: { input: async () => { if (env.onDialog) return env.onDialog(values); return values; } } },
      handlebars: { renderTemplate: async (path, context) => { calls.templates.push({ path, context }); return "<section>fixture</section>"; } } }
  };
  return env;
}
for (const messageMode of ["public", "gm", "blind", "self"]) {
  test("adaptador delega visibilidade nativa V14: " + messageMode, async () => {
    const env = setup({ answer: { messageMode, dc: 20, situational: 2 } });
    const before = JSON.stringify(env.data);
    await rollActorCheck(env.actor, { kind: "ability", ability: "str" });
    assert.equal(env.calls.rolls[0].formula, "1d20 + @base + @situational");
    assert.deepEqual(env.calls.rolls[0].bonus, { base: 3, situational: 2 });
    assert.deepEqual(env.calls.messages[0].options, { messageMode });
    assert.equal(env.calls.rolls[0].options.allowInteractive, messageMode !== "blind");
    assert.equal(JSON.stringify(env.data), before);
    assert.equal(Object.hasOwn(env.calls.messages[0].options, "rollMode"), false);
  });
}
test("cancelamento e falta de permissão não lançam dados nem enviam chat", async () => {
  let env = setup(); env.onDialog = () => null;
  assert.equal(await rollActorCheck(env.actor, { kind: "d20" }), null);
  assert.equal(env.calls.rolls.length, 0);
  env = setup(); env.actor.isOwner = false;
  await assert.rejects(rollActorCheck(env.actor, { kind: "d20" }), /ErrorPermission/);
  assert.equal(env.calls.rolls.length, 0);
});
test("mudança de snapshot ou de permissão durante diálogo cancela a operação", async () => {
  for (const change of [env => { env.data.hp.current++; }, env => { env.actor.isOwner = false; }]) {
    const env = setup(); env.onDialog = values => { change(env); return values; };
    await assert.rejects(rollActorCheck(env.actor, { kind: "d20" }), /ErrorRollConflict|ErrorPermission/);
    assert.equal(env.calls.rolls.length, 0);
  }
});
test("mudança durante avaliação e divergência de total impedem publicação", async () => {
  let env = setup(); env.onEvaluate = () => { env.data.hp.current++; };
  await assert.rejects(rollActorCheck(env.actor, { kind: "d20" }), /ErrorRollConflict/);
  assert.equal(env.calls.messages.length, 0);
  env = setup({ mismatch: true });
  await assert.rejects(rollActorCheck(env.actor, { kind: "d20" }), /ErrorRollMismatch/);
  assert.equal(env.calls.messages.length, 0);
});

test("sessão de ficha invalidada durante diálogo/avaliação bloqueia rolagem antiga mesmo com ownership recuperado", async () => {
  for (const stage of ["onDialog", "onEvaluate"]) {
    const env = setup(); let valid = true;
    env[stage] = values => { valid = false; return values; };
    await assert.rejects(rollActorCheck(env.actor, { kind: "d20" }, () => valid), /ErrorPermission/);
    assert.equal(env.calls.messages.length, 0);
    if (stage === "onDialog") assert.equal(env.calls.rolls.length, 0);
  }
});
test("rolagem privada sem destinatário GM não cai silenciosamente em público", async () => {
  for (const messageMode of ["gm", "blind"]) {
    const env = setup({ answer: { messageMode } }); game.users.contents = [];
    await assert.rejects(rollActorCheck(env.actor, { kind: "d20" }), /ErrorNoGmRecipient/);
    assert.equal(env.calls.rolls.length, 0); assert.equal(env.calls.messages.length, 0);
  }
});
test("perícia usa seleção explícita do diálogo e não reescreve o atributo persistido", async () => {
  const env = setup({ answer: { ability: "cha" } });
  env.data.skills = [{ id: "s1", name: "demo", ability: "dex", ranks: 3, base: 1, notes: "" }];
  await rollActorCheck(env.actor, { kind: "skill", skillId: "s1" });
  assert.equal(env.calls.rolls[0].bonus.base, 3);
  assert.equal(env.data.skills[0].ability, "dex");
});
test("ajuste, CD e visibilidade inválidos nunca chegam à API Roll", async () => {
  for (const answer of [{ situational: "1d20" }, { dc: "@str" }, { messageMode: "everyone" }, { mode: "1d100" }]) {
    const env = setup({ answer });
    await assert.rejects(rollActorCheck(env.actor, { kind: "d20" }));
    assert.equal(env.calls.rolls.length, 0);
  }
});
