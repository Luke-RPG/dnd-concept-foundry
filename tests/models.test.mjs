import assert from "node:assert/strict";
import { test } from "node:test";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { createRequire } from "node:module";

// Usa classes públicas da instalação autorizada, sem copiar código proprietário nem abrir mundos.
const configPath = resolve(".local/test-environment.json");
const app = process.env.FOUNDRY_APP_PATH ?? (existsSync(configPath) ? JSON.parse(readFileSync(configPath)).foundryApp : null);
if (!app) {
  test("TypeDataModels reais V14.371", { skip: "Configure FOUNDRY_APP_PATH ou .local/test-environment.json para validar schemas reais." }, () => {});
} else {
  const release = JSON.parse(readFileSync(resolve(app, "package.json"))).release;
  assert.equal(`${release.generation}.${release.build}`, "14.371", "Teste de schema requer Foundry 14.371.");
  const base = pathToFileURL(resolve(app, "common") + "/").href;
  await import(base + "primitives/_module.mjs");
  const fields = await import(base + "data/fields.mjs");
  const { default: DataModel } = await import(base + "abstract/data.mjs");
  const { default: TypeDataModel } = await import(base + "abstract/type-data.mjs");
  const utils = await import(base + "utils/helpers.mjs");
  globalThis.foundry = { abstract: { DataModel, TypeDataModel }, data: { fields }, utils };
  globalThis.game = { i18n: { localize: value => value } };
  globalThis._loc = value => value;
  const { ConceptActorModel: ActorModel } = await import("../.local-tests/compiled/models/actor.js");
  const { ConceptItemModel: ItemModel } = await import("../.local-tests/compiled/models/item.js");
  test("modelo real mantém atributos ausentes e PV negativo sem inventar defaults", () => {
    const model = new ActorModel({ hp: { current: -2 } });
    assert.equal(model.abilities.str.base, 10, "personagem novo começa com atributo 10 (modificador 0) para a CA base 10 já aparecer");
    assert.equal(model.identity.size, "medium"); assert.equal(model.bases.armor, 0); assert.deepEqual(model.inept.toObject ? model.inept.toObject() : model.inept, { physical: -1, mental: -3, social: -1 });
    assert.equal(model.hp.current, -2);
    assert.equal(model.bases.hp, null);
    assert.deepEqual(model.skills, []);
    assert.equal(model.validate(), true);
  });
  test("serialização real dos modelos permite reabrir sem perda de entradas", () => {
    const data = { identity: { race: "demo", className: "demo", level: 2 }, abilities: { str: { base: 15 } },
      biography: "<script>conteúdo somente texto</script>", skills: [{ id: "s1", name: "Perícia demo", ability: "dex", ranks: 2, base: 1 }],
      resources: [{ id: "r1", name: "Recurso demo", current: 1, max: 4 }] };
    const original = new ActorModel(data);
    const reopened = new ActorModel(JSON.parse(JSON.stringify(original.toObject())));
    assert.deepEqual(reopened.toObject(), original.toObject());
    assert(!Object.hasOwn(reopened.toObject(), "derived"));
  });
  test("schemas reais rejeitam IDs duplicados e escolhas não permitidas", () => {
    assert.throws(() => new ActorModel({ skills: [{ id: "same" }, { id: "same" }] }));
    assert.throws(() => new ActorModel({ skills: [{ id: "s1", ability: "javascript" }] }));
    assert.throws(() => new ItemModel({ category: "arbitrary-code" }));
    assert.throws(() => new ActorModel({ schemaVersion: 99 }));
  });
  test("campos rejeitam números fora de domínio técnico e texto excessivo", () => {
    assert.throws(() => new ActorModel({ abilities: { str: { base: Infinity } } }));
    assert.throws(() => new ActorModel({ identity: { race: "x".repeat(201) } }));
    assert.throws(() => new ActorModel({ bases: { speed: -1 } }));
    assert.throws(() => new ActorModel({ abilities: { str: { base: 1.5 } } }));
  });
  test("Item básico é manual", () => {
    const item = new ItemModel({ description: "Item demonstrativo", quantity: 2 });
    assert.equal(new ItemModel(item.toObject()).quantity, 2);
    assert.equal(item.category, "equipment");
  });
  test("prepareDerivedData real não persiste derivados nem altera PV/Estamina atuais", () => {
    const model = new ActorModel({ identity: { size: "medium", level: 2 }, hp: { current: -2 }, stamina: { current: 0 },
      abilities: { str: { base: 16 }, dex: { base: 14 }, con: { base: 14 }, int: { base: 10 }, wis: { base: 12 }, cha: { base: 8 } },
      bases: { bba: 2, fortitude: 3, reflex: 1, will: 2, armor: 4, shield: 2, naturalArmor: 1, deflection: 1, luck: 1 } });
    const original = JSON.stringify(model.toObject());
    model.prepareDerivedData();
    assert.equal(model.derived.ac.value, 21);
    assert.equal(model.derived.staminaMax.value, 17);
    assert.equal(JSON.stringify(model.toObject()), original);
    assert.equal(model.hp.current, -2);
    assert.equal(model.stamina.current, 0);
    model.prepareDerivedData();
    assert.equal(JSON.stringify(model.toObject()), original);
  });
  test("edição envia somente diferenças e bloqueia conflito no mesmo campo", async () => {
    const { changedFields } = await import("../.local-tests/compiled/applications/form.js");
    const before = { name: "demo", system: { hp: { current: 3 } } };
    assert.deepEqual(changedFields(before, { ...before, system: { hp: { current: 2 } } },
      { ...before, name: "Nome novo" }), { name: "Nome novo" });
    assert.throws(() => changedFields(before, { ...before, name: "Outra edição" },
      { ...before, name: "Nome novo" }), /ErrorConflict/);
  });
  test("templates compilam com Handlebars da instalação e escapam conteúdo do usuário", () => {
    const require = createRequire(pathToFileURL(resolve(app, "package.json")));
    const hbs = require("handlebars").create();
    const translations = JSON.parse(readFileSync("lang/pt-BR.json", "utf8"));
    hbs.registerHelper("localize", key => {
      const value = utils.getProperty(translations, key);
      assert.equal(typeof value, "string", `Chave de localização ausente: ${key}`);
      return value;
    });
    const injected = '<script>alert("demo")</script>';
    const actor = new ActorModel({ biography: injected }).toObject();
    const html = hbs.compile(readFileSync("templates/ui/actor.hbs", "utf8"))({
      actor: { name: injected, img: "icons/svg/mystery-man.svg" }, system: actor, rootId: "fixture", editable: true,
      tabs: { general: { id: "general", cssClass: "active", active: true, label: "DNDCONCEPT.TabGeneral" } },
      abilities: [{ id: "str", label: "DNDCONCEPT.Ability.str", short: "DNDCONCEPT.AbilityShort.str", base: null }]
    });
    assert(!html.includes("<script>"));
    assert(html.includes("&lt;script&gt;"));
    assert(!html.includes('name="system.derived'));
    const item = hbs.compile(readFileSync("templates/ui/item.hbs", "utf8"))({ item: { name: injected },
      system: new ItemModel({ description: injected }).toObject(), rootId: "item", editable: false });
    assert(item.includes("&lt;script&gt;"));
    assert(item.includes("disabled"));
    const card = hbs.compile(readFileSync("templates/ui/check-chat.hbs", "utf8"))({
      title: injected, actorName: "Teste", canForce: true, diceHTML: '<div class="dice-roll">HTML nativo</div>', dice: "1, 20", kept: 20, total: 25,
      modeLabel: "DNDCONCEPT.RollMode.advantage", hasDc: true, dc: 15, hasOutcome: true,
      outcomeLabel: "DNDCONCEPT.Outcome.autosuccess", parts: [{ labelKey: "DNDCONCEPT.Situational", value: 2 }], manualSkill: true
    });
    assert(card.includes("&lt;script&gt;")); assert(!card.includes("<script>"));
    assert(card.includes('<div class="dice-roll">HTML nativo</div>'));
    const dialog = hbs.compile(readFileSync("templates/ui/roll-dialog.hbs", "utf8"))({
      label: injected, isSkill: true, abilities: [{ id: "dex", label: "DNDCONCEPT.Ability.dex", selected: true }],
      modes: [{ id: "normal", label: "DNDCONCEPT.RollMode.normal", selected: true }],
      messages: [{ id: "blind", label: "DNDCONCEPT.MessageMode.blind", selected: true }]
    });
    assert(dialog.includes("&lt;script&gt;")); assert(dialog.includes('name="messageMode"'));
  });
  test("modos de compatibilidade conservam BBA/PV manuais e ativam automático em fichas novas", () => {
    const legacy = new ActorModel({ bases: { bba: 7, hp: 31 } });
    assert.equal(legacy.bbaMode, "base"); assert.equal(legacy.hpMode, "manual");
    assert.equal(legacy.bases.bba, 7); assert.equal(legacy.bases.hp, 31);
    const fresh = new ActorModel({}); assert.equal(fresh.bbaMode, "auto"); assert.equal(fresh.hpMode, "grants");
  });
  test("concessões de DV são validadas e persistem sem generalizar máximo/piso a especiais", () => {
    const grant = { id: "g1", source: "demo", origin: "level", level: 2, count: 2, faces: 8, results: [1, 7], policy: "subsequent" };
    const model = new ActorModel({ hpGrants: [grant] });
    assert.deepEqual(new ActorModel(model.toObject()).hpGrants.map(row => ({ ...row })), [grant]);
    assert.throws(() => new ActorModel({ hpGrants: [{ ...grant, results: [9, 7] }] }));
    assert.throws(() => new ActorModel({ hpGrants: [{ ...grant, origin: "size" }] }));
    assert.throws(() => new ActorModel({ hpGrants: [{ ...grant, results: [2, 2, 2] }] }));
  });
  test("formulário de concessões compila e conserva nomes de campos sem persistir resultados derivados", () => {
    const require = createRequire(pathToFileURL(resolve(app, "package.json")));
    const hbs = require("handlebars").create();
    const translations = JSON.parse(readFileSync("lang/pt-BR.json", "utf8"));
    hbs.registerHelper("localize", key => {
      const value = utils.getProperty(translations, key); assert.equal(typeof value, "string", key); return value;
    });
    const model = new ActorModel({});
    const html = hbs.compile(readFileSync("templates/ui/actor.hbs", "utf8"))({ actor: { name: "demo" }, system: model.toObject(), editable: true,
      hpGrants: [{ id: "g1", index: 0, source: "demo", level: 1, count: 1, faces: 8, resultsText: "8", resolved: "8",
        originOptions: [{ id: "level", label: "DNDCONCEPT.GrantOrigin.level" }], policyOptions: [{ id: "first", label: "DNDCONCEPT.GrantPolicy.first" }] }],
      bbaOptions: [{ id: "auto", label: "DNDCONCEPT.BbaMode.auto" }], hpModeOptions: [{ id: "grants", label: "DNDCONCEPT.HpMode.grants" }],
      resistanceAdjustments: [{ id: "fortitude", label: "DNDCONCEPT.Direct.fortitude", value: 0 }] });
    assert(html.includes('name="system.hpGrants.0.resultsText"'));
    assert(!html.includes('name="system.derived'));
    assert(!html.includes('<fieldset class="concept-body" disabled'));
  });
}
