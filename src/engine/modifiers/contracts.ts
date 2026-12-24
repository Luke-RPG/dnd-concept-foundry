import { MODIFIER_LIMITS, isBonusTypeId, isModifierPhase, isModifierSelector, selectorPhase,
  type BonusTypeId, type ModifierPhase, type ModifierSelector } from "./catalog.js";

export type ModifierId = string;
export type ModifierReference = (
  { readonly kind: "book"; readonly bookId: ModifierId; readonly revision: ModifierId; readonly decision?: ModifierId } &
  ({ readonly printedPage: number; readonly printedPages?: never } | { readonly printedPages: readonly number[]; readonly printedPage?: never })
) | { readonly kind: "demo" | "homebrew"; readonly contentId: ModifierId; readonly note?: string };
export type ModifierActivation = { readonly state: "active"; readonly reason?: string } |
  { readonly state: "inactive" | "pending"; readonly reason: string };
/** null amplia apenas dentro da definição declarada, nunca para todas as fontes. */
export interface ModifierPolicyScope {
  readonly definitionId: ModifierId; readonly instanceId: ModifierId | null; readonly ruleId: ModifierId | null;
}
export type ModifierPolicy = { readonly mode: "default" } | {
  readonly mode: "sum" | "highest" | "lowest"; readonly groupId: ModifierId;
  readonly scope: ModifierPolicyScope; readonly reference: ModifierReference;
};
export interface ModifierContribution {
  readonly id: ModifierId; readonly definitionId: ModifierId; readonly instanceId: ModifierId; readonly ruleId: ModifierId;
  readonly label: string; readonly selector: ModifierSelector; readonly phase: ModifierPhase;
  readonly value: number | null; readonly bonusType: BonusTypeId | null;
  readonly activation: ModifierActivation; readonly policy: ModifierPolicy;
  readonly reference: ModifierReference; readonly sourceUuid?: ModifierId;
}
export type ModifierDiagnosticCode = "invalid-object" | "unknown-field" | "required-field" | "invalid-id" | "invalid-text" |
  "invalid-value" | "unknown-selector" | "unknown-phase" | "incompatible-phase" | "unknown-bonus-type" |
  "invalid-activation" | "invalid-policy" | "invalid-scope" | "invalid-reference" | "invalid-array" | "limit-exceeded" |
  "duplicate-id" | "value-pending" | "activation-pending" | "policy-pending";
export interface ModifierDiagnostic {
  readonly severity: "error" | "pending"; readonly code: ModifierDiagnosticCode; readonly path: string; readonly message: string;
}
export type ModifierValidation = { readonly status: "invalid"; readonly contribution: null; readonly diagnostics: readonly ModifierDiagnostic[] } |
  { readonly status: "valid" | "pending"; readonly contribution: ModifierContribution; readonly diagnostics: readonly ModifierDiagnostic[] };
export type ModifierBatchValidation = { readonly status: "invalid"; readonly contributions: null; readonly diagnostics: readonly ModifierDiagnostic[] } |
  { readonly status: "valid" | "pending"; readonly contributions: readonly ModifierContribution[]; readonly diagnostics: readonly ModifierDiagnostic[] };

type Diagnostics = ModifierDiagnostic[];
function error(d: Diagnostics, code: ModifierDiagnosticCode, path: string, message: string): void {
  d.push({ severity: "error", code, path, message });
}
function pending(d: Diagnostics, code: ModifierDiagnosticCode, path: string, message: string): void {
  d.push({ severity: "pending", code, path, message });
}
/** Somente objetos de dados próprios: não chama getters, toJSON ou conteúdo importado. */
function record(value: unknown, path: string, fields: readonly string[], required: readonly string[], d: Diagnostics): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || ![Object.prototype, null].includes(Object.getPrototypeOf(value))) {
    error(d, "invalid-object", path, "Informe um objeto simples de dados."); return null;
  }
  const descriptors = Object.getOwnPropertyDescriptors(value);
  const keys = Reflect.ownKeys(descriptors);
  if (keys.some(key => typeof key !== "string" || !fields.includes(key))) {
    error(d, "unknown-field", path, "Remova campos não permitidos neste contrato."); return null;
  }
  if (keys.some(key => !Object.hasOwn(descriptors[key as string]!, "value"))) {
    error(d, "invalid-object", path, "Propriedades executáveis não são aceitas."); return null;
  }
  const missing = required.filter(key => !Object.hasOwn(descriptors, key));
  for (const key of missing) error(d, "required-field", `${path}.${key}`, "Informe o campo obrigatório; ausência não equivale a null.");
  if (missing.length) return null;
  return Object.fromEntries(keys.map(key => [key, descriptors[key as string]!.value]));
}
function array(value: unknown, path: string, maximum: number, d: Diagnostics): unknown[] | null {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) {
    error(d, "invalid-array", path, "Informe uma lista de dados."); return null;
  }
  const length: unknown = Object.getOwnPropertyDescriptor(value, "length")?.value;
  if (typeof length !== "number" || length > maximum) { error(d, "limit-exceeded", path, `A lista admite no máximo ${maximum} entradas.`); return null; }
  const descriptors = Object.getOwnPropertyDescriptors(value);
  if (Reflect.ownKeys(descriptors).length !== length + 1) { error(d, "invalid-array", path, "A lista deve ser densa, sem campos adicionais."); return null; }
  const result: unknown[] = [];
  for (let index = 0; index < length; index++) {
    const entry = descriptors[String(index)];
    if (!entry || !Object.hasOwn(entry, "value")) { error(d, "invalid-array", `${path}[${index}]`, "Entradas ausentes ou executáveis não são aceitas."); return null; }
    result.push(entry.value);
  }
  return result;
}
function identifier(value: unknown, path: string, d: Diagnostics): string | null {
  if (typeof value !== "string" || value.trim() !== value || value.length > MODIFIER_LIMITS.identifierLength || !/^[A-Za-z0-9][A-Za-z0-9._:-]*$/.test(value)) {
    error(d, "invalid-id", path, "Use um ID ASCII estável de 1 a 128 caracteres, sem espaços (letras, números, ponto, _, : ou -)."); return null;
  }
  return value;
}
function text(value: unknown, path: string, d: Diagnostics): string | null {
  if (typeof value !== "string" || !value.trim() || value.length > MODIFIER_LIMITS.textLength) {
    error(d, "invalid-text", path, "Informe texto não vazio de até 512 unidades UTF-16."); return null;
  }
  return value;
}
function reference(value: unknown, path: string, d: Diagnostics): ModifierReference | null {
  const data = record(value, path, ["kind", "bookId", "revision", "printedPage", "printedPages", "decision", "contentId", "note"], ["kind"], d);
  if (!data) return null;
  if (data.kind === "book") {
    const book = record(data, path, ["kind", "bookId", "revision", "printedPage", "printedPages", "decision"], ["kind", "bookId", "revision"], d);
    if (!book) return null;
    const bookId = identifier(book.bookId, `${path}.bookId`, d); const revision = identifier(book.revision, `${path}.revision`, d);
    const decision = Object.hasOwn(book, "decision") ? identifier(book.decision, `${path}.decision`, d) : undefined;
    const single = Object.hasOwn(book, "printedPage"); const multiple = Object.hasOwn(book, "printedPages");
    if (single === multiple) { error(d, "invalid-reference", path, "Declare printedPage ou printedPages, exclusivamente."); return null; }
    const pages = single ? [book.printedPage] : array(book.printedPages, `${path}.printedPages`, MODIFIER_LIMITS.referencePages, d);
    if (!pages) return null;
    if (!pages.length || pages.some(page => typeof page !== "number" || !Number.isSafeInteger(page) || page < 1)) {
      error(d, "invalid-reference", path, "Informe páginas impressas inteiras positivas, sem coerção."); return null;
    }
    if (bookId === null || revision === null || decision === null) return null;
    // Checagem acima prova cada página; cópia separa a referência da entrada.
    const printed = pages as number[];
    return { kind: "book", bookId, revision, ...(single ? { printedPage: printed[0]! } : { printedPages: [...printed] }),
      ...(decision !== undefined ? { decision } : {}) };
  }
  if (data.kind === "demo" || data.kind === "homebrew") {
    const content = record(data, path, ["kind", "contentId", "note"], ["kind", "contentId"], d);
    if (!content) return null;
    const contentId = identifier(content.contentId, `${path}.contentId`, d);
    const note = Object.hasOwn(content, "note") ? text(content.note, `${path}.note`, d) : undefined;
    if (contentId === null || note === null) return null;
    return { kind: data.kind, contentId, ...(note !== undefined ? { note } : {}) };
  }
  error(d, "invalid-reference", `${path}.kind`, "Use referência book, demo ou homebrew identificada."); return null;
}
function activation(value: unknown, path: string, d: Diagnostics): ModifierActivation | null {
  const data = record(value, path, ["state", "reason"], ["state"], d);
  if (!data) return null;
  const reason = Object.hasOwn(data, "reason") ? text(data.reason, `${path}.reason`, d) : undefined;
  if (reason === null) return null;
  if (data.state === "active") return { state: "active", ...(reason !== undefined ? { reason } : {}) };
  if (data.state === "inactive" || data.state === "pending") {
    if (reason === undefined) { error(d, "required-field", `${path}.reason`, "Explique a inatividade ou pendência."); return null; }
    return { state: data.state, reason };
  }
  error(d, "invalid-activation", `${path}.state`, "Use active, inactive ou pending."); return null;
}
function policy(value: unknown, identity: Pick<ModifierContribution, "definitionId" | "instanceId" | "ruleId">, path: string, d: Diagnostics): ModifierPolicy | null {
  const data = record(value, path, ["mode", "groupId", "scope", "reference"], ["mode"], d);
  if (!data) return null;
  if (data.mode === "default") return record(data, path, ["mode"], ["mode"], d) ? { mode: "default" } : null;
  if (data.mode !== "sum" && data.mode !== "highest" && data.mode !== "lowest") {
    error(d, "invalid-policy", `${path}.mode`, "Use default, sum, highest ou lowest."); return null;
  }
  const explicit = record(data, path, ["mode", "groupId", "scope", "reference"], ["mode", "groupId", "scope", "reference"], d);
  if (!explicit) return null;
  const groupId = identifier(explicit.groupId, `${path}.groupId`, d);
  const source = reference(explicit.reference, `${path}.reference`, d);
  const scope = record(explicit.scope, `${path}.scope`, ["definitionId", "instanceId", "ruleId"], ["definitionId", "instanceId", "ruleId"], d);
  if (!scope) return null;
  const definitionId = identifier(scope.definitionId, `${path}.scope.definitionId`, d);
  const instanceId = scope.instanceId === null ? null : identifier(scope.instanceId, `${path}.scope.instanceId`, d);
  const ruleId = scope.ruleId === null ? null : identifier(scope.ruleId, `${path}.scope.ruleId`, d);
  if (definitionId === null || groupId === null || !source || (instanceId === null && scope.instanceId !== null) || (ruleId === null && scope.ruleId !== null)) return null;
  if (definitionId !== identity.definitionId || (instanceId !== null && instanceId !== identity.instanceId) || (ruleId !== null && ruleId !== identity.ruleId)) {
    error(d, "invalid-scope", `${path}.scope`, "A política só pode declarar escopo da própria definição/instância/regra."); return null;
  }
  return { mode: data.mode, groupId, scope: { definitionId, instanceId, ruleId }, reference: source };
}

const FIELDS = ["id", "definitionId", "instanceId", "ruleId", "label", "selector", "phase", "value", "bonusType", "activation", "policy", "reference", "sourceUuid"] as const;
function contribution(value: unknown, path: string, d: Diagnostics): ModifierContribution | null {
  const data = record(value, path, FIELDS, FIELDS.filter(field => field !== "sourceUuid"), d);
  if (!data) return null;
  const id = identifier(data.id, `${path}.id`, d); const definitionId = identifier(data.definitionId, `${path}.definitionId`, d);
  const instanceId = identifier(data.instanceId, `${path}.instanceId`, d); const ruleId = identifier(data.ruleId, `${path}.ruleId`, d);
  const label = text(data.label, `${path}.label`, d);
  const source = reference(data.reference, `${path}.reference`, d); const state = activation(data.activation, `${path}.activation`, d);
  const sourceUuid = Object.hasOwn(data, "sourceUuid") ? identifier(data.sourceUuid, `${path}.sourceUuid`, d) : undefined;
  const selector = data.selector; const phase = data.phase; const number = data.value; const bonusType = data.bonusType;
  if (!isModifierSelector(selector)) error(d, "unknown-selector", `${path}.selector`, "Seletor fora da allowlist F2-01A.");
  if (!isModifierPhase(phase)) error(d, "unknown-phase", `${path}.phase`, "Fase fora da allowlist F2-01A.");
  if (isModifierSelector(selector) && isModifierPhase(phase) && selectorPhase(selector) !== phase) error(d, "incompatible-phase", `${path}.phase`, "O seletor não pertence à fase declarada.");
  if (number !== null && (typeof number !== "number" || !Number.isSafeInteger(number))) error(d, "invalid-value", `${path}.value`, "Informe inteiro seguro ou null; strings e frações não são convertidas.");
  if (bonusType !== null && !isBonusTypeId(bonusType)) error(d, "unknown-bonus-type", `${path}.bonusType`, "Tipo desconhecido; null representa ausência explícita de tipo.");
  if (id === null || definitionId === null || instanceId === null || ruleId === null || label === null || sourceUuid === null || !source || !state) return null;
  const stacking = policy(data.policy, { definitionId, instanceId, ruleId }, `${path}.policy`, d);
  if (!stacking || !isModifierSelector(selector) || !isModifierPhase(phase) || selectorPhase(selector) !== phase ||
      (number !== null && (typeof number !== "number" || !Number.isSafeInteger(number))) || (bonusType !== null && !isBonusTypeId(bonusType))) return null;
  if (number === null) pending(d, "value-pending", `${path}.value`, "O valor ainda não foi informado; null não equivale a zero.");
  if (state.state === "pending") pending(d, "activation-pending", `${path}.activation`, state.reason);
  if (stacking.mode === "default" && bonusType === null) {
    pending(d, "policy-pending", `${path}.policy`, "A ausência de tipo ou a penalidade requer política específica auditada.");
  }
  return { id, definitionId, instanceId, ruleId, label, selector, phase, value: number, bonusType, activation: state,
    policy: stacking, reference: source, ...(sourceUuid !== undefined ? { sourceUuid } : {}) };
}

export function validateModifierContribution(value: unknown): ModifierValidation {
  const diagnostics: Diagnostics = [];
  let parsed: ModifierContribution | null = null;
  try { parsed = contribution(value, "$", diagnostics); }
  catch { error(diagnostics, "invalid-object", "$", "Não foi possível ler os dados declarativos."); }
  if (!parsed || diagnostics.some(d => d.severity === "error")) return { status: "invalid", contribution: null, diagnostics };
  return { status: diagnostics.length ? "pending" : "valid", contribution: parsed, diagnostics };
}
export function validateModifierBatch(value: unknown): ModifierBatchValidation {
  const diagnostics: Diagnostics = []; const contributions: ModifierContribution[] = []; const ids = new Set<string>();
  try {
    const entries = array(value, "$", MODIFIER_LIMITS.contributions, diagnostics);
    if (!entries) return { status: "invalid", contributions: null, diagnostics };
    entries.forEach((entry, index) => {
      const parsed = contribution(entry, `$[${index}]`, diagnostics);
      if (!parsed) return;
      if (ids.has(parsed.id)) error(diagnostics, "duplicate-id", `$[${index}].id`, "ID de contribuição repetido no lote.");
      ids.add(parsed.id); contributions.push(parsed);
    });
  } catch { error(diagnostics, "invalid-object", "$", "Não foi possível ler os dados declarativos."); }
  if (diagnostics.some(d => d.severity === "error")) return { status: "invalid", contributions: null, diagnostics };
  return { status: diagnostics.length ? "pending" : "valid", contributions, diagnostics };
}
