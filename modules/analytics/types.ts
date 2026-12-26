// MODULE: analytics (planned) — read-only reporting over other modules'
// tables (exam_results, certificates, orders, audit_log). Never writes
// to another module's tables.
export interface AuditEntry {
  id: string;
  actorUserId: string | null;
  action: string;
  entity: string | null;
  entityId: string | null;
  detail: Record<string, unknown>;
  createdAt: string;
}
