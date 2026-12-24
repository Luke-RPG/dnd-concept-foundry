import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { validatePackage } from "./package-validation.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const buildPath = resolve(process.argv[2] ?? resolve(root, "dist"));
try {
  const { version } = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8"));
  const { files } = validatePackage(buildPath, version);
  const check = spawnSync(process.execPath, ["--check", resolve(buildPath, "scripts/dnd-concept.js")],
    { encoding: "utf8" });
  if (check.error || check.status !== 0) throw new Error(check.stderr || String(check.error));
  console.info(`OK: dnd-concept ${version}; alvo 14.371; ${files.length} arquivos públicos; JS válido.`);
} catch (error) {
  console.error(`Pacote inválido: ${error.message}`);
  process.exitCode = 1;
}
