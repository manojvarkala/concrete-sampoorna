# Question bank — syllabus, AI prompt, bulk upload

Goal: **150 approved questions per subject, 1,200 total**, no repetition.

## Pieces

- **Syllabus** — `data/syllabus.ts` is the single source of truth: 8 subjects,
  10 topics each with subtopics and per-topic question targets summing to
  150, plus a difficulty mix. Edit there only; the admin UI, prompt
  generator and CSV validation all read it.
- **Prompt generator** — Admin panel → "Question bank" → pick subject/topic,
  count and first ID number → **Generate prompt → Copy prompt**. The prompt
  embeds the syllabus, the exact CSV format, quality rules and (optionally)
  existing questions to avoid. Paste it into any AI tool; it returns CSV.
- **Bulk upload** — same panel: upload the `.csv` file or paste the CSV.
  Instant preview validates every row and flags duplicates inside the file;
  "Check duplicates against bank" also checks the database without writing;
  "Import" inserts valid rows. Rows whose `id` or normalized question text
  already exists are skipped (or updated in place if that option is chosen).
  A question whose text matches a *different* id is always skipped — that is
  the anti-repetition guard across AI tools/batches.
- **API** — `/api/admin-question-bank` (admin only): `GET` counts per
  subject/status vs target; `POST {csv, mode: validate|import,
  onDuplicate: skip|update, filename}`. Server re-runs the same shared
  validation (`modules/question-bank/csv.ts`) — preview and import cannot
  disagree. Limits: 2 MB / 1,000 rows per upload. Imports are audit-logged.

## CSV format (14 columns)

`id,exam_id,subject,topic,difficulty,question,option_a,option_b,option_c,option_d,correct_answer,explanation,reference,status`

- `id` = `CS-<code>-<number>` (MD/CT/RM/PP/DM/MT/IN/SQ), stable across
  re-imports so updates overwrite instead of duplicating.
- `correct_answer` = 0-3 (A-D accepted and converted, with a warning).
- `topic` should copy a syllabus topic title exactly (warning otherwise).
- `status`: AI output = `draft`. Only `approved` rows may be served to
  students; review drafts (correctness, explanation, reference) first.

## Suggested production rhythm

40 questions/day (5 per subject, rotating topics) reaches 1,200 in ~30 days
with every subject usable early for a pilot. Generate in batches of 25 per
topic, check the duplicate report, import, then review/approve in batches.
