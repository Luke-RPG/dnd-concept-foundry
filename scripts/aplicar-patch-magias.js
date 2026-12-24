/* Macro de Mestre (colar no console do Foundry com o mundo aberto).
   Reaplica área, resistência e dano estruturados das magias a partir de
   content/patches/magias-area-dano.json (somente números; sem texto de livro).
   Uso: const dados = <conteúdo do JSON>; depois cole este script.
   Faz BACKUP em memória e só altera magias do mundo cujo nome bate. */
(async () => {
  const patch = window.PATCH_MAGIAS;
  if (!patch?.magias) return ui.notifications.error("Defina window.PATCH_MAGIAS com o conteúdo do JSON antes.");
  const feitos = [], faltando = [], backup = {};
  for (const [nome, d] of Object.entries(patch.magias)) {
    const itens = game.items.filter(i => i.name === nome && i.system.category === "spell");
    if (!itens.length) { faltando.push(nome); continue; }
    for (const i of itens) {
      backup[i.id] = foundry.utils.deepClone(i.system.spellData);
      await i.update({ "system.spellData": { ...i.system.spellData, ...d } });
      feitos.push(nome);
    }
  }
  window.BACKUP_MAGIAS = backup;
  console.log("Magias atualizadas:", feitos.length, "Não encontradas:", faltando);
})();

/* Parte 2: campo «Possui metal» (gear.metal) nas armaduras/escudos e automação dos itens diários.
   Defina window.PATCH_ARMADURAS (content/patches/armaduras-metal.json) e/ou window.PATCH_ITENS (content/patches/itens-auto.json) e cole de novo. */
(async () => {
  let n = 0;
  const lista = window.PATCH_ARMADURAS?.metal ?? [];
  if (lista.length) for (const i of game.items.filter(x => ["armor", "shield"].includes(x.system.gear?.kind))) {
    const quer = lista.some(p => i.name === p || i.name.startsWith(p + " ") || i.name.startsWith(p + "+"));
    const tg = (i.system.tags || "").split(/[,;]+/).map(s => s.trim()).filter(Boolean), semTag = tg.filter(t => t !== "metal");
    const up = {}; if (i.system.gear.metal !== quer) up["system.gear.metal"] = quer; if (semTag.length !== tg.length) up["system.tags"] = semTag.join(", ");
    if (Object.keys(up).length) { await i.update(up); n++; }
  }
  let m = 0;
  for (const [nome, auto] of Object.entries(window.PATCH_ITENS?.itens ?? {})) for (const i of game.items.filter(x => x.name === nome && x.system.category === "equipment")) { await i.update({ "system.auto": auto }); m++; }
  console.log("Armaduras/escudos ajustados:", n, "Itens atualizados:", m);
})();
/* Parte 3 (opcional): efeitos secundários e áreas especiais — window.PATCH_SECUNDARIOS = content/patches/magias-efeitos-secundarios.json. */
(async () => {
  let k = 0;
  for (const [nome, d] of Object.entries(window.PATCH_SECUNDARIOS?.magias ?? {})) for (const i of game.items.filter(x => x.name === nome && x.system.category === "spell")) { await i.update({ "system.spellData": { ...i.system.spellData, ...d } }); k++; }
  console.log("Magias com efeito secundário/área especial:", k);
})();
