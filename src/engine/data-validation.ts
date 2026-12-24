/** Guardas de dados efêmeros; não é sandbox de proxies JS hostis. */
export class DataError extends Error {
  constructor(readonly code: string, readonly path: string, message: string) { super(message); }
}
export function fail(code: string, path: string, message: string): never { throw new DataError(code, path, message); }
export function object(value: unknown, path: string, allowed: readonly string[], required = allowed): Record<string, unknown> {
  if (!value || typeof value !== "object" || ![Object.prototype, null].includes(Object.getPrototypeOf(value)))
    return fail("invalid-object", path, "Informe um objeto simples.");
  const descriptors = Object.getOwnPropertyDescriptors(value);
  for (const key of Reflect.ownKeys(descriptors)) {
    if (typeof key !== "string" || !allowed.includes(key)) fail("unknown-field", path, "Campo não permitido.");
    if (!Object.hasOwn(descriptors[key]!, "value")) fail("accessor", path, "Propriedades executáveis não são aceitas.");
  }
  for (const key of required) if (!Object.hasOwn(descriptors, key)) fail("required-field", `${path}.${key}`, "Campo obrigatório ausente.");
  return Object.fromEntries(Object.keys(descriptors).map(key => [key, descriptors[key]!.value]));
}
export function list(value: unknown, path: string, maximum: number): unknown[] {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) fail("invalid-list", path, "Informe uma lista simples.");
  if (value.length > maximum) fail("limit", path, "Lista excede o limite operacional.");
  const descriptors = Object.getOwnPropertyDescriptors(value);
  if (Reflect.ownKeys(descriptors).length !== value.length + 1) fail("invalid-list", path, "Lista deve ser densa e sem campos extras.");
  return Array.from({ length: value.length }, (_, index) => {
    const entry = descriptors[String(index)];
    if (!entry || !Object.hasOwn(entry, "value")) fail("accessor", `${path}[${index}]`, "Entrada ausente ou executável.");
    return entry.value;
  });
}
export function id(value: unknown, path: string): string {
  if (typeof value !== "string" || value.length > 128 || !/^[A-Za-z0-9][A-Za-z0-9._:-]*$/.test(value)) fail("invalid-id", path, "Use um ID ASCII estável de até 128 caracteres.");
  return value;
}
export function textValue(value: unknown, path: string): string {
  if (typeof value !== "string" || !value.trim() || value.length > 512) fail("invalid-text", path, "Informe texto de até 512 caracteres.");
  return value;
}
export function integer(value: unknown, path: string): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value)) fail("unsafe-integer", path, "Informe um inteiro seguro sem coerção.");
  return value;
}
export interface Diagnostic { readonly code: string; readonly path: string; readonly message: string }
export function diagnostic(error: unknown): Diagnostic {
  return error instanceof DataError ? { code: error.code, path: error.path, message: error.message } :
    { code: "invalid-data", path: "$", message: "Não foi possível validar os dados recebidos." };
}
export function safeNumber(value: bigint, path: string): number {
  if (value > BigInt(Number.MAX_SAFE_INTEGER) || value < BigInt(Number.MIN_SAFE_INTEGER)) fail("unsafe-total", path, "Resultado excede os inteiros seguros.");
  return Number(value);
}
