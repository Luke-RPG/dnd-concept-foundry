/**
 * 0.89.2 — botões de preparação do catálogo (importar itens/armas, modelo de armas em CSV, gravar automação, cadastrar dados do livro, criar modelos de invocações).
 * Servem a quem MANTÉM o sistema, não a quem joga: ficam escondidos por padrão e aparecem ligando esta opção (mundo de laboratório).
 */
const NS = "dnd-concept", KEY = "maintenanceTools";
export function registerMaintenance(): void {
  game.settings.register(NS, KEY, {
    name: "Botões de preparação do catálogo",
    hint: "Só para quem mantém o sistema: mostra no alto das abas Itens e Atores os botões que montam o catálogo (importar itens/armas, modelo de armas, gravar automação, cadastrar dados do livro, criar modelos de invocações). Normalmente desligado.",
    scope: "world", config: true, restricted: true, type: Boolean, default: false,
    onChange: () => { try { void (ui as unknown as { items?: { render(): unknown } }).items?.render(); void (ui as unknown as { actors?: { render(): unknown } }).actors?.render(); } catch { /* aba ainda não montada */ } }
  } as never);
}
export const maintenanceOn = (): boolean => { try { return game.settings.get(NS, KEY) === true; } catch { return false; } };
