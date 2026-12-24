(() => {
  if (window.BAT && window.BAT._v >= 9) return "BAT já carregado v" + window.BAT._v;
  const err = [];
  const oe = console.error.bind(console); console.error = (...a) => { err.push(a.map(x => (x && x.message) || String(x)).join(" ").slice(0, 200)); oe(...a); };
  window.addEventListener("unhandledrejection", e => err.push("rejeição: " + String(e.reason && e.reason.message || e.reason).slice(0, 200)));
  const avisos = []; try { for (const k of ["info", "warn", "error"]) { const f = ui.notifications[k].bind(ui.notifications); ui.notifications[k] = (m, ...r) => { avisos.push(k + ": " + String(m).slice(0, 140)); return f(m, ...r); }; } } catch (e) { /* ui ainda não pronta */ }
  const v = o => (o && typeof o === "object" && "value" in o) ? o.value : o;
  const strip = i => { const d = i.toObject(); delete d._id; delete d.folder; delete d.sort; delete d.ownership; return d; };
  const find = (cat, nome) => game.items.find(i => i.system.category === cat && i.name === nome);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const BAT = {
    _v: 9, err, avisos, res: {},
    erros(zerar = true) { const o = err.filter(e => !/Metadata validation|cssTheme|WebSocket|connection|dimensões de janela/i.test(e)); if (zerar) err.length = 0; return o; },
    async novo(nome, { raca, classe, nivel = 1, jogador = false, attrs } = {}) {
      const own = jogador ? { [game.users.find(u => u.name === "Player2").id]: 3 } : {};
      const a = await Actor.create({ name: "ZZ-" + nome, type: "character", ownership: own });
      const docs = [raca && find("race", raca), classe && find("class", classe)].filter(Boolean).map(strip);
      if ((raca && !find("race", raca)) || (classe && !find("class", classe))) return { ok: false, motivo: "raça/classe não encontrada" };
      if (docs.length) await a.createEmbeddedDocuments("Item", docs);
      if (attrs) await a.update({ "system.abilities": attrs });
      await wait(800); if (nivel > 1) await BAT.nivel(a, nivel);
      return a;
    },
    async nivel(a, n) { await a.update({ "system.identity.level": n }); await wait(900); return { nivel: a.system.identity.level, itens: a.items.size }; },
    ficha(a) {
      const d = a.system.derived, ab = d.abilities || {};
      return { nome: a.name, nivel: a.system.identity.level, bba: v(d.bba), fort: v(d.fortitude), ref: v(d.reflex), von: v(d.will), pv: v(d.hpMax), ca: v(d.ac), toque: v(d.touchAC), desl: v(d.speed), init: v(d.initiative),
        attrs: Object.fromEntries(Object.entries(ab).map(([k, x]) => [k, v(x)])), itens: a.items.size, habilidades: a.items.filter(i => i.system.category === "feature").map(i => i.name) };
    },
    dados(seq) { if (seq === null) { CONFIG.Dice.randomUniform = BAT._orig || CONFIG.Dice.randomUniform; return "dados reais"; } BAT._orig ??= CONFIG.Dice.randomUniform; let k = 0; CONFIG.Dice.randomUniform = () => seq[k++ % seq.length]; return "dados fixos"; },
    async tempo(s) { await game.time.advance(s); return game.time.worldTime; },
    async limpar() {
      if (!game.user.isGM) return { ok: false, motivo: "só o Mestre" };
      const ids = game.actors.filter(a => a.name.startsWith("ZZ-")).map(a => a.id); if (ids.length) await Actor.deleteDocuments(ids);
      const it = game.items.filter(i => i.name.startsWith("ZZ-")).map(i => i.id); if (it.length) await Item.deleteDocuments(it);
      return { atores: ids.length, itens: it.length };
    },
    /** Sobe a classe do 1 ao 20 num ator ZZ e compara BBA/Fort/Ref/Von e concessões com a tabela da própria classe. Devolve só as divergências. */
    async verificarClasse(nome, { descer = true } = {}) {
      const c = find("class", nome); if (!c) return { classe: nome, ok: false, motivo: "classe não existe" };
      const L = c.system.classData?.levels || {}; const grants = (c.system.grants || "").split(/\s+/).filter(Boolean).map(t => { const m = /^(.+)@(\d+)$/.exec(t); return m ? { id: m[1], lv: +m[2] } : { id: t, lv: 1 }; });
      const a = await BAT.novo("V-" + nome, { classe: nome }); if (a.ok === false) return a; const bad = [];
      const myCls = a.items.find(i => i.system.category === "class"); const chk = async n => {
        await BAT.nivel(a, n); const f = BAT.ficha(a), t = L["l" + n]; if (!t) { bad.push({ n, erro: "sem linha na tabela" }); return; }
        const fx = k => ((a.system.derived[k]?.inputs) || []).filter(i => /^F2\./.test(i.id)).reduce((t, i) => t + (i.value || 0), 0); const got = { bba: f.bba - fx('bba'), fort: f.fort - fx('fortitude'), ref: f.ref - fx('reflex'), von: f.von - fx('will') }, want = { bba: t.bba, fort: t.fortitude, ref: t.reflex, von: t.will };
        for (const k in want) if (got[k] !== want[k]) bad.push({ n, campo: k, obtido: got[k], esperado: want[k] });
        const have = new Set(a.items.map(i => i.flags?.["dnd-concept"]?.grant).filter(g => g && g.by === myCls.id).map(g => g.id)); const need = grants.filter(g => g.lv <= n).map(g => g.id);
        const falta = need.filter(i => !have.has(i)), sobra = [...have].filter(i => !need.includes(i)); if (falta.length || sobra.length) bad.push({ n, falta, sobra });
      };
      for (let n = 1; n <= 20; n++) await chk(n);
      if (descer) for (const n of [10, 5, 1]) await chk(n);
      const res = { classe: nome, ok: bad.length === 0, divergencias: bad.length, amostra: bad.slice(0, 6) }; await a.delete(); return res;
    },
    /** Roda em segundo plano (a ferramenta do navegador estoura em 45 s). Ler com BAT.res[nome]. */
    bg(k, fn) { BAT.res[k] = { estado: "rodando" }; fn(BAT.res[k]).then(r => { BAT.res[k] = { estado: "pronto", ...r }; }).catch(e => { BAT.res[k] = { estado: "erro", erro: String(e.message || e) }; }); return "iniciado " + k; },
    /** Varredura de abertura: abre a ficha de cada item da lista e confere que renderiza. */
    varrerAbertura(k, itens) { return BAT.bg(k, async p => { const bad = []; p.total = itens.length; p.feitos = 0; for (const i of itens) { try { await i.sheet.render({ force: true }); await wait(40); const len = i.sheet.element?.innerText?.length || 0; if (len < 80) bad.push([i.name, "vazio", len]); await i.sheet.close(); } catch (e) { bad.push([i.name, String(e.message).slice(0, 80)]); } p.feitos++; } return { n: itens.length, nbad: bad.length, bad: bad.slice(0, 20) }; }); },
    /** Abre a ficha, clica o botão real de rolagem, lê o total no rótulo «Rolar (+N)» do diálogo e fecha sem rolar. */
    async modDe(a, sel) {
      await a.sheet.render({ force: true }); await wait(500);
      const b = [...a.sheet.element.querySelectorAll("[data-action='" + sel.action + "']")].find(x => Object.entries(sel).every(([k, v]) => k === "action" || x.dataset[k] === v)); if (!b) return NaN;
      const before = new Set([...foundry.applications.instances.values()]); b.click();
      for (let i = 0; i < 30; i++) { await wait(100); const d = [...foundry.applications.instances.values()].find(x => !before.has(x) && x.constructor.name === "DialogV2" && !/^Escolha/.test(x.options.window?.title || "")); if (d) { await wait(150); const ok = d.element.querySelector("[data-action=ok]"); const m = /\(([+-]?\d+)\)/.exec(ok?.innerText || ""); await d.close(); return m ? +m[1] : NaN; } }
      return NaN;
    },
    /** Fórmulas-base (atributo, CA, resistências, perícia) contra o que o livro aprovou, lidas pela ficha real. */
    testarBase() { return BAT.bg("base", async p => {
      const a = await BAT.novo("B1-Base", { raca: "Humano", classe: "Guerreiro" }); const bad = []; const mod = s => Math.floor((s - 10) / 2); const ab = ["str", "dex", "con", "int", "wis", "cha"];
      const set = async vals => a.update({ "system.abilities": Object.fromEntries(ab.map((k, i) => [k, { base: vals[i] ?? vals[0] }])) });
      const ex = (nome, got, want, ctx) => { if (got !== want) bad.push({ nome, ctx, obtido: got, esperado: want }); };
      const casos = [[1], [3], [8], [9], [10], [11], [12], [15], [18], [19], [20], [30], [8, 16, 12, 18, 9, 14]];
      p.total = casos.length; p.feitos = 0;
      for (const c of casos) {
        const v = ab.map((k, i) => c[i] ?? c[0]); await set(c); await wait(300); const f = BAT.ficha(a), m = v.map(mod), ctx = v.join("/");
        ab.forEach((k, i) => ex("mod " + k, f.attrs[k], m[i], ctx));
        ex("CA", f.ca, 10 + m[1], ctx); ex("toque", f.toque, 10 + m[1], ctx);
        ex("Fort (ficha)", f.fort, 1 + Math.max(m[0], m[2]), ctx); ex("Ref (ficha)", f.ref, 0 + Math.max(m[1], m[3]), ctx); ex("Von (ficha)", f.von, 0 + Math.max(m[4], m[5]), ctx);
        if (c.length > 1) { ex("Fort (botão)", await BAT.modDe(a, { action: "rollSave", save: "fortitude" }), 1 + Math.max(m[0], m[2]), ctx); ex("Ref (botão)", await BAT.modDe(a, { action: "rollSave", save: "reflex" }), Math.max(m[1], m[3]), ctx); ex("Von (botão)", await BAT.modDe(a, { action: "rollSave", save: "will" }), Math.max(m[4], m[5]), ctx);
          for (const [i, k] of ab.entries()) ex("teste " + k + " (botão)", await BAT.modDe(a, { action: "rollAbility", ability: k }), m[i], ctx); }
        p.feitos++;
      }
      // bônus de CA por tipo
      await set([10, 14]); await a.update({ "system.bases.deflection": 2, "system.bases.luck": 3, "system.bases.armor": 5, "system.bases.shield": 2, "system.bases.naturalArmor": 1 }); await wait(300);
      const f = BAT.ficha(a); ex("CA com bônus", f.ca, 10 + 2 + 2 + 3 + 5 + 2 + 1, "des14 defl2 sorte3 arm5 esc2 nat1"); ex("toque com bônus", f.toque, 10 + 2 + 2 + 3, "sem armadura/escudo/natural");
      // perícia: graduações + atributo
      const sks = a.system.toObject().skills; sks[0].ranks = 4; await a.update({ "system.skills": sks }); await wait(300);
      ex("perícia 4 grad + des14", await BAT.modDe(a, { action: "rollSkill", rowId: sks[0].id }), 4 + 2, "Acrobacia");
      const tamanhos = {}; for (const t of ["fine", "diminutive", "tiny", "small", "medium", "large", "huge", "gargantuan", "colossal"]) { try { await a.update({ "system.identity.size": t }); await wait(250); const g = BAT.ficha(a); tamanhos[t] = { ca: g.ca, bba: g.bba, str: g.attrs.str, dex: g.attrs.dex, con: g.attrs.con }; } catch (e) { tamanhos[t] = "inválido"; } }
      await a.delete(); return { n: casos.length, nbad: bad.length, bad: bad.slice(0, 25), tamanhos }; }); },
    fecharDialogos() { for (const d of [...foundry.applications.instances.values()].filter(x => x.constructor.name === "DialogV2" && x.rendered)) d.close(); },
    /** Raça: tamanho, deslocamento, ajustes de atributo/BBA/resistências e habilidades concedidas contra os dados da própria raça. */
    async verificarRaca(nome) {
      const r = find("race", nome); if (!r) return { raca: nome, ok: false, motivo: "não existe" };
      const rd = r.system.raceData || {}, pr = r.system.profile || {}, bad = []; const a = await BAT.novo("R-" + nome, { raca: nome, classe: "Guerreiro" }); BAT.fecharDialogos();
      const ex = (campo, got, want) => { if (got !== want) bad.push({ campo, obtido: got, esperado: want }); };
      const d = a.system.derived, f = BAT.ficha(a);
      ex("tamanho", a.system.identity.size, pr.size);
      const mv = /(\d+(?:[.,]\d+)?)\s*m/.exec(pr.speed || ""); if (mv) ex("deslocamento", f.desl, +mv[1].replace(",", ".")); 
      for (const k of ["str", "dex", "con", "int", "wis", "cha"]) { const A = d.abilities[k]; const score = 10 + (rd[k] || 0) + (A.sizeAdjustment || 0); ex("atributo " + k + " (nota " + score + ")", f.attrs[k], Math.floor((score - 10) / 2)); }
      const bs = x => (x.inputs.find(i => i.id === "size") || {}).value || 0;
      ex("BBA", f.bba, 1 + (rd.bbaBonus || 0) + bs(d.bba));
      const m = k => Math.floor((10 + (rd[k] || 0) + (d.abilities[k].sizeAdjustment || 0) - 10) / 2);
      ex("Fort", f.fort, 1 + Math.max(m("str"), m("con")) + (rd.fortitude || 0) + bs(d.fortitude)); ex("Ref", f.ref, 0 + Math.max(m("dex"), m("int")) + (rd.reflex || 0) + bs(d.reflex)); ex("Von", f.von, 0 + Math.max(m("wis"), m("cha")) + (rd.will || 0) + bs(d.will));
      const g = (r.system.grants || "").split(/\s+/).filter(Boolean).map(t => { const q = /^(.+)@(\d+)$/.exec(t); return q ? { id: q[1], lv: +q[2] } : { id: t, lv: 1 }; });
      const raceItem = a.items.find(i => i.system.category === "race"); const have = () => new Set(a.items.map(i => i.flags?.["dnd-concept"]?.grant).filter(x => x && x.by === raceItem.id).map(x => x.id));
      const chk = n => { const h = have(), need = g.filter(x => x.lv <= n).map(x => x.id); const falta = need.filter(i => !h.has(i)), sobra = [...h].filter(i => !need.includes(i)); if (falta.length || sobra.length) bad.push({ nivel: n, falta, sobra }); };
      chk(1); if (g.some(x => x.lv > 1)) { await BAT.nivel(a, 20); BAT.fecharDialogos(); chk(20); }
      if ((pr.subtype || "") !== "") ex("subtipo", a.system.identity.subtype, pr.subtype);
      BAT.fecharDialogos(); const out = { raca: nome, ok: bad.length === 0, divergencias: bad.length, amostra: bad.slice(0, 6), concessoes: g.length }; await a.delete(); return out;
    },
    /** Respondedor automático de diálogos: confirma o padrão. Guarda os títulos vistos em BAT.vistos. */
    auto(ligar = true) { BAT.vistos ??= []; if (BAT._auto) { clearInterval(BAT._auto); BAT._auto = null; } if (!ligar) return "auto desligado";
      BAT._auto = setInterval(() => { for (const d of foundry.applications.instances.values()) { if (d.constructor.name !== "DialogV2" || !d.rendered || d._bat) continue; d._bat = true; const t = d.options.window?.title || ""; BAT.vistos.push(t); setTimeout(() => { const ok = d.element?.querySelector("[data-action=ok]"); if (ok && !ok.disabled) ok.click(); else d.close(); }, 120); } }, 100); return "auto ligado"; },
    usosDe(a, item) { const row = a.sheet.element?.querySelector('[data-item-id="' + item.id + '"]'); const t = (row?.innerText || "").replace(/\s+/g, " "); const m = /(\d+)\s*\/\s*(\d+)\s*(?:por|\/)?\s*(dia|combate|hora|semana|carga)?/i.exec(t); return { texto: t.slice(0, 60), atual: m ? +m[1] : null, max: m ? +m[2] : null, periodo: m ? m[3] || null : null, ativar: !!row?.querySelector('[data-action="useItem"]') }; },
    /** Usa a habilidade pelo botão real «Ativar» e devolve o que mudou. */
    async usar(a, item) {
      await a.sheet.render({ force: true }); await wait(400); const before = BAT.usosDe(a, item); const row = a.sheet.element.querySelector('[data-item-id="' + item.id + '"]'); const btn = row?.querySelector('[data-action="useItem"]');
      if (!btn) return { ok: false, motivo: "sem botão", antes: before }; const n0 = game.messages.size; BAT.erros(); BAT.vistos = []; BAT.avisos.length = 0; btn.click();
      for (let i = 0; i < 40; i++) { await wait(150); if (game.messages.size > n0 && i > 3) break; } await wait(300); BAT.fecharDialogos(); document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", code: "Escape", bubbles: true })); await wait(150); await a.sheet.render({ force: true }); await wait(400);
      const depois = BAT.usosDe(a, item), errs = BAT.erros(); return { ok: errs.length === 0, antes: before, depois, avisos: BAT.avisos.slice(0, 3), msgs: game.messages.size - n0, dialogos: BAT.vistos.slice(0, 4), erros: errs.slice(0, 2) };
    },
    /** Cria uma ficha da classe no nível 20 e usa toda habilidade ativável; devolve só as anomalias. */
    async varrerHabilidades(classe, { raca = "Humano", nivel = 20, attr = 16 } = {}) {
      BAT.auto(true); const a = await BAT.novo("H-" + classe, { raca, classe, nivel, attrs: Object.fromEntries(["str", "dex", "con", "int", "wis", "cha"].map(k => [k, { base: attr }])) }); await wait(1200); const rows = [];
      const lista = a.items.filter(i => ["feature", "feat"].includes(i.system.category)); const bad = []; let ativaveis = 0;
      await a.sheet.render({ force: true }); await wait(600);
      for (const it of lista) { const u = BAT.usosDe(a, it); if (!u.ativar) continue; ativaveis++; const r = await BAT.usar(a, it); const usouSeCont = u.max !== null ? (r.depois.atual === u.atual - 1 || r.depois.atual === u.atual) : true;
        if (!r.ok || (r.msgs === 0 && !r.dialogos.length && !r.avisos.length && r.depois.atual === r.antes.atual)) bad.push({ item: it.name, avisos: r.avisos, motivo: !r.ok ? (r.erros[0] || r.motivo || "erro") : "nada aconteceu (sem chat, diálogo, aviso ou uso gasto)", usos: u.atual + "/" + u.max, depois: r.depois.atual }); await a.update({ "system.hp.current": a.system.hp.current ?? 0 }); }
      BAT.auto(false); const out = { classe, habilidades: lista.length, ativaveis, anomalias: bad.length, amostra: bad.slice(0, 12) }; await a.delete(); return out;
    },
    quem() { return { usuario: game.user.name, gm: game.user.isGM, ver: game.system.version }; },
  };
  window.BAT = BAT; return "BAT v9 carregado";
})()
