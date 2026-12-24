// Painel de revisão DENTRO do Foundry (cole no console da aba do mundo, ou injete com o javascript_tool do navegador do painel).
// Mostra as miniaturas REAIS do diretório de Itens (já com moldura e plaquinha aplicadas pelo sistema), ampliadas e em grade, com o nome embaixo.
// Uso:   await zzPainel({ de: 0, n: 56, pasta: /^Equipamento/i, unicos: true })   → 56 itens por tela; depois tire UM screenshot.
//        await zzPainel({ de: 56, n: 56, ... })                              → próxima tela.   zzPainelFechar() remove o painel.
// `nomes` (opcional) é uma lista de nomes de item para mostrar só esses (reconferência).
// `pasta` é uma expressão regular sobre o caminho da pasta (raízes do mundo: Equipamento, Itens mágicos, Magias, Talentos, Habilidades, Personagem, Regras, Perigos, Subtipos, Idiomas, Classes, Raças).
// Retorna { total, mostrados, de, ate, proximo }. `unicos: true` pula itens cuja miniatura é idêntica (mesmo desenho + moldura + grupo + plaquinha).
// Tamanho real da miniatura no diretório = 44 px; aqui escala 1,7x (nítido: o WebP tem 128/256 px). Para ver como fica na ficha do item (80 px)
// ou nas listas da ficha (34 px), mude `escala` (1,8 e 0,8) ou abra fichas de amostra.
// Requisitos: Gamemaster no mundo «D&D Concept — Laboratório»; `game.settings.set('dnd-concept','iconFrame','automatica')`.
globalThis.zzPainelFechar = () => document.getElementById("zz-rev")?.remove();
globalThis.zzPainel = async ({ de = 0, n = 56, pasta = null, unicos = true, escala = 1.7, colunas = 8, nomes = null } = {}) => {
  if (!globalThis.game?.ready) throw new Error("mundo não aberto");
  ui.sidebar.changeTab?.("items", "primary");
  await new Promise((r) => setTimeout(r, 600));
  document.querySelectorAll("#items .folder:not(.expanded) > .folder-header").forEach((h) => h.click());   // expande todas as pastas
  await new Promise((r) => setTimeout(r, 1800));
  const todos = [...document.querySelectorAll("#items li.directory-item.entry")];
  const sig = (li) => { const im = li.querySelector("img.thumbnail"); return im ? [im.getAttribute("src"), im.dataset.moldura, im.dataset.grupo, im.dataset.tradicao, li.querySelector(".concept-icone-numero")?.textContent ?? ""].join("|") : ""; };
  const caminho = (it) => { const p = []; for (let f = it?.folder; f; f = f.folder) p.unshift(f.name); return p.join(" / "); };   // ex.: «Magias / Arcana / 1º círculo»
  let lis = todos.filter((li) => (!pasta || pasta.test(caminho(game.items.get(li.dataset.entryId)))) && (!nomes || nomes.includes(game.items.get(li.dataset.entryId)?.name)));
  if (unicos) { const vistos = new Set(); lis = lis.filter((li) => { const s = sig(li); if (vistos.has(s)) return false; vistos.add(s); return true; }); }
  const fatia = lis.slice(de, de + n);
  zzPainelFechar();
  const box = document.createElement("div"); box.id = "zz-rev"; box.className = "dnd-concept";
  box.style.cssText = "position:fixed;inset:10px;z-index:99999;background:#e9dfc6;overflow:auto;padding:6px";
  const grid = document.createElement("div"); grid.id = "items"; grid.style.cssText = `display:grid;grid-template-columns:repeat(${colunas},1fr);gap:4px`;
  const ol = document.createElement("ol"); ol.className = "directory-list"; ol.style.cssText = "display:contents;margin:0;padding:0;list-style:none";
  grid.appendChild(ol); box.appendChild(grid);
  for (const [i, li] of fatia.entries()) {
    const c = li.cloneNode(true); c.style.cssText = "display:flex;flex-direction:column;align-items:center;height:auto;padding:2px;border:1px solid #b8a97e";
    const im = c.querySelector("img.thumbnail");
    if (im) { const w = im.closest(".concept-icone-wrap") ?? im; w.style.transform = `scale(${escala})`; w.style.margin = `${Math.round(22 * escala / 1.7)}px`; im.loading = "eager"; }
    const nm = c.querySelector(".entry-name"); if (nm) { nm.style.cssText = "font:10px Arial;color:#222;white-space:normal;text-align:center"; nm.prepend(document.createTextNode(`${de + i + 1}. `)); }
    c.querySelectorAll(".entry-controls,.entry-buttons").forEach((e) => e.remove());
    ol.appendChild(c);
  }
  document.body.appendChild(box);
  const imgs = [...box.querySelectorAll("img.thumbnail")];
  imgs.forEach((i) => { const s = i.getAttribute("src"); i.removeAttribute("src"); i.setAttribute("src", s); });   // o clone de imagem preguiçosa não carrega sozinho
  await Promise.all(imgs.map((i) => i.decode().catch(() => null)));
  return { total: lis.length, mostrados: fatia.length, de, ate: de + fatia.length, proximo: de + fatia.length < lis.length ? de + fatia.length : null, semMoldura: fatia.filter((li) => !li.querySelector("img.thumbnail[data-moldura]")).length };
};
