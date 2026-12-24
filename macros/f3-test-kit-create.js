/**
 * D&D Concept — Kit de teste F3 (CRIAR). Macro de script para colar no Foundry (tipo "Script"), executar como Mestre.
 *
 * O QUE FAZ: cria 5 Actors de TESTE com armas (itens) e 1 Scene "F3 — Arena de Testes" com 6 tokens.
 * Tudo recebe a marca flags.dnd-concept.testKit = "f3-test-kit". Só CRIA documentos novos; nunca altera nem apaga nada que já exista.
 * REVERSÃO: execute o macro "f3-test-kit-remove.js" (apaga somente documentos com a marca).
 * SEGURANÇA: só roda no mundo de laboratório (dandd-concept-laboratorio), como GM, com o sistema dnd-concept >= 0.3.0.
 * Recomendado: backup do mundo antes (Foundry fechado) — o macro pede confirmação e descreve o que vai criar.
 * Valores de arma/defesa são DADOS DE TESTE informados por nós, não regras oficiais.
 */
const KIT = /*KIT-START*/{
  "tag": "f3-test-kit",
  "world": "dandd-concept-laboratorio",
  "scene": { "name": "F3 — Arena de Testes", "width": 2400, "height": 1600, "grid": 100 },
  "actors": [
    { "key": "aldo", "name": "Aldo Teste", "type": "character", "img": "icons/svg/sword.svg", "playerOwned": true, "disposition": 1, "pos": [200, 200],
      "system": {
        "bbaMode": "auto", "hpMode": "manual",
        "identity": { "race": "Humano (teste)", "className": "Guerreiro (teste)", "level": 5, "size": "medium" },
        "abilities": { "str": { "base": 16 }, "dex": { "base": 14 }, "con": { "base": 14 }, "int": { "base": 10 }, "wis": { "base": 12 }, "cha": { "base": 8 } },
        "bases": { "fortitude": 4, "reflex": 1, "will": 1, "armor": 4, "shield": 2, "naturalArmor": 0, "deflection": 0, "luck": 0, "hp": 40, "hitDice": 5, "hitDie": "d10", "speed": 9 },
        "hp": { "current": 50 }, "stamina": { "current": 17 },
        "combat": { "extraAttacks": 1 }
      },
      "items": [
        { "name": "Espada Longa (teste)", "weapon": { "count": 1, "sides": 8, "damageType": "cortante", "damageCategory": "physical", "flat": 3, "attackAbility": "str", "attackBonus": 0, "critMin": 19, "critMultiplier": 2 } },
        { "name": "Adaga (teste)", "weapon": { "count": 1, "sides": 4, "damageType": "perfurante", "damageCategory": "physical", "flat": 1, "attackAbility": "dex", "attackBonus": 0, "critMin": 19, "critMultiplier": 2 } },
        { "name": "Tocha Flamejante (teste)", "weapon": { "count": 1, "sides": 6, "damageType": "fogo", "damageCategory": "elemental", "flat": 0, "attackAbility": "str", "attackBonus": 0, "critMin": 20, "critMultiplier": 2 } },
        { "name": "Maça Devastadora (teste: dano maciço)", "weapon": { "count": 4, "sides": 12, "damageType": "impacto", "damageCategory": "physical", "flat": 40, "attackAbility": "str", "attackBonus": 0, "critMin": 20, "critMultiplier": 2 } }
      ] },
    { "key": "orc", "name": "Orc Teste", "type": "creature", "img": "icons/svg/skull.svg", "disposition": -1, "pos": [500, 200], "linkedToken": true,
      "system": {
        "bbaMode": "base", "hpMode": "manual",
        "identity": { "race": "Orc (teste)", "className": "Criatura (teste)", "level": 3, "size": "medium" },
        "abilities": { "str": { "base": 16 }, "dex": { "base": 10 }, "con": { "base": 14 }, "int": { "base": 8 }, "wis": { "base": 10 }, "cha": { "base": 8 } },
        "bases": { "bba": 3, "fortitude": 3, "reflex": 1, "will": 1, "armor": 3, "shield": 0, "naturalArmor": 0, "deflection": 0, "luck": 0, "hp": 30, "hitDice": 3, "hitDie": "d8", "speed": 9 },
        "hp": { "current": 36 }, "stamina": { "current": 17 }
      },
      "items": [
        { "name": "Machado (teste)", "weapon": { "count": 1, "sides": 12, "damageType": "cortante", "damageCategory": "physical", "flat": 3, "attackAbility": "str", "attackBonus": 0, "critMin": 20, "critMultiplier": 3 } }
      ] },
    { "key": "golem", "name": "Golem de Pedra Teste", "type": "creature", "img": "icons/svg/statue.svg", "disposition": -1, "pos": [800, 200], "linkedToken": true,
      "system": {
        "bbaMode": "base", "hpMode": "manual",
        "identity": { "race": "Constructo (teste)", "className": "Criatura (teste)", "level": 6, "size": "large" },
        "abilities": { "str": { "base": 20 }, "dex": { "base": 8 }, "con": { "base": 20 }, "int": { "base": 1 }, "wis": { "base": 10 }, "cha": { "base": 1 } },
        "bases": { "bba": 6, "fortitude": 5, "reflex": 1, "will": 2, "armor": 0, "shield": 0, "naturalArmor": 6, "deflection": 0, "luck": 0, "hp": 60, "hitDice": 6, "hitDie": "d10", "speed": 6 },
        "hp": { "current": 96 }, "stamina": { "current": 35 },
        "combat": { "critImmune": true, "rdAmount": 5, "rdExcept": "adamantina", "immune": "veneno", "vulnerable": "sonico", "resist": "fogo:5" }
      },
      "items": [
        { "name": "Punho de Pedra (teste)", "weapon": { "count": 1, "sides": 8, "damageType": "impacto", "damageCategory": "physical", "flat": 5, "attackAbility": "str", "attackBonus": 0, "critMin": 20, "critMultiplier": 2 } }
      ] },
    { "key": "rato", "name": "Rato Frágil Teste", "type": "creature", "img": "icons/svg/mystery-man-black.svg", "disposition": -1, "pos": [800, 400], "linkedToken": true,
      "system": {
        "bbaMode": "base", "hpMode": "manual",
        "identity": { "race": "Rato (teste)", "className": "Criatura (teste)", "level": 1, "size": "small" },
        "abilities": { "str": { "base": 4 }, "dex": { "base": 14 }, "con": { "base": 8 }, "int": { "base": 2 }, "wis": { "base": 10 }, "cha": { "base": 4 } },
        "bases": { "bba": 0, "fortitude": 0, "reflex": 2, "will": 0, "armor": 0, "shield": 0, "naturalArmor": 0, "deflection": 0, "luck": 0, "hp": 5, "hitDice": 1, "hitDie": "d4", "speed": 6 },
        "hp": { "current": 4 }, "stamina": { "current": 5 }
      },
      "items": [] },
    { "key": "boneco", "name": "Boneco de Treino Teste", "type": "creature", "img": "icons/svg/target.svg", "disposition": 0, "pos": [1100, 200], "linkedToken": true,
      "system": {
        "bbaMode": "base", "hpMode": "manual",
        "identity": { "race": "Alvo (teste)", "className": "Criatura (teste)", "level": 1, "size": "medium" },
        "abilities": { "str": { "base": 10 }, "dex": { "base": 10 }, "con": { "base": 10 }, "int": { "base": 10 }, "wis": { "base": 10 }, "cha": { "base": 10 } },
        "bases": { "bba": 0, "fortitude": 0, "reflex": 0, "will": 0, "armor": 0, "shield": 0, "naturalArmor": 0, "deflection": 0, "luck": 0, "hp": 300, "hitDice": 1, "hitDie": "d8", "speed": 0 },
        "hp": { "current": 300 }, "stamina": { "current": 5 }
      },
      "items": [] }
  ],
  "extraTokens": [
    { "actorKey": "orc", "name": "Orc Teste (token NÃO vinculado)", "pos": [500, 400], "disposition": -1, "actorLink": false }
  ]
}/*KIT-END*/;

(async () => {
  const NS = "dnd-concept", fail = (m) => { ui.notifications.error("Kit F3: " + m); };
  if (!game.user.isGM) return fail("somente o Mestre.");
  if (game.system.id !== NS) return fail("sistema errado.");
  if (game.world.id !== KIT.world) return fail(`este macro só roda no mundo ${KIT.world} (atual: ${game.world.id}).`);
  if (foundry.utils.isNewerVersion("0.3.0", game.system.version)) return fail("é preciso o sistema dnd-concept 0.3.0 ou mais novo.");
  const marked = (d) => d.getFlag(NS, "testKit") === KIT.tag;
  const already = [...game.actors.filter(marked), ...game.scenes.filter(marked)];
  if (already.length) return fail(`já existem ${already.length} documentos do kit. Rode o macro de remoção antes de criar de novo.`);

  const players = game.users.filter((u) => !u.isGM);
  const options = ['<option value="">(ninguém — só o Mestre controla o Aldo)</option>', ...players.map((u) => `<option value="${u.id}">${foundry.utils.escapeHTML(u.name)}</option>`)].join("");
  const answer = await foundry.applications.api.DialogV2.input({
    window: { title: "Kit de teste F3 — criar" }, modal: true, rejectClose: false, ok: { label: "Criar kit" },
    content: `<p>Vai <strong>criar</strong> ${KIT.actors.length} personagens/criaturas de teste (com armas), 1 cena e ${KIT.actors.length + KIT.extraTokens.length} tokens, todos marcados como kit de teste.
      Nada existente é alterado. Para desfazer: macro de remoção. Valores são dados de teste, não regras oficiais.</p>
      <label>Dono do Aldo Teste (jogador)<select name="player">${options}</select></label>
      <label><input type="checkbox" name="activate" checked> Ativar a cena depois de criar</label>` });
  if (!answer) return ui.notifications.info("Kit F3: cancelado, nada foi criado.");

  const created = { actors: [], scene: null };
  try {
    const byKey = new Map();
    for (const a of KIT.actors) {
      const ownership = { default: 0 };
      if (a.playerOwned && answer.player) ownership[answer.player] = CONST.DOCUMENT_OWNERSHIP_LEVELS.OWNER;
      const items = a.items.map((i) => ({ name: i.name, type: "basic", img: "icons/svg/sword.svg",
        system: { category: "equipment", quantity: 1, description: "Item de teste (F3).", weapon: { enabled: true, ...i.weapon } },
        flags: { [NS]: { testKit: KIT.tag } } }));
      const actor = await Actor.create({ name: a.name, type: a.type, img: a.img, system: a.system, items, ownership,
        prototypeToken: { name: a.name, actorLink: true, disposition: a.disposition, texture: { src: a.img } },
        flags: { [NS]: { testKit: KIT.tag } } });
      if (!actor) throw new Error("Falha ao criar " + a.name);
      created.actors.push(actor); byKey.set(a.key, actor);
    }
    const g = KIT.scene.grid;
    const scene = await Scene.create({ name: KIT.scene.name, width: KIT.scene.width, height: KIT.scene.height, padding: 0, grid: { size: g },
      tokenVision: false, flags: { [NS]: { testKit: KIT.tag } } });
    if (!scene) throw new Error("Falha ao criar a cena");
    created.scene = scene;
    const tokens = [
      ...KIT.actors.map((a) => ({ name: a.name, actorId: byKey.get(a.key).id, actorLink: true, x: a.pos[0], y: a.pos[1], width: 1, height: 1, disposition: a.disposition, texture: { src: a.img } })),
      ...KIT.extraTokens.map((t) => { const base = KIT.actors.find((a) => a.key === t.actorKey);
        return { name: t.name, actorId: byKey.get(t.actorKey).id, actorLink: t.actorLink, x: t.pos[0], y: t.pos[1], width: 1, height: 1, disposition: t.disposition, texture: { src: base.img } }; })
    ];
    await scene.createEmbeddedDocuments("Token", tokens);
    if (answer.activate) await scene.activate();
    ui.notifications.info(`Kit F3 criado: ${created.actors.length} atores e a cena "${scene.name}". Siga docs/F3-LIVE-TEST.md.`);
  } catch (e) {
    console.error("Kit F3", e);
    fail("falha durante a criação (" + (e?.message ?? e) + "). Rode o macro de remoção para limpar o que foi criado.");
  }
})();
