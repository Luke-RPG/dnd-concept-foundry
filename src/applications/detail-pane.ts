/**
 * 0.79.0 — Painel de detalhes ao lado das listas (Magias, Inventário). Só tela: não grava nada, não decide regra.
 * Clicar no nome de uma linha copia o modelo pronto (<template data-detail-for="id">) para o painel. Os botões do painel só «apertam» os botões reais da linha.
 * Em janela estreita o painel fica oculto e o nome volta a expandir a linha, como antes.
 */
const PROXY: Readonly<Record<string, string>> = { cast: ".concept-cast", use: '[data-action="useItem"]', chat: '[data-action="itemToChat"]', edit: '[data-action="editItem"]' };

function paneOf(scope: HTMLElement): HTMLElement | null { const p = scope.querySelector<HTMLElement>(":scope > .concept-detail-pane"); return p && getComputedStyle(p).display !== "none" ? p : null; }

function fill(root: HTMLElement, scope: HTMLElement, pane: HTMLElement, li: HTMLElement, selected: Map<string, string>): boolean {
  const id = li.dataset["itemId"] ?? ""; if (!id) return false;
  if (li.classList.contains("is-selected") && pane.querySelector(".concept-detail-head")) { selected.set(scope.dataset["detailScope"] ?? "", id); return true; }   // já está no painel
  const tpl = [...root.querySelectorAll<HTMLTemplateElement>("template[data-detail-for]")].find(t => t.dataset["detailFor"] === id); if (!tpl) return false;
  pane.replaceChildren(tpl.content.cloneNode(true));
  // A imagem (e a moldura do modo «automático») é trocada na exibição depois de a ficha desenhar: copia exatamente a da linha.
  const art = li.querySelector(":scope > .concept-icone-wrap, :scope > img"), mine = pane.querySelector(".concept-detail-head > img");
  if (art && mine) mine.replaceWith(art.cloneNode(true));
  for (const old of scope.querySelectorAll("li.is-selected")) old.classList.remove("is-selected");
  li.classList.add("is-selected"); selected.set(scope.dataset["detailScope"] ?? "", id); return true;
}

/** A imagem do painel acompanha a da linha selecionada (o modo «automático» troca a imagem da linha DEPOIS de a ficha desenhar, então o painel copiado antes ficaria com o saquinho padrão). */
function syncArt(scope: HTMLElement, pane: HTMLElement): void {
  const li = scope.querySelector<HTMLElement>("li.is-selected"); if (!li) return;
  const art = li.querySelector(":scope > .concept-icone-wrap, :scope > img"), mine = pane.querySelector(".concept-detail-head > img, .concept-detail-head > .concept-icone-wrap");
  if (art && mine && art.outerHTML !== mine.outerHTML) mine.replaceWith(art.cloneNode(true));
}

/** Chamado no clique do nome da linha. Devolve true se o painel mostrou o item (e a linha não deve expandir). */
export function selectDetail(root: HTMLElement, li: HTMLElement, selected: Map<string, string>): boolean {
  const scope = li.closest<HTMLElement>("[data-detail-scope]"); if (!scope) return false;
  const pane = paneOf(scope); return !!pane && fill(root, scope, pane, li, selected);
}

/** Depois de desenhar a ficha: liga os botões do painel e restaura a seleção (ou escolhe a primeira linha). */
export function bindDetailPanes(root: HTMLElement, selected: Map<string, string>): void {
  for (const scope of root.querySelectorAll<HTMLElement>("[data-detail-scope]")) {
    const pane = scope.querySelector<HTMLElement>(":scope > .concept-detail-pane"); if (!pane) continue;
    if (scope.dataset["detailBound"] === "1") continue; scope.dataset["detailBound"] = "1";
    // O painel responde ao APERTAR o botão do mouse (não ao soltar): a linha é arrastável, então um clique com a mão tremendo vira «arrastar» e o evento de clique nunca chega; e uma redesenhada da ficha entre apertar e soltar também o perdia.
    scope.addEventListener("pointerdown", ev => {
      if (ev.button !== 0) return;
      const el = ev.target as HTMLElement; if (el.closest("button, input, select, textarea, a, label, .concept-row-actions, .concept-expand-body")) return;
      const li = el.closest<HTMLElement>("li[data-item-id]"); if (!li || !li.querySelector(".concept-expand") || !scope.contains(li)) return;
      const p = paneOf(scope); if (p) fill(root, scope, p, li, selected);
    });
    const list = scope.querySelector<HTMLElement>(":scope > .concept-detail-list");
    if (list && typeof MutationObserver !== "undefined") {
      let agendado = false;
      new MutationObserver(() => { if (agendado) return; agendado = true; requestAnimationFrame(() => { agendado = false; syncArt(scope, pane); }); })
        .observe(list, { subtree: true, childList: true, attributes: true, attributeFilter: ["src", "data-moldura", "data-pronta", "data-forma"] });
    }
    pane.addEventListener("click", ev => {
      const btn = (ev.target as HTMLElement).closest<HTMLElement>("[data-detail-proxy]"); if (!btn) return;
      const row = scope.querySelector<HTMLElement>("li.is-selected"); row?.querySelector<HTMLElement>(PROXY[btn.dataset["detailProxy"] ?? ""] ?? "x-none")?.click();
    });
    const rows = [...scope.querySelectorAll<HTMLElement>("li[data-item-id]")].filter(li => li.querySelector(".concept-expand"));
    const want = selected.get(scope.dataset["detailScope"] ?? ""), li = rows.find(r => r.dataset["itemId"] === want) ?? rows[0];
    const first = (): void => { if (li && paneOf(scope) && !pane.querySelector(".concept-detail-head")) fill(root, scope, pane, li, selected); };
    first(); if (typeof ResizeObserver !== "undefined") new ResizeObserver(first).observe(scope);   // a janela foi alargada depois de aberta
  }
}
