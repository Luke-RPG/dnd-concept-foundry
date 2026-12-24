// Prototipo descartavel: gera uma pagina HTML autocontida com molduras redondas candidatas
// para as imagens unicas de idiomas e subtipos. Uso: node molduras-redondas-prototipo.mjs <pastaImagens> <saida.html>
import fs from "node:fs";
import path from "node:path";
const [pasta, saida] = process.argv.slice(2);
const imgs = {
  "Idioma · elfo": "idioma-elfo", "Idioma · anão": "idioma-anao",
  "Roda de criaturas": "sub-roda-de-criaturas", "Quimera": "sub-quimera", "Ouroboros": "sub-ouroboro",
  "Árvore": "sub-arvore", "Máscaras": "sub-mascaras", "Grifo e unicórnio": "sub-grifo-unicornio", "Floresta": "sub-floresta", "Lupa": "sub-lupa"
};
const dados = {}; const b64 = (n) => { dados[n] ??= "data:image/png;base64," + fs.readFileSync(path.join(pasta, n + ".png")).toString("base64"); return "#" + n; };
let uid = 0;
function anel(estilo, src, tam) {
  const id = "c" + (uid++);
  const R = 100, cx = 100, cy = 100;
  let anelSvg = "", inner = 80;
  const pts = (n, r, f) => Array.from({ length: n }, (_, i) => f(i, cx + r * Math.cos((i / n) * 2 * Math.PI), cy + r * Math.sin((i / n) * 2 * Math.PI), (i / n) * 360));
  if (estilo === "corda") {
    inner = 76;
    anelSvg = `<circle cx="100" cy="100" r="88" fill="none" stroke="#3b2a14" stroke-width="26"/>` +
      pts(36, 88, (i, x, y, a) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="5" transform="rotate(${a + 55} ${x} ${y})" fill="${i % 2 ? "#c9a266" : "#9c7a42"}" stroke="#4a3719" stroke-width="1.2"/>`).join("") +
      `<circle cx="100" cy="100" r="76" fill="none" stroke="#e5c680" stroke-width="2"/>`;
  } else if (estilo === "louros") {
    inner = 74;
    anelSvg = `<circle cx="100" cy="100" r="86" fill="none" stroke="#2a3a1c" stroke-width="22"/>` +
      pts(22, 86, (i, x, y, a) => `<ellipse cx="${x}" cy="${y}" rx="12" ry="5.5" transform="rotate(${a + (i % 2 ? 35 : -35)} ${x} ${y})" fill="${i % 2 ? "#6f8f3a" : "#4f7030"}" stroke="#1f2b12" stroke-width="1"/>`).join("") +
      pts(11, 86, (i, x, y) => `<circle cx="${x}" cy="${y}" r="3.2" fill="#e3b94a" stroke="#6e4c10" stroke-width=".8"/>`).join("") +
      `<circle cx="100" cy="100" r="74" fill="none" stroke="#d9b24a" stroke-width="3"/>`;
  } else if (estilo === "ferro") {
    inner = 78;
    anelSvg = `<defs><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9aa3ad"/><stop offset=".5" stop-color="#4b525b"/><stop offset="1" stop-color="#1e2227"/></linearGradient></defs>` +
      `<circle cx="100" cy="100" r="92" fill="url(#${id}g)" stroke="#111" stroke-width="2"/>` +
      `<circle cx="100" cy="100" r="78" fill="none" stroke="#c7cfd6" stroke-width="2"/>` +
      pts(12, 85, (i, x, y) => `<circle cx="${x}" cy="${y}" r="4.6" fill="#b4bcc5" stroke="#15181c" stroke-width="1.2"/><circle cx="${x - 1}" cy="${y - 1}" r="1.5" fill="#fff" opacity=".7"/>`).join("");
  } else {
    inner = 76;
    anelSvg = `<defs><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2d4c8a"/><stop offset="1" stop-color="#0f1c3a"/></linearGradient></defs>` +
      `<circle cx="100" cy="100" r="94" fill="#c9962f" stroke="#5a3d0c" stroke-width="2"/>` +
      `<circle cx="100" cy="100" r="88" fill="url(#${id}g)"/>` +
      pts(20, 83, (i, x, y) => `<circle cx="${x}" cy="${y}" r="3.6" fill="#f3e6bf" stroke="#8d6a22" stroke-width="1"/>`).join("") +
      `<circle cx="100" cy="100" r="77" fill="none" stroke="#e3b94a" stroke-width="3"/>`;
  }
  return `<svg width="${tam}" height="${tam}" viewBox="0 0 200 200"><defs><clipPath id="${id}"><circle cx="100" cy="100" r="${inner}"/></clipPath></defs><circle cx="100" cy="100" r="${inner}" fill="#0c0b0a"/>${anelSvg}<image data-src="${src.slice(1)}" x="${100 - inner}" y="${100 - inner}" width="${inner * 2}" height="${inner * 2}" clip-path="url(#${id})" preserveAspectRatio="xMidYMid slice"/></svg>`;
}
const estilos = [["corda", "A · Corda trançada"], ["louros", "B · Coroa de louros"], ["ferro", "C · Anel de ferro rebitado"], ["esmalte", "D · Esmalte azul com pérolas"]];
let html = `<!doctype html><meta charset="utf-8"><title>Molduras redondas — idiomas e subtipos</title><style>body{background:#1b1815;color:#e8dcc0;font:14px Georgia,serif;margin:16px}h2{margin:18px 0 6px;font-size:16px;color:#e3b94a}.l{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end}.c{text-align:center;font-size:11px;width:112px}.p{margin-top:6px;display:flex;gap:6px;align-items:center}</style><h1 style="font-size:18px">Molduras redondas para idiomas e subtipos (protótipo, sem plaquinha)</h1>`;
for (const [e, nome] of estilos) {
  html += `<h2>${nome}</h2><div class="l">` + Object.entries(imgs).map(([t, f]) => `<div class="c">${anel(e, b64(f), 108)}<br>${t}</div>`).join("") + `</div><div class="p">tamanho de lista: ` + Object.values(imgs).map((f) => anel(e, b64(f), 34)).join("") + `</div>`;
}
html += `<script>const D=${JSON.stringify(dados)};document.querySelectorAll("image[data-src]").forEach(i=>i.setAttribute("href",D[i.dataset.src]));</script>`;
fs.writeFileSync(saida, html);
console.log("ok", (html.length / 1e6).toFixed(1) + " MB");
