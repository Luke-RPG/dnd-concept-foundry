import { ABILITIES, assertUniqueIds, type ActorData } from "../data/contracts.js";
import { INEPT_DEFAULTS } from "../engine/progression/skills.js";
import { adjustment, decimal, integer, stableId, text } from "./fields.js";
import { deriveActor, type ActorDerived } from "../engine/stats.js";
import { applyProgression, NO_PROGRESSION, type ProgressionInfo } from "../engine/progression/derive.js";
import { effectiveBonuses } from "../engine/progression/subtypes.js";
import type { ClassData, RaceData } from "../engine/progression/class-table.js";
import { deriveActorWithModifiers } from "../engine/modifiers/integration.js";
import { passiveBatch, situationBatch, selectorBatch, replacedBases, replacedDirect, dexCapOf, type PassiveSource, type PassiveItem } from "../engine/modifiers/from-items.js";
import { isPassiveActive } from "../engine/modifiers/from-items.js";
import { armorEffects, NO_ARMOR, lacksStrength, type ArmorEffects } from "../engine/armor/penalties.js";
import { goliasSeismic, sensesOf } from "../data/sense-table.js";
import { normalizeFx } from "../engine/spells/spell-fx.js";
import { itemAuto, slugOf } from "../engine/items/automation.js";
import { applyLadder, classDiceAt, classRadiusAt, classValueAt } from "../engine/items/class-uses.js";
import { auraIn } from "./aura-registry.js";
import { parseEffects, statEffects, saveEffects, effectSelector, type SourcedEffect } from "../engine/effects/item-effects.js";
import { derivedEffects } from "../engine/conditions/condition-rules.js";
import { availableEffects, acEffects, parseSituations, type BookEffect } from "../engine/situations/catalog.js";
import { checkProficiency } from "../engine/proficiency/proficiency.js";
import { gearInfo, profSources } from "../foundry/proficiency.js";
import { SIZES, SIZE_RULES } from "../engine/rules.js";
import { collectTraits, EMPTY_TRAITS, type TraitSummary, type TraitProfile } from "../engine/traits/collect.js";
import { validateHitDieGrant } from "../engine/hit-points.js";

const fields = foundry.data.fields;
export class ConceptActorModel extends foundry.abstract.TypeDataModel {
  declare schemaVersion: ActorData["schemaVersion"];
  declare identity: ActorData["identity"];
  declare abilities: ActorData["abilities"];
  declare bases: ActorData["bases"];
  declare hp: ActorData["hp"];
  declare stamina: ActorData["stamina"];
  declare skills: ActorData["skills"];
  declare resources: ActorData["resources"];
  declare biography: string;
  declare magicResistance: number;
  declare languages: string;
  declare coins: NonNullable<ActorData["coins"]>;
  declare derived: ActorDerived;
  declare passiveSources: readonly PassiveSource[];
  /** Traços derivados (sentidos, deslocamentos, idiomas, RM) — calculados, nunca gravados (ADR-055). */
  declare traits: TraitSummary;
  declare senses: string;
  declare situations: string;
  /** AUT-5 (ADR-061): efeitos escritos nas habilidades/talentos ativos (calculado, não gravado). */
  declare itemEffects: readonly SourcedEffect[];
  /** tamanho efetivo (efeitos «tamanho +1», ex. Forma Selvagem); igual ao da ficha quando nada muda */ declare effectiveSize: string;
  /** efeitos de aura que ESTA ficha emite (raio já somado aos aumentos); quem recebe é calculado pelo adaptador da cena (ADR-070) */
  declare auraSources: readonly SourcedEffect[];
  /** linhas de resistência/imunidade a dano de itens vestidos (somadas às defesas no combate) */ declare itemDefense: string;
  /** 1.1.0: as mesmas linhas de defesa, por origem (nome do item/talento/habilidade), para a janela «Defesas de dano» listar de onde vem cada resistência/RD */ declare itemDefenseSources: { readonly name: string; readonly text: string }[];
  declare spellFx: readonly import("../engine/spells/spell-fx.js").AppliedFx[];
  /** AUT-2c/AUT-3 (ADR-059): penalidades de armadura, efeitos do livro disponíveis e situações ligadas (calculados, não gravados). */
  declare armor: ArmorEffects;
  declare bookEffects: readonly BookEffect[];
  declare activeSituations: ReadonlySet<string>;
  declare traitInputs: { sources: { origin: { kind: "race" | "feature" | "feat" | "spell" | "item"; name: string }; profile: TraitProfile }[]; manual: { senses: string; languages: string; rm: number }; level: number | null } | null;
  declare passiveError: string;
  declare progression: ProgressionInfo;
  declare passiveReplaced: readonly { type: string; manual: number; direct?: boolean }[];
  declare bbaMode: ActorData["bbaMode"];
  declare hpMode: ActorData["hpMode"];
  declare hpGrants: ActorData["hpGrants"];
  declare direct: ActorData["direct"];
  declare combat: ActorData["combat"];

  static override defineSchema(): Record<string, foundry.data.fields.DataField> {
    return {
      schemaVersion: new fields.NumberField({ required: true, initial: 1, choices: [1] }),
      combat: new fields.SchemaField({
        dead: new fields.BooleanField({ required: true, initial: false }), critImmune: new fields.BooleanField({ required: true, initial: false }),
        temp: new fields.ArrayField(new fields.SchemaField({ sourceId: stableId(), amount: adjustment() })),
        rdAmount: adjustment(), rdExcept: text("", 64), rdExtra: text("", 300), immune: text("", 300), vulnerable: text("", 300), resist: text("", 300),
        extraAttacks: adjustment(),
        twoWeapon: new fields.StringField({ required: true, initial: "off", choices: ["off", "none", "two-weapon", "two-weapon-greater"] })
      }),
      bbaMode: new fields.StringField({ required: true, choices: ["auto", "base", "total"],
        initial: (data: Partial<ActorData>) => data.bases?.bba == null ? "auto" : "base" }),
      hpMode: new fields.StringField({ required: true, choices: ["manual", "grants"],
        initial: (data: Partial<ActorData>) => data.bases?.hp == null ? "grants" : "manual" }),
      direct: new fields.SchemaField({ bbaSubtype: adjustment(), bbaOther: adjustment(), fortitude: adjustment(), reflex: adjustment(), will: adjustment(), initiative: adjustment(),
        hpOther: adjustment(), hpOtherSource: text(), hpConApplications: adjustment(), hpConSource: text() }),
      hpGrants: new fields.ArrayField(new fields.SchemaField({ id: stableId(), source: text(),
        origin: new fields.StringField({ required: true, initial: "special", choices: ["level", "race", "size", "special"] }),
        level: integer(), count: integer(), faces: integer(), results: new fields.ArrayField(integer()),
        policy: new fields.StringField({ required: true, initial: "explicit", choices: ["explicit", "first", "subsequent"] }) })),
      identity: new fields.SchemaField({
        race: text(), subtype: text(), className: text(),
        level: new fields.NumberField({ required: true, nullable: true, initial: null,
          validate: (value: number) => Number.isSafeInteger(value) && value >= 1 && value <= 20,
          validationError: "DNDCONCEPT.ErrorLevel" }),
        size: new fields.StringField({ required: true, blank: true, initial: "medium", choices: ["", ...SIZES] }),
        alignment: text(), background: text(), vision: text("", 120), tags: text("", 1000), height: text("", 40), bodyWeight: text("", 40)
      }),
      abilities: new fields.SchemaField(Object.fromEntries(ABILITIES.map(id =>
        [id, new fields.SchemaField({ base: integer(10) })]))),
      bases: new fields.SchemaField({
        bba: integer(), fortitude: integer(), reflex: integer(), will: integer(),
        armor: integer(0), shield: integer(0), naturalArmor: integer(0), deflection: integer(0), luck: integer(0),
        hp: integer(), hitDice: integer(), hitDie: text(), speed: decimal()
      }),
      hp: new fields.SchemaField({ current: integer() }),
      stamina: new fields.SchemaField({ current: integer() }),
      skills: new fields.ArrayField(new fields.SchemaField({
        id: stableId(), name: text(), ability: new fields.StringField({ required: true, initial: "str", choices: ABILITIES }),
        ranks: integer(), base: integer(), notes: text("", 2000), trained: new fields.BooleanField({ required: true, initial: false })
      })),
      inept: new fields.SchemaField({ physical: adjustment(INEPT_DEFAULTS.physical), mental: adjustment(INEPT_DEFAULTS.mental), social: adjustment(INEPT_DEFAULTS.social) }),
      magicResistance: new fields.NumberField({ required: true, nullable: false, initial: 0, validate: (v: number) => Number.isSafeInteger(v) && v >= 0 && v <= 99, validationError: "DNDCONCEPT.ErrorInteger" }),
      languages: text("", 300),
      senses: text("", 200),
      situations: text("", 200),
      coins: new fields.SchemaField({ cp: adjustment(), sp: adjustment(), gp: adjustment(), pp: adjustment() }),
      resources: new fields.ArrayField(new fields.SchemaField({
        id: stableId(), name: text(), current: integer(), max: integer()
      })),
      biography: text("", 30000)
    };
  }

  /** Personagens antigos com os três valores de Inepto em 0 (nunca preenchidos) recebem os valores padrão do livro/ficha de exemplo. */
  static override migrateData(source: Record<string, unknown>): Record<string, unknown> {
    const inept = source.inept as { physical?: number; mental?: number; social?: number } | undefined;
    if (inept && !inept.physical && !inept.mental && !inept.social) source.inept = { ...INEPT_DEFAULTS };
    return super.migrateData(source);
  }
  static override validateJoint(data: ActorData): void {
    try {
      assertUniqueIds(data.skills);
      assertUniqueIds(data.resources);
      assertUniqueIds(data.hpGrants);
      for (const grant of data.hpGrants) validateHitDieGrant(grant);
    } catch (error) {
      const code = error instanceof Error ? error.message : "DNDCONCEPT.ErrorHitDie";
      throw new Error(typeof game === "undefined" ? code : game.i18n.localize(code));
    }
  }

  override prepareDerivedData(): void {
    this.#derive();
    // RM com modificador de atributo (ex.: Pixie): precisa dos modificadores já calculados.
    const mods = Object.fromEntries(ABILITIES.map(id => [id, this.derived?.abilities?.[id]?.value ?? null])) as Record<string, number | null>;
    if (this.traitInputs) this.traits = collectTraits(this.traitInputs.sources, this.traitInputs.manual, this.traitInputs.level, mods);
    // ADR-070: RM e deslocamento vindos de itens/talentos (sem condição)
    const plain = (o: string) => this.itemEffects.filter(e => e.target.kind === "other" && e.target.other === o && e.when === "");
    const rmFx = plain("spellResistance");
    if (rmFx.length) this.traits = { ...this.traits, rm: this.traits.rm + rmFx.reduce((a, e) => a + e.value, 0), rmParts: [...this.traits.rmParts, ...rmFx.map(e => ({ origin: { kind: "item" as const, name: e.source }, value: e.value }))] };
    const fly = plain("flySpeed").reduce((a, e) => Math.max(a, e.value), 0);
    if (fly > 0) this.traits = { ...this.traits, speeds: { ...this.traits.speeds, fly: Math.max(fly, (this.traits.speeds as { fly?: number }).fly ?? 0) } as typeof this.traits.speeds };
    const spd = plain("speed").reduce((a, e) => a + e.value, 0), cur = (this.derived as unknown as { speed?: { value: number | null } } | undefined)?.speed;
    if (spd !== 0 && cur && typeof cur.value === "number") this.derived = { ...this.derived, speed: { ...cur, value: Math.round((cur.value + spd) * 10) / 10 } } as typeof this.derived;
    this.#applyConditions();
  }

  /** Condições (ADR-074): perda de Destreza na CA, deslocamento, PV máximos. Só mexe no derivado; nada é gravado. */
  #applyConditions(): void {
    const names = this.spellFx.map(f => f.spell); if (!names.length || !this.derived) return;
    const d = this.derived as unknown as Record<string, { value: number | null; inputs: { id: string; value: number | null; source: string }[] } & Record<string, unknown>>;
    const ce = derivedEffects(names, { con: (this.derived as unknown as { abilities?: { con?: { score?: number | null } } }).abilities?.con?.score ?? null });
    const adjust = (key: string, delta: number, source: string): void => { const c = d[key]; if (!c || typeof c.value !== "number" || delta === 0) return; d[key] = { ...c, value: c.value + delta, inputs: [...c.inputs, { id: "condition", value: delta, source }] } as never; };
    if (ce.loseDex.length) for (const key of ["ac", "touchAC"]) { const dex = d[key]?.inputs.find(i => i.id === "dex")?.value ?? 0; if (typeof dex === "number" && dex > 0) adjust(key, -dex, "Condição: " + ce.loseDex.join(", ") + " (perde a Destreza na CA)"); }
    const spd = d["speed"]; if (spd && typeof spd.value === "number" && (ce.speedMult !== 1 || ce.speedAdd !== 0 || ce.speedCap !== Infinity)) { const v = Math.max(0, Math.min(ce.speedCap, Math.round((spd.value * ce.speedMult + ce.speedAdd) * 10) / 10)); adjust("speed", v - spd.value, "Condição: deslocamento"); }
    const hp = d["hpMax"]; if (hp && typeof hp.value === "number" && ce.hpMaxMult !== 1) adjust("hpMax", Math.floor(hp.value * ce.hpMaxMult) - hp.value, "Condição: PV máximos");
  }

  #derive(): void {
    // Snapshot persistido: não aplica efeitos, não rola e não chama Document.update.
    const raw = this.toObject() as unknown as ActorData;
    this.passiveSources = []; this.passiveError = ""; this.passiveReplaced = [];
    this.effectiveSize = raw.identity.size; this.traits = EMPTY_TRAITS; this.armor = NO_ARMOR; this.itemEffects = []; this.auraSources = []; this.itemDefense = ""; this.itemDefenseSources = []; this.spellFx = []; this.bookEffects = []; this.activeSituations = new Set();
    // F4-02 (ADR-043): bônus passivos dos itens entram pelo motor de modificadores da F2; falha aqui nunca derruba a ficha.
    const owner = (this as unknown as { parent: unknown }).parent as { id?: string | null; items?: { contents: { id: string; name: string; type: string; system: { category: string; passive?: unknown } }[] } } | null;
    // F5-01 (ADR-045): classe e raça/subtipo (itens do personagem) definem BBA/resistências base e modificadores de atributo.
    const all = (owner?.items?.contents ?? []) as unknown as { name: string; system: { category: string; classData?: ClassData; raceData?: RaceData } }[];
    const cls = all.find(i => i.system.category === "class"), race = all.find(i => i.system.category === "race");
    // AUT-1 (ADR-055): traços da raça (sentidos, deslocamentos, idiomas, RM) + anotações manuais. A velocidade da raça só vale se a ficha não tiver valor manual.
    const raceProfile = (race as unknown as { system: { profile?: TraitProfile } } | undefined)?.system.profile;
    this.traitInputs = { sources: race && raceProfile ? [{ origin: { kind: "race", name: race.name }, profile: raceProfile }] : [], manual: { senses: raw.senses ?? "", languages: [raw.languages ?? "", ...all.filter(i => i.system.category === "language").map(i => i.name)].filter(Boolean).join(", "), rm: raw.magicResistance ?? 0 }, level: raw.identity.level };
    this.traits = collectTraits(this.traitInputs.sources, this.traitInputs.manual, this.traitInputs.level);
    if (raw.bases.speed === null && this.traits.speeds.land !== undefined) raw.bases.speed = this.traits.speeds.land;
    // ADR-076: bônus = raça (legado) + SOMA de todos os subtipos da ficha (itens da categoria «subtipo»)
    const eff = effectiveBonuses(all as never), subNames = all.filter(i => i.system.category === "subtype").map(i => i.name);
    const applied = applyProgression(raw, cls?.system.classData ? { name: cls.name, data: cls.system.classData } : null, race || subNames.length ? { name: race?.name ?? subNames.join(" + "), data: eff.total } : null);
    const hpSwap = ((owner?.items?.contents ?? []) as unknown as { name: string }[]).map(i => slugOf(i.name)), data: ActorData = hpSwap.includes("mente-sobre-materia") ? { ...applied.data, hpFirstLevelAbility: "int" } : hpSwap.includes("sabedoria-sobre-materia") ? { ...applied.data, hpFirstLevelAbility: "wis" } : applied.data; this.progression = applied.info ?? NO_PROGRESSION;
    // AUT-2b (ADR-057): armadura/escudo equipados entram na CA pelo bônus do próprio item; sem proficiência o bônus vale metade (para baixo).
    const profs = profSources((owner?.items?.contents ?? []) as unknown as Parameters<typeof profSources>[0]);
    type GearRaw = { kind: string; armorBonus: number | null; enhancement: number; maxDex: number | null; weaponClass: string; handed: string; armorClass: string; properties: string };
    let pre: ReturnType<typeof deriveActor> | null = null; try { pre = deriveActor(data); } catch { /* nível inválido: sem Força para a regra de Força mínima */ }
    const strScore = pre?.abilities.str.score ?? null;
    const items: PassiveItem[] = (owner?.items?.contents ?? []).map(i => {
      const g = (i.system as unknown as { gear?: GearRaw }).gear;
      const gear = g && (g.kind === "armor" || g.kind === "shield") ? { kind: g.kind as "armor" | "shield", armorBonus: g.armorBonus, enhancement: g.enhancement ?? 0, maxDex: g.maxDex, lacksStrength: lacksStrength({ strengthReq: (g as unknown as { strengthReq: number | null }).strengthReq ?? null }, strScore), proficient: checkProficiency(gearInfo({ name: i.name, system: { category: i.system.category, gear: g } }), profs).ok } : undefined;
      return { id: i.id, name: i.name, category: i.system.category, passive: i.system.passive as PassiveItem["passive"], gear };
    });
    const dexCap = dexCapOf(items); if (dexCap !== null) data.dexCap = dexCap;
    // AUT-2c: penalidades das armaduras/escudos equipados; redução de deslocamento vira o deslocamento-base da ficha.
    const wornRaw = (owner?.items?.contents ?? []).filter(i => (i.system as unknown as { passive?: { active?: string } }).passive?.active === "on");
    const worn = wornRaw.flatMap(i => { const g = (i.system as unknown as { gear?: { kind: string; checkPenalty: number | null; speedPenalty: string; strengthReq: number | null; weaponClass: string; handed: string; armorClass: string; properties: string } }).gear; return g && (g.kind === "armor" || g.kind === "shield") ? [{ name: i.name, kind: g.kind as "armor" | "shield", checkPenalty: g.checkPenalty, speedPenalty: g.speedPenalty, strengthReq: g.strengthReq, proficient: checkProficiency(gearInfo({ name: i.name, system: { category: i.system.category, gear: g } }), profs).ok }] : []; });
    const baseSpeed = data.bases.speed ?? SIZE_RULES[data.identity.size as keyof typeof SIZE_RULES]?.speed ?? null;
    this.armor = armorEffects(worn, strScore, baseSpeed);
    if (this.armor.speedTo !== null) data.bases.speed = this.armor.speedTo;
    // AUT-3: efeitos do livro que o personagem já atende; as situações ligadas na ficha valem para a CA.
    this.activeSituations = new Set(parseSituations(raw.situations ?? ""));
    this.bookEffects = availableEffects({ skills: data.skills, featNames: (owner?.items?.contents ?? []).filter(i => i.system.category === "feat").map(i => i.name), abilityScores: { cha: pre?.abilities.cha.score ?? null } });
    const sit = situationBatch(owner?.id ?? "actor", acEffects(this.bookEffects, this.activeSituations).map(e => ({ id: e.id, label: e.label, value: e.value, bonusType: e.bonusType })));
    // AUT-5: efeitos escritos nas habilidades/talentos ativos; os incondicionais de CA/ataque/iniciativa/resistência entram no motor.
    const fxItems = (owner?.items?.contents ?? []).filter(i => ((i.system.category === "feat" || i.system.category === "feature" || i.system.category === "background") && isPassiveActive({ category: i.system.category, passive: i.system.passive as PassiveItem["passive"] })) || (i.system.category === "equipment" && (i.system.passive as { active?: string } | undefined)?.active === "on"));
    const spellFx = normalizeFx((owner as unknown as { getFlag?(s: string, k: string): unknown } | null)?.getFlag?.("dnd-concept", "spellFx"));
    this.spellFx = spellFx;
    {   // 28/12: sentidos vindos de raça, habilidades, talentos, itens usados e magias ativas (tabela de dados) entram na tabela de Sentidos — e daí na visão do token
      const items = (owner?.items?.contents ?? []) as unknown as { name: string; system: { category: string; passive?: unknown } }[], extra: { origin: { kind: "race" | "feature" | "feat" | "spell" | "item"; name: string }; profile: TraitProfile }[] = [];
      const mk = (kind: "race" | "feature" | "feat" | "spell" | "item", name: string, senses: string): void => { if (senses) extra.push({ origin: { kind, name }, profile: { senses, languages: "", moveLand: null, moveFly: null, moveSwim: null, moveClimb: null, rmBase: null, rmHalfLevel: false } }); };
      const seen = new Set<string>();
      for (const i of items) { const c = i.system.category; if (!seen.has(c + i.name) && (c === "race" || ((c === "feature" || c === "feat" || c === "equipment") && isPassiveActive({ category: c as never, passive: i.system.passive as never })))) { seen.add(c + i.name); mk(c === "race" ? "race" : c === "equipment" ? "item" : (c as "feature" | "feat"), i.name, c === "feat" && slugOf(i.name) === "sentido-sismico-golias" ? goliasSeismic(pre?.abilities.wis.baseValue ?? null) : sensesOf(i.name)); } }
      for (const f of spellFx) if (!seen.has("spell" + f.spell)) { seen.add("spell" + f.spell); mk("spell", f.spell, sensesOf(f.spell)); }
      if (extra.length) { this.traitInputs = { ...this.traitInputs!, sources: [...this.traitInputs!.sources, ...extra] }; this.traits = collectTraits(this.traitInputs.sources, this.traitInputs.manual, this.traitInputs.level); }
    }
    const nowT = (globalThis as unknown as { game?: { time?: { worldTime?: number } } }).game?.time?.worldTime ?? 0;
    const clsOwn0 = (owner?.items?.contents ?? []).find(i => i.system.category === "class") as { system: { classData?: { levels?: unknown } } } | undefined, lvC = Number(raw.identity?.level ?? 0) || 0;
    const clsVals = classValueAt((clsOwn0?.system.classData?.levels ?? {}) as never, lvC), clsDice = classDiceAt((clsOwn0?.system.classData?.levels ?? {}) as never, lvC);
    const pactoSobrenatural = ((owner?.items?.contents ?? []) as unknown as { name: string }[]).some(i => slugOf(i.name) === "pacto-com-o-sobrenatural");   // +1 na categoria de RD e na Resistência Diabólica do bruxo
    const fillCls = (text0: string, source: string): string => { const text = applyLadder(text0, lvC); return fillCls0(text, source); };
    const fillCls0 = (text: string, source: string): string => !/\{(valor|dado)(:[a-z0-9-]+)?\}/.test(text) ? text : text.split("\n").map(l => { let ok = true; const r = l.replace(/\{(valor|dado)(?::([a-z0-9-]+))?\}/g, (_m, k: string, key?: string) => { const v = (k === "valor" ? clsVals : clsDice).get(key ?? slugOf(source)); if (v === undefined) ok = false; const plus = k === "valor" && pactoSobrenatural && /^(reducao-de-dano|resistencia-diabolica)/.test(slugOf(source)) ? 1 : 0; return String((Number(v ?? 0)) + plus); }); return ok ? r : ""; }).filter(Boolean).join("\n");
    this.itemEffects = [...spellFx.filter(f => !(typeof f.suppressedUntil === "number" && f.suppressedUntil > nowT)).flatMap(f => parseEffects(f.lines).effects.map(e => ({ ...e, source: f.spell }))), ...fxItems.flatMap(i => parseEffects(fillCls(itemAuto(i as never)?.effects ?? "", i.name)).effects.map(e => ({ ...e, source: i.name, itemId: i.id })))];
    { const lv = Number(raw.identity?.level ?? 0) || 0; const ownItems = ((this as unknown as { parent: unknown }).parent as unknown as { items?: { contents: { system: { category?: string; featData?: { group?: string }; passive?: { active?: string } } }[] } } | null)?.items?.contents ?? [];
      const count = (s: string): number => s === "attuned" ? ownItems.filter(i => i.system.passive?.active === "on").length : ownItems.filter(i => i.system.category === "feat" && i.system.featData?.group === s.slice(5)).length;
      this.itemEffects = this.itemEffects.map(e => { if (!e.scale || e.scale === "circle") return e; const rank = (id: string): number => Number((raw.skills as unknown as Record<string, { ranks?: number | null }> | undefined)?.[id]?.ranks ?? 0) || 0, score = (id: string): number => Number((pre?.abilities as unknown as Record<string, { score?: number | null }> | undefined)?.[id]?.score ?? 0) || 0, mod = (id: string): number => Number((pre?.abilities as unknown as Record<string, { value?: number | null }> | undefined)?.[id]?.value ?? 0) || 0, n = e.scale === "initiative" ? Number((pre as unknown as { initiative?: { value?: number | null } } | null)?.initiative?.value ?? 0) || 0 : e.scale === "modsum" ? ["str", "dex", "con", "int", "wis", "cha"].reduce((s, k) => s + mod(k), 0) : e.scale === "level" ? lv : e.scale === "halfLevel" ? Math.floor(lv / 2) : e.scale.startsWith("mod:") ? mod(e.scale.slice(4)) : e.scale.startsWith("halfmod:") ? Math.floor(mod(e.scale.slice(8)) / 2) : e.scale.startsWith("rank:") ? rank(e.scale.slice(5)) : e.scale.startsWith("halfrank:") ? Math.floor(rank(e.scale.slice(9)) / 2) : e.scale.startsWith("score:") ? score(e.scale.slice(6)) : e.scale.startsWith("halfscore:") ? Math.floor(score(e.scale.slice(10)) / 2) : count(e.scale), v = e.value * (e.cap ? Math.min(n, e.cap) : n); return { ...e, value: v, scale: undefined as never }; }).filter(e => e.scale !== undefined || e.value !== 0 || e.dice || e.advantage); }
    {   // auras (ADR-070): o que a ficha emite, e o que recebe de outras fichas por perto
      const lv0 = Number(raw.identity?.level ?? 0) || 0, classOwn = ((this as unknown as { parent: unknown }).parent as { items?: { contents: { system: { category?: string; classData?: { levels?: unknown } } }[] } } | null)?.items?.contents.find(i => i.system.category === "class");
      const radiusMod = (src: string): number => this.itemEffects.filter(e => e.target.kind === "other" && e.target.other === "auraRadius" && e.target.key === slugOf(src)).reduce((s, e) => s + e.value, 0);
      const cr = classRadiusAt((classOwn?.system.classData?.levels ?? {}) as never, lv0);   // alcance da aura segue a tabela da classe
      this.auraSources = this.itemEffects.filter(e => e.aura).map(e => ({ ...e, aura: { ...e.aura!, radius: (e.aura!.mode === "companions" && !e.aura!.radius ? 0 : (cr.get(e.aura!.from ?? slugOf(e.source)) ?? e.aura!.radius) + radiusMod(e.source)) } }));
      const key = ((this as unknown as { parent?: { uuid?: string } }).parent?.uuid) ?? null;
      this.itemEffects = [...this.itemEffects.filter(e => !e.aura || e.aura.mode === "all").map(e => { const { aura: _a, ...r } = e; void _a; return r as SourcedEffect; }), ...auraIn(key)];
    }
    if (((owner?.items?.contents ?? []) as unknown as { name: string }[]).some(i => slugOf(i.name) === "mente-inabalavel")) {   // Mente Inabalável: aumentos de Int/Sab vindos de magia ganham +2
      const fromSpell = new Set(spellFx.map(f => f.spell));
      this.itemEffects = this.itemEffects.map(e => e.target.kind === "ability" && (e.target.ability === "int" || e.target.ability === "wis") && e.value > 0 && fromSpell.has(e.source) ? { ...e, value: e.value + 2 } : e);
    }
    {   // «bonus:<habilidade> +N» (talento que melhora outra habilidade): soma N aos números positivos dos efeitos passivos dela
      const adds = new Map<string, number>(); for (const e of this.itemEffects) if (e.target.kind === "other" && e.target.other === "abilityBonus" && e.target.key) adds.set(e.target.key, (adds.get(e.target.key) ?? 0) + e.value);
      if (adds.size) this.itemEffects = this.itemEffects.map(e => { const a = adds.get(slugOf(e.source)); return a && e.value > 0 && e.target.kind !== "other" ? { ...e, value: e.value + a } : e; });
    }
    {   // «tamanho +N»: sobe N categorias enquanto o efeito durar (Forma Selvagem a partir do 8º nível); a CA, o ataque e o dano de arma usam o tamanho novo
      const step = this.itemEffects.filter(e => e.target.kind === "other" && e.target.other === "sizeStep" && e.when === "").reduce((s, e) => s + e.value, 0);
      const at = SIZES.indexOf(data.identity.size as never); this.effectiveSize = at >= 0 && step !== 0 ? SIZES[Math.max(0, Math.min(SIZES.length - 1, at + step))]! : data.identity.size;
      if (this.effectiveSize !== data.identity.size) (data as { identity: ActorData["identity"] }).identity = { ...data.identity, size: this.effectiveSize as ActorData["identity"]["size"] };
    }
    this.itemDefenseSources = fxItems.map(i => ({ name: i.name, text: fillCls(itemAuto(i as never)?.effects ?? "", i.name) })).filter(s => s.text);
    this.itemDefense = this.itemDefenseSources.map(s => s.text).join("\n");
    // ADR-070: condicionais de CA/ataque/iniciativa/PV ligadas na ficha (flag `condOn`) valem como efeitos sem condição
    const condOnRaw = (owner as unknown as { getFlag?(s: string, k: string): unknown } | null)?.getFlag?.("dnd-concept", "condOn"), condOn = new Set<string>(Array.isArray(condOnRaw) ? condOnRaw.filter((x): x is string => typeof x === "string") : []);
    const condApplied = this.itemEffects.map(e => e.when !== "" && e.target.kind === "stat" && condOn.has((e.itemId ?? e.source) + "|" + e.line) ? { ...e, when: "" } : e);
    const fxBatch = selectorBatch(owner?.id ?? "actor", [...statEffects(condApplied), ...saveEffects(this.itemEffects)].map((e, n) => ({ id: `fx${n}`, label: e.source, value: e.value, bonusType: e.bonusType, selector: e.target.kind === "save" && e.target.save === "all" ? "all" : (effectSelector(e) ?? "ac") })).flatMap(e => e.selector === "all" ? ("fortitude reflex will".split(" ").map(sel => ({ ...e, id: e.id + sel, selector: sel }))) : [e]));
    const batch = passiveBatch(owner?.id ?? "actor", items);
    this.passiveSources = [...batch.sources, ...sit.sources, ...fxBatch.sources];
    if (!batch.entries.length && !sit.entries.length && !fxBatch.entries.length) { this.derived = deriveActor(data); return; }
    // Item ativo de um tipo da CA substitui o valor digitado à mão desse tipo (só no cálculo; o campo guardado não é alterado).
    const replaced = replacedBases([...batch.sources, ...fxBatch.sources.filter(f => f.stat === "ac")]), bases = { ...data.bases } as unknown as Record<string, number | null>;
    for (const type of replaced) { const manual = bases[type] ?? 0; if (manual !== 0) this.passiveReplaced = [...this.passiveReplaced, { type, manual }]; bases[type] = 0; }
    const direct = { ...data.direct } as unknown as Record<string, number>;
    for (const r of replacedDirect(batch.sources)) { const manual = direct[r.field] ?? 0; if (manual !== 0) this.passiveReplaced = [...this.passiveReplaced, { type: r.stat, manual, direct: true }]; direct[r.field] = 0; }
    const effective = { ...data, bases: bases as unknown as ActorData["bases"], direct: direct as unknown as ActorData["direct"] };
    try { this.derived = deriveActorWithModifiers(effective, { subjectId: owner?.id ?? "actor", entries: [...batch.entries, ...sit.entries, ...fxBatch.entries] }); }
    catch (e) { this.passiveError = e instanceof Error ? e.message : "erro"; this.derived = deriveActor(data); }
  }
}
