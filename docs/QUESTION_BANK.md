# Question bank — syllabus, AI prompt, bulk upload

Goal: **150 approved questions per subject, 1,200 total**, no repetition.

## Pieces

- **Syllabus** — `data/syllabus.ts` is the single source of truth: 8 subjects,
  10 topics each with subtopics and per-topic question targets summing to
  150, plus a difficulty mix. Edit there only; the admin UI, prompt
  generator and CSV validation all read it.
- **Prompt generator** — Admin panel → "Question bank" → pick subject/topic,
  standards scope, count and first ID number → **Generate prompt → Copy prompt**. The prompt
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

## CSV format (16 columns, last optional)

`id,exam_id,subject,topic,difficulty,standards,question,option_a,option_b,option_c,option_d,correct_answer,explanation,reference,status,shared_subjects`

Legacy 14-column files (no `standards`) still import, defaulting to `both`
with a warning.

- `id` = `CS-<code>-<number>` (MD/CT/RM/PP/DM/MT/IN/SQ), stable across
  re-imports so updates overwrite instead of duplicating.
- `correct_answer` = 0-3 (A-D accepted and converted, with a warning).
- `topic` should copy a syllabus topic title exactly (warning otherwise).
- `status`: AI output = `draft`. Only `approved` rows may be served to
  students; review drafts (correctness, explanation, reference) first.
- `standards`: `indian` (IS-specific) / `international` (BS EN/ASTM/ISO-
  specific) / `both` (common — same answer under both, served to all).
  Tag balance per subject inside the 150: ~60 both + ~45 indian +
  ~45 international.

## Standards tracks (residence vs nationality)

Profile asks residence country AND nationality/origin separately
(`data/standards.ts`): a UAE resident may be Indian, Pakistani or Filipino.
The system suggests a track and the candidate confirms it (profile save or
exam start) — never forced, never by IP. Indian origin: Indian /
International / Both offered, suggested Both in India and International
abroad. Pakistani/Filipino/Gulf/other: International suggested, local
standards later as modules, Indian not pushed. Filtering: Indian track
gets `indian`+`both`, International gets `international`+`both`, Both gets
everything. `/api/questions` serves approved bank rows for the track when
a full paper exists, else track-scoped Gemini with a per-track cache.
Results and certificates snapshot the track taken.

## Suggested production rhythm

40 questions/day (5 per subject, rotating topics) reaches 1,200 in ~30 days
with every subject usable early for a pilot. Generate in batches of 25 per
topic, check the duplicate report, import, then review/approve in batches.

- `shared_subjects` (optional): pipe-separated other subjects this question
  may also serve, e.g. `Site QC|Ready-Mix QC`. Serving = primary OR shared,
  deduped. Papers serve the configured 20 when coverage allows; shortfalls
  are reported (configured/available/served), never silent.
