/**
 * 0.77.0 — «Enviar para o chat»: mostra a imagem e a descrição de um item da ficha (conferência e dúvida com jogadores e narrador).
 * Só informa: não ativa, não gasta nada e não altera o item. Só adaptador.
 */
import { renderRichText } from "../engine/content/rich-text.js";
import { imagemDoItem } from "./icon-frame.js";

interface ChatItem { name: string; img?: string; parent?: { name?: string } | null; system: { category?: string; description?: string; quantity?: number; spellData?: { circle?: number; school?: string; tradition?: string }; gear?: { kind?: string; group?: string } } }
const esc = (s: unknown): string => foundry.utils.escapeHTML(String(s ?? ""));
const L = (k: string): string => game.i18n.localize(k);

/** Linha pequena sob o nome: tipo do item e, para magia, círculo/escola/tradição. */
function subtitulo(it: ChatItem): string {
  const s = it.system, cat = s.category ?? "";
  const tipo = (() => { const k = "DNDCONCEPT.ItemChat.Kind." + cat; const t = L(k); return t === k ? "" : t; })();
  const partes = [tipo];
  if (cat === "spell" && s.spellData) {
    partes.push(game.i18n.format("DNDCONCEPT.Spell.CircleN", { n: s.spellData.circle ?? 0 }));
    for (const [pref, v] of [["school", s.spellData.school], ["tradition", s.spellData.tradition]] as const) if (v) { const k = `DNDCONCEPT.Spell.Opt.${pref}.${v}`, t = L(k); partes.push(t === k ? v : t); }
  }
  if (cat === "equipment" && s.gear?.group) partes.push(s.gear.group);
  return partes.filter(Boolean).join(" · ");
}

export async function sendItemToChat(itemIn: unknown): Promise<void> {
  const it = itemIn as ChatItem; if (!it) return;
  const ico = imagemDoItem(it as never), src = ico.src && !ico.src.startsWith("icons/svg/") ? ico.src : "";
  const desc = String(it.system.description ?? "").trim();
  const html = desc ? await foundry.applications.ux.TextEditor.implementation.enrichHTML(renderRichText(desc), { secrets: false }) : `<p><em>${esc(L("DNDCONCEPT.ItemChat.NoDescription"))}</em></p>`;
  const content = `<div class="concept-item-card">${src ? `<img src="${esc(src)}" alt="">` : ""}<div class="concept-item-card-body"><h3>${esc(it.name)}</h3><small>${esc(subtitulo(it))}</small></div></div><div class="concept-item-card-text">${html}</div>`;
  const actor = it.parent as unknown as { name?: string } | null;
  await (CONFIG as unknown as { ChatMessage: { documentClass: { create(d: object): Promise<unknown>; getSpeaker(o: object): object } } }).ChatMessage.documentClass.create({
    content, speaker: (CONFIG as never as { ChatMessage: { documentClass: { getSpeaker(o: object): object } } }).ChatMessage.documentClass.getSpeaker(actor ? { actor } : {}), flags: { "dnd-concept": { itemCard: true } } });
}
