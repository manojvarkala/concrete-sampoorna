// Shared bulk-import logic for the question bank. Pure (no DB, no DOM) so the
// admin UI preview and /api/admin-question-bank run the SAME validation —
// what the admin sees in preview is what the server enforces on import.
import { SYLLABUS, syllabusSubject } from '../../data/syllabus';
import { normalizeStandardsTrack, QuestionStandards } from '../../data/standards';

export const CSV_HEADER = [
  'id', 'exam_id', 'subject', 'topic', 'difficulty', 'standards', 'question',
  'option_a', 'option_b', 'option_c', 'option_d', 'correct_answer',
  'explanation', 'reference', 'status', 'shared_subjects',
] as const;
// Pre-standards-track files (14 columns) still import: standards defaults
// to 'both' with a warning, so existing Sheet exports are not broken.
const LEGACY_OPTIONAL = ['standards', 'shared_subjects']; // shared_subjects: optional, pipe-separated subject names

export interface QuestionRow {
  line: number; // 1-based CSV line (header = 1)
  id: string; examId: string; subject: string; topic: string;
  difficulty: 'easy' | 'medium' | 'hard';
  standards: QuestionStandards;
  question: string; options: string[]; correctAnswer: number;
  explanation: string; reference: string;
  status: 'draft' | 'review' | 'approved' | 'retired';
  sharedSubjects: string[];
  questionKey: string; // normalized question text, for duplicate detection
}

export interface RowIssue { line: number; id?: string; message: string }
export interface ValidationResult {
  rows: QuestionRow[];          // rows with no errors
  errors: RowIssue[];
  warnings: RowIssue[];
  duplicatesInFile: RowIssue[]; // repeated id or repeated question inside the file
  totalDataRows: number;
}

/** Normalized identity of a question: case/punctuation/space-insensitive. */
export const questionKey = (q: string) =>
  q.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/** Minimal RFC-4180 CSV parser (quotes, escaped quotes, CRLF, BOM). */
export function parseCsv(text: string): string[][] {
  const src = text.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [], field = '', inQuotes = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (inQuotes) {
      if (c === '"') {
        if (src[i + 1] === '"') { field += '"'; i++; } else inQuotes = false;
      } else field += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && src[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.some((f) => f.trim() !== '')) rows.push(row);
      row = [];
    } else field += c;
  }
  row.push(field);
  if (row.some((f) => f.trim() !== '')) rows.push(row);
  return rows;
}

const DIFFICULTIES = ['easy', 'medium', 'hard'];
const STATUSES = ['draft', 'review', 'approved', 'retired'];

export function validateQuestionCsv(text: string): ValidationResult {
  const errors: RowIssue[] = [], warnings: RowIssue[] = [], duplicatesInFile: RowIssue[] = [];
  const parsed = parseCsv(text);
  if (!parsed.length)
    return { rows: [], errors: [{ line: 1, message: 'CSV is empty.' }], warnings, duplicatesInFile, totalDataRows: 0 };

  const header = parsed[0].map((h) => h.trim().toLowerCase());
  const col = new Map(header.map((h, i) => [h, i]));
  const missing = CSV_HEADER.filter((h) => !col.has(h) && !LEGACY_OPTIONAL.includes(h));
  if (missing.length)
    return { rows: [], errors: [{ line: 1, message: `Missing column(s): ${missing.join(', ')}. Header must be: ${CSV_HEADER.join(',')}` }],
      warnings, duplicatesInFile, totalDataRows: Math.max(0, parsed.length - 1) };
  const get = (r: string[], name: string) =>
    col.has(name) ? (r[col.get(name)!] ?? '').trim() : '';
  if (!col.has('standards'))
    warnings.push({ line: 1, message: "No 'standards' column (legacy 14-column file) — every row defaults to standards=both. Add the column to tag Indian/International questions." });

  const rows: QuestionRow[] = [];
  const seenIds = new Map<string, number>(), seenQuestions = new Map<string, number>();

  parsed.slice(1).forEach((r, idx) => {
    const line = idx + 2;
    const rowErrors: string[] = [];
    let id = get(r, 'id');
    const subjectRaw = get(r, 'subject');
    const syllabus = syllabusSubject(subjectRaw);
    const subject = syllabus?.subject ?? subjectRaw;
    let examId = get(r, 'exam_id');
    const topic = get(r, 'topic');
    const difficulty = get(r, 'difficulty').toLowerCase();
    const standardsRaw = get(r, 'standards');
    const standards = normalizeStandardsTrack(standardsRaw);
    const question = get(r, 'question');
    const options = ['option_a', 'option_b', 'option_c', 'option_d'].map((c) => get(r, c));
    const correctRaw = get(r, 'correct_answer');
    const explanation = get(r, 'explanation');
    const reference = get(r, 'reference');
    const status = (get(r, 'status').toLowerCase() || 'draft');
    const sharedSubjects: string[] = [];
    for (const name of get(r, 'shared_subjects').split('|').map((x) => x.trim()).filter(Boolean)) {
      const shared = syllabusSubject(name);
      if (!shared) rowErrors.push(`shared_subjects: unknown subject "${name}".`);
      else if (shared.subject === subject) warnings.push({ line, id, message: 'shared_subjects repeats the primary subject — ignored.' });
      else if (!sharedSubjects.includes(shared.subject)) sharedSubjects.push(shared.subject);
    }

    if (!syllabus) rowErrors.push(`Unknown subject "${subjectRaw}". Use one of: ${SYLLABUS.map((s) => s.subject).join(' | ')}`);
    if (syllabus && !examId) { examId = syllabus.examId; warnings.push({ line, id, message: 'exam_id was blank — filled from subject.' }); }
    if (syllabus && examId && examId !== syllabus.examId)
      rowErrors.push(`exam_id does not match subject "${subject}" (expected ${syllabus.examId}).`);
    if (!id && syllabus) {
      id = `CS-${syllabus.code}-${String(line).padStart(4, '0')}`;
      warnings.push({ line, message: `id was blank — generated ${id}. Prefer stable ids so re-imports update instead of duplicating.` });
    }
    if (id && !/^CS-[A-Z]{2}-\d{4,}$/.test(id)) warnings.push({ line, id, message: 'id does not follow CS-<code>-<number> pattern.' });
    if (syllabus && id && !id.startsWith(`CS-${syllabus.code}-`))
      warnings.push({ line, id, message: `id prefix should be CS-${syllabus.code}- for ${subject}.` });
    if (!topic) rowErrors.push('topic is required (use a syllabus topic title).');
    else if (syllabus && !syllabus.topics.some((tp) =>
      tp.title.toLowerCase() === topic.toLowerCase() ||
      tp.subtopics.some((st) => st.toLowerCase() === topic.toLowerCase())))
      warnings.push({ line, id, message: `topic "${topic}" is not a syllabus topic for ${subject} — check spelling or it will not count toward topic targets.` });
    if (!DIFFICULTIES.includes(difficulty)) rowErrors.push(`difficulty must be easy/medium/hard, got "${difficulty}".`);
    if (standardsRaw && !standards)
      rowErrors.push(`standards must be indian/international/both, got "${standardsRaw}".`);
    if (!standardsRaw && col.has('standards'))
      warnings.push({ line, id, message: 'standards was blank — defaulted to both (common). Tag indian/international if the answer is system-specific.' });
    if (standardsRaw && standards && standardsRaw.toLowerCase() !== standards)
      warnings.push({ line, id, message: `standards "${standardsRaw}" normalized to "${standards}".` });
    if (question.length < 15) rowErrors.push('question is missing or too short (<15 characters).');
    options.forEach((o, i) => { if (!o) rowErrors.push(`option_${'abcd'[i]} is empty.`); });
    const normOptions = options.map(questionKey);
    if (new Set(normOptions).size !== 4) rowErrors.push('options must all be different.');
    let correctAnswer = -1;
    if (/^[0-3]$/.test(correctRaw)) correctAnswer = Number(correctRaw);
    else if (/^[a-dA-D]$/.test(correctRaw)) {
      correctAnswer = correctRaw.toLowerCase().charCodeAt(0) - 97;
      warnings.push({ line, id, message: `correct_answer "${correctRaw}" converted to ${correctAnswer} (engine uses 0-3).` });
    } else rowErrors.push(`correct_answer must be 0-3 (or A-D), got "${correctRaw}".`);
    if (!explanation) warnings.push({ line, id, message: 'explanation is empty — needed for review and post-exam feedback.' });
    if (!reference) warnings.push({ line, id, message: 'reference is empty — cite the standard/practice the answer rests on.' });
    if (!STATUSES.includes(status)) rowErrors.push(`status must be draft/review/approved/retired, got "${status}".`);

    // Duplicate detection inside the file (by id and by question text).
    if (id && seenIds.has(id)) duplicatesInFile.push({ line, id, message: `Duplicate id — first seen on line ${seenIds.get(id)}.` });
    else if (id) seenIds.set(id, line);
    const key = questionKey(question);
    if (key && seenQuestions.has(key))
      duplicatesInFile.push({ line, id, message: `Duplicate question text — first seen on line ${seenQuestions.get(key)}.` });
    else if (key) seenQuestions.set(key, line);

    if (rowErrors.length) {
      rowErrors.forEach((message) => errors.push({ line, id: id || undefined, message }));
      return;
    }
    rows.push({
      line, id, examId, subject, topic,
      difficulty: difficulty as QuestionRow['difficulty'],
      standards: standards ?? 'both',
      question, options, correctAnswer, explanation, reference,
      status: status as QuestionRow['status'], sharedSubjects, questionKey: key,
    });
  });

  // Rows flagged as in-file duplicates are not importable as-is.
  const dupLines = new Set(duplicatesInFile.map((d) => d.line));
  return {
    rows: rows.filter((r) => !dupLines.has(r.line)),
    errors, warnings, duplicatesInFile,
    totalDataRows: parsed.length - 1,
  };
}
