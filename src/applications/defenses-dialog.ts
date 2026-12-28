import { autoDefenseRows } from "../foundry/combat-port.js";
/** Janela «Defesas de dano» da ficha: RD, imunidades, vulnerabilidades e resistências em tabela (como a janela de Sentidos). Grava nos mesmos campos de texto de system.combat. */
const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const L = (k: string, d: Record<string, unknown> = {}): string => game.i18n.format("DNDCONCEPT.Combat.Defenses." + k, d as Record<string, string>);
type DefActor = { system: { combat: { rdAmount: number; rdExcept: string; rdExtra?: string; immune: string; vulnerable: string; resist: string } }; update(d: Record<string, unknown>): Promise<unknown> };

/** Tipos de dano do sistema (mesmos ids das tabelas de crítico). Físicos: cortam pela RD; os demais pela resistência. */
export const DAMAGE_TYPES: readonly { id: string; label: string; physical: boolean }[] = [
  { id: "cortante", label: "Cortante", physical: true }, { id: "perfurante", label: "Perfurante", physical: true }, { id: "concussivo", label: "Concussivo", physical: true },
  { id: "fogo", label: "Fogo", physical: false }, { id: "frio", label: "Frio", physical: false }, { id: "eletrico", label: "Eletricidade", physical: false }, { id: "acido", label: "Ácido", physical: false },
  { id: "sonico", label: "Sônico", physical: false }, { id: "energia", label: "Energia", physical: false }, { id: "necrotico", label: "Necrótico", physical: false },
  { id: "radiante", label: "Radiante", physical: false }, { id: "veneno", label: "Veneno", physical: false }
];
const ids = (text: string): string[] => text.replace(/\beletricidade\b/gi, "eletrico").split(/[\s,;]+/).filter(Boolean);
const resists = (text: string): Map<string, number> => new Map(text.replace(/\beletricidade\b/gi, "eletrico").split(/[,;]+/).map(s => s.trim()).filter(Boolean).flatMap(s => { const m = /^([^:\s]+)\s*:\s*(\d{1,6})$/.exec(s); return m ? [[m[1]!, Number(m[2])] as [string, number]] : []; }));

/** Todas as RD da ficha: a principal (rdAmount/rdExcept) + as extras «3/magico; 2/-». */
export function rdRows(c: { rdAmount: number; rdExcept: string; rdExtra?: string }): { amount: number; except: string }[] {
  const out: { amount: number; except: string }[] = [];
  if (c.rdAmount > 0) out.push({ amount: c.rdAmount, except: (c.rdExcept ?? "").trim() });
  for (const part of (c.rdExtra ?? "").split(/[;\n]+/)) { const m = /^\s*(\d{1,4})\s*\/\s*(.*?)\s*$/.exec(part); if (m && Number(m[1]) > 0) out.push({ amount: Number(m[1]), except: m[2] === "-" ? "" : m[2]! }); }
  return out;
}
/** Resumo curto para mostrar na ficha. */
export function defensesSummary(c: DefActor["system"]["combat"]): string[] {
  const out: string[] = [];
  for (const r of rdRows(c)) out.push(`RD ${r.amount}/${r.except || "—"}`);
  if (c.immune?.trim()) out.push(L("ImmuneShort") + " " + ids(c.immune).join(", "));
  if (c.vulnerable?.trim()) out.push(L("VulnShort") + " " + ids(c.vulnerable).join(", "));
  const r = [...resists(c.resist ?? "")].map(([k, v]) => `${k} ${v}`); if (r.length) out.push(L("ResistShort") + " " + r.join(", "));
  return out;
}

/** 1.1.0: HTML da lista de defesas automáticas (raça, classe, talentos, itens vestidos, magias ativas), só leitura. */
export function autoDefenseHtml(actor: unknown): string {
  const rows = autoDefenseRows(actor as never); if (!rows.length) return `<p class="concept-note concept-auto-none">${esc(L("AutoNone"))}</p>`;
  const kind = (k: string): string => L(k === "rd" ? "AutoRd" : k === "resist" ? "AutoResist" : "AutoImmune");
  return `<ul class="concept-auto-defenses">${rows.map(r => `<li><strong>${esc(kind(r.kind))} ${esc(r.text)}</strong> <span>— ${esc(r.source)}</span></li>`).join("")}</ul>`;
}
export async function editDefenses(actor: DefActor): Promise<void> {
  const c = actor.system.combat, imm = new Set(ids(c.immune ?? "")), vul = new Set(ids(c.vulnerable ?? "")), res = resists(c.resist ?? "");
  const known = new Set(DAMAGE_TYPES.map(t => t.id));
  const extra = [...new Set([...imm, ...vul, ...res.keys()])].filter(k => !known.has(k));
  const row = (id: string, label: string, physical: boolean, custom: boolean): string =>
    `<tr class="${physical ? "is-physical" : "is-elemental"}"><td>${custom ? `<input type="text" name="x_${esc(id)}" value="${esc(id)}" maxlength="40" aria-label="${esc(L("TypeId"))}">` : esc(label)}</td>`
    + `<td><input type="checkbox" name="i_${esc(id)}" ${imm.has(id) ? "checked" : ""} aria-label="${esc(L("Immune"))}: ${esc(label)}"></td>`
    + `<td><input type="checkbox" name="v_${esc(id)}" ${vul.has(id) ? "checked" : ""} aria-label="${esc(L("Vulnerable"))}: ${esc(label)}"></td>`
    + `<td>${physical ? "—" : `<input type="number" name="r_${esc(id)}" min="0" max="999" step="1" value="${res.get(id) ?? ""}" aria-label="${esc(L("Resist"))}: ${esc(label)}">`}</td></tr>`;
  const rows = DAMAGE_TYPES.map(t => row(t.id, t.label, t.physical, false)).join("") + extra.map(k => row(k, k, false, true)).join("")
    + `<tr class="is-new"><td><input type="text" name="n_id" value="" maxlength="40" placeholder="${esc(L("NewType"))}" aria-label="${esc(L("NewType"))}"></td><td><input type="checkbox" name="n_i"></td><td><input type="checkbox" name="n_v"></td><td><input type="number" name="n_r" min="0" max="999" step="1" value=""></td></tr>`;
  const rd = rdRows(c), rdLines = [...rd, { amount: 0, except: "" }];
  const rdHtml = rdLines.map((r, n) => `<div class="concept-rd-row"><label>${n === 0 ? esc(L("RdAmount")) : ""}<input type="number" name="rdA${n}" min="0" max="999" step="1" value="${r.amount || ""}" aria-label="${esc(L("RdAmount"))} ${n + 1}"></label><span class="concept-rd-bar">/</span><label>${n === 0 ? esc(L("RdExcept")) : ""}<input type="text" name="rdE${n}" list="concept-rd-types" maxlength="40" value="${esc(r.except)}" placeholder="${esc(L("RdNone"))}" aria-label="${esc(L("RdExcept"))} ${n + 1}"></label></div>`).join("");
  const content = `<section class="concept-defenses-dlg"><fieldset class="concept-auto"><legend>${esc(L("AutoTitle"))}</legend>${autoDefenseHtml(actor)}<p class="concept-note">${esc(L("AutoHelp"))}</p></fieldset><fieldset class="concept-rd"><legend>${esc(L("RdTitle"))}</legend>`
    + rdHtml + `<p class="concept-note">${esc(L("RdMany"))}</p>`
    + `<datalist id="concept-rd-types">${DAMAGE_TYPES.filter(t => t.physical).map(t => `<option value="${t.id}">${esc(t.label)}</option>`).join("")}<option value="magico">Mágico</option></datalist></fieldset>`
    + `<table class="concept-senses concept-dmgdef"><thead><tr><th>${esc(L("Type"))}</th><th>${esc(L("Immune"))}</th><th>${esc(L("Vulnerable"))}</th><th>${esc(L("Resist"))}</th></tr></thead><tbody>${rows}</tbody></table>`
    + `<p class="concept-note">${esc(L("Help"))}</p></section>`;
  const v = await foundry.applications.api.DialogV2.input({ window: { title: L("Title") }, classes: ["dnd-concept"], position: { width: 520 }, modal: true, rejectClose: false, content, ok: { label: L("Save") } });
  if (!v) return;
  const idOf = (raw: unknown): string => String(raw ?? "").trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9._:-]+/g, "-").replace(/^-+|-+$/g, "");
  const list: { id: string; i: boolean; v: boolean; r: number | null }[] = [];
  const num = (raw: unknown): number | null => { if (raw === "" || raw === undefined || raw === null) return null; const n = Number(raw); if (!Number.isInteger(n) || n < 0 || n > 999) throw new Error(L("Invalid")); return n; };
  for (const t of DAMAGE_TYPES) list.push({ id: t.id, i: v[`i_${t.id}`] === true, v: v[`v_${t.id}`] === true, r: t.physical ? null : num(v[`r_${t.id}`]) });
  for (const k of extra) { const nid = idOf(v[`x_${k}`]); if (nid) list.push({ id: nid, i: v[`i_${k}`] === true, v: v[`v_${k}`] === true, r: num(v[`r_${k}`]) }); }
  { const nid = idOf(v.n_id); if (nid) list.push({ id: nid, i: v.n_i === true, v: v.n_v === true, r: num(v.n_r) }); }
  const rdOut: { amount: number; except: string }[] = [];
  for (let n = 0; n <= rd.length + 1 && v[`rdA${n}`] !== undefined; n++) { const amount = num(v[`rdA${n}`]) ?? 0; if (amount > 0) rdOut.push({ amount, except: idOf(v[`rdE${n}`]) }); }
  const rdAmount = rdOut[0]?.amount ?? 0, rdExcept = rdOut[0]?.except ?? "";
  await actor.update({
    "system.combat.rdAmount": rdAmount, "system.combat.rdExcept": rdAmount > 0 ? rdExcept : "", "system.combat.rdExtra": rdOut.slice(1).map(r => `${r.amount}/${r.except || "-"}`).join("; "),
    "system.combat.immune": list.filter(x => x.i).map(x => x.id).join(", "), "system.combat.vulnerable": list.filter(x => x.v).map(x => x.id).join(", "),
    "system.combat.resist": list.filter(x => x.r !== null && x.r > 0).map(x => `${x.id}:${x.r}`).join(", ")
  });
}
