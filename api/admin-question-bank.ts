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
import { ensureSharedSubjectsColumn } from '../lib/questionBank';

export const config = { runtime: 'edge' };

const MAX_CSV_BYTES = 2_000_000;
const MAX_ROWS = 1000;

async function questionHash(key: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

const REVIEW_STATUSES = ['draft', 'review', 'approved', 'retired'];

/**
 * GET (default): bank counts per subject/status vs the 150-per-subject target.
 * GET ?view=list&subject=Mix%20Design&status=non-approved&limit=200&offset=0
 *   -> question rows for admin review (status may be a real status,
 *      'non-approved' = draft+review, or 'all').
 */
export async function GET(request: Request) {
  if (!authConfigured()) return authNotConfigured();
  const admin = await requireUser(request, ['admin']);
  if (!admin) return unauthorized('Admin sign-in required');
  const params = new URL(request.url).searchParams;
  try { await ensureSharedSubjectsColumn(); } catch { /* reported below */ }
  if (params.get('view') === 'list') {
    const subject = (params.get('subject') || '').trim();
    const status = (params.get('status') || 'non-approved').trim();
    if (status !== 'all' && status !== 'non-approved' && !REVIEW_STATUSES.includes(status))
      return Response.json({ error: 'Invalid status filter' }, { status: 400 });
    const limit = Math.min(500, Math.max(1, Number(params.get('limit')) || 200));
    const offset = Math.max(0, Number(params.get('offset')) || 0);
    const where: string[] = [];
    const args: unknown[] = [];
    if (subject) { args.push(subject); where.push(`subject = $${args.length}`); }
    if (status === 'non-approved') where.push(`status IN ('draft','review')`);
    else if (status !== 'all') { args.push(status); where.push(`status = $${args.length}`); }
    const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
    try {
      const totalRows = await sql.query(
        `SELECT COUNT(*)::int AS n FROM question_bank ${clause}`, args);
      const rows = await sql.query(
        `SELECT id, external_id, subject, shared_subjects, topic, difficulty, standards, question,
                options, correct_answer, explanation, reference, status,
                created_at, updated_at
           FROM question_bank ${clause}
          ORDER BY subject, external_id NULLS LAST, created_at
          LIMIT $${args.length + 1} OFFSET $${args.length + 2}`,
        [...args, limit, offset]);
      return Response.json({
        total: totalRows[0]?.n ?? 0, limit, offset,
        questions: rows.map((r: any) => ({
          id: r.id, externalId: r.external_id, subject: r.subject, sharedSubjects: r.shared_subjects || [], topic: r.topic,
          difficulty: r.difficulty, standards: r.standards, question: r.question,
          options: Array.isArray(r.options) ? r.options : [],
          correctAnswer: r.correct_answer, explanation: r.explanation,
          reference: r.reference, status: r.status,
          createdAt: r.created_at, updatedAt: r.updated_at,
        })),
      });
    } catch {
      return Response.json(
        { error: 'Question bank table not available yet — run the updated schema.sql in Neon first.' },
        { status: 503 });
    }
  }
  try {
    const counts = await sql`
      SELECT subject, status, standards, COUNT(*)::int AS n
      FROM question_bank GROUP BY subject, status, standards
      ORDER BY subject, status, standards`;
    // Standards split counts APPROVED rows only — draft/review rows are
    // not servable, so including them would overstate each track's pool.
    const approvedStandardsCounts = counts.filter(
      (c: any) => c.status === 'approved');
    const coverage = await sql`
      SELECT s.subject,
        COUNT(q.id) FILTER (WHERE q.subject = s.subject)::int AS primary_approved,
        COUNT(q.id) FILTER (WHERE q.subject <> s.subject)::int AS shared_approved,
        COUNT(q.id)::int AS total_approved
      FROM unnest(${SYLLABUS.map((s) => s.subject)}::text[]) AS s(subject)
      LEFT JOIN question_bank q ON q.status = 'approved'
        AND (q.subject = s.subject OR s.subject = ANY(q.shared_subjects))
      GROUP BY s.subject ORDER BY s.subject`;
    return Response.json({
      counts, coverage,
      approvedStandardsCounts,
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

  try { await ensureSharedSubjectsColumn(); } catch { return Response.json({ error: 'Question bank table not available yet.' }, { status: 503 }); }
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
          status = ${row.status}, shared_subjects = ${row.sharedSubjects}::text[], metadata = ${metadata}::jsonb
        WHERE external_id = ${row.id}`;
      report.updated++;
    } else {
      await sql`
        INSERT INTO question_bank
          (external_id, exam_id, subject, shared_subjects, topic, difficulty, standards, question, options,
           correct_answer, explanation, reference, status, metadata)
        VALUES (${row.id}, ${row.examId}, ${row.subject}, ${row.sharedSubjects}::text[], ${row.topic}, ${row.difficulty},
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

/**
 * PUT — admin question review status changes only (never edits content,
 * never overwrites rows):
 *   { action: 'set-status', ids: [external_id or uuid, ...],
 *     status: 'approved' | 'draft' }
 *   { action: 'approve-all-non-approved', subject: 'Mix Design' }
 *     approves every draft/review row in that subject (retired rows are
 *     left alone). This is how pre-existing rows (e.g. CS-MD-0006..0050)
 *     are activated safely in place.
 */
export async function PUT(request: Request) {
  if (!authConfigured()) return authNotConfigured();
  const admin = await requireUser(request, ['admin']);
  if (!admin) return unauthorized('Admin sign-in required');
  let body: any;
  try { body = await request.json(); } catch {
    return Response.json({ error: 'Invalid request' }, { status: 400 });
  }
  try {
    let updated: any[] = [];
    if (body?.action === 'approve-all-non-approved') {
      const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
      if (!subject) return Response.json({ error: 'subject is required' }, { status: 400 });
      updated = await sql`
        UPDATE question_bank SET status = 'approved'
         WHERE subject = ${subject} AND status IN ('draft', 'review')
        RETURNING external_id, status`;
    } else if (body?.action === 'set-status') {
      const status = body.status === 'approved' ? 'approved'
        : body.status === 'draft' ? 'draft' : null;
      const ids = Array.isArray(body.ids)
        ? body.ids.filter((x: any) => typeof x === 'string' && x.trim()).slice(0, 500)
        : [];
      if (!status || ids.length === 0)
        return Response.json({ error: 'ids and status (approved|draft) are required' }, { status: 400 });
      updated = await sql.query(
        `UPDATE question_bank SET status = $1
          WHERE external_id = ANY($2::text[]) OR id::text = ANY($2::text[])
          RETURNING external_id, status`,
        [status, ids]);
    } else {
      return Response.json({ error: 'Unknown action' }, { status: 400 });
    }
    try {
      await sql`
        INSERT INTO audit_log (actor_user_id, action, entity, detail)
        VALUES (${admin.id}, 'question_bank_review', 'question_bank',
          ${JSON.stringify({ action: body.action, subject: body.subject || null,
            updated: updated.length,
            ids: updated.map((r: any) => r.external_id).filter(Boolean).slice(0, 100) })}::jsonb)`;
    } catch { /* audit_log may not exist pre-schema */ }
    return Response.json({ updated: updated.length, rows: updated });
  } catch {
    return Response.json(
      { error: 'Could not update question status — run the updated schema.sql in Neon first.' },
      { status: 503 });
  }
}
