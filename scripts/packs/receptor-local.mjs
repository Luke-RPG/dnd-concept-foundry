// Receptor local temporario: o Foundry (aba do navegador) manda JSON por POST e ele grava em disco. Escuta so em 127.0.0.1.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
const out = process.argv[2];
fs.mkdirSync(out, { recursive: true });
http.createServer((req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "*");
  if (req.method === "OPTIONS") { res.writeHead(204); res.end(); return; }
  const name = new URL(req.url, "http://x").searchParams.get("name") ?? "";
  if (!/^[a-z0-9._-]+$/i.test(name)) { res.writeHead(400); res.end("nome"); return; }
  const chunks = [];
  req.on("data", c => chunks.push(c));
  req.on("end", () => { fs.writeFileSync(path.join(out, name), Buffer.concat(chunks)); res.writeHead(200); res.end("ok " + Buffer.concat(chunks).length); });
}).listen(8765, "127.0.0.1", () => console.log("pronto"));
