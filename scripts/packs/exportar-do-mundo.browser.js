// Roda no console do Foundry (F12) com o mundo de laboratório aberto como Mestre. Exporta itens, pastas e invocações em versão ENXUTA
// (só o que difere do padrão do modelo) para o receptor local: node scripts/packs/receptor-local.mjs .local/packs-src
// Antes de gravar, confere campo a campo que cada documento enxuto reabre idêntico; se algum falhar, nada é enviado.
(async () => {
  const AC = CONFIG.Actor.documentClass, IC = CONFIG.Item.documentClass;
  const isObj = v => v && typeof v === "object" && !Array.isArray(v);
  const canon = v => Array.isArray(v) ? v.map(canon) : isObj(v) ? Object.fromEntries(Object.keys(v).sort().map(k => [k, canon(v[k])])) : v;
  const eq = (a, b) => JSON.stringify(canon(a)) === JSON.stringify(canon(b));
  const slim = (v, d) => { if (isObj(v) && isObj(d)) { const r = {}; for (const [k, x] of Object.entries(v)) { if (!(k in d)) { r[k] = x; continue; } const s = slim(x, d[k]); if (s !== undefined) r[k] = s; } return Object.keys(r).length ? r : undefined; } return eq(v, d) ? undefined : v; };
  const dI = new IC({ name: "x", type: "basic" }).toObject(), dA = new AC({ name: "x", type: "creature" }).toObject();
  const KEEP = ["_id", "name", "type"], DROP = ["_stats"];
  const slimTop = (src, def, extra = {}) => { const o = {}; for (const k of KEEP) o[k] = src[k]; for (const [k, v] of Object.entries(src)) { if (KEEP.includes(k) || DROP.includes(k) || k in extra) continue; if (k === "folder") { if (v) o.folder = v; continue; } const s = slim(v, def[k]); if (s !== undefined) o[k] = s; } return Object.assign(o, extra); };
  const invFolder = game.folders.find(f => f.type === "Actor" && f.name === "Invocações");
  const folders = game.folders.filter(f => f.type === "Item" || f === invFolder).map(f => { const s = f.toObject(); return { _id: s._id, name: s.name, type: s.type, color: s.color, sorting: s.sorting, sort: s.sort, folder: s.folder, description: s.description || "", flags: s.flags }; });
  const items = game.items.contents.map(i => slimTop(i.toObject(), dI));
  const actors = game.actors.contents.filter(a => a.folder?.id === invFolder?.id).map(a => { const s = a.toObject(); return slimTop(s, dA, { items: s.items.map(i => slimTop(i, dI)) }); });
  const bad = [];
  for (const it of items) { const src = game.items.get(it._id).toObject(), back = new IC(structuredClone(it)).toObject(); if (!["name", "type", "img", "folder", "sort", "flags", "effects", "system", "ownership"].every(k => eq(src[k], back[k]))) bad.push(it.name); }
  for (const ac of actors) { const src = game.actors.get(ac._id).toObject(), back = new AC(structuredClone(ac)).toObject(); if (!["name", "type", "img", "folder", "sort", "flags", "system", "prototypeToken", "ownership"].every(k => eq(src[k], back[k])) || !src.items.every((x, n) => eq(x.system, back.items[n].system))) bad.push(ac.name); }
  if (bad.length) return console.error("Não reabrem idênticos, nada enviado:", bad.slice(0, 10));
  const send = (name, obj) => fetch("http://127.0.0.1:8765/?name=" + name, { method: "POST", body: JSON.stringify(obj) }).then(r => r.text());
  console.info(await send("folders.json", folders), await send("items.json", items), await send("actors.json", actors), `${items.length} itens, ${actors.length} invocações, ${folders.length} pastas`);
})();
