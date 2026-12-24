/**
 * Harness da REVISÃO FINAL (docs/revisao-final). Roda no console do Foundry como Mestre, mundo de laboratório.
 * Carregar:  (0,eval)(await (await fetch("http://localhost:30557/")).text())   (servidor local dev; ver docs/revisao-final/README.md)
 * Regras: só cria/apaga atores, itens, tokens, mensagens e usuários que começam com «ZZ-». Nunca toca na ficha «Teste».
 * Cada caso devolve {id, ok, obtido, esperado, nota}. O oráculo (esperado) é calculado a mão a partir do LIVRO, não do código.
 */
(() => {
  if (window.REV && window.REV._v >= 1) return "REV já carregado v" + window.REV._v;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const v = o => (o && typeof o === "object" && "value" in o) ? o.value : o;
  const NS = "dnd-concept";
  const strip = i => { const d = i.toObject(); delete d._id; delete d.folder; delete d.sort; delete d.ownership; return d; };
  const find = (cat, nome) => game.items.find(i => i.system.category === cat && i.name === nome);
  const REV = {
    _v: 1, res: {}, casos: [], wait, v, find, strip,
    /** Registra um caso. ok = igualdade (ou tolerância) entre obtido e esperado. */
    caso(id, desc, obtido, esperado, nota = "") {
      const ok = typeof esperado === "number" && typeof obtido === "number" ? Math.abs(obtido - esperado) < 1e-9 : JSON.stringify(obtido) === JSON.stringify(esperado);
      const c = { id, desc, ok, obtido, esperado, nota }; REV.casos.push(c); return c;
    },
    resumo(prefixo = "") { const l = REV.casos.filter(c => c.id.startsWith(prefixo)); return { total: l.length, ok: l.filter(c => c.ok).length, falhas: l.filter(c => !c.ok) }; },
    async enviar(nome, dado) { await fetch("http://localhost:30557/" + nome, { method: "POST", body: JSON.stringify(dado) }); return "enviado " + nome; },
    /** Dados fixos: lista de [faces, resultadoDesejado]; consumidos na ordem em que o Foundry rola. Sem argumento volta aos dados reais. */
    fixo(seq) {
      REV._orig ??= CONFIG.Dice.randomUniform;
      if (!seq) { CONFIG.Dice.randomUniform = REV._orig; return "dados reais"; }
      // Foundry 14: resultado = ceil((1 - u) * faces)
      const q = seq.map(([f, r]) => 1 - (r - 0.5) / f); let k = 0;
      CONFIG.Dice.randomUniform = () => { const x = q[k] ?? q[q.length - 1]; k++; REV.usados = k; return x; }; REV.usados = 0; return "dados fixos x" + q.length;
    },

    hp: a => a.system.hp.current,
    /** Lê um cartão de golpe/dano do chat: total, natural, resultado, etiquetas, botões. */
    cartao(m) {
      const el = REV.msgEl(m); const g = sel => el?.querySelector(sel);
      return { id: m.id, texto: REV.texto(m), total: Number(g(".concept-total")?.textContent), natural: Number(g(".concept-formula")?.dataset.natural ?? NaN), dados: g(".concept-formula")?.dataset.d20 ?? "", resultado: g(".concept-result")?.textContent.trim() ?? "",
        etiquetas: [...(el?.querySelectorAll(".concept-tags li") ?? [])].map(x => x.textContent.trim()), botoes: [...(el?.querySelectorAll("button[data-combat-action]") ?? [])].map(b => b.dataset.combatAction), dano: !!g(".concept-total-damage") };
    },
    /** Um ataque pelo fluxo real (diálogo → cartão). dados: nat (d20 do acerto). Devolve os cartões. */
    async golpe(arma, tAtk, tAlvo, { nat = 10, acao = "attack", d20s = null } = {}) {
      await REV.controlar(tAtk); await REV.alvo(...(tAlvo ? [tAlvo] : []));
      REV.fixo((d20s ?? [nat]).map(x => [20, x]));
      const n0 = game.messages.size; game.system.api.runItem(arma.uuid);
      const dlg = await REV.esperarDialogo(/^Atacar com|Sem alvo|alvo/i, 4000); if (!dlg) return { erro: "sem diálogo" };
      if (!/^Atacar com/.test(dlg.options.window.title)) { await REV.clicarDialogo(dlg, "go"); const d2 = await REV.esperarDialogo(/^Atacar com/, 4000); if (!d2) return { erro: "sem diálogo 2" }; await REV.clicarDialogo(d2, acao); }
      else await REV.clicarDialogo(dlg, acao);
      await REV.wait(600); const ms = REV.msgs(n0); return ms.map(m => REV.cartao(m));
    },
    /** Clica um botão do cartão (damage, damage-crit, confirm, fumble-table...) com dados fixos [[faces, resultado], ...] e devolve os cartões novos. */
    async botao(cartao, acao, dados = null) {
      const m = game.messages.get(cartao.id); if (dados) REV.fixo(dados); const n0 = game.messages.size;
      const ok = await REV.clicarMsg(m, "button[data-combat-action=" + acao + "]"); if (!ok) return { erro: "sem botão " + acao };
      await REV.novaMsg(n0); await REV.wait(700); return REV.msgs(n0).map(x => REV.cartao(x));
    },

    /** Roda em segundo plano (a ferramenta do navegador estoura em ~45 s). Ler com REV.res[nome]. */
    bg(k, fn) { REV.res[k] = { estado: "rodando" }; fn(REV.res[k]).then(r => { REV.res[k] = { estado: "pronto", ...r }; }).catch(e => { REV.res[k] = { estado: "erro", erro: String(e.message || e) }; }); return "iniciado " + k; },
    condicoes(a) { return (a.getFlag(NS, "spellFx") || []).map(x => x.spell); },
    /** RV-FIC carga: tabela do livro p.375 (média, pesada) por Força; confere as duas fronteiras de cada nível. */
    carga(forcas = null) {
      const T = { 1: [3, 5], 2: [6.5, 10], 3: [10, 15], 4: [13, 20], 5: [16.5, 25], 6: [20, 30], 7: [23, 35], 8: [26.5, 40], 9: [30, 45], 10: [33, 50], 11: [38, 57.5], 12: [43, 65], 13: [50, 75], 14: [58, 87.5], 15: [66.5, 100], 16: [76.5, 115], 17: [86.5, 130], 18: [100, 150], 19: [116.5, 175], 20: [133, 200], 21: [153, 230], 22: [173, 260], 23: [200, 300], 24: [233, 350], 25: [266.5, 400], 26: [306.5, 460] };
      for (let f = 27; f <= 32; f++) T[f] = [f * 13, f * 19];   // ADR-087
      return REV.bg("carga", async p => {
        const a = await REV.novo("CARGA", { nivel: 1 }); const [it] = await a.createEmbeddedDocuments("Item", [{ name: "ZZ-Peso", type: "basic", system: { category: "equipment", quantity: 1, weight: 0 } }]);
        const lista = forcas ?? Object.keys(T).map(Number); p.total = lista.length; p.feitos = 0; const bad = [];
        for (const f of lista) {
          await a.update({ "system.abilities.str.base": f }); await REV.wait(250);
          const [m, h] = T[f]; const score = a.system.derived.abilities.str.score;
          const passos = [[m - 0.5, "leve"], [m, "media"], [h - 0.5, "media"], [h, "pesada"]];
          for (const [kg, quer] of passos) {
            await it.update({ "system.weight": Math.max(0, kg) }); await REV.wait(450);
            const c = REV.condicoes(a); const got = c.includes("Carga Pesada") ? "pesada" : c.includes("Carga Média") ? "media" : "leve";
            const ok = got === quer && score === f; REV.caso("RV-FIC-CARGA-" + f + "-" + kg, "Carga com Força " + f + " e " + kg + " kg", got + "/for" + score, quer + "/for" + f);
            if (!ok) bad.push({ forca: f, kg, obtido: got, esperado: quer, score });
          }
          p.feitos++;
        }
        await a.delete(); return { n: lista.length * 4, nbad: bad.length, bad: bad.slice(0, 20) };
      });
    },

    /** Varredura 1: cada arma do mundo ataca e causa dano com dados fixos; confere o dano contra a conta feita aqui, fora do sistema. */
    varrerArmas(filtro = null) {
      return REV.bg("armas", async p => {
        const a = await REV.novo("ARM", { nivel: 5, attrs: { str: 16, dex: 14, con: 14, int: 10, wis: 10, cha: 10 } }); const d = await REV.novo("DUM", { nivel: 5 });
        await d.update({ "system.hpMode": "manual", "system.bases.hp": 99999, "system.hp.current": 99999 }); await a.update({ "system.hpMode": "manual", "system.bases.hp": 500, "system.hp.current": 500 });
        const ta = await REV.token(a, 5, 5), td = await REV.token(d, 6, 5);
        const lista = game.items.filter(i => i.system.category === "equipment" && i.system.weapon?.enabled && (!filtro || filtro(i)));
        p.total = lista.length; p.feitos = 0; const bad = [], ok = [];
        for (const w of lista) {
          const rr = { nome: w.name }; try {
            const wp = w.system.weapon, v = Math.min(wp.sides, 3);
            const it = await REV.dar(a, w.name, "equipment", { "system.passive.active": "on" });
            const c = await REV.golpe(it, ta, td, { nat: 10 }); REV.fecharDialogos();
            const c0 = Array.isArray(c) ? c[0] : null; if (!c0) { rr.erro = "sem cartão de ataque " + JSON.stringify(c).slice(0, 80); bad.push(rr); await it.delete(); p.feitos++; continue; }
            rr.resultado = c0.resultado; rr.natural = c0.natural;
            if (!c0.botoes.includes("damage")) { rr.erro = "sem botão de dano (" + c0.botoes.join(",") + ")"; bad.push(rr); await it.delete(); p.feitos++; continue; }
            const dados = Array.from({ length: wp.count }, () => [wp.sides, v]);
            const r = await REV.botao(c0, "damage", dados); const total = r?.[0]?.total; rr.total = total;
            const modFor = a.system.derived.abilities.str.value; const flat = wp.flat || 0;
            rr.esperado1 = wp.count * v + modFor + flat; rr.esperado15 = wp.count * v + Math.floor(modFor * 1.5) + flat; rr.esperado0 = wp.count * v + flat; rr.cfg = [wp.count + "d" + wp.sides, wp.attackAbility, wp.damageAbility, w.system.gear.handed, w.system.gear.enhancement || 0].join("|");
            rr.tags = c0.etiquetas.join(";");
            const bateu = [rr.esperado1, rr.esperado15, rr.esperado0].includes(total); (bateu ? ok : bad).push(rr);
            await it.delete();
          } catch (e) { rr.erro = String(e.message || e).slice(0, 120); bad.push(rr); }
          p.feitos++;
        }
        await a.delete(); await d.delete(); return { n: lista.length, nok: ok.length, nbad: bad.length, bad: bad.slice(0, 60), amostraOk: ok.slice(0, 5) };
      });
    },
    /** Varredura 2: cada armadura e escudo é equipado sozinho; a CA da ficha tem de bater com 10 + bônus + Destreza limitada. */
    varrerArmaduras() {
      return REV.bg("armaduras", async p => {
        const a = await REV.novo("ARD", { nivel: 5, attrs: { str: 16, dex: 18, con: 14, int: 10, wis: 10, cha: 10 } });
        const lista = game.items.filter(i => i.system.category === "equipment" && ["armor", "shield"].includes(i.system.gear?.kind));
        p.total = lista.length; p.feitos = 0; const bad = [], base = a.system.derived.ac.value, dex = a.system.derived.abilities.dex.value; let nok = 0;
        for (const w of lista) {
          const g = w.system.gear; const rr = { nome: w.name, kind: g.kind, cls: g.armorClass };
          try {
            const it = await REV.dar(a, w.name, "equipment", { "system.passive.active": "on" }); await REV.wait(350);
            const ac = a.system.derived.ac.value, toque = a.system.derived.touchAC.value; const bonus = Number(g.armorBonus) || 0; const cap = g.maxDex === null || g.maxDex === undefined || g.maxDex === "" ? 99 : Number(g.maxDex);
            const esperado = 10 + bonus + Math.min(dex, cap) + (g.enhancement || 0); const eSemMelhoria = 10 + bonus + Math.min(dex, cap);
            rr.ac = ac; rr.esperado = esperado; rr.dex = dex; rr.cap = g.maxDex; rr.bonus = g.armorBonus; rr.enh = g.enhancement || 0;
            if (ac === esperado || ac === eSemMelhoria) nok++; else bad.push(rr);
            await it.delete();
          } catch (e) { rr.erro = String(e.message || e).slice(0, 100); bad.push(rr); }
          p.feitos++;
        }
        await a.delete(); return { n: lista.length, nok, nbad: bad.length, bad: bad.slice(0, 60), baseAC: base };
      });
    },

    /** Varredura 3: cada item com efeitos automáticos entra numa ficha limpa; cada linha tem de virar efeito real e o valor da ficha tem de mudar como o texto diz. */
    varrerEfeitos(filtro = null, nome = "efeitos") {
      return REV.bg(nome, async p => {
        const a = await REV.novo("EFX" + nome, { nivel: 5, attrs: { str: 14, dex: 14, con: 14, int: 14, wis: 14, cha: 14 } });
        await a.update({ "system.hpMode": "manual", "system.bases.hp": 100, "system.hp.current": 100 });
        const MAP = { ac: "ac", fortitude: "fortitude", reflex: "reflex", will: "will", initiative: "initiative", speed: "speed" };
        const snap = () => Object.fromEntries(Object.entries(MAP).map(([k, v]) => [k, a.system.derived[v]?.value]));
        const lista = game.items.filter(i => { try { return JSON.parse(i.system.auto || "{}").effects && (!filtro || filtro(i)); } catch { return false; } });
        p.total = lista.length; p.feitos = 0; const bad = []; let nok = 0, nlinhas = 0;
        for (const src of lista) {
          const rr = { nome: src.name, cat: src.system.category }; let it = null;
          try {
            const linhas = String(JSON.parse(src.system.auto).effects).split("\n").map(x => x.trim()).filter(x => /^(ca|ataque|dano|fortitude|reflexo|vontade|iniciativa|deslocamento|pericia:[a-z-]+|pericias:[a-z]+|pv-max|cd|atributo:(for|des|con|int|sab|car)) /.test(x) && !/[{]/.test(x));
            const b0 = snap(); const d = strip(src); if (src.system.category === "equipment") foundry.utils.mergeObject(d, { "system.passive.active": "on" });
            [it] = await a.createEmbeddedDocuments("Item", [d]); REV.fecharDialogos(); await REV.wait(120);
            const fx = (a.system.itemEffects || []).filter(e => e.itemId === it.id); const b1 = snap(); nlinhas += linhas.length;
            if (linhas.length && fx.length < linhas.length) { rr.erro = "linhas " + linhas.length + " mas efeitos " + fx.length; rr.linhas = linhas.slice(0, 4); }
            const exp = {}; const grupos = {};
            for (const e of fx) if (e.target?.kind === "stat" && MAP[e.target.stat] && !e.when && !e.advantage) { const g = (grupos[e.target.stat] ??= {}); const t = e.bonusType || "x"; if (["luck", "circumstance"].includes(t)) g[t + Math.random()] = e.value; else g[t] = (e.value < 0 ? Math.min(g[t] ?? 0, e.value) : Math.max(g[t] ?? 0, e.value)); }
            for (const [k, g] of Object.entries(grupos)) exp[k] = Object.values(g).reduce((x, y) => x + y, 0);
            for (const [k, v] of Object.entries(exp)) { const got = (b1[k] ?? 0) - (b0[k] ?? 0); if (got !== v) { (rr.dif ??= []).push(k + " esperado " + v + " obtido " + got); } }
            if (rr.erro || rr.dif) bad.push(rr); else nok++;
          } catch (e) { rr.erro = String(e.message || e).slice(0, 140); bad.push(rr); }
          try { if (it) await it.delete(); } catch {} REV.fecharDialogos(); p.feitos++;
        }
        await a.delete(); return { n: lista.length, nlinhas, nok, nbad: bad.length, bad };
      });
    },

    /** Varredura 4: cada magia é lançada de verdade (com alvo marcado); o cartão tem de bater com os dados da magia (círculo, área, resistência, CD, ataque, alcance, duração). */
    varrerMagias(filtro = null, nome = "magias") {
      return REV.bg(nome, async p => {
        const a = await REV.novo("SPL" + nome, { classe: "Feiticeiro", nivel: 20, attrs: { str: 10, dex: 14, con: 14, int: 10, wis: 10, cha: 20 } }); REV.fecharDialogos();
        const d = await REV.novo("DUM" + nome, { nivel: 5 }); await d.update({ "system.hpMode": "manual", "system.bases.hp": 99999, "system.hp.current": 99999 });
        await a.update({ "system.hpMode": "manual", "system.bases.hp": 300, "system.hp.current": 300 }); REV.fecharDialogos();
        const ta = await REV.token(a, 5, 5), td = await REV.token(d, 6, 5);
        const lista = game.items.filter(i => i.system.category === "spell" && (!filtro || filtro(i)));
        p.total = lista.length; p.feitos = 0; const bad = []; let nok = 0; const txtOf = h => { const x = document.createElement("div"); x.innerHTML = h; return x.innerText.replace(/\s+/g, " "); };
        const cdEsp = 10 + 5;
        for (const src of lista) {
          const sd = src.system.spellData || {}, rr = { nome: src.name, c: sd.circle }; let it = null;
          try {
            await REV.controlar(ta); await REV.alvo(td); REV.fixo([[20, 10]]);
            it = await REV.dar(a, src.name, "spell"); REV.fecharDialogos(); const n0 = game.messages.size;
            game.system.api.runItem(it.uuid); const dlg = await REV.esperarDialogo(/^Conjurar/, 3500);
            if (!dlg) { rr.erro = "sem diálogo de conjuração"; bad.push(rr); }
            else {
              const sc = dlg.element.querySelector("[name=slotCircle]"); if (sc && Number(sc.value) < Number(sd.circle || 0)) sc.value = String(sd.circle);
              const nsl = dlg.element.querySelector("[name=noSlot]"); if (nsl) nsl.checked = true;
              dlg.element.querySelector("[data-action=ok]").click(); await REV.wait(900);
              const ms = REV.msgs(n0); const m = ms.find(x => /círculo/.test(txtOf(x.content))) ?? ms[0];
              if (!m) { rr.erro = "sem cartão"; bad.push(rr); }
              else {
                const t = txtOf(m.content), acoes = [...new DOMParser().parseFromString(m.content, "text/html").querySelectorAll("[data-action],[data-combat-action],[data-spell-action],button")].map(b => b.dataset.action || b.dataset.combatAction || b.dataset.spellAction || "?"); rr.acoes = acoes.join(",");
                const falhas = [];
                if (sd.circle > 0 && !t.includes(sd.circle + "º círculo")) falhas.push("círculo não aparece");
                if (sd.areaShape && sd.areaShape !== "none" && !/Área:/.test(t)) falhas.push("sem linha Área");
                if (sd.areaShape && sd.areaShape !== "none" && !acoes.includes("area")) falhas.push("sem botão de posicionar área");
                if (sd.save && sd.save !== "none") { if (!/Resistência:/.test(t)) falhas.push("sem linha Resistência"); const cd = /CD do teste de resistência: (\d+)/.exec(t); if (!cd) falhas.push("sem CD"); else if (Math.abs(Number(cd[1]) - (cdEsp + (sd.circle || 0))) > 3) falhas.push("CD " + cd[1] + " esperado ~" + (cdEsp + sd.circle)); if (!acoes.some(x => /save/i.test(x))) falhas.push("sem botão de resistência"); }
                if (sd.attack && sd.attack !== "none" && !acoes.some(x => /attack|atk/i.test(x))) falhas.push("sem botão de ataque (" + sd.attack + ")");
                if (sd.rangeMeters > 0 && !/Alcance:/.test(t)) falhas.push("sem Alcance");
                if (sd.durationKind && sd.durationKind !== "instant" && !/Duração:/.test(t)) falhas.push("sem Duração");
                if (falhas.length) { rr.falhas = falhas; bad.push(rr); } else nok++;
              }
              for (const m of REV.msgs(n0)) { try { await m.delete(); } catch {} }
            }
          } catch (e) { rr.erro = String(e.message || e).slice(0, 140); bad.push(rr); }
          REV.fecharDialogos(); try { if (it) await it.delete(); } catch {} try { await a.unsetFlag("dnd-concept", "spellFx"); await d.unsetFlag("dnd-concept", "spellFx"); } catch {} p.feitos++;
        }
        await a.delete(); await d.delete(); return { n: lista.length, nok, nbad: bad.length, bad };
      });
    },
    async bat() { if (!window.BAT) (0, eval)(await (await fetch("http://localhost:30557/bat.js")).text()); return window.BAT._v; },
    /** Cria ator ZZ (clone das classes/raças do mundo). attrs: {str:14,...} (valores-base). */
    async novo(nome, { raca = "Humano", classe = "Guerreiro", nivel = 1, attrs = null, jogador = false, tipo = "character", extra = [] } = {}) {
      await REV.bat();
      const a = await BAT.novo(nome, { raca, classe, nivel: 1, jogador });
      if (a.ok === false) throw new Error("novo: " + a.motivo);
      if (attrs) await a.update({ "system.abilities": Object.fromEntries(Object.entries(attrs).map(([k, x]) => [k, { base: x }])) });
      if (nivel > 1) await BAT.nivel(a, nivel);
      for (const n of extra) { const it = game.items.find(i => i.name === n); if (it) await a.createEmbeddedDocuments("Item", [strip(it)]); }
      await wait(300); return a;
    },
    /** Equipa item do mundo (por nome e categoria) no ator e devolve o item embutido. */
    async dar(a, nome, cat = "equipment", patch = null) {
      const src = find(cat, nome); if (!src) throw new Error("item não existe: " + nome);
      const d = strip(src); if (patch) foundry.utils.mergeObject(d, patch);
      const [it] = await a.createEmbeddedDocuments("Item", [d]); return it;
    },
    /** Token do ator na cena atual (vinculado). */
    async token(a, gx, gy) {
      const s = canvas.scene, g = s.grid.size;
      const [t] = await s.createEmbeddedDocuments("Token", [{ name: a.name, actorId: a.id, actorLink: true, x: gx * g, y: gy * g, width: 1, height: 1, texture: { src: a.prototypeToken?.texture?.src || a.img } }]);
      await wait(400); return t;
    },
    async controlar(t) { t.object.control({ releaseOthers: true }); await wait(100); return !!t.object.controlled; },
    async alvo(...ts) { for (const x of [...game.user.targets]) x.setTarget(false, { releaseOthers: false, groupSelection: true }); for (const t of ts) t.object.setTarget(true, { releaseOthers: false, groupSelection: true }); await wait(150); return [...game.user.targets].map(x => x.name); },
    dialogos() { return [...foundry.applications.instances.values()].filter(x => x.constructor.name === "DialogV2" && x.rendered); },
    async esperarDialogo(re, ms = 4000) { const t0 = Date.now(); while (Date.now() - t0 < ms) { const d = REV.dialogos().find(x => re.test(x.options.window?.title || "")); if (d) { await wait(120); return d; } await wait(80); } return null; },
    /** Clica o botão do diálogo por data-action ou texto. */
    async clicarDialogo(d, quem) { const b = [...d.element.querySelectorAll("button")].find(x => x.dataset.action === quem || x.innerText.trim() === quem || new RegExp(quem, "i").test(x.innerText)); if (!b) return false; b.click(); await wait(150); return true; },
    fecharDialogos() { for (const d of REV.dialogos()) d.close(); },
    msgs(n0) { return game.messages.contents.slice(n0); },
    texto(m) { const d = document.createElement("div"); d.innerHTML = m.content || ""; return d.innerText.replace(/\s+/g, " ").trim(); },
    /** Espera chegar mensagem nova (depois de n0). */
    async novaMsg(n0, ms = 4000) { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (game.messages.size > n0) { await wait(250); return game.messages.contents.slice(n0); } await wait(80); } return []; },
    msgEl(m) { return ui.chat.element?.querySelector(`[data-message-id="${m.id}"]`) ?? null; },
    async clicarMsg(m, sel) { const el = REV.msgEl(m); const b = el?.querySelector(sel); if (!b) return false; b.click(); await wait(200); return true; },
    async limpar() {
      if (!game.user.isGM) return { ok: false };
      const out = {}; const ids = game.actors.filter(a => a.name.startsWith("ZZ-")).map(a => a.id); if (ids.length) await Actor.deleteDocuments(ids); out.atores = ids.length;
      const it = game.items.filter(i => i.name.startsWith("ZZ-")).map(i => i.id); if (it.length) await Item.deleteDocuments(it); out.itens = it.length;
      const tk = canvas.scene?.tokens.filter(t => t.name.startsWith("ZZ-") || !t.actor).map(t => t.id) ?? []; if (tk.length) await canvas.scene.deleteEmbeddedDocuments("Token", tk); out.tokens = tk.length;
      let ini = []; try { ini = JSON.parse(localStorage.getItem("rev-msgs-iniciais") || "[]"); } catch (e) { /* ok */ }
      const ms = ini.length ? game.messages.filter(m => !ini.includes(m.id)).map(m => m.id) : []; if (ms.length) await ChatMessage.deleteDocuments(ms); out.mensagens = ms.length;
      const us = game.users.filter(u => u.name.startsWith("ZZ-")).map(u => u.id); if (us.length) await User.deleteDocuments(us); out.usuarios = us.length;
      return out;
    }
  };
  try { if (!localStorage.getItem("rev-msgs-iniciais")) localStorage.setItem("rev-msgs-iniciais", JSON.stringify(game.messages.map(m => m.id))); } catch (e) { /* sem localStorage */ }
  window.REV = REV; return "REV v1 carregado";
})()
