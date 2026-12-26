// Prompt generator: builds a ready-to-paste prompt (syllabus included) that
// Manoj can give to any AI tool to bulk-generate questions in the exact CSV
// format the bulk upload accepts. Generated rows land as status=draft and
// must be reviewed/approved before they are ever served to students.
import { SyllabusSubject } from '../../data/syllabus';
import { CSV_HEADER } from './csv';

export interface PromptOptions {
  subject: SyllabusSubject;
  topicTitle?: string;      // omit = whole subject, spread across topics
  count: number;
  startNumber: number;      // first id number, e.g. 1 -> CS-MD-0001
  avoidQuestions?: string;  // existing question texts, one per line
}

export function buildQuestionPrompt(opts: PromptOptions): string {
  const { subject, topicTitle, count, startNumber } = opts;
  const topics = topicTitle
    ? subject.topics.filter((t) => t.title === topicTitle)
    : subject.topics;
  const syllabusText = topics
    .map((t) => `- ${t.title} (target ${t.targetQuestions} questions in the full bank)\n  Subtopics: ${t.subtopics.join('; ')}`)
    .join('\n');
  const { easy, medium, hard } = subject.difficultyMix;
  const avoid = (opts.avoidQuestions || '').trim();

  return `You are an expert concrete QA/QC examiner writing multiple-choice questions for "Concrete Sampoorna", a training/certification portal for concrete technologists and QA/QC engineers (ready-mix, precast, site QC; Gulf/Middle East practice, BS EN / ASTM / ISO context).

TASK: Write exactly ${count} NEW multiple-choice questions for the subject "${subject.subject}"${topicTitle ? `, topic "${topicTitle}"` : ', spread across the syllabus topics below in proportion to their targets'}.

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
- question: one clear, self-contained question. Scenario/calculation questions are welcome; check every calculation twice. No answer hints in the wording.
- option_a..option_d: exactly 4 options, only ONE correct. Distractors must be plausible mistakes a real engineer might make — no jokes, no "All of the above", no "None of the above". Keep units in options when the question asks for a value. Vary the correct position across A/B/C/D roughly evenly.
- correct_answer: number 0-3 (0=A, 1=B, 2=C, 3=D). NOT a letter.
- explanation: 1-2 sentences why the correct answer is correct.
- reference: the standard/code/practice the answer rests on (e.g. "BS EN 206", "BS EN 12390", "ISO 9001:2015 clause 10.2"). Cite the document only — do NOT copy text from any standard.
- status: draft for every row.
- Quote any field containing a comma with double quotes; escape inner quotes by doubling them. UTF-8 plain text, no markdown inside fields.

QUALITY RULES:
- No repeated or near-duplicate questions, and no two questions testing the exact same fact in different words.
- Facts, limits and formulas must be correct for Gulf concrete practice; if unsure of a numeric limit, write the question so it does not depend on that limit.
- Mix question styles: concept, scenario/what-would-you-do, calculation, defect-cause, acceptance/rejection decision.
${avoid ? `\nDO NOT repeat or rephrase any of these existing questions:\n${avoid}\n` : ''}
Return ONLY the CSV (header + ${count} rows) in a single code block.`;
}
