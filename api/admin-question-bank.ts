// Vercel serverless function: /api/admin-question-bank (admin only)
// Bulk question-bank import: CSV validation + duplicate check + insert/upsert
// into question_bank. The admin UI preview runs the same shared validation
// (modules/question-bank/csv.ts); this route re-validates server-side and
// additionally checks duplicates against rows already in the database
// (by external_id AND by normalized question text).
import sql from '../lib/db';
import { authConfigured, authNotConfigured, requireUser, unauthorized } from '../lib/auth';
import { validateQuestionCsv, questionKey } from '../modules/question-bank/csv';
import { SYLLABUS, STANDARDS_MIX_TARGET } from '../data/syllabus';

export const config = { runtime: 'edge' };

const MAX_CSV_BYTES = 2_000_000;
const MAX_ROWS = 1000;

async function questionHash(key: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** GET: bank counts per subject/status vs the 150-per-subject target. */
export async function GET(request: Request) {
  if (!authConfigured()) return authNotConfigured();
  const admin = await requireUser(request, ['admin']);
  if (!admin) return unauthorized('Admin sign-in required');
  try {
    const counts = await sql`
      SELECT subject, status, standards, COUNT(*)::int AS n
      FROM question_bank GROUP BY subject, status, standards
      ORDER BY subject, status, standards`;
    return Response.json({
      counts,
      targets: SYLLABUS.map((s) => ({ subject: s.subject, code: s.code, target: s.targetQuestions })),
      standardsMixTarget: STANDARDS_MIX_TARGET,
    });
  } catch {
    return Response.json(
      { error: 'Question bank table not available yet — run the updated schema.sql in Neon first.' },
      { status: 503 },
    );
  }
}

/**
 * POST { csv, mode: 'validate' | 'import', onDuplicate: 'skip' | 'update', filename? }
 * validate = report only. import = insert new rows; rows whose id or question
 * text already exists are skipped (default) or updated in place ('update').
 */
export async function POST(request: Request) {
  if (!authConfigured()) return authNotConfigured();
  const admin = await requireUser(request, ['admin']);
  if (!admin) return unauthorized('Admin sign-in required');

  let body: any;
  try { body = await request.json(); } catch {
    return Response.json({ error: 'Invalid request' }, { status: 400 });
  }
  const csv = typeof body?.csv === 'string' ? body.csv : '';
  const mode = body?.mode === 'import' ? 'import' : 'validate';
  const onDuplicate = body?.onDuplicate === 'update' ? 'update' : 'skip';
  if (!csv) return Response.json({ error: 'csv is required' }, { status: 400 });
  if (new TextEncoder().encode(csv).length > MAX_CSV_BYTES)
    return Response.json({ error: 'CSV too large (max 2 MB per upload). Split it into smaller batches.' }, { status: 413 });

  const result = validateQuestionCsv(csv);
  if (result.totalDataRows > MAX_ROWS)
    return Response.json({ error: `Too many rows (${result.totalDataRows}); max ${MAX_ROWS} per upload.` }, { status: 413 });

  // Duplicate check against the existing bank (id + normalized question text).
  let existingById = new Map<string, string>();       // external_id -> questionKey
  let existingByQuestion = new Map<string, string>(); // questionKey -> external_id
  try {
    const existing = await sql`SELECT external_id, question FROM question_bank`;
    for (const r of existing) {
      const key = questionKey(r.question || '');
      if (r.external_id) existingById.set(r.external_id, key);
      if (key) existingByQuestion.set(key, r.external_id || '(no id)');
    }
  } catch {
    return Response.json(
      { error: 'Question bank table not available yet — run the updated schema.sql in Neon first.' },
      { status: 503 },
    );
  }

  const duplicatesInDb: { line: number; id: string; message: string }[] = [];
  const importable = result.rows.filter((row) => {
    const sameId = existingById.has(row.id);
    const sameQuestionOwner = existingByQuestion.get(row.questionKey);
    const sameQuestionOtherId = sameQuestionOwner && sameQuestionOwner !== row.id;
    if (sameQuestionOtherId) {
      duplicatesInDb.push({ line: row.line, id: row.id,
        message: `Question text already in bank as ${sameQuestionOwner} — skipped to avoid repetition.` });
      return false;
    }
    if (sameId && onDuplicate === 'skip') {
      duplicatesInDb.push({ line: row.line, id: row.id, message: 'id already in bank — skipped (choose "update" to overwrite).' });
      return false;
    }
    if (sameId) duplicatesInDb.push({ line: row.line, id: row.id, message: 'id already in bank — will be updated.' });
    return true;
  });

  const report = {
    mode, onDuplicate,
    totalDataRows: result.totalDataRows,
    validRows: result.rows.length,
    importableRows: importable.length,
    errors: result.errors, warnings: result.warnings,
    duplicatesInFile: result.duplicatesInFile, duplicatesInDb,
    inserted: 0, updated: 0,
  };
  if (mode === 'validate') return Response.json(report);

  for (const row of importable) {
    const hash = await questionHash(row.questionKey);
    const metadata = JSON.stringify({ question_hash: hash, standards: row.standards, import_source: body?.filename || 'admin-csv-upload' });
    const options = JSON.stringify(row.options);
    if (existingById.has(row.id)) {
      await sql`
        UPDATE question_bank SET exam_id = ${row.examId}, subject = ${row.subject},
          topic = ${row.topic}, difficulty = ${row.difficulty}, standards = ${row.standards},
          question = ${row.question},
          options = ${options}::jsonb, correct_answer = ${row.correctAnswer},
          explanation = ${row.explanation || null}, reference = ${row.reference || null},
          status = ${row.status}, metadata = ${metadata}::jsonb
        WHERE external_id = ${row.id}`;
      report.updated++;
    } else {
      await sql`
        INSERT INTO question_bank
          (external_id, exam_id, subject, topic, difficulty, standards, question, options,
           correct_answer, explanation, reference, status, metadata)
        VALUES (${row.id}, ${row.examId}, ${row.subject}, ${row.topic}, ${row.difficulty},
          ${row.standards},
          ${row.question}, ${options}::jsonb, ${row.correctAnswer},
          ${row.explanation || null}, ${row.reference || null}, ${row.status}, ${metadata}::jsonb)`;
      report.inserted++;
    }
  }

  // Audit trail (best-effort; never fail the import because of it).
  try {
    await sql`
      INSERT INTO audit_log (actor_user_id, action, entity, detail)
      VALUES (${admin.id}, 'question_bank_import', 'question_bank',
        ${JSON.stringify({ filename: body?.filename || null, inserted: report.inserted,
          updated: report.updated, errors: report.errors.length,
          duplicatesInDb: duplicatesInDb.length })}::jsonb)`;
  } catch { /* audit_log may not exist pre-schema */ }

  return Response.json(report);
}
