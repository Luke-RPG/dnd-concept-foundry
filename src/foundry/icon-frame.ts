/**
 * 0.68.0 (visual) — ícones e molduras dos itens, só na exibição (nenhum dado do item é alterado).
 * Configuração do jogador «Moldura dos ícones de itens»:
 *  - nenhuma (padrão): aparência de sempre;
 *  - automática: usa o ícone do sistema (assets/icones) para itens com ícone padrão e escolhe a moldura pelo tipo do item;
 *  - couro / metal / ouro / ametista: força a mesma moldura em todos os ícones (para comparar).
 * Regra da moldura automática (decisão de Lucas, 22/12/2026): arma simples = couro; marcial = metal; exótica ou mágica (com raridade) = ouro;
 * armadura e escudo = metal se tiverem metal, senão couro. Outros tipos ainda não têm regra: ficam como estão.
 */
import { refreshConditionIcons, registerConditionStatuses, setConditionIconResolver } from "./conditions.js";
import { BASE_ICONES, chaveProntaDe, iconeDoItem, slugIcone, type ItemIcone, type TabelaIcones } from "../engine/items/icon-rule.js";
const NS = "dnd-concept", KEY = "iconFrame";
const BASE = BASE_ICONES;
export const ICON_FRAMES = ["nenhuma", "automatica", "couro", "metal", "ouro", "ametista"] as const;
type IconFrame = (typeof ICON_FRAMES)[number];

let mapa: TabelaIcones | null = null;
/** Imagens com a moldura já assada (assets/icones/prontas/<chave>.webp); lista em prontas/_indice.json. Sem a lista (ou sem a combinação), a moldura é montada pelo CSS como antes. */
let prontas: Set<string> | null = null;
const route = (p: string): string => (foundry.utils as unknown as { getRoute(p: string): string }).getRoute(p);

function current(): IconFrame {
  try { const v = String(game.settings.get(NS, KEY)); return (ICON_FRAMES as readonly string[]).includes(v) ? (v as IconFrame) : "nenhuma"; } catch { return "nenhuma"; }
}
/** Ícones das condições no HUD do token: desenho do sistema no modo automático; no resto, o genérico de antes. */
function iconesDeCondicoes(): void {
  setConditionIconResolver((nome) => (current() === "automatica" ? imagemDaCondicao(nome) : null));
  try { registerConditionStatuses(); if (mapa && prontas) refreshConditionIcons(); } catch { /* ainda sem lista de condições */ }
}
function apply(): void {
  iconesDeCondicoes();
  const cls = document.body.classList;
  for (const f of ICON_FRAMES) cls.remove(`dnd-icon-${f}`);
  cls.add(`dnd-icon-${current()}`);
  // redesenha as janelas abertas para o modo novo valer na hora
  const abertas = (foundry.applications as unknown as { instances?: Map<string, { render(): unknown }> }).instances;
  for (const app of abertas?.values() ?? []) { try { void app.render(); } catch { /* janela fechando */ } }
}

/** Envolve o ícone num span (necessário para a plaquinha e para o aro das formas hexágono/losango/arco/octógono/brasão). */
function envolver(img: HTMLImageElement): HTMLElement {
  let wrap = img.parentElement;
  if (!wrap?.classList.contains("concept-icone-wrap")) {
    wrap = document.createElement("span"); wrap.className = "concept-icone-wrap";
    img.replaceWith(wrap); wrap.appendChild(img);
  }
  return wrap;
}
/** Põe a plaquinha do numeral (I, II, +3) por dentro da moldura; "Nv 8" (nível da habilidade de classe) vira só "8" nas listas pequenas. */
function plaquinha(img: HTMLImageElement, numero: string, curto?: string): void {
  const wrap = envolver(img);
  wrap.querySelector(".concept-icone-numero")?.remove();
  const nivel = numero.match(/^Nv (\d+)$/);
  const sp = document.createElement("span"); sp.className = "concept-icone-numero"; sp.textContent = numero; if (nivel) { sp.dataset.largo = "1"; sp.dataset.curto = nivel[1]!; sp.title = `Nível ${nivel[1]}`; } else if (curto) { sp.dataset.largo = "1"; sp.dataset.curto = curto; sp.title = numero; } else if (numero.length > 3) { sp.dataset.largo = "1"; sp.dataset.curto = /^(Maior|Superior)$/.test(numero) ? "++" : /^Suprem/.test(numero) ? "+++" : /^Menor$/.test(numero) ? "−" : "+"; } wrap.appendChild(sp);
}
const FORMAS = new Set<string>(["hexagono", "losango", "arco", "octogono", "brasao", "placa", "pergaminho", "runa", "corda", "esmalte"]);   // molduras com aro desenhado por forma (envolvem o ícone)
function aplicar(img: HTMLImageElement | null, item: ItemIcone | undefined): void {
  if (!img || !item) return;
  const r = iconeDoItem(item, mapa); if (!r) return;
  const chave = prontas ? chaveProntaDe(r) : "";
  if (prontas?.has(chave)) {   // moldura já assada na imagem: não monta nada por CSS
    img.src = route(`${BASE}prontas/${chave}.webp`); img.dataset.moldura = r.moldura; img.dataset.pronta = "1";
    delete img.dataset.tradicao; delete img.dataset.grupo;
    const wrap = img.parentElement; if (wrap?.classList.contains("concept-icone-wrap")) { delete wrap.dataset.forma; wrap.querySelector(".concept-icone-numero")?.remove(); }
    return;
  }
  delete img.dataset.pronta;
  img.src = route(r.src); img.dataset.moldura = r.moldura; if (r.tradicao) img.dataset.tradicao = r.tradicao; else delete img.dataset.tradicao;
  if (r.grupo) img.dataset.grupo = r.grupo; else delete img.dataset.grupo;
  if (FORMAS.has(r.moldura)) { envolver(img).dataset.forma = r.moldura; if (!r.numero) img.parentElement?.querySelector(".concept-icone-numero")?.remove(); }
  if (r.numero) plaquinha(img, r.numero, r.curto);
}
/** Imagem de um item para listas montadas em HTML (janelas Navegar, HUD): a imagem pronta (moldura assada) no modo automático; senão o desenho do sistema; senão a imagem do próprio item. */
export function imagemDoItem(item: ItemIcone & { img?: string }): { src: string; attrs: string } {
  const padrao = { src: item.img ?? "", attrs: "" };
  if (current() !== "automatica" || !mapa) return padrao;
  const r = iconeDoItem(item, mapa); if (!r) return padrao;
  const chave = prontas ? chaveProntaDe(r) : "";
  const extra = (r.grupo ? ` data-grupo="${r.grupo}"` : "") + (r.tradicao ? ` data-tradicao="${r.tradicao}"` : "");
  if (prontas?.has(chave)) return { src: route(`${BASE}prontas/${chave}.webp`), attrs: ` data-moldura="${r.moldura}" data-pronta="1"` };
  return { src: route(r.src), attrs: ` data-moldura="${r.moldura}"${extra}` };
}
/** Imagem de uma condição (ícone do token): a pronta quando existe, senão o desenho; null se a condição não tem desenho. */
export function imagemDaCondicao(nome: string): string | null {
  if (!mapa) return null;
  const ref = (n: string) => iconeDoItem({ name: n, system: { category: "reference", refData: { kind: "condition" } } } as unknown as ItemIcone, mapa);
  const chaveExata = slugIcone(nome), chaveLonga = Object.keys(mapa.referencias ?? {}).find((k) => k.startsWith(chaveExata + "-"));   // «Medo I (Assustado)» → «medo-i-assustado-compulsao-mental»
  const r = ref(nome) ?? (chaveLonga ? ref(chaveLonga) : null); if (!r) return null;
  const chave = prontas ? chaveProntaDe(r) : "";
  return prontas?.has(chave) ? route(`${BASE}prontas/${chave}.webp`) : route(r.src);
}
type ColecaoItens = { get(id: string): (ItemIcone & { name?: string }) | undefined; getName?(nome: string): (ItemIcone & { name?: string }) | undefined };
/** Aba Efeitos: cada linha ligada a um item (condicional, efeito de magia, efeito ativo) mostra o desenho e a moldura do item de origem. */
function iconesDeEfeitos(doc: { items?: ColecaoItens }, el: HTMLElement): void {
  const mundo = (game as unknown as { items?: ColecaoItens }).items;
  el.querySelectorAll<HTMLImageElement>("img[data-fx-item-id], img[data-fx-spell-name]").forEach((img) => {
    const id = img.dataset.fxItemId, nome = img.dataset.fxSpellName;
    const item = id ? doc.items?.get(id) : nome ? (doc.items?.getName?.(nome) ?? mundo?.getName?.(nome)) : undefined;
    if (item && current() === "automatica" && iconeDoItem(item, mapa)) { aplicar(img, item); return; }
    if (item?.img && !item.img.startsWith("icons/svg/")) { img.src = item.img; return; }
    img.remove();   // sem desenho próprio: não mostra o saquinho padrão
  });
}
/** Campos do item que a regra de ícone lê: entram no índice dos compêndios para as molduras aparecerem também na janela do compêndio, sem abrir os 4.280 itens. */
export const CAMPOS_ICONE = ["flags.dnd-concept.grant", "system.category", "system.refData", "system.spellData.tradition", "system.featData.group", "system.gear.kind", "system.gear.weaponClass", "system.gear.metal", "system.gear.rarity", "system.gear.price", "system.gear.group"];
/** Janela de um compêndio de itens: o índice (nome, imagem e os campos acima) basta para escolher o desenho e a moldura. */
function aoDesenharCompendio(app: { collection?: { documentName?: string; index?: { get(id: string): ItemIcone | undefined } } }, el: HTMLElement): boolean {
  const col = app.collection; if (col?.documentName !== "Item" || !col.index) return false;
  if (current() !== "automatica") return true;
  // O compêndio guarda só o que difere do padrão do modelo; a categoria padrão (equipamento) não vem no índice e é completada aqui.
  const padrao = (new (CONFIG as unknown as { Item: { documentClass: new (d: object) => { system: { category: string } } } }).Item.documentClass({ name: "x", type: "basic" })).system.category;
  el.querySelectorAll<HTMLElement>("li.directory-item.entry[data-entry-id]").forEach((row) => {
    const e = col.index!.get(row.dataset.entryId ?? "");
    aplicar(row.querySelector<HTMLImageElement>("img.thumbnail"), e && !e.system?.category ? { ...e, system: { ...e.system, category: padrao } } : e);
  });
  return true;
}
function aoDesenhar(app: { document?: unknown }, el: HTMLElement): void {
  if (aoDesenharCompendio(app as never, el)) return;
  const doc0 = app.document as { documentName?: string; items?: ColecaoItens } | undefined;
  if (doc0?.documentName === "Actor" && doc0.items) iconesDeEfeitos(doc0 as { items: ColecaoItens }, el);
  if (current() !== "automatica") return;
  const doc = app.document as { documentName?: string; items?: { get(id: string): ItemIcone | undefined } } & ItemIcone | undefined;
  if (!doc) return;
  if (doc.documentName === "Actor" && doc.items) {
    el.querySelectorAll<HTMLElement>("[data-item-id]").forEach((row) => {
      const id = row.dataset.itemId; const img = row.matches("li") ? row.querySelector<HTMLImageElement>(":scope > img, :scope > .concept-icone-wrap > img") : row.querySelector<HTMLImageElement>("img");
      if (id) aplicar(img, doc.items!.get(id));
    });
    el.querySelectorAll<HTMLElement>(".concept-slot-card").forEach((card) => {   // cartões da aba Geral (antecedente, subtipos...): mesma regra, pelo id do botão de editar do cartão
      const id = card.querySelector<HTMLElement>("[data-item-id]")?.dataset.itemId;
      if (id) aplicar(card.querySelector<HTMLImageElement>(":scope > img, :scope > .concept-icone-wrap > img"), doc.items!.get(id));
    });
  } else if (doc.documentName === "Item") {
    aplicar(el.querySelector<HTMLImageElement>(".concept-item-image .concept-portrait"), doc);
  }
}

/** Lista lateral de Itens do mundo (tela do próprio Foundry): mesma regra, só na exibição. */
function aoDesenharDiretorio(_app: unknown, el: HTMLElement): void {
  if (current() !== "automatica") return;
  const itens = (game as unknown as { items?: { get(id: string): ItemIcone | undefined } }).items;
  el.querySelectorAll<HTMLElement>("li.directory-item.entry[data-entry-id]").forEach((row) => {
    aplicar(row.querySelector<HTMLImageElement>("img.thumbnail"), itens?.get(row.dataset.entryId ?? ""));
  });
}

/** Quick Insert (módulo): os resultados mostram o ícone padrão do item; aqui troca pelo desenho e moldura do sistema (só na exibição). */
function aoQuickInsert(): void {
  if (current() !== "automatica" || !document.querySelector(".quick-insert-result")) return;
  const itens = (game as unknown as { items?: ColecaoItens }).items;
  document.querySelectorAll<HTMLImageElement>(".quick-insert-result li[data-uuid] img.doc-image").forEach((img) => {
    const uuid = img.closest<HTMLElement>("li")?.dataset.uuid ?? ""; const id = uuid.match(/^Item\.([^.]+)$/)?.[1];
    const item = id ? itens?.get(id) : undefined; if (!item) return;
    const src = img.getAttribute("src") ?? "";
    if (img.dataset.conceptKey === uuid && !src.startsWith("icons/svg/")) return;   // já trocado
    if (!iconeDoItem(item, mapa)) return;
    img.dataset.conceptKey = uuid; aplicar(img, item);
  });
}
let qiAgendado = false;
function vigiarQuickInsert(): void {
  new MutationObserver(() => { if (qiAgendado) return; qiAgendado = true; requestAnimationFrame(() => { qiAgendado = false; aoQuickInsert(); }); })
    .observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["src", "data-uuid"] });
}

export function registerIconFrame(): void {
  game.settings.register(NS, KEY, {
    name: "Moldura dos ícones de itens",
    hint: "Só visual. «Automática» usa os ícones do sistema e escolhe a moldura pelo tipo do item; as outras forçam a mesma moldura em todos os ícones.",
    scope: "client", config: true, type: String, default: "automatica",   // 0.89.2: quem instala o sistema vê os desenhos e molduras sem precisar mudar nada (quem já escolheu outra opção mantém a sua)
    choices: { nenhuma: "Nenhuma (aparência atual)", automatica: "Automática (ícone e moldura pelo tipo)", couro: "Couro e bronze", metal: "Metal polido", ouro: "Ouro", ametista: "Ametista" },
    onChange: apply,
  } as never);
}
export function activateIconFrame(): void {
  Hooks.once("ready", () => {
    apply(); vigiarQuickInsert();
    fetch(route(`${BASE}prontas/_indice.json`)).then((r) => (r.ok ? r.json() : null)).then((j: string[] | null) => {
      if (!Array.isArray(j)) return; prontas = new Set(j); if (current() === "automatica") apply();
    }).catch(() => { prontas = null; });
    fetch(route(`${BASE}mapa.json`)).then((r) => (r.ok ? r.json() : null)).then((j: Record<string, unknown> | null) => {
      if (!j) return; const { versao: _v, observacao: _o, ...tabelas } = j; mapa = tabelas as unknown as TabelaIcones;
      if (current() === "automatica") apply();
    }).catch(() => { mapa = null; });
  });
  Hooks.on("renderItemDirectory", aoDesenharDiretorio as never);
  Hooks.on("renderApplicationV2", ((app: { document?: unknown }, el: HTMLElement) => aoDesenhar(app, el)) as never);
}
