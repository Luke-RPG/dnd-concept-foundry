// Assa a moldura dentro da imagem (uso do mantenedor): renderiza cada combinação desenho+moldura com o MESMO CSS do sistema
// (styles/dnd-concept.css, como na lista lateral de Itens) no Edge e salva um WebP com fundo transparente por combinação.
//   node scripts/icones/assar-molduras.mjs <combinacoes.json> <pasta-saida> [escala=3] [qualidade=0.9]
// combinacoes.json = [{ "chave": "adaga__couro", "src": "armas/adaga.webp", "moldura": "couro", "grupo"?, "tradicao"?, "numero"?, "curto"? }]
// Saída: <pasta-saida>/<chave>.webp (44 px de CSS × escala) e <pasta-saida>/_relatorio.json (bytes por arquivo).
// Só leitura do repositório; nenhum dado do Foundry é tocado.
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { spawn, spawnSync } from "node:child_process";
const RAIZ = path.resolve(import.meta.dirname, "../..");
const EDGE = ["C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe"].find((p) => fs.existsSync(p));
const [arqComb, saida, escalaArg, qualArg] = process.argv.slice(2);
if (!arqComb || !saida) { console.error("uso: assar-molduras.mjs <combinacoes.json> <pasta-saida> [escala] [qualidade]"); process.exit(1); }
const ESCALA = Number(escalaArg ?? 3), QUAL = Math.round(Number(qualArg ?? 0.9) * 100);
const comb = JSON.parse(fs.readFileSync(arqComb, "utf8")); fs.mkdirSync(saida, { recursive: true });
const FORMAS = new Set(["hexagono", "losango", "arco", "octogono", "brasao", "placa", "pergaminho", "runa", "corda", "esmalte"]);
const TIPOS = { ".webp": "image/webp", ".css": "text/css", ".png": "image/png", ".html": "text/html" };
const srv = http.createServer((q, s) => {
  const u = decodeURIComponent(new URL(q.url, "http://x").pathname);
  if (u === "/") { s.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }); return s.end(pagina()); }
  const f = path.join(RAIZ, u); if (!f.startsWith(RAIZ) || !fs.existsSync(f)) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { "Content-Type": TIPOS[path.extname(f)] ?? "application/octet-stream" }); fs.createReadStream(f).pipe(s);
});
await new Promise((ok) => srv.listen(0, "127.0.0.1", ok)); const porta = srv.address().port;
function celula(c, i) {
  const img = `<img class="thumbnail" src="/assets/icones/${c.src}" data-moldura="${c.moldura}"${c.tradicao ? ` data-tradicao="${c.tradicao}"` : ""}${c.grupo ? ` data-grupo="${c.grupo}"` : ""} alt="">`;
  const num = c.numero ? `<span class="concept-icone-numero"${c.curto ? ` data-largo="1" data-curto="${c.curto}"` : ""}>${c.numero}</span>` : "";
  const miolo = FORMAS.has(c.moldura) ? `<span class="concept-icone-wrap" data-forma="${c.moldura}">${img}${num}</span>` : `<span class="concept-icone-wrap">${img}${num}</span>`;
  return `<li class="directory-item entry" id="c${i}" style="padding:0;margin:0;width:44px;height:44px;display:block;position:relative">${miolo}</li>`;
}
function pagina() {
  const COLS = 20, cel = comb.map((c, i) => celula(c, i)).join("");
  return `<!doctype html><meta charset=utf-8><link rel=stylesheet href="/styles/dnd-concept.css"><body class="dnd-icon-automatica" style="margin:0;background:transparent">
<div id="items" class="dnd-concept" style="padding:8px"><ol class="directory-list" style="list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(${COLS},44px);gap:12px">${cel}</ol></div>`;
}
// --- DevTools: abre o Edge, espera as imagens e fotografa cada célula com fundo transparente
const tmp = fs.mkdtempSync(path.join(process.env.TEMP ?? ".", "assar-"));
const filho = spawn(EDGE, ["--headless=new", "--disable-gpu", "--no-first-run", "--remote-debugging-port=0", `--user-data-dir=${tmp}`, "about:blank"], { stdio: "ignore" });
const matar = () => spawnSync("taskkill", ["/PID", String(filho.pid), "/T", "/F"], { stdio: "ignore" });
process.on("exit", matar);
let porta9222 = 0; for (let t = 0; t < 100 && !porta9222; t++) { await new Promise((r) => setTimeout(r, 200)); try { porta9222 = Number(fs.readFileSync(path.join(tmp, "DevToolsActivePort"), "utf8").split("\n")[0]); } catch { /* ainda subindo */ } }
if (!porta9222) { matar(); console.error("Edge não respondeu"); process.exit(2); }
const alvos = await (await fetch(`http://127.0.0.1:${porta9222}/json`)).json(); const pg = alvos.find((a) => a.type === "page");
const ws = new WebSocket(pg.webSocketDebuggerUrl); await new Promise((ok) => (ws.onopen = ok));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };
const cdp = (method, params = {}) => new Promise((ok, ko) => { const n = ++id; pend.set(n, (d) => (d.error ? ko(new Error(method + ": " + d.error.message)) : ok(d.result))); ws.send(JSON.stringify({ id: n, method, params })); });
await cdp("Page.enable"); await cdp("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } });
const COLS = 20, linhas = Math.ceil(comb.length / COLS);
await cdp("Emulation.setDeviceMetricsOverride", { width: COLS * 56 + 20, height: linhas * 56 + 20, deviceScaleFactor: ESCALA, mobile: false });
await cdp("Page.navigate", { url: `http://127.0.0.1:${porta}/` });
await cdp("Runtime.evaluate", { expression: `new Promise(r=>{const t=()=>{const im=[...document.images];if(im.every(i=>i.complete)){document.fonts.ready.then(()=>setTimeout(r,600));}else setTimeout(t,100)};t()})`, awaitPromise: true });
const rel = []; let total = 0;
for (let i = 0; i < comb.length; i++) {
  const c = comb[i];
  const { result } = await cdp("Runtime.evaluate", { expression: `(()=>{const e=document.querySelector('#c${i} .concept-icone-wrap > img, #c${i} img');const w=e.closest('.concept-icone-wrap')||e;const r=w.getBoundingClientRect();return JSON.stringify([r.x+scrollX,r.y+scrollY,r.width,r.height])})()` });
  const [x, y, w, h] = JSON.parse(result.value);
  const shot = await cdp("Page.captureScreenshot", { format: "webp", quality: QUAL, captureBeyondViewport: false, clip: { x, y, width: w, height: h, scale: 1 }, fromSurface: true });
  const buf = Buffer.from(shot.data, "base64"); fs.writeFileSync(path.join(saida, c.chave + ".webp"), buf); total += buf.length; rel.push({ chave: c.chave, bytes: buf.length, css: [w, h] });
}
fs.writeFileSync(path.join(saida, "_relatorio.json"), JSON.stringify({ escala: ESCALA, qualidade: QUAL, total, arquivos: rel }, null, 1));
console.log(`ok ${comb.length} arquivos, ${(total / 1024).toFixed(0)} KB no total (média ${(total / comb.length / 1024).toFixed(1)} KB)`);
ws.close(); matar(); srv.close(); process.exit(0);
