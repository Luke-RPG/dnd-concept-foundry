/** Janelas da ficha para subtipos, antecedente e idiomas (ADR-076). Seguem o modelo da janela «Sentidos»: tabela com marcar/desmarcar. */
import { benefitsText, subtypeKey } from "../engine/progression/subtypes.js";
import { SOCIAL_TABLE, ALIGNMENTS, backgroundEffects, backgroundSkills, skillName, validBackgroundSkills, languageParts } from "../engine/progression/library.js";
import { SKILL_CATALOG } from "../engine/progression/skills.js";
import { languageStatus, libraryItems, seedLibrary } from "../foundry/library.js";
import { detailPanelHtml, portraitSrc, wirePanelImages } from "../foundry/detail-panel.js";

const esc = (s: unknown): string => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const T = (k: string, d?: Record<string, unknown>): string => d ? game.i18n.format("DNDCONCEPT.Library." + k, d) : game.i18n.localize("DNDCONCEPT.Library." + k);
const NS = "dnd-concept";
const say = (kind: "info" | "warn", m: string): void => { (ui.notifications as unknown as Record<string, (m: string) => void>)[kind]!(m); };
type Doc = import("../foundry/library.js").Doc;
type ActorLike = { id: string; name: string; type: string; isOwner: boolean; system: Record<string, any>; items: { contents: Doc[] }; update(d: Record<string, unknown>): Promise<unknown>; createEmbeddedDocuments(k: string, d: Record<string, unknown>[]): Promise<unknown>; deleteEmbeddedDocuments(k: string, ids: string[]): Promise<unknown> };
const copyOf = (item: Doc): Record<string, unknown> => { const d = item.toObject(); delete d["_id"]; delete d["folder"]; delete d["sort"]; delete d["ownership"]; return d; };
const input = (title: string, content: string, ok: string, width = 760) => foundry.applications.api.DialogV2.input({ window: { title }, position: { width }, modal: true, rejectClose: false, content, ok: { label: ok },
  render: ((_e: unknown, dlg: { element: HTMLElement }) => { const box = dlg.element.querySelector<HTMLInputElement>("input[data-filter]"); if (box) box.addEventListener("input", () => { const q = box.value.toLowerCase(); dlg.element.querySelectorAll<HTMLElement>("tbody tr").forEach(r => { r.hidden = !!q && !(r.textContent ?? "").toLowerCase().includes(q); }); }); }) as never }) as Promise<Record<string, unknown> | null>;
const wrap = (rows: string): string => `<div style="max-height:60vh;overflow:auto">${rows}</div>`;

/** Se o mundo ainda não tem os itens do livro, o Mestre pode cadastrá-los daqui. */
async function ensureLibrary(category: string): Promise<boolean> {
  if (libraryItems(category).length) return true;
  if (!game.user?.isGM) { say("warn", T("EmptyLibrary")); return false; }
  const ok = await foundry.applications.api.DialogV2.confirm({ window: { title: T("SeedButton") }, content: `<p>${esc(T("SeedConfirm"))}</p>`, rejectClose: false, modal: true });
  if (!ok) return false; await seedLibrary(); return libraryItems(category).length > 0;
}

/** Tabela de subtipos: marcado = a ficha tem o subtipo; ao lado, os ganhos e perdas. Os que vêm da raça ficam travados. */
export async function editSubtypes(actor: ActorLike): Promise<void> {
  if (!await ensureLibrary("subtype")) return;
  const owned = new Map(actor.items.contents.filter(i => i.system["category"] === "subtype").map(i => [subtypeKey(i.name), i]));
  const rows = libraryItems("subtype").map(it => {
    const mine = owned.get(subtypeKey(it.name)), from = mine?.getFlag(NS, "subtypeFrom") as string | undefined, locked = !!from;
    const origin = locked ? esc(actor.items.contents.find(i => i.id === from)?.name ?? T("FromRace")) : "";
    return `<tr><td><label><input type="checkbox" name="s_${it.id}" ${mine ? "checked" : ""} ${locked ? "disabled" : ""}> ${esc(it.name)}</label></td><td>${esc(benefitsText(it.system["raceData"]))}</td><td class="concept-senses-origin">${origin}</td></tr>`;
  }).join("");
  const values = await input(T("SubtypesTitle"), `${wrap(`<table class="concept-senses"><thead><tr><th>${esc(T("Subtype"))}</th><th>${esc(T("Benefits"))}</th><th>${esc(T("Origin"))}</th></tr></thead><tbody>${rows}</tbody></table>`)}<p class="concept-note">${esc(T("SubtypesHelp"))}</p>`, T("Apply"));
  if (!values) return;
  const add: Record<string, unknown>[] = [], drop: string[] = [];
  for (const it of libraryItems("subtype")) {
    const mine = owned.get(subtypeKey(it.name)), want = values[`s_${it.id}`] === true;
    if (mine?.getFlag(NS, "subtypeFrom")) continue;
    if (want && !mine) add.push(copyOf(it)); else if (!want && mine) drop.push((mine as unknown as { id: string }).id);
  }
  if (drop.length) await actor.deleteEmbeddedDocuments("Item", drop);
  if (add.length) await actor.createEmbeddedDocuments("Item", add);
}

/** Antecedente: escolher entre os do livro ou criar um próprio (fica só nesta ficha). */
export async function editBackground(actor: ActorLike): Promise<void> {
  const list = libraryItems("background"), cur = actor.items.contents.find(i => i.system["category"] === "background");
  if (!list.length && game.user?.isGM && !await ensureLibrary("background")) return;
  const rows = libraryItems("background").map(it => {
    const sk = backgroundSkills(String(it.system["effects"] ?? "")).map(skillName).join(" · ");
    return `<tr><td><label><input type="radio" name="pick" value="${it.id}" ${cur && subtypeKey(cur.name) === subtypeKey(it.name) ? "checked" : ""}> ${esc(it.name)}</label></td><td>${esc(sk)}</td></tr>`;
  }).join("");
  const opts = SKILL_CATALOG.map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join("");
  const content = `${wrap(`<table class="concept-senses"><thead><tr><th>${esc(T("Background"))}</th><th>${esc(T("LuckSkills"))}</th></tr></thead><tbody>${rows}</tbody></table>`)}`
    + `<fieldset><legend>${esc(T("CreateBackground"))}</legend><div class="form-group"><label>${esc(T("BgName"))}<input type="text" name="c_name" maxlength="80"></label></div>`
    + `<div class="form-group"><label>${esc(T("BgDesc"))}<textarea name="c_desc" rows="3"></textarea></label></div>`
    + `<div class="form-group"><label>${esc(T("BgSkill1"))}<select name="c_s1">${opts}</select></label><label>${esc(T("BgSkill2"))}<select name="c_s2">${opts}</select></label></div>`
    + `<p class="concept-note">${esc(T("CreateBackgroundHelp"))}</p></fieldset><p class="concept-note">${esc(T("BackgroundHelp"))}</p>`;
  const v = await input(T("BackgroundTitle"), content, T("Apply")); if (!v) return;
  const name = String(v["c_name"] ?? "").trim();
  if (name) {   // antecedente próprio: salvo só na ficha
    const a = String(v["c_s1"]), b = String(v["c_s2"]), err = validBackgroundSkills(a, b); if (err) { say("warn", err); return; }
    const tpl = libraryItems("background")[0], desc = String(v["c_desc"] ?? "").trim();
    await actor.createEmbeddedDocuments("Item", [{ name, type: "basic", img: "icons/svg/book.svg", system: { schemaVersion: 1, category: "background", description: desc, effects: backgroundEffects([a, b]), source: T("CustomSource") } }]); void tpl;
    say("info", T("BackgroundCreated", { name })); return;
  }
  const pick = String(v["pick"] ?? ""); if (!pick || (cur && libraryItems("background").find(i => i.id === pick) && subtypeKey(cur.name) === subtypeKey(libraryItems("background").find(i => i.id === pick)!.name))) return;
  const it = libraryItems("background").find(i => i.id === pick); if (it) await actor.createEmbeddedDocuments("Item", [copyOf(it)]);
}

/** Filtro de texto das tabelas longas (feito na própria janela, sem script externo). */
const filterBox = (): string => `<input type="search" data-filter placeholder="${esc(T("Filter"))}" style="width:100%;margin-bottom:.3rem">`;
const rankLabel = (r: unknown): string => r === "greater" ? T("DeityGreater") : r === "lesser" ? T("DeityLesser") : "—";
/** Divindade: tabela com as divindades do mundo (itens «referência» do tipo divindade); a escolha é livre e fica na ficha como item, removível. */
export async function chooseDeity(actor: ActorLike): Promise<void> {
  const list = libraryItems("reference").filter(i => i.system["refData"]?.kind === "deity");
  if (!list.length) { say("warn", T("NoDeities")); return; }
  const cur = actor.items.contents.find(i => i.system["category"] === "deity");
  const hasDomains = list.some(i => !!i.system["refData"]?.domains);
  const rows = [...list].sort((a, b) => (a.system["refData"]?.deityRank === "greater" ? 0 : 1) - (b.system["refData"]?.deityRank === "greater" ? 0 : 1) || a.name.localeCompare(b.name, "pt-BR")).map(it => { const r = it.system["refData"] ?? {};
    return `<tr><td><label><input type="radio" name="pick" value="${it.id}" ${cur && subtypeKey(cur.name) === subtypeKey(it.name) ? "checked" : ""}> <img class="aba-mini" src="${esc(portraitSrc("deity", it.name))}" alt="" onerror="this.hidden=true"> <strong>${esc(it.name)}</strong></label></td><td>${esc(rankLabel(r.deityRank))}</td><td>${esc(r.alignment || "—")}</td>${hasDomains ? `<td>${esc(r.domains || "—")}</td>` : ""}</tr>`; }).join("");
  const table = filterBox() + wrap(`<table class="concept-senses"><thead><tr><th>${esc(T("Deity"))}</th><th>${esc(T("DeityRank"))}</th><th>${esc(T("DeityAlignment"))}</th>${hasDomains ? `<th>${esc(T("DeityDomains"))}</th>` : ""}</tr></thead><tbody>${rows}</tbody></table>`) + `<p class="concept-note">${esc(T("DeityHelp"))}</p>`;
  const content = `<div class="concept-aba-split"><div class="concept-aba-list">${table}</div><div class="concept-aba-slot" data-aba-slot></div></div>`;
  /** Clicar numa divindade mostra a aba lateral com a arte e o texto dela; a janela se alarga na primeira vez. */
  const render = ((_e: unknown, dlg: { element: HTMLElement; setPosition(p: Record<string, unknown>): unknown }) => {
    const root = dlg.element, box = root.querySelector<HTMLInputElement>("input[data-filter]");
    if (box) box.addEventListener("input", () => { const q = box.value.toLowerCase(); root.querySelectorAll<HTMLElement>("tbody tr").forEach(r => { r.hidden = !!q && !(r.textContent ?? "").toLowerCase().includes(q); }); });
    const show = (tr: HTMLElement, check = true): void => {
      const radio = tr.querySelector<HTMLInputElement>('input[name="pick"]'), it = list.find(i => i.id === radio?.value), slot = root.querySelector<HTMLElement>("[data-aba-slot]"); if (!radio || !it || !slot) return;
      if (check) radio.checked = true; root.querySelectorAll<HTMLElement>("tbody tr.aba-sel").forEach(x => x.classList.remove("aba-sel")); tr.classList.add("aba-sel");
      const r = it.system["refData"] ?? {};
      slot.innerHTML = detailPanelHtml("deity", it.name, String(it.system["description"] ?? ""), { addLabel: game.i18n.localize("DNDCONCEPT.Browse.Panel.ChooseDeity"), ...(r.domains ? { domains: String(r.domains) } : {}) });
      wirePanelImages(slot); slot.querySelector(".aba-body")?.scrollTo(0, 0);
      slot.querySelector("[data-aba-add]")?.addEventListener("click", () => { radio.checked = true; root.querySelector<HTMLButtonElement>('button[data-action="ok"]')?.click(); });
      slot.querySelector("[data-aba-details]")?.addEventListener("click", () => { const sh = (it as unknown as { sheet?: { render(o: unknown): Promise<unknown> | unknown; bringToFront?(): void } }).sheet; if (!sh) return; void Promise.resolve(sh.render({ force: true })).then(() => sh.bringToFront?.()); });
      const split = root.querySelector<HTMLElement>(".concept-aba-split");
      split?.classList.add("tem-aba");
    };
    root.querySelectorAll<HTMLElement>("tbody tr").forEach(tr => tr.addEventListener("click", () => show(tr)));
    const ini = root.querySelector<HTMLInputElement>('input[name="pick"]:checked')?.closest("tr") ?? root.querySelector<HTMLElement>("tbody tr"); if (ini) show(ini as HTMLElement, false);
  }) as never;
  const v = await foundry.applications.api.DialogV2.input({ window: { title: T("DeityTitle"), resizable: true }, classes: ["dnd-concept", "concept-browse-dialog"], position: { width: Math.min(1380, Math.max(900, window.innerWidth - 40)), height: Math.min(820, Math.max(640, window.innerHeight - 40)) }, modal: false, rejectClose: false, content, ok: { label: T("Choose") }, render } as never) as Record<string, unknown> | null; if (!v) return;
  const it = list.find(i => i.id === String(v["pick"] ?? "")); if (!it || (cur && subtypeKey(cur.name) === subtypeKey(it.name))) return;
  const d = copyOf(it); (d["system"] as Record<string, unknown>)["category"] = "deity"; await actor.createEmbeddedDocuments("Item", [d]);
}
/** As posições sociais do mundo são os itens «referência» sem tipo da pasta de posições sociais (nomes da tabela do livro); a ficha guarda uma cópia como item social. Sem cópia própria no mundo (uma só lista, como as divindades). */
const socialLibrary = (): Doc[] => libraryItems("reference").filter(i => !i.system["refData"]?.kind && SOCIAL_TABLE.some(r => subtypeKey(r.name) === subtypeKey(i.name)));
/** Posição Social (p.294–298): tabela com as 10 posições e seus 4 traços; escolha livre. */
export async function chooseSocial(actor: ActorLike): Promise<void> {
  const list = socialLibrary(); if (!list.length) { say("warn", T("EmptyLibrary")); return; }
  const cur = actor.items.contents.find(i => i.system["category"] === "social");
  const order = SOCIAL_TABLE.map(r => subtypeKey(r.name)), byName = (n: string) => SOCIAL_TABLE.find(r => subtypeKey(r.name) === subtypeKey(n));
  const rows = [...list].sort((a, b) => order.indexOf(subtypeKey(a.name)) - order.indexOf(subtypeKey(b.name))).map(it => { const r = byName(it.name);
    return `<tr><td><label><input type="radio" name="pick" value="${it.id}" ${cur && subtypeKey(cur.name) === subtypeKey(it.name) ? "checked" : ""}> <strong>${esc(it.name)}</strong></label></td><td>${esc(r?.cost ?? "—")}</td><td>${esc(r?.bonus ?? "—")}</td><td>${esc(r?.resources ?? "—")}</td><td>${esc(r?.dwelling ?? "—")}</td></tr>`; }).join("");
  const v = await input(T("SocialTitle"), wrap(`<table class="concept-senses"><thead><tr><th>${esc(T("Social"))}</th><th>${esc(T("SocialCost"))}</th><th>${esc(T("SocialBonus"))}</th><th>${esc(T("SocialResources"))}</th><th>${esc(T("SocialDwelling"))}</th></tr></thead><tbody>${rows}</tbody></table>`) + `<p class="concept-note">${esc(T("SocialHelp"))}</p>`, T("Choose"), 900); if (!v) return;
  const it = list.find(i => i.id === String(v["pick"] ?? "")); if (!it || (cur && subtypeKey(cur.name) === subtypeKey(it.name))) return;
  const d = copyOf(it); (d["system"] as Record<string, unknown>)["category"] = "social"; await actor.createEmbeddedDocuments("Item", [d]);   // a cópia da ficha é um item social (a regra de ícone e a ficha usam a categoria)
}

/** Escolher a tendência (uma das nove do livro); fica gravada como texto em `identity.alignment`. */
export async function chooseAlignment(actor: ActorLike): Promise<void> {
  const cur = String(actor.system["identity"]?.alignment ?? "");
  const rows = ALIGNMENTS.map(a => `<label style="display:block"><input type="radio" name="pick" value="${a.id}" ${cur === a.label ? "checked" : ""}> ${esc(a.label)}</label>`).join("");
  const v = await input(T("AlignmentTitle"), wrap(rows), T("Choose"), 460); if (!v) return;
  const a = ALIGNMENTS.find(x => x.id === v["pick"]); if (a) await actor.update({ "system.identity.alignment": a.label });
}

/** Adicionar um idioma à ficha (além dos da raça). */
export async function addLanguage(actor: ActorLike): Promise<void> {
  if (!await ensureLibrary("language")) return;
  const known = new Set(((actor.system["traits"]?.languages ?? []) as { name: string }[]).map(l => subtypeKey(l.name))), st = languageStatus(actor as never);
  const trs = libraryItems("language").filter(i => !known.has(subtypeKey(i.name))).map(it => { const p = languageParts(it.name); return `<tr><td><label><input type="radio" name="pick" value="${it.id}"> <strong>${esc(it.name)}</strong></label></td><td>${esc(p.meaning || String(it.system["description"] ?? ""))}</td><td>${esc(p.group || "—")}</td></tr>`; }).join("");
  const rows = trs ? `<table class="concept-lang-table"><thead><tr><th>${esc(T("ColLanguage"))}</th><th>${esc(T("ColMeaning"))}</th><th>${esc(T("ColGroup"))}</th></tr></thead><tbody>${trs}</tbody></table>` : "";
  const content = `<p>${esc(st.free > 0 ? T("LanguageFree", { n: st.free }) : T("LanguageNoFree"))}</p>${wrap(rows || `<p>${esc(T("NoLanguages"))}</p>`)}<div class="form-group"><label>${esc(T("OtherLanguage"))}<input type="text" name="c_name" maxlength="60"></label></div>`;
  const v = await input(T("AddLanguage"), content, T("Add")); if (!v) return;
  const name = String(v["c_name"] ?? "").trim(), pick = String(v["pick"] ?? "");
  if (name) {
    if (known.has(subtypeKey(name))) { say("warn", T("LanguageDup", { name })); return; }
    await actor.createEmbeddedDocuments("Item", [{ name, type: "basic", img: "icons/svg/book.svg", system: { schemaVersion: 1, category: "language", description: "", source: T("CustomSource") } }]); return;
  }
  const it = libraryItems("language").find(i => i.id === pick); if (it) await actor.createEmbeddedDocuments("Item", [copyOf(it)]);
}

/** Clicar num idioma abre a ficha do item (descrição = grupo). */
export function openLanguage(actor: ActorLike, name: string): void {
  const key = subtypeKey(name);
  const doc = libraryItems("language").find(i => subtypeKey(i.name) === key) ?? actor.items.contents.find(i => i.system["category"] === "language" && subtypeKey(i.name) === key);   // o item do mundo traz a descrição atual (grupo)
  if (!doc?.sheet) { say("warn", T("LanguageMissing", { name })); return; }
  void doc.sheet.render(true);
}
