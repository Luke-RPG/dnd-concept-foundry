/**
 * 0.89.2 — Importar o catálogo do sistema para o mundo (compêndios `catalogo` e `invocacoes` → itens, pastas e modelos de invocação do mundo).
 * O sistema lê classes, raças, talentos, magias etc. dos itens DO MUNDO; num mundo novo eles ainda não existem. Só o Mestre importa.
 * Seguro para repetir: o Foundry sobrescreve o documento que tenha o mesmo ID, então só entra o que ainda não existe (nada do mundo é alterado).
 */
import { emLotes, pastasMaesPrimeiro, soOsQueFaltam } from "../engine/content/catalog-plan.js";
const NS = "dnd-concept", PROMPTED = "catalogPrompted";
const T = (k: string, d?: Record<string, unknown>): string => game.i18n.format("DNDCONCEPT.Catalog." + k, d ?? {});
type Doc = { toObject(): Record<string, unknown> & { _id: string; folder?: string | null; name?: string } };
type Pack = { documentName: string; index: { size: number }; folders: { contents: Doc[] }; getDocuments(): Promise<Doc[]> };
type Creator = { createDocuments(d: object[], o: object): Promise<unknown[]> };
const packOf = (name: string): Pack | undefined => ((game as unknown as { packs: { get(k: string): Pack | undefined } }).packs).get(`${NS}.${name}`);
const ids = (coll: unknown): Set<string> => new Set(((coll as { contents: { id: string }[] }).contents).map(d => d.id));
const cfg = (n: string): Creator => (CONFIG as unknown as Record<string, { documentClass: Creator }>)[n]!.documentClass;
const lote = 200;

export interface ResumoImportacao { itens: number; invocacoes: number; pastas: number }
/** Copia do compêndio para o mundo o que ainda não existe. Devolve quantos documentos entraram. */
export async function importCatalog(progress?: (texto: string, parte: number) => void): Promise<ResumoImportacao> {
  if (!game.user.isGM) throw new Error(T("GmOnly"));
  const cat = packOf("catalogo"), inv = packOf("invocacoes");
  if (!cat && !inv) throw new Error(T("NoPack"));
  const mundoPastas = game.folders as unknown as { contents: { id: string; name: string; type: string }[] };
  const resumo: ResumoImportacao = { itens: 0, invocacoes: 0, pastas: 0 };
  const passo = (t: string, p: number): void => { try { progress?.(t, p); } catch { /* aviso fechado */ } };
  // 1) Pastas de itens e de invocações (a pasta «Invocações» que já exista, pelo nome, é aproveitada).
  const remap = new Map<string, string>();
  const novasPastas: Record<string, unknown>[] = [];
  for (const pack of [cat, inv]) {
    if (!pack) continue;
    const dados = pack.folders.contents.map(f => f.toObject());
    const tipo = pack.documentName;
    for (const f of dados) { const igual = mundoPastas.contents.find(w => w.type === tipo && w.name === f.name && !f.folder); if (igual && igual.id !== f._id) remap.set(f._id, igual.id); }
    const existentes = ids(game.folders);
    for (const f of pastasMaesPrimeiro(soOsQueFaltam(dados, existentes).filter(f => !remap.has(f._id)))) novasPastas.push({ ...f, folder: f.folder ? (remap.get(f.folder as string) ?? f.folder) : null });
  }
  let feitas = 0;
  for (const nivel of ordemPorNivel(novasPastas)) { await cfg("Folder").createDocuments(nivel, { keepId: true }); feitas += nivel.length; passo(T("Folders"), 0.05); }
  resumo.pastas = feitas;
  // 2) Itens e invocações, em lotes.
  const tarefas: { pack: Pack; classe: string; quem: "itens" | "invocacoes"; existentes: Set<string> }[] = [];
  if (cat) tarefas.push({ pack: cat, classe: "Item", quem: "itens", existentes: ids(game.items) });
  if (inv) tarefas.push({ pack: inv, classe: "Actor", quem: "invocacoes", existentes: ids(game.actors) });
  for (const t of tarefas) {
    passo(T("Reading"), 0.1);
    const docs = (await t.pack.getDocuments()).map(d => d.toObject());
    const faltam = soOsQueFaltam(docs, t.existentes).map(d => ({ ...d, folder: d.folder ? (remap.get(d.folder) ?? d.folder) : null }));
    const partes = emLotes(faltam, lote); let n = 0;
    for (const parte of partes) { await cfg(t.classe).createDocuments(parte, { keepId: true }); n += parte.length; passo(T("Importing", { n, total: faltam.length }), 0.1 + 0.9 * (n / Math.max(1, faltam.length))); }
    resumo[t.quem] = n;
  }
  return resumo;
}
/** Pastas separadas por profundidade (mãe e filha não podem ir no mesmo lote). */
function ordemPorNivel(pastas: Record<string, unknown>[]): Record<string, unknown>[][] {
  const mapa = new Map(pastas.map(p => [p["_id"] as string, (p["folder"] as string | null) ?? null]));
  const prof = (id: string): number => { let d = 0, cur = mapa.get(id); while (cur && mapa.has(cur)) { d++; cur = mapa.get(cur); } return d; };
  const niveis: Record<string, unknown>[][] = [];
  for (const p of pastas) (niveis[prof(p["_id"] as string)] ??= []).push(p);
  return niveis.filter(Boolean);
}

/** Importa com aviso de progresso na tela e resumo no fim. */
export async function importCatalogWithNotice(): Promise<void> {
  const ui_ = ui as unknown as { notifications: { info(m: string, o?: object): { update?(d: object): void; remove?(): void } | undefined; warn(m: string): void; error(m: string): void } };
  const aviso = ui_.notifications.info(T("Start"), { progress: true });
  try {
    const r = await importCatalog((texto, parte) => aviso?.update?.({ message: texto, pct: parte }));
    aviso?.update?.({ message: T("Done", r as unknown as Record<string, unknown>), pct: 1 });
    ui_.notifications.info(T("Done", r as unknown as Record<string, unknown>));
  } catch (e) { aviso?.remove?.(); ui_.notifications.error(e instanceof Error ? e.message : String(e)); }
}

export function registerCatalogImport(): void {
  game.settings.register(NS, PROMPTED, { scope: "world", config: false, type: Boolean, default: false } as never);
}
export function activateCatalogImport(): void {
  // Botão no alto da aba Itens (só o Mestre; sempre visível, pois repetir é seguro).
  Hooks.on("renderItemDirectory", (_app: unknown, html: unknown) => {
    if (!game.user?.isGM || !packOf("catalogo")) return;
    const root = (html instanceof HTMLElement ? html : (html as { 0?: HTMLElement })[0]) as HTMLElement | undefined; if (!root || root.querySelector(".concept-import-catalog")) return;
    const head = root.querySelector(".header-actions") ?? root.querySelector("header"); if (!head) return;
    const b = document.createElement("button"); b.type = "button"; b.className = "concept-import-catalog"; b.textContent = T("Button"); b.title = T("Help");
    b.addEventListener("click", async () => { const ok = await foundry.applications.api.DialogV2.confirm({ window: { title: T("Button") }, content: `<p>${T("Confirm")}</p>`, rejectClose: false, modal: true }); if (ok) await importCatalogWithNotice(); });
    head.append(b);
  });
  // Mundo novo e vazio: oferece importar uma única vez.
  Hooks.once("ready", () => {
    if (!game.user.isGM || !packOf("catalogo")) return;
    const feito = (): boolean => { try { return game.settings.get(NS, PROMPTED) === true; } catch { return true; } };
    if (feito() || (game.items as unknown as { size: number }).size > 0) return;
    void (async () => {
      const ok = await foundry.applications.api.DialogV2.confirm({ window: { title: T("PromptTitle") }, content: `<p>${T("Prompt")}</p>`, rejectClose: false, modal: true });
      try { await game.settings.set(NS, PROMPTED, true); } catch { /* sem permissão */ }
      if (ok) await importCatalogWithNotice();
    })();
  });
}
