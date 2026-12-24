/**
 * F3-05 — GM executor de operações de combate (ADR-037). Serviço sem Foundry: tudo passa por
 * `CombatPort`, que o adaptador (F3-06) implementa com Actor.update/flags/sockets.
 *
 * Garantias: (1) só o GM designado executa; (2) o registro da operação é persistido ANTES da
 * primeira escrita, então retomar nunca rerrola; (3) cada passo é idempotente por documento
 * (PV + entrada de ledger na MESMA atualização) e só aplica sobre o estado esperado; (4) escrita
 * incerta vira needsReview sem retry automático; (5) falha no meio vira `partial`, retomável.
 * NÃO garante: atomicidade entre documentos, exclusão entre vários clientes GM, sigilo.
 */
import { id } from "../../engine/data-validation.js";
import { subjectKey, type SubjectRef } from "../../engine/events/contracts.js";
import { decideStep, appendEntry, hpEqual, planCompensation, type HpState, type LedgerEntry, type PlannedStep } from "../../engine/combat/ledger.js";

export interface CommitStep extends PlannedStep { readonly subject: SubjectRef; readonly expectedRevision: string }
export interface OperationRecord { readonly operationId: string; readonly requesterId: string; readonly kind: "attack" | "compensation"; readonly fingerprint: string; readonly steps: readonly CommitStep[]; readonly compensates: string | null }
export interface TargetRead { readonly hp: HpState; readonly maxHp: number; readonly revision: string; readonly ledger: readonly LedgerEntry[] }
/** Escrita atômica num documento: PV + ledger completo (já com a nova entrada). */
export interface DocumentWrite { readonly subject: SubjectRef; readonly expectedRevision: string; readonly hp: HpState; readonly ledger: readonly LedgerEntry[] }
export type WriteOutcome = { readonly status: "confirmed"; readonly revision: string } | { readonly status: "failedNoWrite" } | { readonly status: "uncertain" };
export interface CombatPort {
  /** ADR-066: a porta sabe escrever no Actor SINTÉTICO do próprio token (nunca no Actor base). Sem isso, sujeito sintético é recusado. */
  readonly supportsSynthetic?: boolean;
  context(): Promise<{ readonly localUserId: string; readonly localIsGM: boolean; readonly activeGMUserId: string | null }>;
  readTarget(subject: SubjectRef): Promise<TargetRead>;
  persistRecord(record: OperationRecord, status: ReceiptStatus): Promise<boolean>;
  write(request: DocumentWrite): Promise<WriteOutcome>;
  /** F3-07/ADR-041: se presente e verdadeiro para TODOS os alvos, quem tem permissão de escrita nos documentos aplica sem GM designado. */
  directAuthority?(subjects: readonly SubjectRef[]): boolean;
}
export type ReceiptStatus = "committing" | "committed" | "partial" | "needsReview" | "failed" | "refused";
export interface Receipt { readonly operationId: string; readonly status: ReceiptStatus; readonly code: string; readonly applied: readonly string[]; readonly pending: readonly string[] }

const MEMO_LIMIT = 256;

export class CombatExecutor {
  readonly #memo = new Map<string, { fingerprint: string; receipt: Receipt }>();
  readonly #busy = new Set<string>();

  /** Executa (ou retoma, com `resume`) uma operação já planejada. Replays devolvem o mesmo recibo. */
  async commit(record: OperationRecord, port: CombatPort, options: { readonly resume?: boolean } = {}): Promise<Receipt> {
    let operationId: string;
    try { operationId = id(record.operationId, "$.operationId"); id(record.requesterId, "$.requesterId"); } catch { return this.#receipt("invalid", "failed", "invalid-record", [], []); }
    const memo = this.#memo.get(operationId);
    if (memo && memo.fingerprint !== record.fingerprint) return this.#receipt(operationId, "failed", "id-collision", [], []);
    if (memo && !(options.resume && (memo.receipt.status === "partial" || memo.receipt.status === "needsReview"))) return structuredClone(memo.receipt);
    if (!memo && this.#memo.size >= MEMO_LIMIT) return this.#receipt(operationId, "refused", "session-limit", [], []);

    const stepIds = record.steps.map(s => s.stepId);
    const remember = (status: ReceiptStatus, code: string, applied: readonly string[]) => {
      const receipt = this.#receipt(operationId, status, code, applied, stepIds.filter(s => !applied.includes(s)));
      this.#memo.set(operationId, { fingerprint: record.fingerprint, receipt }); return structuredClone(receipt);
    };
    const keys = record.steps.map(s => subjectKey(s.subject));
    if (new Set(keys).size !== keys.length) return remember("failed", "duplicate-subject", []);
    if (port.supportsSynthetic !== true && record.steps.some(s => s.subject.kind !== "actor")) return remember("failed", "synthetic-not-authorized", []);
    if (keys.some(k => this.#busy.has(k))) return this.#receipt(operationId, "refused", "subject-busy", [], stepIds);
    keys.forEach(k => this.#busy.add(k));
    const applied: string[] = [];
    try {
      const ctx = await port.context();
      if (port.directAuthority?.(record.steps.map(s => s.subject)) !== true) {
        if (ctx.activeGMUserId === null) return remember("refused", "pending-no-gm", []);
        if (!ctx.localIsGM || ctx.activeGMUserId !== ctx.localUserId) return remember("refused", "not-designated-executor", []);
      }
      if (!await port.persistRecord(record, "committing")) return remember("failed", "record-not-persisted", []);
      for (const step of record.steps) {
        const read = await port.readTarget(step.subject);
        const decision = decideStep(step, read.hp, read.ledger);
        if (decision.kind === "already-applied") { applied.push(step.stepId); continue; }
        const partial = applied.length > 0 ? "partial" : "needsReview";
        if (decision.kind === "conflict") return await this.#finish(port, record, remember, partial, decision.code, applied);
        if (read.revision !== step.expectedRevision) return await this.#finish(port, record, remember, partial, "target-changed", applied);
        const entry: LedgerEntry = { operationId, stepId: step.stepId, kind: record.kind === "compensation" ? "compensation" : "damage", before: step.before, after: step.after, status: "applied", compensatedBy: null, compensates: record.compensates };
        let outcome: WriteOutcome;
        try { outcome = await port.write({ subject: step.subject, expectedRevision: step.expectedRevision, hp: step.after, ledger: appendEntry(read.ledger, entry, record.compensates) }); }
        catch { return await this.#finish(port, record, remember, "needsReview", "write-uncertain", applied); }
        if (outcome.status === "failedNoWrite") return await this.#finish(port, record, remember, applied.length ? "partial" : "failed", "write-rejected", applied);
        if (outcome.status !== "confirmed") return await this.#finish(port, record, remember, "needsReview", "write-uncertain", applied);
        const check = await port.readTarget(step.subject);
        if (!hpEqual(check.hp, step.after) || !check.ledger.some(e => e.operationId === operationId && e.stepId === step.stepId)) return await this.#finish(port, record, remember, "needsReview", "post-write-mismatch", applied);
        applied.push(step.stepId);
      }
      return await this.#finish(port, record, remember, "committed", "all-steps-applied", applied);
    } catch {
      return remember(applied.length ? "partial" : "needsReview", "port-error", applied);
    } finally { keys.forEach(k => this.#busy.delete(k)); }
  }

  /** Planeja um desfazer (nova operação do GM). Não executa: o GM revisa e chama commit(). */
  async planUndo(input: { readonly original: string; readonly stepId: string; readonly subject: SubjectRef; readonly newOperationId: string; readonly requesterId: string; readonly mode: "exact" | "delta" }, port: CombatPort):
    Promise<{ readonly status: "ok"; readonly record: OperationRecord; readonly warnings: readonly string[] } | { readonly status: "conflict" | "invalid"; readonly code: string }> {
    const read = await port.readTarget(input.subject);
    const entry = read.ledger.find(e => e.operationId === input.original && e.stepId === input.stepId);
    if (!entry) return { status: "invalid", code: "entry-not-found" };
    const plan = planCompensation({ entry, current: read.hp, maxHp: read.maxHp, newOperationId: input.newOperationId, mode: input.mode });
    if (plan.status === "invalid") return { status: "invalid", code: plan.diagnostics[0]?.code ?? "invalid" };
    if (plan.status === "conflict") return { status: "conflict", code: plan.code };
    const step: CommitStep = { ...plan.step, subject: input.subject, expectedRevision: read.revision };
    return { status: "ok", warnings: plan.warnings, record: { operationId: input.newOperationId, requesterId: input.requesterId, kind: "compensation", fingerprint: JSON.stringify(["undo", input.original, input.stepId, input.mode, step]), steps: [step], compensates: input.original } };
  }

  async #finish(port: CombatPort, record: OperationRecord, remember: (s: ReceiptStatus, c: string, a: readonly string[]) => Receipt, status: ReceiptStatus, code: string, applied: readonly string[]): Promise<Receipt> {
    let finalCode = code;
    try { if (!await port.persistRecord(record, status)) finalCode = `${code}+record-not-updated`; } catch { finalCode = `${code}+record-not-updated`; }
    return remember(status, finalCode, applied);
  }
  #receipt(operationId: string, status: ReceiptStatus, code: string, applied: readonly string[], pending: readonly string[]): Receipt { return { operationId, status, code, applied: [...applied], pending: [...pending] }; }
}
