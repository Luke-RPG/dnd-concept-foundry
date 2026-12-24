/**
 * AUT-6 (ADR-062) — sugestão de dados de magia a partir do texto da descrição. Puro. Só preenche o que o texto diz com clareza;
 * dúvida (vários blocos de dano, número fracionado, texto ambíguo) vira nota e o campo fica como está. Nunca sobrescreve dado já preenchido.
 */
import type { SpellData } from "./spell-data.js";

export interface SpellSuggestion { readonly patch: Record<string, unknown>; readonly notes: readonly string[] }
const norm = (t: string): string => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const ELEMENTAL = new Set(["fogo", "gelo", "frio", "eletricidade", "eletrico", "eletrica", "acido", "sonico", "sonica", "trovao", "luz"]);
const OTHER_TYPES = new Set(["necrotico", "radiante", "forca", "energia", "psiquico", "veneno", "sagrado", "profano"]);
const PHYSICAL = new Set(["cortante", "perfurante", "concussivo", "contundente"]);
const SHAPES: Readonly<Record<string, SpellData["areaShape"]>> = { explosao: "burst", cone: "cone", linha: "line", emanacao: "emanation", dispersao: "spread" };
const num = (s: string): number => Number(s.replace(",", "."));

export function suggestSpell(descriptionText: string, current: SpellData): SpellSuggestion {
  const text = descriptionText.replace(/<[^>]+>/g, " ").replace(/\*\*/g, " ").replace(/\s+/g, " ").trim(), low = norm(text);
  const patch: Record<string, unknown> = {}, notes: string[] = [];
  const emptyDamage = current.damage.count === 0 && current.damage.flat === 0;

  // ataque
  if (current.attack === "none" && /ataque de magia|rolar um ataque|ataque de toque/.test(low)) {
    const ranged = /a distancia|dispara|raio/.test(low) && current.range !== "touch";
    patch["attack"] = ranged || current.range === "meters" ? "rangedTouch" : "touch";
  }
  // teste de resistência
  if (current.save === "none") {
    const saves = [...new Set([...low.matchAll(/teste de (reflexo|fortitude|vontade)/g)].map(m => m[1]!))];
    if (saves.length === 1) {
      patch["save"] = saves[0] === "reflexo" ? "reflex" : saves[0] === "vontade" ? "will" : "fortitude";
      const near = low.slice(Math.max(0, low.indexOf("teste de " + saves[0]) - 120), low.indexOf("teste de " + saves[0]) + 160);
      patch["saveEffect"] = /metade/.test(near) ? "half" : /anula|nega|ignora/.test(near) ? "negates" : "special";
      if (patch["saveEffect"] === "special") notes.push("efeito do teste de resistência incerto");
    } else if (saves.length > 1) notes.push("mais de um tipo de teste de resistência no texto");
  }
  // área
  if (current.areaShape === "none") {
    const areas = [...low.matchAll(/(explosao|cone|linha|emanacao|dispersao) de (\d+(?:,\d+)?) ?m\b/g), ...low.matchAll(/alcance:\s*\**\s*(explosao|cone|linha|emanacao|dispersao) (\d+(?:,\d+)?) ?m\b/g)]
      .filter((m, i, all) => all.findIndex(o => o[1] === m[1] && o[2] === m[2]) === i);
    if (areas.length === 1) {
      const m = areas[0]!, meters = num(m[2]!);
      if (Number.isInteger(meters * 2)) { patch["areaShape"] = SHAPES[m[1]!]; patch["areaMeters"] = meters; } else notes.push(`área de ${m[2]} m não inteira: preencher à mão`);
    } else if (areas.length > 1) notes.push("mais de uma área no texto");
  }
  // dano
  if (emptyDamage) {
    const dmg = [...text.matchAll(/(\d+)\s*d\s*(\d+)(?:\s*\+\s*(\d+))?\s+de dano\s+(?:por|de|do tipo|causado por)?\s*([A-Za-zÀ-ÿ]+)/gi)];
    const distinct = new Set(dmg.map(m => `${m[1]}d${m[2]}+${m[3] ?? 0}:${norm(m[4]!)}`));
    if (distinct.size === 1) {
      const m = dmg[0]!, type = norm(m[4]!), baseCount = Number(m[1]);
      const after = text.slice(m.index! + m[0].length), eachLevel = /^\s*por n[ií]vel(?:\s+de\s+conjurador)?[^()]{0,8}(?:\(\s*m[áa]ximo\s+(?:de\s+)?(\d+)\s*d\s*\d+\s*\))?/i.exec(after);
      const perLevel = eachLevel ? null : /mais\s+(\d+)\s*d\s*\d+\s+(?:a cada|por)\s+n[ií]vel(?:\s+de\s+conjurador)?(?:[^()]{0,20}\((?:m[áa]ximo|m[áa]x\.?|at[ée])\s+(?:de\s+)?(\d+)\s*d\s*\d+\))?/i.exec(text);
      const damage = eachLevel ? { count: baseCount, sides: Number(m[2]), perLevel: baseCount, fromLevel: 1, cap: eachLevel[1] ? Number(eachLevel[1]) : 0,
        flat: m[3] ? Number(m[3]) : 0, type, category: ELEMENTAL.has(type) ? "elemental" : PHYSICAL.has(type) ? "physical" : "other" } : { count: baseCount, sides: Number(m[2]), perLevel: perLevel ? Number(perLevel[1]) : 0, fromLevel: 0, cap: perLevel?.[2] ? Number(perLevel[2]) : 0,
        flat: m[3] ? Number(m[3]) : 0, type, category: ELEMENTAL.has(type) ? "elemental" : PHYSICAL.has(type) ? "physical" : "other" };
      if (ELEMENTAL.has(type) || PHYSICAL.has(type) || OTHER_TYPES.has(type)) patch["damage"] = damage; else notes.push(`tipo de dano não reconhecido: ${type}`);
    } else if (distinct.size > 1) notes.push("vários blocos de dano no texto");
  }
  // especialista: aumento na CD
  if (current.specialistDc === 0) { const m = /cd[^.]{0,60}aumenta em \+(\d+)/.exec(low); if (m && Number(m[1]) <= 4) patch["specialistDc"] = Number(m[1]); else if (m) notes.push("aumento de CD fora do comum: conferir"); }
  return { patch, notes };
}
