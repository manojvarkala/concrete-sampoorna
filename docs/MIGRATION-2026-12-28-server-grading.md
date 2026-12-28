# Migration — server-side grading + rate limiting (2026-12-28)

Run this SQL once in Neon (Vercel → Storage → Neon → Query) **before**
deploying the matching code. Additive and safe to re-run; the same
statements are appended to `schema.sql`.

```sql
CREATE TABLE IF NOT EXISTS exam_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    exam_id UUID NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
    attempt_type VARCHAR(20) NOT NULL CHECK (attempt_type IN ('practice','paid')),
    standards_track VARCHAR(20) NOT NULL DEFAULT 'both'
        CHECK (standards_track IN ('indian','international','both')),
    status VARCHAR(20) NOT NULL DEFAULT 'active'
        CHECK (status IN ('active','submitted','expired')),
    result_id UUID REFERENCES exam_results(id) ON DELETE SET NULL,
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL,
    submitted_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS exam_sessions_user_idx
    ON exam_sessions (user_id, exam_id, attempt_type, status);
CREATE TABLE IF NOT EXISTS exam_session_questions (
    session_id UUID NOT NULL REFERENCES exam_sessions(id) ON DELETE CASCADE,
    position INT NOT NULL,
    question_id TEXT NOT NULL REFERENCES question_bank(id) ON DELETE CASCADE,
    option_order JSONB NOT NULL,
    PRIMARY KEY (session_id, position),
    UNIQUE (session_id, question_id)
);
ALTER TABLE exam_results ADD COLUMN IF NOT EXISTS session_id UUID
    REFERENCES exam_sessions(id) ON DELETE SET NULL;
CREATE UNIQUE INDEX IF NOT EXISTS exam_results_session_unique
    ON exam_results (session_id) WHERE session_id IS NOT NULL;
ALTER TABLE exam_results ADD COLUMN IF NOT EXISTS grading_source VARCHAR(20)
    NOT NULL DEFAULT 'legacy-client'
    CHECK (grading_source IN ('server','legacy-client'));
CREATE TABLE IF NOT EXISTS rate_limit_buckets (
    bucket_key VARCHAR(64) NOT NULL,
    window_start TIMESTAMPTZ NOT NULL,
    hit_count INT NOT NULL DEFAULT 0,
    PRIMARY KEY (bucket_key, window_start)
);
CREATE INDEX IF NOT EXISTS rate_limit_buckets_window_idx
    ON rate_limit_buckets (window_start);
```

## Behaviour changes shipped with this migration

- Exam papers contain **no correct answers/explanations**. Start creates
  a server session (question IDs + shuffled option order stored);
  submit is graded server-side. Starting consumes the attempt;
  resuming an active session does not. Sessions expire at
  duration + 5 minutes.
- `POST /api/results` (client-reported score) returns **410**.
- Certificates require `grading_source='server'` + a session; legacy
  client-graded paid results can no longer earn certificates.
- Practice submit returns a per-question review; paid submit returns
  score only (bank-harvest protection).
- Rate limits (fixed window, hashed keys): login 20/IP + 10/email per
  15 min; register/bootstrap 5/IP + 3/email per hour; certificate
  verify 20/IP/hour; exam start 30/user + 90/IP/hour; submit
  60/user/hour; question preview 30/user/hour. There is **no Gemini
  generation endpoint** in the code today (question generation is the
  admin prompt generator + CSV import), so exam-start/question-fetch
  limits cover the generation-cost surface; add a limit in the same
  helper if a Gemini endpoint is ever wired.
- Expired login lock no longer re-locks on the next single failure.
- Admin role/disabled changes, question approvals/imports and
  certificate issuance write `audit_log` rows.

## Live test checklist (after migration + deploy)

1. Practice: start exam → DevTools network: session response has no
   `correctAnswer`/`explanation` → submit → score + review shown,
   explanations present.
2. Refresh mid-exam, start again same exam/type → resumed session,
   attempt count unchanged.
3. Paid (premium/admin): pass → certificate issues, verify page finds
   it; submit response has no review/correct answers.
4. Forgery: `POST /api/results` with a fake 100% → 410. Certificate
   POST with a legacy resultId → 403.
5. Double-submit same session → same result, one history row.
6. Limits: 11th login failure for one email in 15 min → 429;
   21st certificate verify from one IP in an hour → 429.
7. Admin: change a test user's role → `audit_log` row
   `admin_user_update`; approve a question → `question_bank_review`.
8. Header shows square CS emblem; favicon is square; home/login keep
   the wide wordmark.
