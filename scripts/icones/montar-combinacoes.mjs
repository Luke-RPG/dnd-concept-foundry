// Junta as combinações desenho+moldura que o sistema usa (exportadas da lista de Itens do mundo) e dá a cada uma a chave do arquivo assado.
//   node scripts/icones/montar-combinacoes.mjs <tuplas-bruto.json> <combinacoes.json>
// tuplas-bruto = [{ src, moldura, grupo?, tradicao?, numero?, curto? }] (uma por item; no console do Foundry, ver revisao-foundry-painel.js → zzExportarCombinacoes).
// Precisa do código compilado: npx tsc --noEmit false --outDir .local-tests/compiled
import fs from "node:fs";
import { chaveProntaDe } from "../../.local-tests/compiled/engine/items/icon-rule.js";
const [entrada, saida] = process.argv.slice(2); const bruto = JSON.parse(fs.readFileSync(entrada, "utf8"));
const mapa = new Map(); for (const t of bruto) { const chave = chaveProntaDe(t); if (!mapa.has(chave)) mapa.set(chave, { chave, ...t }); }
fs.writeFileSync(saida, JSON.stringify([...mapa.values()], null, 1)); console.log(`${bruto.length} itens → ${mapa.size} combinações`);
