// Server-side only. Best-effort audit trail for sensitive admin actions
// (role changes, question approvals, certificate issuance). Never fails
// the action it records; detail must not contain secrets or candidate
// contact data beyond IDs.
import sql from './db';

export async function auditLog(
  actorUserId: string | null,
  action: string,
  entity: string,
  entityId: string | null,
  detail: Record<string, unknown> = {},
): Promise<void> {
  try {
    await sql`
      INSERT INTO audit_log (actor_user_id, action, entity, entity_id, detail)
      VALUES (${actorUserId}, ${action}, ${entity}, ${entityId},
              ${JSON.stringify(detail)}::jsonb)`;
  } catch (error) {
    console.error(`auditLog(${action}) failed:`, error);
  }
}
