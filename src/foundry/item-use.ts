import { classUsesAt } from "../engine/items/class-uses.js";
/**
 * AUT-10 (ADR-069) — usar item consumível (poção etc.) e aplicar condição. Os efeitos vêm das tabelas declarativas (`engine/items/automation`).
 * Quem escreve na ficha do alvo precisa ter OWNER nela (ADR-041); sem sockets.
 */
import { blocksOfSpell, summonAlive, summonOnMap } from "./summon.js";
import { classPoolsAt } from "../engine/items/class-uses.js";
import { announceReactions } from "./reactions.js";
import { absorbPoolsOf, settleAbsorb } from "../engine/items/absorb.js";
import { applyLadder, classDiceAt } from "../engine/items/class-uses.js";
import { formulaNumber, resolveFormula } from "../engine/items/formula.js";
import { plainFx } from "./fx-sum.js";
import { conditionList, conditionOf, itemAuto, slugOf } from "../engine/items/automation.js";
import { RESTS_ON_LONG_REST, usesState, type UsesState } from "../engine/items/uses.js";
import { addFx, normalizeFx } from "../engine/spells/spell-fx.js";
import { normalizeUsed, usedToFlag } from "../engine/spells/state.js";
import { canWrite, g, notify, NS, speakerOf, t } from "./combat-runtime.js";
import { pickDish } from "./menu-pick.js";
import { castSpell, rollSaveOf } from "./spell-runtime.js";
import { armedOf, saveArmed } from "./armed.js";
import { setCondition } from "./conditions.js";

type Doc = { id: string; name: string; system: Record<string, any>; getFlag(s: string, k: string): unknown; setFlag(s: string, k: string, v: unknown): Promise<unknown>; update(d: Record<string, unknown>): Promise<unknown>; items?: { get(id: string): ItemDoc | undefined } };
type ItemDoc = { id: string; name: string; system: Record<string, any>; update(d: Record<string, unknown>): Promise<unknown> };
const ts = (k: string, d?: Record<string, unknown>) => d ? game.i18n.format("DNDCONCEPT.ItemUse." + k, d) : game.i18n.localize("DNDCONCEPT.ItemUse." + k);
const esc = (s: unknown) => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const now = () => (g().game as unknown as { time: { worldTime: number } }).time.worldTime;
const say = (actor: Doc, html: string, rolls: unknown[] = []) => g().CONFIG.ChatMessage.documentClass.create({ content: html, rolls, speaker: speakerOf(actor as never) });
const targetActor = (self: Doc): Doc => {
  const tk = [...((g().game.user as unknown as { targets: Set<{ document: { actor?: Doc | null } }> }).targets)][0];
  return (tk?.document.actor as Doc | undefined) ?? self;
};

/** Aplica cura de PV (ou estamina) à ficha do alvo; devolve a linha para o chat. Morto não recebe cura; sem OWNER, avisa. */
export async function applyHeal(dstIn: unknown, amount: number, stamina: boolean): Promise<string> {
  if (amount > 0 && !stamina) void announceReactions(dstIn, ["cura"], `${amount} de cura`).catch(e => console.error("dnd-concept reação", e));
  const dst = dstIn as Doc;
  if (!canWrite(dst as never)) return ts("NoWrite", { name: dst.name });
  if (dst.system.combat?.dead) return ts("Dead", { name: dst.name });
  if (!stamina && amount > 0) {   // cura recebida (ADR-070): itens e talentos do alvo somam à cura de PV
    const fxs = ((dst.system as { itemEffects?: { target: { kind: string; other?: string }; value: number; dice?: string; when: string; source: string }[] }).itemEffects ?? []).filter(e => e.target.kind === "other" && e.target.other === "healTaken" && (e.when === "" || /^descritor:cura$/i.test(e.when)));
    for (const e of fxs) { if (e.dice) { const r = new foundry.dice.Roll(e.dice, {}); await r.evaluate(); amount += r.total ?? 0; } else amount += e.value; }
  }
  const key = stamina ? "staminaMax" : "hpMax", max = dst.system.derived?.[key]?.value ?? null;
  if (max === null) return ts("PendingMax", { name: dst.name });
  const cur = Number((stamina ? dst.system.stamina?.current : dst.system.hp?.current) ?? 0), next = Math.min(max, cur + amount);
  await dst.update({ [stamina ? "system.stamina.current" : "system.hp.current"]: next });
  return stamina ? ts("Stamina", { name: dst.name, n: next - cur }) : ts("Healed", { name: dst.name, n: next - cur, hp: next, max });
}

/** Estado de usos de cada item da ficha que tem usos (máximo calculado com os atributos atuais). */
export function usesFor(actorIn: unknown): ReadonlyMap<string, UsesState> {
  const actor = actorIn as Doc & { items?: { contents: ItemDoc[] } }, out = new Map<string, UsesState>();
  const ab = (actor.system.derived?.abilities ?? {}) as Record<string, { value: number | null } | undefined>;
  const ctx = { mods: Object.fromEntries(["str", "dex", "con", "int", "wis", "cha"].map(k => [k, ab[k]?.value ?? null])), level: (actor.system.identity?.level ?? null) as number | null, refinos: refinosOf(actor), ranks: Object.fromEntries(Object.entries((actor.system as unknown as { skills?: Record<string, { ranks?: number | null }> }).skills ?? {}).map(([k, v]) => [k, Number(v?.ranks ?? 0)])) };
  const extras = plainFx(actor, "extraUses");   // ADR-070: talentos que somam usos por dia a outra habilidade
  const cls = (actor.items?.contents ?? []).find(i => (i.system as { category?: string }).category === "class") as { system: { classData?: { levels?: Record<string, { features?: string }> } } } | undefined;
  const byClass = classUsesAt(cls?.system.classData?.levels ?? {}, Number(ctx.level ?? 0));   // ADR-070: usos por nível da tabela da classe
  for (const it of actor.items?.contents ?? []) { const slug = slugOf(it.name), a0 = itemAuto(it as never), cu = byClass.get(slug), a = cu ? { ...(a0 ?? {}), uses: cu } : a0; if (!a?.uses) continue; const add = extras.filter(e => e.target.key === slug).reduce((s, e) => s + e.value, 0);
    const [head = "", ...suf] = a.uses.formula.split("~"); out.set(it.id, usesState(add ? { ...a.uses, formula: [`${head}+${add}`, ...suf].join("~") } : a.uses, Number(it.system.usesSpent ?? 0), ctx)); }
  return out;
}
/** Reservas da classe que não têm item na ficha («[Repertório: 2+mod car.]»): gasto guardado na ficha (flag `poolSpent`). */
export function poolsFor(actorIn: unknown): { slug: string; name: string; state: UsesState }[] {
  const actor = actorIn as Doc & { items?: { contents: ItemDoc[] } }, ab = (actor.system.derived?.abilities ?? {}) as Record<string, { value: number | null } | undefined>;
  const ctx = { mods: Object.fromEntries(["str", "dex", "con", "int", "wis", "cha"].map(k => [k, ab[k]?.value ?? null])), level: (actor.system.identity?.level ?? null) as number | null, ranks: Object.fromEntries(Object.entries((actor.system as unknown as { skills?: Record<string, { ranks?: number | null }> }).skills ?? {}).map(([k, v]) => [k, Number(v?.ranks ?? 0)])) };
  const cls = (actor.items?.contents ?? []).find(i => (i.system as { category?: string }).category === "class") as { system: { classData?: { levels?: Record<string, { features?: string }> } } } | undefined;
  const spent = (actor.getFlag?.(NS, "poolSpent") ?? {}) as Record<string, number>, have = new Set((actor.items?.contents ?? []).map(i => slugOf(i.name))), extras = plainFx(actor, "extraUses");
  return [...classPoolsAt(cls?.system.classData?.levels ?? {}, Number(ctx.level ?? 0))].filter(([slug]) => !have.has(slug)).map(([slug, p]) => { const add = extras.filter(e => e.target.key === slug).reduce((s, e) => s + e.value, 0); const [head = "", ...suf] = p.def.formula.split("~"); return { slug, name: p.name, state: usesState(add ? { ...p.def, formula: [`${head}+${add}`, ...suf].join("~") } : p.def, Number(spent[slug] ?? 0), ctx) }; });
}
export async function spendPool(actorIn: unknown, slug: string, delta = 1): Promise<boolean> {
  const actor = actorIn as Doc, p = poolsFor(actor).find(x => x.slug === slug); if (!p || p.state.left === null || (delta > 0 && p.state.left < 1)) return false;
  const spent = { ...((actor.getFlag(NS, "poolSpent") ?? {}) as Record<string, number>) }; spent[slug] = Math.max(0, (spent[slug] ?? 0) + delta); await actor.setFlag(NS, "poolSpent", spent); return true;
}
/** Gasta 1 uso de um item (usado pelas condicionais ligadas numa rolagem). */
export async function spendUse(actorIn: unknown, itemId: string): Promise<void> {
  const actor = actorIn as Doc & { items?: { get(id: string): ItemDoc | undefined } }, it = actor.items?.get(itemId), st = usesFor(actor).get(itemId); if (!it || !st || st.left === null || st.left < 1) return;
  await it.update({ "system.usesSpent": st.spent + 1 });
}
/** Restaura os usos que o descanso longo devolve (dia, combate, hora). */
export async function restoreUses(actorIn: unknown): Promise<void> {
  const actor = actorIn as Doc & { items?: { contents: ItemDoc[] } }, ups: { _id: string; "system.usesSpent": number }[] = [];
  const st = usesFor(actor);   // inclui usos vindos da tabela da classe
  for (const it of actor.items?.contents ?? []) { const s = st.get(it.id); if (s && RESTS_ON_LONG_REST.has(s.per) && Number(it.system.usesSpent ?? 0) > 0) ups.push({ _id: it.id, "system.usesSpent": 0 }); }
  if (actor.getFlag(NS, "dailyRoll")) await (actor as unknown as { unsetFlag(s: string, k: string): Promise<unknown> }).unsetFlag(NS, "dailyRoll");
  if (actor.getFlag(NS, "dailySkill")) await (actor as unknown as { unsetFlag(s: string, k: string): Promise<unknown> }).unsetFlag(NS, "dailySkill");
  if (actor.getFlag(NS, "poolSpent")) await (actor as unknown as { unsetFlag(s: string, k: string): Promise<unknown> }).unsetFlag(NS, "poolSpent");
  if (ups.length) await (actor as unknown as { updateEmbeddedDocuments(k: string, d: unknown[]): Promise<unknown> }).updateEmbeddedDocuments("Item", ups);
}
/** Zera os usos de um item (botão de recarregar). */
export async function reloadUses(actorIn: unknown, itemId: string): Promise<void> {
  const actor = actorIn as Doc & { items?: { get(id: string): ItemDoc | undefined } }; await actor.items?.get(itemId)?.update({ "system.usesSpent": 0 });
}
export async function useItem(actorIn: unknown, itemId: string): Promise<void> {
  const actor = actorIn as Doc, item = actor.items?.get(itemId); if (!item) return;
  const st0 = usesFor(actor).get(item.id) ?? null, auto0 = itemAuto(item as never);   // usos podem vir só da tabela da classe (ADR-070)
  if (!st0 && (!auto0 || (!auto0.use && !auto0.uses))) return notify("warn", ts("NoRule", { name: item.name }));
  const auto = auto0 ?? { note: "", use: null, uses: null } as unknown as NonNullable<typeof auto0>;
  if (auto.use?.over) return notify("info", `${item.name}: melhora a habilidade «${auto.use.over}»; use a habilidade original.`);
  let rule: import("../data/item-automation.js").UseFx = auto.use ?? {}; const st = st0;
  { const mySlug = slugOf(item.name); for (const o of ((actor as unknown as { items?: { contents: ItemDoc[] } }).items?.contents ?? [])) { const ou = itemAuto(o as never)?.use; if (!ou || ou.over !== mySlug) continue; const { over: _o, note: on, ...rest } = ou; void _o; rule = { ...rule, ...rest, ...(on ? { note: [rule.note, on].filter(Boolean).join(" ") } : {}) }; } }   // melhorias (talentos «Aprimorado/Maior»)
  if (rule.menu) { const picked = await pickDish((actor as unknown as { items?: { contents: { name: string; getFlag(s: string, k: string): unknown }[] } }).items?.contents ?? [], rule.menu, rule, item.name); if (!picked) return; rule = picked; }
  const extraParts: string[] = [];
  if (rule.revive) {   // Religar Espírito: alvo marcado, morto, que não seja você; volta com N% dos PV totais, sem perder efeitos
    const tg = targetActor(actor);
    if (tg === actor) return notify("warn", `${item.name}: nunca em si mesmo — marque (alvo) a criatura morta.`);
    if (!tg.system.combat?.dead) return notify("warn", `${item.name}: ${tg.name} não está morto.`);
    if (!canWrite(tg as never)) return notify("warn", ts("NoWrite", { name: tg.name }));
    const mx = (tg.system as unknown as { derived?: { hpMax?: { value: number | null } } }).derived?.hpMax?.value ?? 1, hp = Math.max(1, Math.ceil(mx * rule.revive / 100));
    await tg.update({ "system.combat.dead": false, "system.hp.current": hp }); extraParts.push(`${tg.name} volta à vida com ${hp} PV (${rule.revive}% do total); sem perda de atributos ou efeitos.`);
  }
  if (rule.dailyRoll) {   // reserva sorteada na 1ª vez do dia (Despertar Heroico: 1d4 cargas); zera no descanso longo
    const all = ((actor as unknown as Doc).getFlag(NS, "dailyRoll") ?? {}) as Record<string, number>; let left = all[item.id];
    if (left === undefined) { const dr = new foundry.dice.Roll(rule.dailyRoll, {}); await dr.evaluate(); left = dr.total ?? 0; extraParts.push(`Reserva do dia sorteada: ${left} carga(s)`); }
    if (left < 1) return notify("warn", `${item.name}: sem cargas hoje.`);
    left -= 1; await (actor as unknown as Doc).setFlag(NS, "dailyRoll", { ...all, [item.id]: left }); extraParts.push(`Cargas restantes hoje: ${left}`);
  }
  if (rule.guideSaves) {   // Proteção do Guia: lê o guia materializado (invocação do Xamã) e soma metade das resistências dele enquanto durar
    type Tk = { actor?: { system: { derived?: Record<string, { value?: number | null } | undefined> } } | null; getFlag(s: string, k: string): unknown };
    const now0 = now(); let found: { fort: number; ref: number; will: number; endsAt: number | null } | null = null;
    for (const sc of g().game.scenes as unknown as Iterable<{ tokens: { contents: Tk[] } }>) for (const t of sc.tokens.contents) { const f = t.getFlag(NS, "summon") as { casterId?: string; spell?: string; endsAt?: number | null } | undefined; if (f && f.casterId === actor.id && f.spell === "Materializar Guia" && (f.endsAt === null || f.endsAt === undefined || f.endsAt > now0) && t.actor) { const d = t.actor.system.derived ?? {}; found = { fort: Number(d.fortitude?.value ?? 0), ref: Number(d.reflex?.value ?? 0), will: Number(d.will?.value ?? 0), endsAt: f.endsAt ?? null }; } }
    if (!found) return notify("warn", `${item.name}: materialize o guia primeiro (nenhum guia ativo no mapa).`);
    const lines = `fortitude +${Math.floor(found.fort / 2)} sorte\nreflexo +${Math.floor(found.ref / 2)} sorte\nvontade +${Math.floor(found.will / 2)} sorte`;
    await (actor as unknown as Doc).setFlag(NS, "spellFx", addFx(normalizeFx((actor as unknown as Doc).getFlag(NS, "spellFx")), { id: foundry.utils.randomID(), spell: item.name, lines, endsAt: found.endsAt, casterName: actor.name }));
    extraParts.push(`Resistências do guia somadas pela metade: Fort +${Math.floor(found.fort / 2)}, Ref +${Math.floor(found.ref / 2)}, Von +${Math.floor(found.will / 2)} (até o guia sumir).`);
  }
  if (rule.cards) {   // Destino das Cartas: sorteia 1d20 e lê a carta na descrição
    const { parseCards } = await import("../engine/items/cards.js"), deck = parseCards(String(item.system.description ?? ""));
    if (!deck.length) return notify("warn", `${item.name}: não achei as cartas na descrição.`);
    const dr = await new foundry.dice.Roll(`1d${deck.length}`, {}).evaluate(), card = deck[(dr.total ?? 1) - 1]!;
    extraParts.push(`<strong>Carta ${String(card.n).padStart(2, "0")} — ${card.name}</strong>: ${card.text}`);
  }
  if (rule.castDraw) {   // sorteio (Códice do Multiverso) ou escolha a cada uso (Devoto de Truques)
    const spells = ((g().game as unknown as { items: { contents: Doc[] } }).items).contents.filter(i => i.system.category === "spell");
    if (rule.castDraw === "random") {
      const trads = ["arcane", "divine", "wild", "dark"], tr = trads[Math.floor(Math.random() * 4)]!, pool = spells.filter(i => i.system.spell?.tradition === tr), names = [...new Set(pool.map(i => i.name))];
      if (!names.length) return notify("warn", `${item.name}: nenhuma magia ${tr} nos itens do mundo.`);
      const pickN = names[Math.floor(Math.random() * names.length)]!; extraParts.push(`Sorteio: tradição ${tr}, magia «${pickN}»`); rule = { ...rule, cast: pickN };
    } else {
      const [, trad, circ0] = rule.castDraw.split(":") as [string, string, string], upTo = circ0.startsWith("<="), circ = Number(circ0.replace("<=", ""));
      const names = [...new Set(spells.filter(i => (trad === "any" || i.system.spell?.tradition === trad) && (upTo ? Number(i.system.spell?.circle) <= circ : Number(i.system.spell?.circle) === circ)).map(i => i.name))].sort((x, y) => x.localeCompare(y, "pt"));
      if (!names.length) return notify("warn", `${item.name}: nenhuma magia encontrada.`);
      const form = await foundry.applications.api.DialogV2.input({ window: { title: item.name }, modal: true, rejectClose: false, ok: { label: "Conjurar" }, content: `<p>Escolha o truque:</p><select name="spell">${names.map(n => `<option>${n.replace(/</g, "&lt;")}</option>`).join("")}</select>` }) as { spell?: string } | null;
      if (!form?.spell) return; rule = { ...rule, cast: form.spell };
    }
  }
  if (rule.castPick) {   // Habilidade Arcana/Divina/Sombria: escolhe a magia na 1ª vez; fica gravada
    const [trad, circ0] = rule.castPick.split(":") as [string, string], upTo = circ0.startsWith("<="), circ = circ0.replace("<=", ""); let picked = (item as unknown as Doc).getFlag(NS, "castPick") as string | undefined;
    if (!picked) {
      const pool = ((g().game as unknown as { items: { contents: Doc[] } }).items).contents.filter(i => i.system.category === "spell" && (trad === "any" || i.system.spell?.tradition === trad) && (upTo ? Number(i.system.spell?.circle) <= Number(circ) : Number(i.system.spell?.circle) === Number(circ)));
      const names = [...new Set(pool.map(i => i.name))].sort((x, y) => x.localeCompare(y, "pt"));
      if (!names.length) return notify("warn", `${item.name}: nenhuma magia de ${trad} do ${circ}º círculo encontrada nos itens do mundo.`);
      const form = await foundry.applications.api.DialogV2.input({ window: { title: item.name }, modal: true, rejectClose: false, ok: { label: "Escolher para sempre" }, content: `<p>Escolha a magia (não poderá trocar depois):</p><select name="spell">${names.map(n => `<option>${n.replace(/</g, "&lt;")}</option>`).join("")}</select>` }) as { spell?: string } | null;
      if (!form?.spell) return; picked = form.spell; await (item as unknown as Doc).setFlag(NS, "castPick", picked);
    }
    rule = { ...rule, cast: picked };
  }
  if (rule.slots) {   // sacrificar/recuperar/gastar espaços de magia (Recurso Final, Ritual Macabro, Astúcia Diabólica, Reação Mística, Varinha como Canal)
    const { applySlotOps } = await import("../engine/spells/slot-ops.js"), { totalSlots } = await import("./spell-prep.js");
    const tot = totalSlots(actor as never), used0 = normalizeUsed((actor as unknown as Doc).getFlag(NS, "spellUsed"));
    const regain = rule.slots.regain ? { ...rule.slots.regain } : (rule.slots.regainDice ? {} : undefined); let extra = 0;
    if (rule.slots.regainDice) { const rr = new foundry.dice.Roll(rule.slots.regainDice, {}); await rr.evaluate(); extra = rr.total ?? 0; }
    const res = applySlotOps(tot, used0, { ...(rule.slots.spend ? { spend: rule.slots.spend } : {}), ...(regain ? { regain: { ...regain, ...(extra ? { count: extra } : {}) } } : {}) });
    if (!res.ok) return notify("warn", `${item.name}: ${res.reason}.`);
    if (rule.slots.hurt) { const hr = new foundry.dice.Roll(rule.slots.hurt, {}); await hr.evaluate(); const dmgN = hr.total ?? 0, cur = Number((actor.system as unknown as { hp?: { current?: number | null } }).hp?.current ?? 0); await actor.update({ "system.hp.current": cur - dmgN }); extraParts.push(`Sacrifício: -${dmgN} PV (não recuperáveis por 6 h: não cure esses pontos)`); }
    await (actor as unknown as Doc).setFlag(NS, "spellUsed", usedToFlag(res.used));
    extraParts.push(`Espaços${res.spent.length ? " gastos: " + res.spent.map(c => c + "º").join(", ") : ""}${res.regained.length ? " · recuperados: " + res.regained.map(c => c + "º").join(", ") : ""}`);
  }
  const cost = rule.cost ?? 1;
  if (st) { if (st.left === null) return notify("warn", ts("UsesPending", { name: item.name })); if (st.left < cost) return notify("warn", ts("UsesNone", { name: item.name })); }
  if (rule.count) {   // contador de marcadores: só o último marcador libera o efeito
    const have = Number((item as unknown as Doc).getFlag(NS, "counter") ?? 0) + 1, itemDoc = item as unknown as Doc;
    if (have < rule.count) { await itemDoc.setFlag(NS, "counter", have); await say(actor, `<p><strong>${esc(item.name)}</strong></p><p>${esc(ts("CounterMark", { n: have, max: rule.count }))}</p>`, []); return; }
    await itemDoc.setFlag(NS, "counter", 0);
  }
  const qty = Number(item.system.quantity ?? 1), consumable = item.system.category === "equipment";   // 28/12: só ITEM se gasta; habilidade, talento e traço sem «N/dia» no livro são ilimitados (Sacrifício do Mártir gastava a «quantidade» e travava no 2º uso)
  if (!st && consumable && !(qty >= 1)) return notify("warn", ts("NoneLeft", { name: item.name }));
  const dst = targetActor(actor); if (dst !== actor && !canWrite(dst as never)) return notify("warn", ts("NoWrite", { name: dst.name }));
  const parts: string[] = [], rolls: unknown[] = [], patch: Record<string, unknown> = {};
  const dead = !!dst.system.combat?.dead; let keepQty = !!rule.keep;
  if (rule.arm) {   // munição / cobertura: regras de arma extras nos próximos ataques (ADR-070)
    const list = armedOf(actor), at = now(), mine = list.find(e => e.itemId === item.id);
    if (rule.arm.ammo && mine) { await saveArmed(actor, list.filter(e => e !== mine)); await say(actor, `<p><strong>${esc(item.name)}</strong></p><p>${esc(ts("Unarmed"))}</p>`); return; }
    if (rule.arm.ammo) keepQty = true;
    const entry = { id: foundry.utils.randomID(), itemId: item.id, name: item.name, rules: rule.arm.rules.replace(/\{for\}/g, (() => { const m = Number((actor.system.derived?.abilities as Record<string, { value: number | null } | undefined> | undefined)?.str?.value ?? 0); return (m >= 0 ? "+" : "") + m; })()), left: rule.arm.attacks ?? null, endsAt: rule.arm.seconds ? at + rule.arm.seconds : null, ammo: !!rule.arm.ammo, spent: false };
    await saveArmed(actor, [...list.filter(e => e.itemId !== item.id && !(entry.ammo && e.ammo)), entry]); parts.push(ts("Armed", { name: item.name }));
  }
  // fórmulas da habilidade («4+mod:con», «1d8+mod:car»): atributos e nível de QUEM USA (ADR-070)
  const abU = (actor.system.derived?.abilities ?? {}) as Record<string, { value: number | null } | undefined>;
  const fctx = { mods: Object.fromEntries(["str", "dex", "con", "int", "wis", "cha"].map(k => [k, abU[k]?.value ?? null])), level: (actor.system.identity?.level ?? null) as number | null, refinos: refinosOf(actor), ranks: Object.fromEntries(Object.entries((actor.system as unknown as { skills?: Record<string, { ranks?: number | null }> }).skills ?? {}).map(([k, v]) => [k, Number(v?.ranks ?? 0)])) };
  const cls = (actor as unknown as { items?: { contents: ItemDoc[] } }).items?.contents.find(i => (i.system as { category?: string }).category === "class") as { system: { classData?: { levels?: Record<string, { features?: string }> } } } | undefined;
  const myDice = classDiceAt(cls?.system.classData?.levels ?? {}, Number(fctx.level ?? 0)).get(slugOf(item.name));   // «{dado}» = dado da tabela da classe
  const upDie = plainFx(actor, "abilityDice").filter(e => e.target.key === slugOf(item.name) && e.dice).map(e => e.dice!).sort((a, b) => Number(b.split("d")[1]) - Number(a.split("d")[1]))[0];   // melhoria: dado maior (mantém a quantidade de dados da habilidade)
  const extraDice = plainFx(actor, "abilityDiceAdd").filter(e => e.target.key === slugOf(item.name) && e.dice).map(e => e.dice!);
  const dieOf = (base: string | undefined): string | undefined => { if (!upDie) return base; const [uc, us] = upDie.split("d"); const bc = base ? base.split("d")[0] : undefined; return `${Number(uc) > 1 || !bc ? uc : bc}d${us}`; };
  const diceUp = dieOf(myDice);
  if (rule.adjustObject) {   // Ajustes Mecânicos: o objeto é escolhido no inventário do alvo (o dono aceita, se não for você)
    const hrs = formulaNumber(rule.adjustObject.hours, fctx); if (hrs === null) return notify("warn", ts("UsesPending", { name: item.name }));
    const { adjustObject } = await import("./object-adjust.js"), tg = targetActor(actor);
    const done = await adjustObject(actor as never, tg as never, rule.adjustObject, Math.max(1, hrs) * 3600, now()); if (!done) return;
    extraParts.push(`Objeto ajustado: ${done} (${tg.name}) — +${rule.adjustObject.hardness} dureza, +${rule.adjustObject.hp} PV por ${Math.max(1, hrs)} h; arma corpo a corpo: +${rule.adjustObject.attack} de acerto (já aplicado na ficha do objeto).`);
  }
  if (rule.grapple) {   // Formidável Língua
    const { grappleBonus, sizeAtMost, touchHit } = await import("../engine/combat/grapple.js"), dc = formulaNumber(rule.grapple.cd, fctx);
    if (dc === null) return notify("warn", ts("UsesPending", { name: item.name }));
    const tg = targetActor(actor); if (tg === actor) return notify("warn", `${item.name}: marque (alvo) o oponente.`);
    const sys = (a: Doc) => a.system as unknown as { size?: string; effectiveSize?: string; identity?: { size?: string }; derived?: { bba?: { value: number | null }; touchAC?: { value: number | null }; abilities?: Record<string, { value: number | null } | undefined> } };
    const tsys = sys(tg), size = tsys.effectiveSize || tsys.identity?.size || "medium";
    if (!sizeAtMost(size, rule.grapple.maxSize ?? "medium")) return notify("warn", `${item.name}: só prende oponentes ${rule.grapple.maxSize ?? "medium"} ou menores.`);
    if (!canWrite(tg as never)) return notify("warn", ts("NoWrite", { name: tg.name }));
    const list = normalizeFx(tg.getFlag(NS, "spellFx")), held = list.find(f => f.spell === "Agarrado" && f.casterName === actor.name);
    const gb = grappleBonus(tsys.derived?.bba?.value ?? null, tsys.derived?.abilities?.str?.value ?? null); if (gb === null) return notify("warn", `${item.name}: faltam BBA/Força de ${tg.name} para o teste de Agarrar.`);
    const grab = await new foundry.dice.Roll(`1d20+${gb}`, {}).evaluate(); rolls.push(grab);
    const grabOk = (grab.total ?? 0) >= dc;
    if (held) {   // teste do fim do turno do alvo: passou, se solta
      if (grabOk) await tg.setFlag(NS, "spellFx", list.filter(f => f.id !== held.id)); extraParts.push(`${tg.name} tenta se soltar: Agarrar ${grab.total} vs CD ${dc} — ${grabOk ? "SOLTOU-SE" : "continua agarrado"}.`);
      await say(actor, `<p><strong>${esc(item.name)}</strong></p>${extraParts.map(p => `<p>${esc(p)}</p>`).join("")}`, rolls); return;   // repetir o teste não gasta o uso
    }
    const atk = await new foundry.dice.Roll(`1d20+${(sys(actor).derived?.bba?.value ?? 0) + (sys(actor).derived?.abilities?.dex?.value ?? 0)}`, {}).evaluate(); rolls.push(atk);
    const nat = (atk.dice[0]?.results[0]?.result as number | undefined) ?? 0, tAc = tsys.derived?.touchAC?.value ?? null;
    if (tAc === null) return notify("warn", `${item.name}: CA de toque de ${tg.name} pendente.`);
    if (!touchHit(nat, atk.total ?? 0, tAc)) extraParts.push(`Toque à distância ${atk.total} vs CA de toque ${tAc}: errou.`);
    else if (grabOk) extraParts.push(`Toque acertou (${atk.total} vs ${tAc}); ${tg.name} resistiu ao Agarrar (${grab.total} vs CD ${dc}).`);
    else { const fx = conditionOf("Agarrado"); if (fx) await tg.setFlag(NS, "spellFx", addFx(list, { id: foundry.utils.randomID(), spell: "Agarrado", lines: fx.lines, endsAt: null, casterName: actor.name, ...(fx.note ? { note: fx.note } : {}) })); extraParts.push(`Toque acertou (${atk.total} vs ${tAc}); Agarrar ${grab.total} vs CD ${dc}: ${tg.name} está AGARRADO. Use a habilidade de novo nele no fim do turno dele para o teste de soltar.`); }
  }
  if (rule.conjureWeapon) {   // arma temporária: escolhe entre as armas comuns do mundo e cria uma cópia na ficha com hora para sumir
    const cw = rule.conjureWeapon, hasExotic = !!cw.exoticFeat && (actor as unknown as { items: { contents: Doc[] } }).items.contents.some(i => slugOf(i.name) === cw.exoticFeat);
    const world = ((g().game as unknown as { items: { contents: Doc[] } }).items).contents.filter(i => { const gr = i.system.gear as { kind?: string; weaponClass?: string; handed?: string; enhancement?: number; rarity?: string } | undefined, w = i.system.weapon as { enabled?: boolean } | undefined; return !!gr && gr.kind === "weapon" && w?.enabled === true && !gr.enhancement && !gr.rarity && (cw.extra?.includes(i.name) || ((cw.classes.includes(gr.weaponClass as never) || (gr.weaponClass === "exotic" && hasExotic)) && (!cw.one || gr.handed === "one"))); });
    const names = [...new Set(world.map(i => i.name))].sort((x, y) => x.localeCompare(y, "pt"));
    if (!names.length) return notify("warn", `${item.name}: nenhuma arma comum encontrada nos itens do mundo.`);
    const form = await foundry.applications.api.DialogV2.input({ window: { title: item.name }, modal: true, rejectClose: false, ok: { label: "Criar arma" }, content: `<p>Escolha a arma:</p><select name="w">${names.map(n => `<option>${n.replace(/</g, "&lt;")}</option>`).join("")}</select>` }) as { w?: string } | null;
    if (!form?.w) return; const src = world.find(i => i.name === form.w)!;
    const rr = cw.rounds ? formulaNumber(cw.rounds, fctx) : null; if (cw.rounds && rr === null) return notify("warn", ts("UsesPending", { name: item.name }));
    const endsAt = now() + (rr !== null ? rr * 6 : (cw.seconds ?? 3600)), old = (actor as unknown as { items: { contents: Doc[] } }).items.contents.filter(i => (i.getFlag(NS, "tempWeapon") as { from?: string } | undefined)?.from === item.id).map(i => i.id!);
    if (old.length) await (actor as unknown as { deleteEmbeddedDocuments(k: string, ids: string[]): Promise<unknown> }).deleteEmbeddedDocuments("Item", old);
    const data = (src as unknown as { toObject(): Record<string, unknown> }).toObject(); delete data._id; data.name = `${src.name} (temporária)`; data.flags = { ...((data.flags as object) ?? {}), [NS]: { tempWeapon: { from: item.id, endsAt } } };
    await (actor as unknown as { createEmbeddedDocuments(k: string, d: unknown[]): Promise<unknown> }).createEmbeddedDocuments("Item", [data]); extraParts.push(`Arma criada: ${src.name} — some em ${rr !== null ? rr + " rodadas" : Math.round((cw.seconds ?? 3600) / 60) + " min"} (conta o tempo do mundo).`);
  }
  const withDice = (t0: string): string => { const t = applyLadder(t0, Number(fctx.level ?? 0)).replace(/\{meio:(str|dex|int|wis|cha)\}/g, (_m, k: string) => String(Math.floor(Number((actor.system.derived?.abilities as unknown as Record<string, { score?: number | null }> | undefined)?.[k]?.score ?? 0) / 2))); return t.replace(/\{dado\}/g, (diceUp ?? "1d4") + extraDice.map(d => "+" + d).join("")).replace(/\{f:([^}]{1,40})\}/g, (_m, f: string) => String(formulaNumber(f, fctx) ?? 0)).replace(/\{mesmos:(\d{1,3})\}/g, (_m, s: string) => `${Number((diceUp ?? "1d4").split("d")[0]) || 1}d${s}`).replace(/\{qtd\}/g, () => String(Number((diceUp ?? "1d4").split("d")[0]) || 1)).replace(/\{(\d{1,2})d(\d{1,3})\*refinos\}/g, (_m, n: string, s: string) => (Number(n) * (fctx.refinos ?? 0)) > 0 ? `${Number(n) * (fctx.refinos ?? 0)}d${s}` : "0"); };   // «{f:5+mod:car}» = número calculado com a ficha de quem usa
  if (myDice === undefined && JSON.stringify(rule).includes("{dado}")) parts.push(ts("NoClassDice", { name: item.name }));
  const healFlat = plainFx(actor, "abilityBonus").filter(e => e.target.key === slugOf(item.name) + "@cura").reduce((a, e) => a + e.value, 0);
  const healText = rule.heal === undefined ? undefined : resolveFormula(withDice(rule.heal) + (rule.heal.includes("{dado}") ? "" : extraDice.map(d => "+" + d).join("")) + (healFlat ? "+" + healFlat : ""), fctx); if (rule.heal !== undefined && healText === null) return notify("warn", ts("UsesPending", { name: item.name }));
  const groupHeal = !!(healText && rule.all);
  if (groupHeal) {   // cura em grupo: UMA rolagem para todos os alvos mirados (decisão de Lucas); sem alvo, vale para quem usa
    const roll = new foundry.dice.Roll(healText!, {}); await roll.evaluate(); rolls.push(roll);
    const tgs = [...((g().game.user as unknown as { targets: Set<{ document: { actor?: Doc | null } }> }).targets)].map(k => k.document.actor).filter((a): a is Doc => !!a);
    for (const a of tgs.length ? tgs : [actor]) parts.push(await applyHeal(a, roll.total ?? 0, false));
  }
  if (healText && !groupHeal) {
    const max = dst.system.derived?.hpMax?.value ?? null;
    if (dead) parts.push(ts("Dead", { name: dst.name }));
    else if (max === null) return notify("warn", ts("PendingMax", { name: dst.name }));
    else { const roll = new foundry.dice.Roll(healText, {}); await roll.evaluate(); rolls.push(roll); const cur = Number(dst.system.hp?.current ?? 0), next = Math.min(max, cur + (roll.total ?? 0)); patch["system.hp.current"] = next; parts.push(ts("Healed", { name: dst.name, n: next - cur, hp: next, max })); if (next > cur && !rule.react) void announceReactions(dst, ["cura"], `${next - cur} de cura`).catch(e => console.error("dnd-concept reação", e)); }
  }
  if (rule.stamina && !dead) {
    const max = dst.system.derived?.staminaMax?.value ?? null;
    if (max === null) return notify("warn", ts("PendingMax", { name: dst.name }));
    const cur = Number(dst.system.stamina?.current ?? 0), next = Math.min(max, cur + rule.stamina); patch["system.stamina.current"] = next; parts.push(ts("Stamina", { name: dst.name, n: next - cur }));
  }
  if (Object.keys(patch).length) await dst.update(patch);
  if (rule.slot !== undefined) {
    const used = normalizeUsed(dst.getFlag(NS, "spellUsed")); let c = rule.slot;
    if (rule.slotUpTo) for (let k = rule.slot; k >= 1; k--) if ((used[k] ?? 0) > 0) { c = k; break; }
    if ((used[c] ?? 0) > 0) { used[c] = (used[c] ?? 0) - 1; await dst.setFlag(NS, "spellUsed", usedToFlag(used)); parts.push(ts("Slot", { name: dst.name, c })); } else parts.push(ts("SlotNone", { name: dst.name, c }));
  }
  const addTemp = plainFx(actor, "abilityTemp").filter(e => e.target.key === slugOf(item.name)).reduce((a, e) => a + e.value, 0), tempBase = rule.temp ?? (rule.tempF ? await rollTempFormula(rule.tempF, fctx, rolls) : null), tempAmt = tempBase === null ? null : tempBase + addTemp;   // talentos que melhoram a habilidade somam aqui
  if (rule.tempF && tempAmt === null) return notify("warn", ts("UsesPending", { name: item.name }));
  const tempTargets = rule.all ? (() => { const l = [...((g().game.user as unknown as { targets: Set<{ document: { actor?: Doc | null } }> }).targets)].map(k => k.document.actor).filter((a): a is Doc => !!a); return l.length ? l : [actor]; })() : [dst];
  for (const who of tempAmt ? tempTargets : []) {
    if (!!who.system.combat?.dead) continue; if (who !== actor && !canWrite(who as never)) { parts.push(ts("NoWrite", { name: who.name })); continue; }
    const cur = (who.system.combat?.temp ?? []) as { sourceId: string; amount: number }[], sid = "item-" + item.name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 50);
    await who.update({ "system.combat.temp": [...cur.filter(r => r.sourceId !== sid), { sourceId: sid, amount: tempAmt! }] }); parts.push(ts("Temp", { name: who.name, n: tempAmt! }));
  }
  if (rule.cure?.length) {
    const cur = normalizeFx(dst.getFlag(NS, "spellFx")), gone = cur.filter(f => rule.cure!.includes(f.spell));
    if (gone.length) { await dst.setFlag(NS, "spellFx", cur.filter(f => !rule.cure!.includes(f.spell))); parts.push(ts("Cured", { name: dst.name, list: gone.map(f => f.spell).join(", ") })); } else parts.push(ts("CuredNone", { name: dst.name }));
  }
  let saved: Doc[] | null = null;
  if (rule.save) {   // teste de resistência de cada alvo mirado (quem passa e anula não recebe o efeito)
    const cdAdd = plainFx(actor, "abilityCd").filter(e => e.target.key === slugOf(item.name)).reduce((a, e) => a + e.value, 0), cd0 = formulaNumber(rule.save.cd, fctx), cdN = cd0 === null ? null : cd0 + cdAdd; if (cdN === null) return notify("warn", ts("UsesPending", { name: item.name }));
    const tg = [...((g().game.user as unknown as { targets: Set<{ document: { actor?: Doc | null } }> }).targets)].map(k => k.document.actor).filter((a): a is Doc => !!a);
    if (!tg.length) return notify("warn", ts("SaveNoTarget", { name: item.name }));
    saved = []; const failedFirst: Doc[] = [];
    for (const who of tg) { if (who !== actor && !canWrite(who as never)) { parts.push(ts("NoWrite", { name: who.name })); continue; }
      const sv = await rollSaveOf(who, rule.save.kind, cdN); rolls.push(sv.roll); parts.push(ts(sv.success ? "SaveOk" : "SaveFail", { name: who.name, total: sv.total, cd: cdN, effect: rule.save.effect === "half" ? ts("SaveHalf") : ts("SaveNegates") }));
      if (!(sv.success && rule.save.effect === "negates")) saved.push(who); if (!sv.success) failedFirst.push(who); }
    const th = rule.save.then;   // 2º teste que liga uma condição (Geomante)
    if (th) for (const who of th.scope === "all" ? tg : failedFirst) { if (who !== actor && !canWrite(who as never)) continue;
      const s2 = await rollSaveOf(who, th.kind, cdN); rolls.push(s2.roll); parts.push(ts(s2.success ? "Save2Ok" : "Save2Fail", { name: who.name, total: s2.total, cd: cdN, cond: th.cond || ts("AttrWord") }));
      if (s2.success) continue;
      if (th.cond && await setCondition(who as never, th.cond, true, item.name, th.rounds * 6)) parts.push(ts("CondApplied", { name: who.name, cond: th.cond }));
      if (th.attr) { const dr = new foundry.dice.Roll(th.attr.dice, {}); await dr.evaluate(); rolls.push(dr); const n = dr.total ?? 0; await who.setFlag(NS, "spellFx", addFx(normalizeFx(who.getFlag(NS, "spellFx")), { id: foundry.utils.randomID(), spell: item.name, lines: th.attr.keys.map(k => `atributo:${k} -${n}`).join("\n"), endsAt: now() + th.attr.seconds, casterName: actor.name })); parts.push(ts("AttrDamaged", { name: who.name, n, keys: th.attr.keys.join("/").toUpperCase() })); } }
  }
  if (rule.baseUp) {   // 1.1.0: livro de atributo — soma ao VALOR BASE, para sempre (o único jeito de item mudar a base)
    const [ab, nTxt] = rule.baseUp.split(":") as [string, string], n = Number(nTxt), curBase = Number((actor.system as unknown as { abilities?: Record<string, { base?: number | null }> }).abilities?.[ab]?.base);
    if (!Number.isSafeInteger(n) || !Number.isFinite(curBase)) return notify("warn", `${item.name}: preencha o valor base do atributo antes de ler o livro.`);
    await actor.update({ [`system.abilities.${ab}.base`]: curBase + n });
    parts.push(`${game.i18n.localize("DNDCONCEPT.Ability." + ab)}: valor base ${curBase} → ${curBase + n} (permanente).`);
  }
  if (rule.fx) {
    const mine = slugOf(item.name), addRounds = plainFx(actor, "abilityRounds").filter(e => e.target.key === mine).reduce((a, e) => a + e.value, 0), addBonus = plainFx(actor, "abilityBonus").filter(e => e.target.key === mine).reduce((a, e) => a + e.value, 0), perLine = plainFx(actor, "abilityBonus").filter(e => e.target.key?.startsWith(mine + "@")).map(e => ({ tok: e.target.key!.slice(mine.length + 1), n: e.value })), addRd = plainFx(actor, "abilityRd").filter(e => e.target.key === mine).reduce((a, e) => a + e.value, 0);   // talentos que melhoram esta habilidade (ADR-070)
    const rounds0 = rule.fx.rounds ? formulaNumber(rule.fx.rounds, fctx) : null, rounds = rounds0 === null ? null : rounds0 + addRounds;
    if (rule.fx.rounds && rounds === null) return notify("warn", ts("UsesPending", { name: item.name }));
    const endsAt = rounds !== null ? now() + rounds * 6 : rule.fx.seconds === null ? null : now() + rule.fx.seconds + addRounds * 6;   // 1 rodada = 6 s
    // «all»: o efeito vai para TODOS os alvos mirados (canções, brados, ordens a aliados); sem alvo, vale para quem usa
    const fxLines: string = (() => { let t = withDice(rule.fx.lines); if (addBonus) t = t.replace(/^(\S+ )\+(\d+)(?=\s|$)/gm, (_m, a: string, n: string) => `${a}+${Number(n) + addBonus}`); for (const p of perLine) t = t.split("\n").map(l => { const m = new RegExp(`^${p.tok.replace(/[^a-z0-9:-]/g, "")} ([+-])(\\d+)(?=\\s|$)`).exec(l); if (m) return l.replace(m[0], `${p.tok} ${m[1]}${Number(m[2]) + p.n}`); return new RegExp(`^${p.tok.replace(/[^a-z0-9:-]/g, "")} \\+\\d+d\\d+`).test(l) && p.n > 0 ? `${l}\n${p.tok} +${p.n}` : l; }).join("\n"); if (addRd) t = t.replace(/^rd (\d+)(?=\s|$)/gm, (_m, n: string) => `rd ${Number(n) + addRd}`); return t; })();
    let selfHit = 0; if (rule.selfHalf) selfHit = Math.floor([...fxLines.matchAll(/^dano \+(\d+)/gm)].reduce((n, m) => n + Number(m[1]), 0) / 2);
    const tgs = rule.all ? [...((g().game.user as unknown as { targets: Set<{ document: { actor?: Doc | null } }> }).targets)].map(k => k.document.actor).filter((a): a is Doc => !!a) : [];
    for (const who of saved ?? (rule.all ? (tgs.length ? tgs : [actor]) : [dst])) {
      if (who !== actor && !canWrite(who as never)) { parts.push(ts("NoWrite", { name: who.name })); continue; }
      await who.setFlag(NS, "spellFx", addFx(normalizeFx(who.getFlag(NS, "spellFx")), { id: foundry.utils.randomID(), spell: item.name, lines: fxLines, endsAt, casterName: actor.name }));
      parts.push(ts("Fx", { name: who.name }));
    }
    if (selfHit > 0) {   // Sacrifício: sofre metade do dano extra; não pode se matar
      const cur = Number(actor.system.hp?.current ?? 0); if (cur <= selfHit) return notify("warn", ts("SelfHitKills", { name: item.name, n: selfHit }));
      await actor.update({ "system.hp.current": cur - selfHit }); parts.push(ts("SelfHit", { n: selfHit }));
    }
  }
  let chanceOk = true;
  if (rule.chance) { const cn = formulaNumber(rule.chance, fctx); if (cn === null) return notify("warn", ts("UsesPending", { name: item.name })); const d = new foundry.dice.Roll("1d100", {}); await d.evaluate(); rolls.push(d); chanceOk = (d.total ?? 101) <= cn; parts.push(ts(chanceOk ? "ChanceOk" : "ChanceNo", { roll: d.total ?? 0, n: cn })); }
  if (rule.dmg && chanceOk) for (const dmgPart of rule.dmg.split(", ")) {
    let dmgText = applyLadder(dmgPart.replace(/\s[a-z]+$/, ""), Number(fctx.level ?? 0)); const mineK = slugOf(item.name), flatDmg = plainFx(actor, "abilityBonus").filter(e => e.target.key === mineK + "@dano").reduce((a, e) => a + e.value, 0);
    if (dmgText.includes("{pvtemp}")) { const tmp = (actor.system as unknown as { combat?: { temp?: { amount: number }[] } }).combat?.temp ?? [], tot = tmp.reduce((a, x) => a + (x.amount > 0 ? x.amount : 0), 0); dmgText = dmgText.replace(/\{pvtemp\}/g, String(tot)); if (tot > 0) await actor.update({ "system.combat.temp": [] }); }   // Pontos de Vida Ofensivos: o dano é o total de PV temporários, que zeram
    dmgText = dmgText.replace(/\{mesmos:(\d{1,3})\}/g, (_m, sd: string) => `${Number((diceUp ?? "1d4").split("d")[0]) || 1}d${sd}`);
    const hadDado = dmgText.startsWith("{dado}"); if (hadDado) dmgText = dmgText.replace("{dado}", diceUp ?? "1d6");
    if (upDie && !hadDado) dmgText = dmgText.replace(/^(\d{1,2})d\d{1,3}/, (_m, c: string) => dieOf(c + "d6")!);
    dmgText += (hadDado ? "" : extraDice.map(d => "+" + d).join("")) + (flatDmg ? "+" + flatDmg : ""); dmgText = resolveFormula(dmgText, fctx) ?? dmgText;
    const roll = new foundry.dice.Roll(dmgText, {}); await roll.evaluate(); rolls.push(roll); parts.push(ts("Dmg", { n: roll.total ?? 0, type: dmgPart.split(" ").pop() ?? "" })); }
  const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  if (rule.regain) {   // recupera um recurso da ficha pelo nome (Recuperar Matéria)
    const [rname, rdice] = rule.regain.split(":") as [string, string], res = ((actor.system as unknown as { resources?: { id: string; name: string; current: number | null; max: number | null }[] }).resources ?? []);
    const target = res.find(r => norm(r.name) === norm(rname));
    if (!target) parts.push(`Crie na ficha o recurso «${rname}» (aba de recursos) para recuperar automaticamente.`);
    else { const rr = new foundry.dice.Roll(rdice, {}); await rr.evaluate(); rolls.push(rr); const gain = rr.total ?? 0, nowV = Math.min(target.max ?? Infinity, (target.current ?? 0) + gain); await actor.update({ "system.resources": res.map(r => r.id === target.id ? { ...r, current: nowV } : r) }); parts.push(`${rname}: +${gain} (${nowV}/${target.max ?? "?"})`); }
  }
  const castSrc = rule.cast ? ((g().game as unknown as { items: { contents: Doc[] } }).items).contents.find(i => i.system.category === "spell" && norm(i.name) === norm(rule.cast!)) : undefined;
  if (rule.cast && !castSrc) parts.push(ts("Cast", { spell: rule.cast }));
  parts.push(...extraParts);
  if (rule.note) parts.push(rule.note);
  if (auto.note && auto.note !== rule.note) parts.push(auto.note);
  if (rule.spends) {   // gasta também 1 uso de outra habilidade (ex.: uma música do repertório)
    const other = (actor as unknown as { items?: { contents: ItemDoc[] } }).items?.contents.find(i => slugOf(i.name) === rule.spends), os = other ? usesFor(actor).get(other.id) : null, pool = !other ? poolsFor(actor).find(x => x.slug === rule.spends) : undefined;
    if (pool) { const nS = rule.spendsN ?? 1; if ((pool.state.left ?? 0) < nS) return notify("warn", ts("UsesNone", { name: pool.name })); for (let k = 0; k < nS; k++) if (!(await spendPool(actor, pool.slug))) return notify("warn", ts("UsesNone", { name: pool.name })); parts.push(ts("UsesLeft", { n: (pool.state.left ?? nS) - nS, max: pool.state.max ?? 0 }) + ` (${pool.name})`); }
    else if (!other || !os) parts.push(ts("SpendsMissing", { name: rule.spends })); else if (os.left === null || os.left < 1) return notify("warn", ts("UsesNone", { name: other.name })); else { await other.update({ "system.usesSpent": os.spent + 1 }); parts.push(ts("UsesLeft", { n: os.left - 1, max: os.max ?? 0 }) + ` (${other.name})`); }
  }
  if (rule.summon) {   // invoca a criatura da descrição (ficha lida do livro, ADR-064); cancelar o ponto no mapa não gasta o uso
    const blocks = blocksOfSpell(String(item.system.description ?? "")).ok; if (!blocks.length) return notify("warn", ts("SummonNone", { name: item.name }));
    let block = blocks[0]!;
    if (blocks.length > 1) { const form = await foundry.applications.api.DialogV2.input({ window: { title: item.name }, modal: true, rejectClose: false, ok: { label: ts("SummonOk") }, content: `<div class="form-group"><label>${esc(ts("SummonWhich"))}</label><select name="which">${blocks.map((b, i) => `<option value="${i}">${esc(b.name)} (${b.hp} PV, CA ${b.ac})</option>`).join("")}</select></div>` }) as { which?: string } | null; if (!form) return; block = blocks[Number(form.which)] ?? block; }
    if (summonAlive(actor.id, item.name, now())) return notify("warn", ts("SummonAlive", { name: item.name }));   // «nunca dois do mesmo tipo» (Geomante)
    const secs = rule.summon.seconds, endsAt = secs === null ? null : now() + secs;
    notify("info", ts("SummonPick", { name: block.name }));
    const r = await summonOnMap({ damageType: "", block, count: 1, caster: actor as never, spellName: item.name, castId: foundry.utils.randomID(), endsAt, maxMeters: 0 });
    if (r === null) return notify("info", ts("SummonCancelled")); if (typeof r === "string") return notify("warn", game.i18n.localize(r));
    parts.push(ts("SummonResult", { names: r.names.join(", ") }), ...r.notes);
  }
  if (st) { await item.update({ "system.usesSpent": st.spent + cost }); parts.push(ts("UsesLeft", { n: (st.left ?? cost) - cost, max: st.max ?? 0 })); }
  else if (!keepQty && consumable) await item.update({ "system.quantity": qty - 1 });
  await say(actor, `<p><strong>${esc(item.name)}</strong></p>${parts.map(p => `<p>${esc(p)}</p>`).join("")}`, rolls);
  if (castSrc) await castSpell(actor, castSrc.id, "", castSrc as never, rule.castAbility);
}

export async function applyCondition(actorIn: unknown): Promise<void> {
  const actor = actorIn as Doc; if (!canWrite(actor as never)) return notify("warn", t("DNDCONCEPT.Combat.NotOwner"));
  const list = conditionList();
  const form = await foundry.applications.api.DialogV2.input({ window: { title: ts("CondTitle") }, modal: true, rejectClose: false, ok: { label: ts("CondApply") },
    content: `<div class="form-group"><label>${esc(ts("Cond"))}</label><select name="c">${list.map(c => `<option value="${esc(c.name)}">${esc(c.name)}</option>`).join("")}</select></div>` });
  if (!form) return;
  const name = String(form.c), fx = conditionOf(name); if (!fx) return;
  await actor.setFlag(NS, "spellFx", addFx(normalizeFx(actor.getFlag(NS, "spellFx")), { id: foundry.utils.randomID(), spell: name, lines: fx.lines, endsAt: null, casterName: ts("CondFrom"), ...(fx.note ? { note: fx.note } : {}) }));
  await say(actor, `<p>${esc(ts("CondApplied", { name }))}</p>${fx.note ? `<p>${esc(fx.note)}</p>` : ""}`);
}

/** Depois de um dano confirmado: gasta os usos das reservas que cortaram dano (Amuleto da Proteção Corporal etc.), converte em PV o que for «cura» e avisa no chat. */
export async function settleAbsorption(actorIn: unknown, absorbed: Readonly<Record<string, number>> | undefined): Promise<void> {
  if (!absorbed || !Object.keys(absorbed).length) return;
  const actor = actorIn as Doc & { items?: { contents: ItemDoc[]; get(id: string): ItemDoc | undefined } };
  const ab = (actor.system.derived?.abilities ?? {}) as Record<string, { value: number | null } | undefined>;
  const ctx = { mods: Object.fromEntries(["str", "dex", "con", "int", "wis", "cha"].map(k => [k, ab[k]?.value ?? null])), level: (actor.system.identity?.level ?? null) as number | null, ranks: {} as Record<string, number> };
  const pools = absorbPoolsOf((actor.items?.contents ?? []) as never, ctx), { spend, heal } = settleAbsorb(pools, absorbed), lines: string[] = [];
  for (const [id, n] of Object.entries(spend)) { const it = actor.items?.get(id); if (!it) continue; await it.update({ "system.usesSpent": Number(it.system.usesSpent ?? 0) + n }); lines.push(`${esc(it.name)}: ${n}`); }
  if (heal > 0) { const max = actor.system.derived?.hpMax?.value ?? null, cur = Number(actor.system.hp?.current ?? 0); if (max !== null) await actor.update({ "system.hp.current": Math.min(max, cur + heal) }); }
  if (lines.length) await (globalThis as unknown as { CONFIG: { ChatMessage: { documentClass: { create(d: unknown): Promise<unknown> } } } }).CONFIG.ChatMessage.documentClass.create({ content: `<div class="dnd-react"><b>🛡 Absorção — ${esc(actor.name)}</b> <small>pontos de dano cortados: ${lines.join("; ")}${heal > 0 ? ` (viraram ${heal} PV)` : ""}</small></div>` });
}

/** Soma dos refinamentos (+N) dos equipamentos mágicos ligados (passivo «on») da ficha. */
export function refinosOf(actorIn: unknown): number {
  const actor = actorIn as { items?: { contents: { system: { category?: string; gear?: { enhancement?: number }; passive?: { active?: string } } }[] } };
  return (actor.items?.contents ?? []).filter(i => i.system.category === "equipment" && i.system.passive?.active === "on").reduce((a, i) => a + (Number(i.system.gear?.enhancement ?? 0) || 0), 0);
}
/** Fórmula de PV temporários: números fixos ou com dados (rolados aqui e mostrados na mensagem). */
async function rollTempFormula(f: string, fctx: Parameters<typeof resolveFormula>[1], rolls: unknown[]): Promise<number | null> {
  const r = resolveFormula(f, fctx); if (r === null) return null;
  if (!/d/.test(r)) return formulaNumber(f, fctx);
  const roll = new foundry.dice.Roll(r, {}); await roll.evaluate(); rolls.push(roll); return Math.max(0, Math.trunc(roll.total ?? 0));
}
