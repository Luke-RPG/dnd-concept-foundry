// Cole no console do navegador do Foundry (como Mestre) para exportar o catálogo VIVO do mundo.
// Antes, em outro terminal:  node .local/bateria/recv.cjs   (recebe e grava .local/bateria/live.json, depois encerra)
// Só nomes, categorias e pastas: nenhum texto de livro.
(async () => {
  const path = f => { const p = []; let x = f; while (x) { p.unshift(x.name); x = x.folder; } return p.join("/"); };
  const data = {
    items: game.items.contents.map(i => ({ id: i.id, n: i.name, c: i.system.category, f: path(i.folder) })),
    actors: game.actors.contents.map(a => ({ n: a.name, t: a.type, f: path(a.folder), items: a.items.size })),
    journal: game.journal.contents.map(j => ({ n: j.name, pages: j.pages.size })),
    scenes: game.scenes.contents.map(s => s.name), users: game.users.contents.map(u => u.name + ":" + u.role),
  };
  await fetch("http://localhost:30555/", { method: "POST", mode: "no-cors", body: JSON.stringify(data) });
  return `enviado: ${data.items.length} itens, ${data.actors.length} atores`;
})();
