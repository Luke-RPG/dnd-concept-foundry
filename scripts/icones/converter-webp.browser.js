// Conversão PNG → WebP (qualidade 95, visualmente idêntica; alfa preservado). Não há conversor instalado no projeto, então o navegador faz a codificação.
// Passos: 1) node scripts/icones/servidor-conversao.mjs assets/icones <pastaSaida>   (fica ouvindo em 127.0.0.1:8765)
//         2) numa página aberta do Foundry local (localhost:30000), cole este arquivo no console (javascript_exec) e aguarde window.__st.fim === true
//         3) copie <pastaSaida>/<tipo>/*.webp para assets/icones/<tipo>/ e apague os .png. Guarde os PNG originais fora do Git.
(async () => {
  const H = "http://127.0.0.1:8765"; const lista = await fetch(H + "/lista").then((r) => r.json());
  window.__st = { total: lista.length, feitos: 0, erros: [], pior: [], bytesIn: 0, bytesOut: 0, fim: false }; let idx = 0;
  const um = async (rel) => {
    const b = await fetch(H + "/src/" + rel).then((r) => r.blob()); const bm = await createImageBitmap(b, { premultiplyAlpha: "none" });
    const c = new OffscreenCanvas(bm.width, bm.height); const x = c.getContext("2d"); x.drawImage(bm, 0, 0);
    const w = await c.convertToBlob({ type: "image/webp", quality: 0.95 });
    const o = x.getImageData(0, 0, bm.width, bm.height).data; const wb = await createImageBitmap(w, { premultiplyAlpha: "none" });
    const c2 = new OffscreenCanvas(bm.width, bm.height); const x2 = c2.getContext("2d"); x2.drawImage(wb, 0, 0); const d = x2.getImageData(0, 0, bm.width, bm.height).data;
    let se = 0, n = 0, dalpha = 0; for (let i = 0; i < o.length; i += 4) { const a = o[i + 3]; dalpha = Math.max(dalpha, Math.abs(a - d[i + 3])); if (a < 8) continue; for (let k = 0; k < 3; k++) { const e = o[i + k] - d[i + k]; se += e * e; n++; } }
    await fetch(H + "/out/" + rel.replace(/\.png$/, ".webp"), { method: "PUT", body: w });
    window.__st.bytesIn += b.size; window.__st.bytesOut += w.size; window.__st.pior.push([rel, +(10 * Math.log10(255 * 255 / ((se / n) || 1e-9))).toFixed(1), dalpha]); window.__st.feitos++;
  };
  const worker = async () => { while (idx < lista.length) { const r = lista[idx++]; try { await um(r); } catch (e) { window.__st.erros.push(r + ": " + e.message); } } };
  Promise.all([worker(), worker(), worker(), worker()]).then(() => { window.__st.fim = true; });
})();
