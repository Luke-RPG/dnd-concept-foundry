/**
 * Aba lateral de detalhes (classe, raça, divindade) das janelas «Navegar» e «Escolher divindade».
 * Cada tipo tem a sua identidade: classe = aço, ouro e salão de guerra; raça = madeira, verde e floresta; divindade = céu estrelado com a arte inteira.
 * Só apresentação: o texto vem do próprio item (engine/content/browse-panel.ts) e as imagens são de assets/aba. Adaptador, sem regra de jogo.
 */
import { classPanel, deityPanel, racePanel, type PanelKind, type PanelModel } from "../engine/content/browse-panel.js";
import { panelTheme } from "../engine/content/panel-theme.js";
import { slugIcone } from "../engine/items/icon-rule.js";

const BASE = "systems/dnd-concept/assets/aba/";
/** Endereço completo para usar dentro de variáveis CSS (o endereço relativo valeria a partir da folha de estilo, não da página). */
const abs = (rel: string): string => new URL(rel, document.baseURI).href;
const esc = (s: unknown): string => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const T = (k: string): string => game.i18n.localize("DNDCONCEPT.Browse.Panel." + k);
const FOLDER: Record<PanelKind, string> = { class: "classes", race: "racas", deity: "divindades" };
const KEY: Record<PanelKind, string> = { class: "classe", race: "raca", deity: "divindade" };
/** Cores de cada tema: a (destaque), m1/m2 (moldura). O fundo e os cantos de cada tema ficam em assets/aba/fundo-<tipo>-<tema>.jpg e canto-<tipo>-<tema>.jpg. */
type Cores = { a: string; m1: string; m2: string };
const CORES: Record<PanelKind, Record<string, Cores>> = {
  class: {
    guerra: { a: "#d6a43a", m1: "#5a4020", m2: "#d6a43a" }, arcano: { a: "#a584ff", m1: "#2a1a4a", m2: "#8a6fe0" }, sagrado: { a: "#f2d27a", m1: "#6a5420", m2: "#f6e6b0" },
    natureza: { a: "#86d04c", m1: "#2f2a14", m2: "#7a8a3a" }, astucia: { a: "#5fc4d0", m1: "#1a2630", m2: "#5a7a88" }, oficio: { a: "#6fd3b0", m1: "#2a3a30", m2: "#b8923a" },
  },
  race: {
    floresta: { a: "#3fbf8f", m1: "#3a2616", m2: "#6b4a2a" }, montanha: { a: "#d9a860", m1: "#3b3228", m2: "#8a7a66" }, engrenagem: { a: "#e8923a", m1: "#3a2415", m2: "#b87333" },
    cidade: { a: "#e8c46a", m1: "#3b2a1a", m2: "#a07a3a" }, sombrio: { a: "#b58cff", m1: "#1f1530", m2: "#5a3d8a" }, vulcanico: { a: "#ff7345", m1: "#2a1010", m2: "#8a2a14" },
    selvagem: { a: "#e6a23c", m1: "#4a3018", m2: "#b5833a" }, pantano: { a: "#94d45e", m1: "#1f2a16", m2: "#4d6b2e" }, mar: { a: "#52c6ea", m1: "#12303a", m2: "#3a8fa8" },
    etereo: { a: "#c4e4ff", m1: "#5a6a80", m2: "#e8f1ff" },
  },
  deity: {
    celestial: { a: "#7fb4ff", m1: "#7a5a1c", m2: "#f1d27a" }, natureza: { a: "#a2e47e", m1: "#5a4a1c", m2: "#d8d27a" }, sombrio: { a: "#ff5470", m1: "#2a0f14", m2: "#8a1f2e" },
    cosmico: { a: "#c0a4ff", m1: "#2a1f5a", m2: "#c9b6ff" }, forja: { a: "#ff9f45", m1: "#3a1c10", m2: "#d9822b" },
  },
};

export function panelModel(kind: PanelKind, name: string, description: string, domains?: string): PanelModel {
  return kind === "class" ? classPanel(name, description) : kind === "race" ? racePanel(name, description) : deityPanel(name, description, domains ? { domains } : undefined);
}
/** Endereço da imagem do item (figura sem fundo para classe e raça; arte inteira para divindade). */
export const panelImage = (kind: PanelKind, name: string): string => `${BASE}${FOLDER[kind]}/${slugIcone(name)}.${kind === "deity" ? "jpg" : "webp"}`;

/** Retrato pequeno (256 px, assets/icones) para as listas. */
export const portraitSrc = (kind: PanelKind, name: string): string => `systems/dnd-concept/assets/icones/${FOLDER[kind]}/${slugIcone(name)}.webp`;

const section = (s: PanelModel["sections"][number]): string => {
  const paras = s.paragraphs.map(p => `<p>${esc(p)}</p>`).join("");
  const cards = s.cards.length ? `<div class="aba-cards">${s.cards.map(c => `<div class="aba-card"><b>${esc(c.title)}</b>${c.text ? `<span>${esc(c.text)}</span>` : ""}</div>`).join("")}</div>` : "";
  return `<section class="aba-sec"><h4>${esc(s.title)}</h4>${paras}${cards}</section>`;
};

/** HTML da aba. `addLabel` é o texto do botão principal; os botões levam data-aba-add e data-aba-details para quem usa a aba ligar as ações. */
export function detailPanelHtml(kind: PanelKind, name: string, description: string, opts: { addLabel: string; domains?: string }): string {
  const m = panelModel(kind, name, description, opts.domains), tema = panelTheme(kind, name), th = CORES[kind][tema]!, key = `${KEY[kind]}-${tema}`;
  const art = panelImage(kind, name);
  const style = `--a:${th.a};--m1:${th.m1};--m2:${th.m2};--aba-fundo:url(${abs(`${BASE}fundo-${key}.jpg`)});--aba-canto:url(${abs(`${BASE}canto-${key}.jpg`)})${kind === "deity" ? `;--aba-arte:url(${esc(abs(art))})` : ""}`;
  const tipo = T("Kind." + kind);
  const chips = m.facts.map(f => `<span class="aba-chip"><b>${esc(f.label)}</b>${esc(f.value)}</span>`).join("");
  const quote = m.quote ? `<blockquote class="aba-quote">${esc(m.quote)}</blockquote>` : "";
  return `<article class="concept-aba aba-${kind}" style="${style}" data-aba-kind="${kind}" data-aba-tema="${tema}">
  <div class="aba-fundo"></div>${kind === "deity" ? `<div class="aba-arte"></div>` : ""}
  <header class="aba-hero">${kind === "deity" ? "" : `<img class="aba-fig" src="${esc(art)}" alt="" data-aba-img>`}
    <div class="aba-tit"><div class="aba-tipo">${esc(tipo)}</div><h3 class="aba-nome">${esc(m.title)}</h3>${m.subtitle ? `<div class="aba-sub">${esc(m.subtitle)}</div>` : ""}<div class="aba-chips">${chips}</div></div></header>
  <div class="aba-body">${quote}${m.sections.map(section).join("")}</div>
  <footer class="aba-foot"><button type="button" class="aba-add" data-aba-add>${esc(opts.addLabel)}</button><button type="button" class="aba-alt" data-aba-details>${esc(T("Details"))}</button></footer>
  <i class="aba-cn c1"></i><i class="aba-cn c2"></i><i class="aba-edge"></i>
</article>`;
}
/** Imagem que não existe (ex.: divindade sem arte no livro) some sem deixar ícone quebrado. */
export function wirePanelImages(root: HTMLElement): void {
  root.querySelectorAll<HTMLImageElement>("img[data-aba-img]").forEach(i => i.addEventListener("error", () => { i.hidden = true; }, { once: true }));
  const art = root.querySelector<HTMLElement>(".aba-deity");
  if (art) { const url = /url\(["']?([^"')]+)/.exec(art.style.getPropertyValue("--aba-arte"))?.[1]; if (url) { const probe = new Image(); probe.addEventListener("error", () => { art.classList.add("sem-arte"); }, { once: true }); probe.src = url; } }
}
