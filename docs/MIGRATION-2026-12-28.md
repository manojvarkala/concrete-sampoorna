# Migration — 2026-12-28 batch (run BEFORE deploy)

Run this SQL once in Neon (Vercel → Storage → Neon → Query), then deploy.
It is additive and safe to re-run; the full `schema.sql` tail contains the
same statements.

```sql
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS social_profiles TEXT;
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS talent_pool_opt_in
    BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS talent_pool_opted_at TIMESTAMPTZ;
CREATE INDEX IF NOT EXISTS user_profiles_talent_pool_idx
    ON user_profiles (talent_pool_opt_in) WHERE talent_pool_opt_in;

UPDATE trainers
   SET qualifications = 'M.Sc. Marine Geology — CUSAT (Cochin University of Science and Technology); M.Phil. Marine Geology — Mangalore University'
 WHERE slug = 'manoj-balakrishnan';
```

Notes:
- `linkedin_url` and `phone` already existed on `user_profiles`.
- Talent-pool consent is a separate opt-in (default FALSE), never bundled
  with registration; unticking in Profile withdraws it.
- No CV upload / job board yet — later modular upgrades.
- Admin question review needs no migration (uses existing `question_bank`).
