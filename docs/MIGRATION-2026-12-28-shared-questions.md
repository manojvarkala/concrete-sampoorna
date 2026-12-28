# Migration 2026-12-28 — shared questions, full 20-question papers

Run in Neon before/with deploy (additive, re-runnable; code also self-heals the column):

```sql
ALTER TABLE question_bank ADD COLUMN IF NOT EXISTS shared_subjects TEXT[] NOT NULL DEFAULT '{}';
CREATE INDEX IF NOT EXISTS question_bank_shared_subjects_idx ON question_bank USING GIN (shared_subjects);
UPDATE exams SET total_questions = 20 WHERE total_questions < 20;
```

- A question serves its primary subject/exam AND every subject in `shared_subjects`.
- CSV import: optional `shared_subjects` column, pipe-separated, e.g. `Site QC|Ready-Mix QC`.
- Serving dedups by question text/id, serves the configured 20 when the
  approved pool (primary+shared, standards-filtered) allows, and reports
  configured/available/served counts — a short paper is shown to the
  candidate, never silently rotated as 5.
