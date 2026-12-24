import http from "node:http"; import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync } from "node:fs"; import { join, dirname } from "node:path";
const [, , raiz, saida] = process.argv;
const lista = []; const andar = (d, rel = "") => { for (const n of readdirSync(join(d, rel))) { const r = rel ? `${rel}/${n}` : n; statSync(join(d, r)).isDirectory() ? andar(d, r) : n.endsWith(".png") && lista.push(r); } }; andar(raiz);
http.createServer((q, s) => {
  s.setHeader("Access-Control-Allow-Origin", "*"); s.setHeader("Access-Control-Allow-Methods", "GET,PUT,OPTIONS"); s.setHeader("Access-Control-Allow-Headers", "*");
  if (q.method === "OPTIONS") { s.end(); return; }
  const rel = decodeURIComponent(q.url.split("?")[0]);
  if (rel === "/lista") { s.setHeader("content-type", "application/json"); s.end(JSON.stringify(lista)); return; }
  if (rel.includes("..")) { s.statusCode = 400; s.end(); return; }
  if (q.method === "GET" && rel.startsWith("/src/")) { try { s.end(readFileSync(join(raiz, rel.slice(5)))); } catch { s.statusCode = 404; s.end(); } return; }
  if (q.method === "PUT" && rel.startsWith("/out/")) { const c = []; q.on("data", (d) => c.push(d)); q.on("end", () => { const a = join(saida, rel.slice(5)); mkdirSync(dirname(a), { recursive: true }); writeFileSync(a, Buffer.concat(c)); s.end("ok"); }); return; }
  s.statusCode = 404; s.end();
}).listen(8765, "127.0.0.1", () => console.log("pronto", lista.length));
