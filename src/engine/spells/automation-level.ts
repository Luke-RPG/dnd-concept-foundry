/**
 * AUT-9 (ADR-064) — triagem das magias por nível de automação, para decidir CASO A CASO o que fica complexo.
 * Só leitura: não grava nada. Classifica pelo que a magia JÁ tem de dados estruturados e por sinais no texto de que há mecânica fora do motor.
 */
/** `manual` = decidido caso a caso: resolução à mão, com o motivo mostrado no cartão (ADR-068). */
export type AutomationLevel = "automatic" | "partial" | "complex" | "text" | "manual";
export interface SpellFacts { readonly damage: boolean; readonly save: boolean; readonly attack: boolean; readonly area: boolean; readonly effects: boolean; readonly summon: boolean }
/** Sinais de mecânica fora do motor (por palavra-chave do texto, sem acento). */
export const COMPLEXITY_SIGNS: readonly { id: string; label: string; re: RegExp }[] = [
  { id: "shapechange", label: "mudança de forma", re: /polimorf|transform|assume a forma|muda de forma/ },
  { id: "illusion", label: "ilusão/percepção", re: /ilusao|ilusor|disfarc|miragem|imagem (?:silenciosa|maior|menor)/ },
  { id: "teleport", label: "teletransporte/deslocamento", re: /teleport|desloc(?:a|ar) o alvo|planar|dimension/ },
  { id: "choice", label: "escolha em tempo de execução", re: /a sua escolha|a escolha do conjurador|escolhe (?:entre|um dos|uma das)|pode escolher/ },
  { id: "chain", label: "efeito encadeado", re: /encadei|salta para|ricochet|pula para|cada alvo adicional|alem do alvo inicial/ },
  { id: "control", label: "controle/compulsão", re: /controla|domina|compuls|enfeiti|ordem|comanda/ },
  { id: "terrain", label: "terreno/objeto criado", re: /\b(?:muro|parede|ponte|barreira|nevoa|nuvem|armadilha|portal)\b/ },
  { id: "revive", label: "ressurreição/morte", re: /ressusc|reviv|volta a vida|morto-vivo criado/ },
  { id: "dispel", label: "dissipar/contra-magia", re: /dissip|contra-?magia|anula (?:a )?magia/ }
];
const plain = (s: string): string => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export function complexitySigns(description: string): string[] { const t = plain(description); return COMPLEXITY_SIGNS.filter(s => s.re.test(t)).map(s => s.id); }
export function automationLevel(f: SpellFacts, signs: readonly string[]): AutomationLevel {
  const has = f.damage || f.effects || f.summon || f.area || f.save || f.attack;
  if (!has) return signs.length ? "complex" : "text";
  return signs.length ? "partial" : "automatic";
}
