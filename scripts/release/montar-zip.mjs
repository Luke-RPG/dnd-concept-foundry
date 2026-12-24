// Monta o pacote de lançamento a partir de dist/: release/dnd-concept-<versão>.zip + release/system.json.
// Sem dependências: escreve o ZIP à mão (método "deflate", nomes com "/", raiz = conteúdo de dist/).
// Uso: npm run build && node scripts/release/montar-zip.mjs
import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync, openSync, writeSync, closeSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { crc32, deflateRawSync } from "node:zlib";
import { validatePackage } from "../package-validation.mjs";

const raiz = resolve(import.meta.dirname, "../..");
const dist = join(raiz, "dist"), saida = join(raiz, "release");
const versao = JSON.parse(readFileSync(join(raiz, "package.json"), "utf8")).version;
validatePackage(dist, versao);   // não monta pacote inválido
rmSync(saida, { recursive: true, force: true }); mkdirSync(saida, { recursive: true });

const arquivos = [];
(function andar(dir) { for (const e of readdirSync(dir).sort()) { const p = join(dir, e); statSync(p).isDirectory() ? andar(p) : arquivos.push(p); } })(dist);

const destino = join(saida, `dnd-concept-${versao}.zip`), fd = openSync(destino, "w");
let pos = 0; const central = [];
const grava = (b) => { writeSync(fd, b); pos += b.length; };
const data = new Date(2026, 0, 1), dosHora = 0, dosData = ((data.getFullYear() - 1980) << 9) | ((data.getMonth() + 1) << 5) | data.getDate();   // data fixa: zip reproduzível
for (const p of arquivos) {
  const nome = Buffer.from(relative(dist, p).split(sep).join("/"), "utf8"), bruto = readFileSync(p), comp = deflateRawSync(bruto, { level: 9 }), crc = crc32(bruto) >>> 0;
  const usar = comp.length < bruto.length, corpo = usar ? comp : bruto, metodo = usar ? 8 : 0;
  const lh = Buffer.alloc(30); lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4); lh.writeUInt16LE(0x0800, 6); lh.writeUInt16LE(metodo, 8); lh.writeUInt16LE(dosHora, 10); lh.writeUInt16LE(dosData, 12);
  lh.writeUInt32LE(crc, 14); lh.writeUInt32LE(corpo.length, 18); lh.writeUInt32LE(bruto.length, 22); lh.writeUInt16LE(nome.length, 26);
  central.push({ nome, crc, tc: corpo.length, tb: bruto.length, metodo, off: pos });
  grava(lh); grava(nome); grava(corpo);
}
const inicio = pos;
for (const c of central) {
  const h = Buffer.alloc(46); h.writeUInt32LE(0x02014b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(20, 6); h.writeUInt16LE(0x0800, 8); h.writeUInt16LE(c.metodo, 10); h.writeUInt16LE(dosHora, 12); h.writeUInt16LE(dosData, 14);
  h.writeUInt32LE(c.crc, 16); h.writeUInt32LE(c.tc, 20); h.writeUInt32LE(c.tb, 24); h.writeUInt16LE(c.nome.length, 28); h.writeUInt32LE(c.off, 42);
  grava(h); grava(c.nome);
}
const fim = Buffer.alloc(22); fim.writeUInt32LE(0x06054b50, 0); fim.writeUInt16LE(central.length, 8); fim.writeUInt16LE(central.length, 10); fim.writeUInt32LE(pos - inicio, 12); fim.writeUInt32LE(inicio, 16);
grava(fim); closeSync(fd);
if (arquivos.length > 65000 || pos > 4_000_000_000) throw new Error("Pacote grande demais para ZIP simples.");
copyFileSync(join(dist, "system.json"), join(saida, "system.json"));
console.log(`OK: ${destino} (${arquivos.length} arquivos, ${(pos / 1048576).toFixed(1)} MB) + release/system.json`);
