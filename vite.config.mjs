import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { defineConfig } from "vite";

const root = fileURLToPath(new URL(".", import.meta.url));
const assets = ["system.json", "lang/pt-BR.json", "styles/dnd-concept.css", "styles/menu.css", "templates/ui/actor.hbs", "templates/ui/npc.hbs", "templates/ui/item.hbs",
  "templates/ui/roll-dialog.hbs", "templates/ui/check-chat.hbs"];

export default defineConfig({
  root,
  publicDir: false,
  // Somente código e os arquivos públicos explicitamente listados entram no pacote.
  plugins: [{
    name: "dnd-concept-package",
    buildStart() {
      for (const path of assets) this.addWatchFile(resolve(root, path));
    },
    writeBundle() {
      mkdirSync(resolve(root, "dist/lang"), { recursive: true });
      mkdirSync(resolve(root, "dist/styles"), { recursive: true });
      mkdirSync(resolve(root, "dist/templates/ui"), { recursive: true });
      for (const path of assets) {
        copyFileSync(resolve(root, path), resolve(root, "dist", path));
      }
      // 0.68.0: ícones do sistema (PNG sem moldura + mapa.json). Só esses tipos entram; LEIAME, CREDITOS e .gitkeep ficam fora.
      const ficha = resolve(root, "assets/ficha");   // 0.78.0: imagens do visual da ficha
      if (existsSync(ficha)) cpSync(ficha, resolve(root, "dist/assets/ficha"), { recursive: true, filter: (src) => !/\.[a-z0-9]+$/i.test(src) || /\.webp$/.test(src) });
      const aba = resolve(root, "assets/aba");   // 0.87.15: figuras, artes, fundos e cantos da aba lateral (classe, raça, divindade)
      if (existsSync(aba)) cpSync(aba, resolve(root, "dist/assets/aba"), { recursive: true, filter: (src) => !/\.[a-z0-9]+$/i.test(src) || /\.(webp|jpg)$/.test(src) });
      const menu = resolve(root, "assets/menu");   // 1.2.0 (ADR-089): fontes, texturas e sons do menu em tela cheia
      if (existsSync(menu)) cpSync(menu, resolve(root, "dist/assets/menu"), { recursive: true, filter: (src) => !/\.[a-z0-9]+$/i.test(src) || /\.(ttf|jpg|ogg)$/.test(src) });
      // 0.89.0: compêndios (se já foram montados); sem eles, o system.json do pacote não os lista.
      const packs = resolve(root, "packs");
      if (existsSync(packs)) cpSync(packs, resolve(root, "dist/packs"), { recursive: true });
      else { const m = JSON.parse(readFileSync(resolve(root, "dist/system.json"), "utf8")); m.packs = []; writeFileSync(resolve(root, "dist/system.json"), JSON.stringify(m, null, 2) + "\n"); }
      const icones = resolve(root, "assets/icones");
      if (existsSync(icones)) cpSync(icones, resolve(root, "dist/assets/icones"), { recursive: true, filter: (src) => !/\.[a-z0-9]+$/i.test(src) || /\.webp$|mapa\.json$|prontas[\\/]_indice\.json$/.test(src) });
    }
  }],
  build: {
    rollupOptions: { output: { codeSplitting: false } },
    target: "es2022",
    outDir: "dist",
    emptyOutDir: true,
    minify: false,
    sourcemap: false,
    lib: {
      entry: resolve(root, "src/dnd-concept.ts"),
      formats: ["es"],
      fileName: () => "scripts/dnd-concept.js"
    }
  }
});
