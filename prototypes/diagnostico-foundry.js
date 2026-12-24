// Macro Script de diagnóstico, somente leitura. Executar como GM em mundo de teste.
// Não altera documentos, configurações, chat, rede ou arquivos.
const data = {
  foundryVersion: game.version ?? "não identificado",
  generation: game.release?.generation ?? null,
  systemId: game.system?.id ?? null,
  systemVersion: game.system?.version ?? null,
  applicationV2: Boolean(globalThis.foundry?.applications?.api?.ApplicationV2),
  typeDataModel: Boolean(globalThis.foundry?.abstract?.TypeDataModel)
};
console.log("D&D Concept — diagnóstico (somente leitura)", JSON.stringify(data,null,2));
ui.notifications.info(`Diagnóstico Concept: Foundry ${data.foundryVersion}. Veja o Console para detalhes.`);
