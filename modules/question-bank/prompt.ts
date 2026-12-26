// Prompt generator: builds a ready-to-paste prompt (syllabus included) that
// Manoj can give to any AI tool to bulk-generate questions in the exact CSV
// format the bulk upload accepts. Generated rows land as status=draft and
// must be reviewed/approved before they are ever served to students.
import { SyllabusSubject } from '../../data/syllabus';
import { CSV_HEADER } from './csv';
import { StandardsTrack, standardsPromptGuidance } from '../../data/standards';

export interface PromptOptions {
  subject: SyllabusSubject;
  topicTitle?: string;      // omit = whole subject, spread across topics
  count: number;
  startNumber: number;      // first id number, e.g. 1 -> CS-MD-0001
  avoidQuestions?: string;  // existing question texts, one per line
  /** Generation scope: indian | international | both (mixed, tagged). */
  standards?: StandardsTrack;
}

export function buildQuestionPrompt(opts: PromptOptions): string {
  const { subject, topicTitle, count, startNumber } = opts;
  const standards: StandardsTrack = opts.standards ?? 'both';
  const topics = topicTitle
    ? subject.topics.filter((t) => t.title === topicTitle)
    : subject.topics;
  const syllabusText = topics
    .map((t) => `- ${t.title} (target ${t.targetQuestions} questions in the full bank)\n  Subtopics: ${t.subtopics.join('; ')}`)
    .join('\n');
  const { easy, medium, hard } = subject.difficultyMix;
  const avoid = (opts.avoidQuestions || '').trim();

  return `You are an expert concrete QA/QC examiner writing multiple-choice questions for "Concrete Sampoorna", a training/certification portal for concrete technologists and QA/QC engineers (ready-mix, precast, site QC). Candidates choose a standards track — Indian (IS), International (BS EN / ASTM / ISO), or Both — so every question must be tagged for the system its answer rests on.

TASK: Write exactly ${count} NEW multiple-choice questions for the subject "${subject.subject}"${topicTitle ? `, topic "${topicTitle}"` : ', spread across the syllabus topics below in proportion to their targets'}.

${standardsPromptGuidance(standards)}

SYLLABUS (stay strictly inside this scope):
${syllabusText}

OUTPUT FORMAT — CSV only, no explanations outside the CSV:
- First line exactly: ${CSV_HEADER.join(',')}
- One question per row, ${count} rows.
- id: CS-${subject.code}-${String(startNumber).padStart(4, '0')}, CS-${subject.code}-${String(startNumber + 1).padStart(4, '0')}, ... increasing by 1, no gaps.
- exam_id: ${subject.examId} for every row.
- subject: ${subject.subject} for every row.
- topic: copy the syllabus topic title EXACTLY as written above.
- difficulty: easy/medium/hard, roughly ${easy}% easy, ${medium}% medium, ${hard}% hard.
- standards: exactly one of indian / international / both per the STANDARDS SCOPE above (both = same answer under IS and BS EN/ASTM/ISO).
- question: one clear, self-contained question. Scenario/calculation questions are welcome; check every calculation twice. No answer hints in the wording.
- option_a..option_d: exactly 4 options, only ONE correct. Distractors must be plausible mistakes a real engineer might make — no jokes, no "All of the above", no "None of the above". Keep units in options when the question asks for a value. Vary the correct position across A/B/C/D roughly evenly.
- correct_answer: number 0-3 (0=A, 1=B, 2=C, 3=D). NOT a letter.
- explanation: 1-2 sentences why the correct answer is correct.
- reference: the standard/code/practice the answer rests on, matching the standards tag (indian: e.g. "IS 456", "IS 10262", "IS 516"; international: e.g. "BS EN 206", "ASTM C39", "ISO 9001:2015 clause 10.2"; both: cite both systems or the shared practice). Cite the document only — do NOT copy text from any standard.
- status: draft for every row.
- Quote any field containing a comma with double quotes; escape inner quotes by doubling them. UTF-8 plain text, no markdown inside fields.

QUALITY RULES:
- No repeated or near-duplicate questions, and no two questions testing the exact same fact in different words.
- Facts, limits and formulas must be correct for the tagged standards system; if IS and International limits differ, the question must name its system. If unsure of a numeric limit, write the question so it does not depend on that limit.
- Mix question styles: concept, scenario/what-would-you-do, calculation, defect-cause, acceptance/rejection decision.
${avoid ? `\nDO NOT repeat or rephrase any of these existing questions:\n${avoid}\n` : ''}
Return ONLY the CSV (header + ${count} rows) in a single code block.`;
}
