import type { SubjectRef } from "../events/contracts.js";
import type { ModifierReference } from "../modifiers/contracts.js";
import type { Diagnostic } from "../data-validation.js";
export interface OperationStep {readonly stepId:string;readonly kind:"setDemoResource";readonly subject:SubjectRef;readonly resourceId:string;readonly expectedRevision:string;readonly before:number;readonly after:number;readonly unit:"demo.point";readonly reference:ModifierReference}
export type OperationPlan = {readonly status:"ready";readonly operationId:string;readonly step:OperationStep;readonly diagnostics:readonly Diagnostic[]} |
 {readonly status:"pending"|"invalid";readonly operationId:string|null;readonly step:null;readonly diagnostics:readonly Diagnostic[]};
export type OperationStatus="pending"|"committing"|"committed"|"cancelled"|"failed"|"needsReview";
export interface OperationReceipt {readonly operationId:string;readonly status:OperationStatus;readonly sessionId:string;readonly code:string;readonly userId?:string;readonly step?:OperationStep;readonly revision?:string}
