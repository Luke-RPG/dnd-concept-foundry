// Revisão final de imagens (uso do mantenedor, não entra no pacote).
//   node scripts/icones/revisao-pranchas.mjs triagem  <saida> [pasta ...]   → <saida>/triagem.json (medidas automáticas por imagem + duplicatas)
//   node scripts/icones/revisao-pranchas.mjs ampliar  <saida> <pasta/arquivo.webp> ...  → <saida>/ampliar-NN.png (6 desenhos por imagem, 300 px, sobre fundo escuro e fundo claro: mostra halo, pedaço de outro desenho, borda cortada)
//   node scripts/icones/revisao-pranchas.mjs pranchas <saida> [pasta ...]   → <saida>/pranchas/<pasta>-NN.png (40 desenhos por prancha, nome embaixo, borda vermelha = suspeita da triagem)
// Pastas: armas armaduras escudos acessorios consumiveis ferramentas outros magias talentos habilidades referencias (padrão: todas).
// Precisa do Microsoft Edge (headless) instalado. Não usa internet. Sobe um servidor local temporário e o encerra no fim.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";   // o Edge da triagem roda em paralelo (spawn assíncrono): o servidor local precisa responder enquanto ele roda

const RAIZ = path.resolve(import.meta.dirname, "../..");
const BASE = path.join(RAIZ, "assets/icones");
const EDGE = ["C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe"].find((p) => fs.existsSync(p));
const TODAS = ["armas", "armaduras", "escudos", "acessorios", "consumiveis", "ferramentas", "outros", "magias", "talentos", "habilidades", "referencias"];
const [modo, saida, ...pedidas] = process.argv.slice(2);
if (!["triagem", "pranchas", "ampliar"].includes(modo) || !saida) { console.error("uso: node revisao-pranchas.mjs triagem|pranchas <saida> [pasta ...]"); process.exit(1); }
if (!EDGE) throw new Error("Microsoft Edge não encontrado");
const pastas = modo === "ampliar" ? [] : pedidas.length ? pedidas : TODAS;
fs.mkdirSync(saida, { recursive: true });

// arquivo → nomes (slugs) de item que usam o desenho, lendo todas as seções do mapa
const mapa = JSON.parse(fs.readFileSync(path.join(BASE, "mapa.json"), "utf8"));
function usos(pasta) {
  const r = new Map();
  const secoes = pasta === "referencias" ? ["referencias", "referenciasLivres", "referenciasGenericas"] : [pasta, ...(pasta === "armas" ? [] : [])];
  for (const s of secoes) for (const [slug, v] of Object.entries(mapa[s] ?? {})) { const arq = typeof v === "string" ? v : v?.o; if (typeof arq === "string") { if (!r.has(arq)) r.set(arq, []); r.get(arq).push(slug); } }
  return r;
}
function lista(pasta) {
  const u = usos(pasta);
  return fs.readdirSync(path.join(BASE, pasta)).filter((f) => f.endsWith(".webp")).sort().map((f) => { const stem = f.replace(/\.webp$/, ""); return { arq: f, pasta, usos: u.get(stem) ?? [], semUso: !(u.get(stem)?.length) }; });
}

// ---------- página de triagem (roda no Edge; mede cada imagem por canvas) ----------
const PAGINA_TRIAGEM = `<!doctype html><meta charset=utf-8><body><pre id=out>carregando</pre><script>
window.onerror = (m) => fetch('/resultado', { method: 'POST', body: JSON.stringify([{ erroPagina: String(m) }]) });
const ITENS = __ITENS__;
const N = 128;
function medir(img) {
  const W = img.naturalWidth, H = img.naturalHeight, c = document.createElement('canvas'); c.width = N; c.height = N;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, N, N);
  const d = g.getImageData(0, 0, N, N).data; let temAlfa = false;
  for (let i = 3; i < d.length; i += 4) if (d[i] < 200) { temAlfa = true; break; }
  const lum = (i) => 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
  const fg = new Uint8Array(N * N); let n = 0, sx = 0, sy = 0, x0 = N, y0 = N, x1 = -1, y1 = -1, soma = [0, 0, 0], escuros = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4, a = d[i + 3], l = lum(i); const e = temAlfa ? a > 40 : l > 28; if (l < 40 && a > 200) escuros++; if (e) { fg[y * N + x] = 1; n++; sx += x; sy += y; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; soma[0] += d[i]; soma[1] += d[i + 1]; soma[2] += d[i + 2]; } }
  // borda: fração do anel externo (2 px) ocupada por desenho
  let anel = 0, anelFg = 0; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2) { anel++; anelFg += fg[y * N + x]; }
  // componentes conexas (4-vizinhos)
  const rot = new Int32Array(N * N), comps = []; const pilha = [];
  for (let s = 0; s < N * N; s++) if (fg[s] && !rot[s]) { const id = comps.length + 1; let area = 0, toca = false; pilha.push(s); rot[s] = id; while (pilha.length) { const p = pilha.pop(); area++; const x = p % N, y = (p / N) | 0; if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2) toca = true; for (const q of [p - 1, p + 1, p - N, p + N]) { if (q < 0 || q >= N * N) continue; if ((q === p - 1 && x === 0) || (q === p + 1 && x === N - 1)) continue; if (fg[q] && !rot[q]) { rot[q] = id; pilha.push(q); } } } comps.push({ area, toca }); }
  comps.sort((a, b) => b.area - a.area);
  const grandes = comps.filter((k) => k.area >= N * N * 0.004);
  // hash médio 8x8 (luminância sobre preto)
  const h = document.createElement('canvas'); h.width = 8; h.height = 8; const hg = h.getContext('2d', { willReadFrequently: true }); hg.fillStyle = '#000'; hg.fillRect(0, 0, 8, 8); hg.drawImage(img, 0, 0, 8, 8);
  const hd = hg.getImageData(0, 0, 8, 8).data, ls = []; for (let i = 0; i < 64; i++) ls.push(0.299 * hd[i * 4] + 0.587 * hd[i * 4 + 1] + 0.114 * hd[i * 4 + 2]);
  const m = ls.reduce((a, b) => a + b, 0) / 64; let bits = ''; for (const l of ls) bits += l > m ? '1' : '0';
  return { W, H, temAlfa, fgFrac: +(n / (N * N)).toFixed(3), bbox: n ? [x0, y0, x1, y1] : null, larg: n ? +((x1 - x0 + 1) / N).toFixed(2) : 0, alt: n ? +((y1 - y0 + 1) / N).toFixed(2) : 0, desvio: n ? +(Math.hypot(sx / n - N / 2, sy / n - N / 2) / N).toFixed(3) : 0, toqueBorda: +(anelFg / anel).toFixed(3), componentes: grandes.length, pedacoNaBorda: grandes.slice(1).some((k) => k.toca), maiorToca: !!comps[0]?.toca, cor: n ? soma.map((v) => Math.round(v / n)) : null, escuros: +(escuros / (N * N)).toFixed(3), hash: bits };
}
(async () => {
  const out = [];
  for (const it of ITENS) {
    try { const img = new Image(); img.src = '/img/' + it.pasta + '/' + it.arq; await img.decode(); out.push({ ...it, ...medir(img) }); } catch (e) { out.push({ ...it, erro: String(e) }); }
  }
  await fetch('/resultado', { method: 'POST', body: JSON.stringify(out) });
})();
</script>`;

let aoReceber = null;
function servidor(paginaPorPasta) {
  const srv = http.createServer((req, res) => {
    if (req.method === "POST" && req.url === "/resultado") { let b = ""; req.on("data", (c) => (b += c)); req.on("end", () => { res.end("ok"); aoReceber?.(b); }); return; }
    const u = new URL(req.url, "http://x");
    if (u.pathname.startsWith("/img/")) { const f = path.join(BASE, decodeURIComponent(u.pathname.slice(5))); if (!f.startsWith(BASE) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); } res.writeHead(200, { "Content-Type": "image/webp" }); return fs.createReadStream(f).pipe(res); }
    if (u.pathname === "/triagem") { res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }); return res.end(paginaPorPasta(u.searchParams.get("pasta"))); }
    res.writeHead(404); res.end();
  });
  return new Promise((ok) => srv.listen(0, "127.0.0.1", () => ok(srv)));
}

function distancia(a, b) { let d = 0; for (let i = 0; i < 64; i++) if (a[i] !== b[i]) d++; return d; }

async function triagem() {
  const itensPorPasta = Object.fromEntries(pastas.map((p) => [p, lista(p)]));
  const srv = await servidor((p) => PAGINA_TRIAGEM.replace("__ITENS__", () => JSON.stringify(itensPorPasta[p])));
  const porta = srv.address().port; const todos = [];
  for (const p of pastas) {
    const espera = new Promise((ok, falha) => { aoReceber = ok; setTimeout(() => falha(new Error("triagem de " + p + " sem resposta em 10 min")), 600000); });
    const filho = spawn(EDGE, ["--headless=new", "--disable-gpu", "--no-first-run", `--user-data-dir=${path.join(saida, ".edge-perfil")}`, `http://127.0.0.1:${porta}/triagem?pasta=${p}`], { stdio: "ignore" });
    let bruto; try { bruto = await espera; } finally { spawnSync("taskkill", ["/PID", String(filho.pid), "/T", "/F"], { stdio: "ignore" }); }   // encerra só o Edge que este script abriu
    const itens = JSON.parse(bruto); if (itens[0]?.erroPagina) throw new Error("erro na página de triagem: " + itens[0].erroPagina); todos.push(...itens); console.log(p, itens.length, "medidas");
  }
  srv.close();
  // suspeitas
  for (const it of todos) {
    const f = [];
    if (it.erro) f.push("ERRO-ao-abrir");
    else {
      if (it.semUso) f.push("sem-uso-no-mapa");
      if (it.temAlfa) {   // ícone com fundo transparente (equipamentos, habilidades): enquadramento
        if (it.toqueBorda > 0.02 || it.maiorToca) f.push("toca-a-borda(cortado?)");
        if (it.pedacoNaBorda) f.push("pedaco-na-borda(sobra-de-outro-desenho?)");
        if (it.desvio > 0.12) f.push("descentrado");
        if (it.larg < 0.35 && it.alt < 0.35) f.push("muito-pequeno");
        if (it.fgFrac < 0.04) f.push("quase-vazio");
        if (it.componentes >= 4) f.push("muitos-pedacos");
      } else {   // painel opaco (vitral, medalhão, referência pintada)
        if (it.fgFrac < 0.3) f.push("painel-escuro-demais/vazio");
        if (it.escuros > 0.75) f.push("muito-preto");
      }
    }
    it.suspeitas = f;
  }
  // duplicatas visuais entre arquivos diferentes (hash médio, distância ≤ 2)
  const ok = todos.filter((t) => t.hash); const grupos = [];
  const visto = new Set();
  for (let i = 0; i < ok.length; i++) { if (visto.has(i)) continue; const g = [i]; for (let j = i + 1; j < ok.length; j++) if (!visto.has(j) && distancia(ok[i].hash, ok[j].hash) <= 2) g.push(j); if (g.length > 1) { g.forEach((k) => visto.add(k)); grupos.push(g.map((k) => `${ok[k].pasta}/${ok[k].arq}`)); } }
  for (const g of grupos) for (const ref of g) { const it = todos.find((t) => `${t.pasta}/${t.arq}` === ref); it.suspeitas.push("parecido-com:" + g.filter((x) => x !== ref).slice(0, 3).join(",")); }
  fs.writeFileSync(path.join(saida, "triagem.json"), JSON.stringify(todos));
  const por = {}; for (const t of todos) if (t.suspeitas.length) por[t.pasta] = (por[t.pasta] ?? 0) + 1;
  console.log("total", todos.length, "suspeitas por pasta", por, "grupos parecidos", grupos.length);
}

function pranchas() {
  const triFile = path.join(saida, "triagem.json"); const tri = fs.existsSync(triFile) ? new Map(JSON.parse(fs.readFileSync(triFile, "utf8")).map((t) => [`${t.pasta}/${t.arq}`, t])) : new Map();
  const dir = path.join(saida, "pranchas"); fs.mkdirSync(dir, { recursive: true }); const indice = [];
  const POR = 40, COLS = 8, TAM = 150;
  for (const p of pastas) {
    const itens = lista(p);
    for (let n = 0; n * POR < itens.length; n++) {
      const parte = itens.slice(n * POR, (n + 1) * POR), nome = `${p}-${String(n + 1).padStart(2, "0")}`;
      const html = `<!doctype html><meta charset=utf-8><style>body{margin:0;background:#1d1a17;color:#e8dcc0;font:10px Arial;width:${COLS * (TAM + 6)}px}.t{display:inline-block;width:${TAM}px;margin:3px;vertical-align:top}.i{width:${TAM}px;height:${TAM}px;background:#2f2a25;display:flex;align-items:center;justify-content:center;border:2px solid #2f2a25;box-sizing:border-box}.i img{max-width:100%;max-height:100%}.s .i{border-color:#e03030}.l{height:26px;overflow:hidden;line-height:12px;word-break:break-all}.f{color:#ff8a80}</style>` +
        parte.map((it, k) => { const t = tri.get(`${p}/${it.arq}`); const sus = t?.suspeitas?.length ? t.suspeitas.join(" ") : ""; return `<div class="t ${sus ? "s" : ""}"><div class="i"><img src="file:///${path.join(BASE, p, it.arq).replaceAll("\\", "/")}"></div><div class="l">${n * POR + k + 1}. ${(it.usos[0] ?? it.arq.replace(".webp", ""))}${it.usos.length > 1 ? " +" + (it.usos.length - 1) : ""}<span class="f"> ${sus.slice(0, 60)}</span></div></div>`; }).join("");
      const arqHtml = path.join(dir, nome + ".html"); fs.writeFileSync(arqHtml, html);
      const linhas = Math.ceil(parte.length / COLS);
      spawnSync(EDGE, ["--headless", "--disable-gpu", "--hide-scrollbars", "--no-first-run", `--user-data-dir=${path.join(saida, ".edge-perfil-shot")}`, `--window-size=${COLS * (TAM + 6) + 4},${linhas * (TAM + 38) + 12}`, "--virtual-time-budget=8000", `--screenshot=${path.join(dir, nome + ".png")}`, "file:///" + arqHtml.replaceAll("\\", "/")], { stdio: "ignore", timeout: 120000 });
      fs.unlinkSync(arqHtml);
      indice.push({ prancha: nome + ".png", itens: parte.map((it, k) => ({ n: n * POR + k + 1, arq: `${p}/${it.arq}`, usos: it.usos })) });
    }
    console.log(p, itens.length, "desenhos em", Math.ceil(itens.length / POR), "pranchas");
  }
  fs.writeFileSync(path.join(saida, "pranchas-indice.json"), JSON.stringify(indice, null, 1));
}

function ampliar() {
  const dir = saida; fs.mkdirSync(dir, { recursive: true });
  for (let n = 0; n * 6 < pedidas.length; n++) {
    const grupo = pedidas.slice(n * 6, n * 6 + 6);
    const html = `<!doctype html><meta charset=utf-8><style>body{margin:0;background:#111;color:#ddd;font:12px Arial;width:1860px}.g{display:inline-block;margin:6px;vertical-align:top}.p{display:flex}.a,.b{width:300px;height:300px;display:flex;align-items:center;justify-content:center}.a{background:#141210}.b{background:#e9e4d8}.a img,.b img{width:100%;height:100%;object-fit:contain}</style>` + grupo.map((f) => { const url = "file:///" + path.join(BASE, f).replaceAll("\\", "/"); return `<div class=g><div class=p><div class=a><img src="${url}"></div><div class=b><img src="${url}"></div></div><div>${f}</div></div>`; }).join("");
    const arq = path.join(dir, `ampliar-${String(n + 1).padStart(2, "0")}.html`); fs.writeFileSync(arq, html);
    spawnSync(EDGE, ["--headless", "--disable-gpu", "--hide-scrollbars", "--no-first-run", `--user-data-dir=${path.join(saida, ".edge-perfil-shot")}`, `--window-size=1870,${Math.ceil(grupo.length / 3) * 336 + 10}`, "--virtual-time-budget=8000", `--screenshot=${arq.replace(".html", ".png")}`, "file:///" + arq.replaceAll("\\", "/")], { stdio: "ignore", timeout: 120000 });
    fs.unlinkSync(arq);
  }
  console.log("ampliações:", Math.ceil(pedidas.length / 6));
}
if (modo === "triagem") await triagem(); else if (modo === "ampliar") ampliar(); else pranchas();
process.exit(0);   // encerra o servidor local e qualquer conexão aberta
