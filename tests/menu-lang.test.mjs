import test from "node:test"; import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const lang = JSON.parse(readFileSync("lang/pt-BR.json", "utf8")).DNDCONCEPT.Menu;
const get = (path) => path.split(".").reduce((o, k) => (o && typeof o === "object" ? o[k] : undefined), lang);
const fonte = readdirSync("src/menu").filter(f => f.endsWith(".ts")).map(f => readFileSync(`src/menu/${f}`, "utf8")).join("\n");

test("menu: toda chave T(\"...\") usada no código existe no arquivo de textos", () => {
  const usadas = new Set([...fonte.matchAll(/\bT\(\s*"([A-Za-z0-9.]+)"/g)].map(m => m[1]));
  // chaves montadas ou escolhidas por condição
  for (const k of ["Group", "Lore", "Languages", "World", "Npcs", "Quests"]) usadas.add(`Tab.${k}`);
  for (const k of ["npc", "person", "book", "quest", "event"]) usadas.add(`Link.Type.${k}`);
  for (const k of ["ally", "neutral", "enemy"]) usadas.add(`Npc.Att.${k}`);
  for (const k of ["parent", "partner", "child", "sibling"]) { usadas.add(`Tree.Ask.${k}`); usadas.add(`Tree.Add.${k}`); }
  for (const m of fonte.matchAll(/"(Tree\.Err\.[A-Za-z]+)"/g)) usadas.add(m[1]);   // erros devolvidos por tree-ops.ts
  for (const n of [6, 9, 12, 18, 26, 40]) usadas.add(`World.Span${n}`);
  for (const k of [...fonte.matchAll(/T\([^"\n]*\?\s*"([A-Za-z0-9.]+)"\s*:\s*"([A-Za-z0-9.]+)"/g)].flatMap(m => [m[1], m[2]])) usadas.add(k);
  assert(usadas.size > 100, "a varredura achou as chaves");
  const faltando = [...usadas].filter(k => typeof get(k) !== "string" || !get(k).trim());
  assert.deepEqual(faltando, [], "chaves sem texto: " + faltando.join(", "));
});

test("menu: textos usados direto pelo Foundry (configurações e atalho) existem", () => {
  for (const k of ["AutoOpenName", "AutoOpenHint", "KeyName"]) assert(fonte.includes(`DNDCONCEPT.Menu.${k}`) && typeof lang[k] === "string", k);
});

test("menu: os marcadores {x} dos textos aparecem no código que os preenche", () => {
  for (const [chave, marcadores] of [["Err.Save", ["msg"]], ["Group.Level", ["n"]], ["World.Stale", ["time"]], ["Quest.Origin", ["name"]], ["Send.DoneRevealed", ["name", "tab"]]]) {
    const texto = get(chave);
    for (const m of marcadores) assert(texto.includes(`{${m}}`), `${chave} sem {${m}}`);
  }
});
