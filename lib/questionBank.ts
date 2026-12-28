import sql from './db';
let ensured: Promise<void> | null = null;
/** Additive self-heal so serving never breaks pre-migration. */
export function ensureSharedSubjectsColumn(): Promise<void> {
  if (!ensured) ensured = (async () => {
    await sql`ALTER TABLE question_bank ADD COLUMN IF NOT EXISTS shared_subjects TEXT[] NOT NULL DEFAULT '{}'`;
    await sql`CREATE INDEX IF NOT EXISTS question_bank_shared_subjects_idx ON question_bank USING GIN (shared_subjects)`;
  })().catch((e)=>{ensured=null;throw e;});
  return ensured;
}
