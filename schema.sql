-- Users: real accounts. Admin registers FIRST via /api/auth bootstrap
-- (requires ADMIN_BOOTSTRAP_CODE env secret); only then does public
-- registration open, always as role='free'. Premium/admin are granted
-- by an admin only (/api/admin-users).
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(254) NOT NULL UNIQUE, -- stored lower-cased
    name VARCHAR(100) NOT NULL,
    password_hash TEXT NOT NULL, -- pbkdf2$iterations$salt$hash, never plain text
    role VARCHAR(20) NOT NULL DEFAULT 'free' CHECK (role IN ('free','premium','admin')),
    bootstrap_admin BOOLEAN NOT NULL DEFAULT FALSE,
    disabled BOOLEAN NOT NULL DEFAULT FALSE,
    token_version INT NOT NULL DEFAULT 0, -- bumped on logout/role change to revoke cookies
    failed_logins INT NOT NULL DEFAULT 0,
    locked_until TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
-- Exactly one bootstrap admin can ever be created, even under concurrent setup.
CREATE UNIQUE INDEX IF NOT EXISTS users_single_bootstrap_admin
    ON users ((true)) WHERE bootstrap_admin;

-- Creates the 'exams' table to store configuration for each exam.
CREATE TABLE IF NOT EXISTS exams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    topic TEXT NOT NULL,
    duration INT NOT NULL, -- Duration in minutes
    total_questions INT NOT NULL,
    passing_score INT NOT NULL -- Percentage (e.g., 70)
);

-- Creates the 'questions_cache' table to store generated questions from Gemini.
-- This acts as a cache to avoid re-generating questions on every request.
CREATE TABLE IF NOT EXISTS questions_cache (
    exam_id UUID PRIMARY KEY,
    questions JSONB NOT NULL,
    cached_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    FOREIGN KEY (exam_id) REFERENCES exams(id) ON DELETE CASCADE
);

-- Creates the 'user_attempts' table to track how many times a user has attempted an exam.
-- NOTE: if an older user_attempts table exists with user_id INT (simulated
-- profile ids 1/2/3), drop it once before re-running this file:
--   DROP TABLE user_attempts;
-- Those rows belong to no real account.
CREATE TABLE IF NOT EXISTS user_attempts (
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    exam_id UUID NOT NULL,
    attempt_type VARCHAR(50) NOT NULL, -- 'practice' or 'paid'
    attempt_count INT NOT NULL DEFAULT 0,
    PRIMARY KEY (user_id, exam_id, attempt_type),
    FOREIGN KEY (exam_id) REFERENCES exams(id) ON DELETE CASCADE
);

-- Seed the 'exams' table with the 8 Concrete QA/QC subjects.
-- Fixed UUIDs match data/concreteSubjects.ts. ON CONFLICT DO NOTHING:
-- re-running this file must never overwrite admin edits to an exam.
INSERT INTO exams (id, title, topic, duration, total_questions, passing_score) VALUES
('c1000000-0000-4000-8000-000000000001','Mix Design','Concrete mix design: target mean strength, water-cement ratio, aggregate grading, admixtures, trial mixes and mix adjustments for ready-mix and precast.',30,20,70),
('c1000000-0000-4000-8000-000000000002','Concrete Testing','Concrete testing: slump/flow, cube and cylinder compressive strength, curing, sampling frequency, acceptance criteria and non-conforming results.',30,20,70),
('c1000000-0000-4000-8000-000000000003','Ready-Mix QC','Ready-mix concrete quality control: batching plant calibration, moisture correction, transit mixer control, delivery tickets, site rejection and plant audits.',25,20,70),
('c1000000-0000-4000-8000-000000000004','Precast / Prestressed','Precast and prestressed concrete QA/QC: mould and reinforcement inspection, prestressing, steam curing, demoulding strength, handling, storage and repair of defects.',30,20,70),
('c1000000-0000-4000-8000-000000000005','Durability & Marine','Concrete durability and marine concrete: chloride and sulfate attack, cover, permeability, exposure classes, waterproofing and service-life design in Gulf/coastal conditions.',30,20,70),
('c1000000-0000-4000-8000-000000000006','Materials','Concrete materials: cement types, aggregates, water, chemical and mineral admixtures (fly ash, GGBS, silica fume), material testing and acceptance.',25,20,65),
('c1000000-0000-4000-8000-000000000007','ISO / NCR','ISO 9001 quality management for concrete operations: document control, calibration, internal audit, non-conformance reports (NCR), root-cause analysis and corrective action.',25,20,70),
('c1000000-0000-4000-8000-000000000008','Site QC','Site quality control of concrete: pour planning, placing and compaction, curing on site, formwork checks, cube sampling at site and common site defects and prevention.',25,20,65)
ON CONFLICT (id) DO NOTHING;

-- =====================================================================
-- FUTURE-PROOF MODULES (additive only — safe to re-run, nothing dropped)
-- Added 2026-12-26: user profiles, exam-result history, certificates,
-- payments placeholder (plans/orders/payments/entitlements), courses,
-- question bank, notifications, audit log.
-- Rule for future changes: ADD tables/columns/indexes only. Never rename
-- or drop a column a live module reads; deprecate first, remove later.
-- =====================================================================

-- Shared updated_at trigger for module tables.
CREATE OR REPLACE FUNCTION set_updated_at() RETURNS trigger AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

-- Additive columns on existing tables (existing code ignores them).
ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified_at TIMESTAMPTZ;
ALTER TABLE users ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMPTZ;
ALTER TABLE users ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
ALTER TABLE exams ADD COLUMN IF NOT EXISTS slug VARCHAR(120);
ALTER TABLE exams ADD COLUMN IF NOT EXISTS category VARCHAR(80) NOT NULL DEFAULT 'concrete-qa-qc';
ALTER TABLE exams ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE exams ADD COLUMN IF NOT EXISTS sort_order INT NOT NULL DEFAULT 0;
ALTER TABLE exams ADD COLUMN IF NOT EXISTS metadata JSONB NOT NULL DEFAULT '{}'::jsonb;
CREATE UNIQUE INDEX IF NOT EXISTS exams_slug_unique ON exams (slug) WHERE slug IS NOT NULL;

-- MODULE: profile — one row per user, created lazily on first save.
-- Identity/auth stays in `users`; everything descriptive lives here so
-- profile fields can grow without touching the auth table.
CREATE TABLE IF NOT EXISTS user_profiles (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    phone VARCHAR(32),
    country VARCHAR(80),
    city VARCHAR(80),
    company VARCHAR(160),
    job_title VARCHAR(160),
    qualification VARCHAR(200),
    years_experience INT CHECK (years_experience IS NULL OR years_experience BETWEEN 0 AND 70),
    linkedin_url TEXT,
    avatar_url TEXT,
    locale VARCHAR(16) NOT NULL DEFAULT 'en',
    timezone VARCHAR(64),
    marketing_opt_in BOOLEAN NOT NULL DEFAULT FALSE,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb, -- future fields land here first
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- MODULE: exam-history — every completed attempt, in detail.
-- `user_attempts` (counter/limits) is unchanged; this is the record book
-- behind profile history, analytics and certificate issuance.
CREATE TABLE IF NOT EXISTS exam_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    exam_id UUID NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
    attempt_type VARCHAR(20) NOT NULL CHECK (attempt_type IN ('practice','paid')),
    score NUMERIC(5,2) NOT NULL CHECK (score BETWEEN 0 AND 100),
    total_answered INT NOT NULL DEFAULT 0,
    correct_count INT NOT NULL DEFAULT 0,
    answers JSONB,
    time_taken_seconds INT,
    completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    session_id UUID,
    grading_source VARCHAR(40) NOT NULL DEFAULT 'legacy-client',
    total_questions INT
);
CREATE INDEX IF NOT EXISTS exam_results_user_idx ON exam_results (user_id, completed_at DESC);
CREATE INDEX IF NOT EXISTS exam_results_exam_idx ON exam_results (exam_id, completed_at DESC);

-- MODULE: certificates — issued from a passed exam_results row.
-- Holder/exam names are snapshots: a certificate must read the same even
-- if the profile or exam title changes later. verification_id is the
-- public lookup key printed on the PDF (CS-YYYY-XXXXXX).
CREATE TABLE IF NOT EXISTS certificates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    verification_id VARCHAR(32) NOT NULL UNIQUE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    exam_id UUID REFERENCES exams(id) ON DELETE SET NULL,
    result_id UUID UNIQUE REFERENCES exam_results(id) ON DELETE SET NULL,
    holder_name VARCHAR(100) NOT NULL,
    exam_title VARCHAR(255) NOT NULL,
    score NUMERIC(5,2) NOT NULL,
    grade VARCHAR(40) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'issued' CHECK (status IN ('issued','revoked','expired')),
    pdf_url TEXT,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ,
    revoked_at TIMESTAMPTZ,
    revoke_reason TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS certificates_user_idx ON certificates (user_id, issued_at DESC);

-- MODULE: payments (PLACEHOLDER — no provider wired yet).
-- Flow when a provider (Stripe / Razorpay / PayTabs / Telr …) is chosen:
-- plan -> order (pending) -> provider checkout -> webhook -> payment row
-- -> entitlement granted -> users.role synced to 'premium'.
-- Amounts are integer minor units (fils/paise/cents) + ISO currency.
-- Paid plans ship inactive with NULL price until Manoj sets pricing.
CREATE TABLE IF NOT EXISTS plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(60) NOT NULL UNIQUE,        -- free | premium-monthly | premium-yearly | exam-pass …
    name VARCHAR(120) NOT NULL,
    description TEXT,
    amount_minor INT CHECK (amount_minor IS NULL OR amount_minor >= 0),
    currency VARCHAR(3) NOT NULL DEFAULT 'AED',
    billing_period VARCHAR(20) NOT NULL DEFAULT 'once'
        CHECK (billing_period IN ('once','monthly','yearly')),
    grants_role VARCHAR(20) CHECK (grants_role IS NULL OR grants_role IN ('free','premium','admin')),
    provider_price_id TEXT,                  -- provider-side price/plan id, set at integration
    is_active BOOLEAN NOT NULL DEFAULT FALSE,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
INSERT INTO plans (code, name, description, amount_minor, billing_period, grants_role, is_active) VALUES
('free','Free','Practice exams and sample questions.',0,'once','free',TRUE),
('premium-monthly','Premium Monthly','Certification exams + certificates. Price to be set.',NULL,'monthly','premium',FALSE),
('premium-yearly','Premium Yearly','Certification exams + certificates. Price to be set.',NULL,'yearly','premium',FALSE)
ON CONFLICT (code) DO NOTHING;

CREATE TABLE IF NOT EXISTS orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    plan_id UUID REFERENCES plans(id) ON DELETE SET NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending','paid','failed','cancelled','refunded','expired')),
    amount_minor INT NOT NULL CHECK (amount_minor >= 0),
    currency VARCHAR(3) NOT NULL DEFAULT 'AED',
    provider VARCHAR(40),                    -- stripe | razorpay | paytabs | manual …
    provider_order_id TEXT,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    paid_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS orders_user_idx ON orders (user_id, created_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS orders_provider_unique
    ON orders (provider, provider_order_id) WHERE provider_order_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending','succeeded','failed','refunded','partially_refunded')),
    amount_minor INT NOT NULL CHECK (amount_minor >= 0),
    currency VARCHAR(3) NOT NULL DEFAULT 'AED',
    method VARCHAR(40),                      -- card | upi | wallet | bank | manual
    provider VARCHAR(40),
    provider_payment_id TEXT,
    raw JSONB NOT NULL DEFAULT '{}'::jsonb,  -- provider payload snapshot (no card data, ever)
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS payments_provider_unique
    ON payments (provider, provider_payment_id) WHERE provider_payment_id IS NOT NULL;

-- What a user is entitled to, and why. Source of truth once payments go
-- live; until then admin grants (role change) keep working as today.
CREATE TABLE IF NOT EXISTS entitlements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    code VARCHAR(60) NOT NULL,               -- premium | exam:<exam-id> | course:<course-id>
    source VARCHAR(20) NOT NULL DEFAULT 'admin'
        CHECK (source IN ('admin','payment','coupon','trial','system')),
    order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
    starts_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ,                  -- NULL = no expiry
    revoked_at TIMESTAMPTZ,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS entitlements_user_idx ON entitlements (user_id, code);

-- Provider webhooks land here first (idempotent by provider event id),
-- then get processed into orders/payments/entitlements.
CREATE TABLE IF NOT EXISTS webhook_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    provider VARCHAR(40) NOT NULL,
    provider_event_id TEXT NOT NULL,
    event_type VARCHAR(120),
    payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    processed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (provider, provider_event_id)
);

-- MODULE: courses (future) — lessons/modules/enrolment/progress.
-- Exams can later link to a course via metadata; nothing depends on
-- these tables yet, so the module can be switched on when content exists.
CREATE TABLE IF NOT EXISTS courses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug VARCHAR(120) NOT NULL UNIQUE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(80) NOT NULL DEFAULT 'concrete-qa-qc',
    level VARCHAR(20) NOT NULL DEFAULT 'all',
    is_active BOOLEAN NOT NULL DEFAULT FALSE,
    sort_order INT NOT NULL DEFAULT 0,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS course_modules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    sort_order INT NOT NULL DEFAULT 0,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS lessons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    module_id UUID NOT NULL REFERENCES course_modules(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    kind VARCHAR(20) NOT NULL DEFAULT 'text'
        CHECK (kind IN ('text','video','pdf','quiz','link')),
    body TEXT,
    media_url TEXT,
    duration_minutes INT,
    sort_order INT NOT NULL DEFAULT 0,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS enrollments (
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL DEFAULT 'active'
        CHECK (status IN ('active','completed','dropped','expired')),
    enrolled_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    PRIMARY KEY (user_id, course_id)
);
CREATE TABLE IF NOT EXISTS lesson_progress (
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    lesson_id UUID NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
    completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, lesson_id)
);

-- MODULE: question-bank — master bank behind the CSV template
-- (id, exam_id, subject, topic, difficulty, question, option_a..d,
-- correct_answer 0-3, explanation, reference, status).
-- Only status='approved' rows may be served; Gemini stays as fallback.
CREATE TABLE IF NOT EXISTS question_bank (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    external_id VARCHAR(80) UNIQUE,          -- CSV `id`, for re-import upserts
    exam_id UUID REFERENCES exams(id) ON DELETE SET NULL,
    subject VARCHAR(120) NOT NULL,
    topic VARCHAR(160),
    difficulty VARCHAR(10) NOT NULL DEFAULT 'medium'
        CHECK (difficulty IN ('easy','medium','hard')),
    question TEXT NOT NULL,
    options JSONB NOT NULL,                  -- exactly 4 strings
    correct_answer INT NOT NULL CHECK (correct_answer BETWEEN 0 AND 3),
    explanation TEXT,
    reference TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft','review','approved','retired')),
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS question_bank_exam_idx ON question_bank (exam_id, status);

-- MODULE: notifications (future) — in-app/email/WhatsApp outbox.
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    channel VARCHAR(20) NOT NULL DEFAULT 'in-app'
        CHECK (channel IN ('in-app','email','whatsapp','push')),
    kind VARCHAR(80) NOT NULL,               -- welcome | result | certificate | payment …
    title VARCHAR(255) NOT NULL,
    body TEXT,
    data JSONB NOT NULL DEFAULT '{}'::jsonb,
    read_at TIMESTAMPTZ,
    sent_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS notifications_user_idx ON notifications (user_id, created_at DESC);

-- Cross-cutting: audit trail for admin/payment/certificate actions.
CREATE TABLE IF NOT EXISTS audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(120) NOT NULL,
    entity VARCHAR(60),
    entity_id TEXT,
    detail JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS audit_log_created_idx ON audit_log (created_at DESC);

-- updated_at triggers (drop+create keeps re-runs idempotent).
DO $$
DECLARE t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY['user_profiles','certificates','plans','orders',
                           'payments','courses','course_modules','lessons','question_bank']
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS %I_set_updated_at ON %I', t, t);
    EXECUTE format('CREATE TRIGGER %I_set_updated_at BEFORE UPDATE ON %I
                    FOR EACH ROW EXECUTE FUNCTION set_updated_at()', t, t);
  END LOOP;
END $$;

-- MODULE: question-bank bulk import (additive). question_hash = SHA-256 of the
-- normalized question text, stored for duplicate detection on re-import.
ALTER TABLE question_bank ADD COLUMN IF NOT EXISTS question_hash VARCHAR(64);
CREATE UNIQUE INDEX IF NOT EXISTS question_bank_hash_idx
    ON question_bank (question_hash) WHERE question_hash IS NOT NULL;
CREATE INDEX IF NOT EXISTS question_bank_subject_status_idx
    ON question_bank (subject, status);

-- =====================================================================
-- STANDARDS TRACKS (additive, 2026-12-26)
-- Candidate chooses Indian (IS) / International (BS EN/ASTM/ISO) / Both.
-- Profile holds the default; each exam may override; the result and
-- certificate snapshot the track actually taken. Question tag 'both'
-- means common (same answer under both systems) and is served to all.
-- Existing rows default to 'both' = today's behaviour, nothing breaks.
-- =====================================================================
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS standards_track VARCHAR(20)
    NOT NULL DEFAULT 'both' CHECK (standards_track IN ('indian','international','both'));
ALTER TABLE question_bank ADD COLUMN IF NOT EXISTS standards VARCHAR(20)
    NOT NULL DEFAULT 'both' CHECK (standards IN ('indian','international','both'));
CREATE INDEX IF NOT EXISTS question_bank_exam_status_standards_idx
    ON question_bank (exam_id, status, standards);
-- exam_results has NO standards_track/passed/passing_score/correct_answers/
-- duration_seconds live; derive in app from correct_count/total_questions,
-- exams.passing_score and exam_sessions.standards_track.
ALTER TABLE certificates ADD COLUMN IF NOT EXISTS standards_track VARCHAR(20)
    NOT NULL DEFAULT 'both' CHECK (standards_track IN ('indian','international','both'));

-- Per-track Gemini cache. The legacy questions_cache (PK exam_id only) is
-- left untouched; new code caches by (exam_id, standards_track) here so an
-- Indian-track paper can never be served to an International candidate.
CREATE TABLE IF NOT EXISTS questions_cache_by_track (
    exam_id UUID NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
    standards_track VARCHAR(20) NOT NULL
        CHECK (standards_track IN ('indian','international','both')),
    questions JSONB NOT NULL,
    cached_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (exam_id, standards_track)
);

-- Residence vs nationality/origin (additive): country = residence;
-- nationality = origin. Track is SUGGESTED from both, candidate confirms;
-- never forced, never by IP.
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS nationality VARCHAR(80);
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS standards_track_confirmed
    BOOLEAN NOT NULL DEFAULT FALSE;

-- =====================================================================
-- MODULE: trainers (additive, 2026-12-26)
-- Trainer details are NOT shown on the home page; they live on /trainers.
-- Today the page renders data/trainers.ts (append an entry to add a
-- trainer). These tables mirror that shape so an admin UI/API can later
-- add/edit/deactivate trainers without restructuring: same slug, subjects
-- and standards_tracks; is_active=FALSE hides a trainer without deleting.
-- Assignment joins link trainers to exams/courses they teach or examine.
-- =====================================================================
CREATE TABLE IF NOT EXISTS trainers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug VARCHAR(120) NOT NULL UNIQUE,       -- stable public id, matches data/trainers.ts
    user_id UUID REFERENCES users(id) ON DELETE SET NULL, -- optional login link
    name VARCHAR(120) NOT NULL,
    title VARCHAR(160) NOT NULL DEFAULT 'Trainer, Concrete Sampoorna',
    role VARCHAR(200) NOT NULL,
    qualifications VARCHAR(300),
    bio TEXT,
    subjects JSONB NOT NULL DEFAULT '[]'::jsonb,         -- subject titles
    standards_tracks JSONB NOT NULL DEFAULT '["both"]'::jsonb, -- indian|international|both
    location VARCHAR(120),
    years_experience INT CHECK (years_experience IS NULL OR years_experience BETWEEN 0 AND 70),
    avatar_url TEXT,
    linkedin_url TEXT,
    is_founder BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    sort_order INT NOT NULL DEFAULT 0,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb, -- future fields land here first
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS trainers_active_order_idx
    ON trainers (is_active, sort_order);

CREATE TABLE IF NOT EXISTS trainer_exams (
    trainer_id UUID NOT NULL REFERENCES trainers(id) ON DELETE CASCADE,
    exam_id UUID NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
    assignment_role VARCHAR(40) NOT NULL DEFAULT 'trainer'
        CHECK (assignment_role IN ('trainer','examiner','reviewer','lead')),
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (trainer_id, exam_id, assignment_role)
);
CREATE TABLE IF NOT EXISTS trainer_courses (
    trainer_id UUID NOT NULL REFERENCES trainers(id) ON DELETE CASCADE,
    course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    assignment_role VARCHAR(40) NOT NULL DEFAULT 'trainer'
        CHECK (assignment_role IN ('trainer','examiner','reviewer','lead')),
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (trainer_id, course_id, assignment_role)
);

-- Seed the founder trainer (mirrors data/trainers.ts). DO NOTHING on
-- conflict so re-running schema never overwrites later admin edits.
INSERT INTO trainers (slug, name, title, role, qualifications, bio,
    subjects, standards_tracks, location, years_experience,
    is_founder, is_active, sort_order)
VALUES ('manoj-balakrishnan', 'Manoj Balakrishnan',
    'Founder, Concrete Sampoorna', 'QA/QC Manager | Concrete Technologist',
    'M.Sc. Marine Geology — CUSAT (Cochin University of Science and Technology); M.Phil. Marine Geology — Mangalore University',
    '20+ years in concrete QA/QC — ready-mix, precast, marine and cement.',
    '["Mix Design","Concrete Testing","Ready-Mix QC","Precast / Prestressed","Durability & Marine","Materials","ISO / NCR","Site QC"]'::jsonb,
    '["indian","international","both"]'::jsonb,
    'Abu Dhabi, UAE', 20, TRUE, TRUE, 1)
ON CONFLICT (slug) DO NOTHING;

DROP TRIGGER IF EXISTS trainers_set_updated_at ON trainers;
CREATE TRIGGER trainers_set_updated_at BEFORE UPDATE ON trainers
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- MODULE: courses — video lessons (additive, 2026-12-26).
-- Course materials live in data/materials/*.ts (study notes, formulas,
-- standards refs, mistakes, revision checklist + planned video lessons).
-- When videos are recorded, lessons rows carry the stream; nothing
-- existing changes. media_url = playback URL, provider = host name.
ALTER TABLE lessons ADD COLUMN IF NOT EXISTS provider VARCHAR(40);
ALTER TABLE lessons ADD COLUMN IF NOT EXISTS thumbnail_url TEXT;
ALTER TABLE lessons ADD COLUMN IF NOT EXISTS transcript_url TEXT;
ALTER TABLE lessons ADD COLUMN IF NOT EXISTS is_free_preview BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE lessons ADD COLUMN IF NOT EXISTS standards_track VARCHAR(20)
    CHECK (standards_track IN ('indian','international','both'));
ALTER TABLE courses ADD COLUMN IF NOT EXISTS subject VARCHAR(120);
ALTER TABLE courses ADD COLUMN IF NOT EXISTS exam_id UUID REFERENCES exams(id) ON DELETE SET NULL;

-- =====================================================================
-- Additive batch 2026-12-28: social profiles + talent pool + trainer
-- qualification correction. Safe to re-run. Run in Neon BEFORE deploying
-- the matching code (registration/profile writes use the new columns).
-- No CV/job-board tables yet — those attach later as separate modules.
-- =====================================================================
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS social_profiles TEXT;
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS talent_pool_opt_in
    BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS talent_pool_opted_at TIMESTAMPTZ;
CREATE INDEX IF NOT EXISTS user_profiles_talent_pool_idx
    ON user_profiles (talent_pool_opt_in) WHERE talent_pool_opt_in;

-- Correct the founder trainer qualification on existing DBs (seed above
-- already carries the corrected text for fresh installs).
UPDATE trainers
   SET qualifications = 'M.Sc. Marine Geology — CUSAT (Cochin University of Science and Technology); M.Phil. Marine Geology — Mangalore University'
 WHERE slug = 'manoj-balakrishnan';

-- =====================================================================
-- Server-side grading + rate limiting (additive, 2026-12-28).
-- Run BEFORE deploying the matching code (docs/MIGRATION-2026-12-28-server-grading.md).
-- Exam papers no longer carry correct answers to the browser: a session
-- stores the question IDs + shuffled option order, submission is graded
-- against question_bank server-side, and certificates require a
-- server-graded paid result. Legacy client-graded results keep
-- grading_source='legacy-client' and can never earn a certificate.
-- =====================================================================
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
    option_order JSONB NOT NULL, -- displayed slot -> original option index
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

-- Fixed-window rate-limit buckets (hashed keys only, no raw IP/email).
CREATE TABLE IF NOT EXISTS rate_limit_buckets (
    bucket_key VARCHAR(64) NOT NULL,
    window_start TIMESTAMPTZ NOT NULL,
    hit_count INT NOT NULL DEFAULT 0,
    PRIMARY KEY (bucket_key, window_start)
);
CREATE INDEX IF NOT EXISTS rate_limit_buckets_window_idx
    ON rate_limit_buckets (window_start);

-- Brevo email verification + password reset (2026-12-28). Additive.
-- email_verified_at already added above; existing/admin accounts are
-- never locked out — unverified is a flag, not a login block.
ALTER TABLE users ADD COLUMN IF NOT EXISTS verification_sent_at TIMESTAMPTZ;
CREATE TABLE IF NOT EXISTS auth_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    purpose VARCHAR(20) NOT NULL CHECK (purpose IN ('verify_email','password_reset')),
    token_hash VARCHAR(64) NOT NULL UNIQUE, -- SHA-256 hex, never raw token
    expires_at TIMESTAMPTZ NOT NULL,
    used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS auth_tokens_user_idx
    ON auth_tokens (user_id, purpose, used_at);
-- Failed/incomplete registration, productive use ONLY with consent:
-- separate reminder opt-in (default off) + analytics-ready status.
-- No unsolicited mail is ever sent from these fields.
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS registration_reminder_opt_in
    BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS registration_reminder_opted_at TIMESTAMPTZ;
-- Admins count as verified (bootstrap already sets it for new installs).
UPDATE users SET email_verified_at = COALESCE(email_verified_at, NOW())
 WHERE role = 'admin';
ALTER TABLE exams ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;

-- Schema-drift alignment 2026-12-28 (live Neon is source of truth):
ALTER TABLE users ADD COLUMN IF NOT EXISTS full_name VARCHAR(100);
ALTER TABLE users ADD COLUMN IF NOT EXISTS name VARCHAR(100);
ALTER TABLE users ADD COLUMN IF NOT EXISTS bootstrap_admin BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS disabled BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS token_version INT NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS failed_logins INT NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS locked_until TIMESTAMPTZ;
ALTER TABLE exam_results ADD COLUMN IF NOT EXISTS total_questions INT;
ALTER TABLE exam_results ADD COLUMN IF NOT EXISTS total_answered INT NOT NULL DEFAULT 0;
ALTER TABLE exam_results ADD COLUMN IF NOT EXISTS correct_count INT NOT NULL DEFAULT 0;
ALTER TABLE exam_results ADD COLUMN IF NOT EXISTS time_taken_seconds INT;
ALTER TABLE exams ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;

-- 2026-12-28 shared questions + full practice papers (additive)
ALTER TABLE question_bank ADD COLUMN IF NOT EXISTS shared_subjects TEXT[] NOT NULL DEFAULT '{}';
CREATE INDEX IF NOT EXISTS question_bank_shared_subjects_idx ON question_bank USING GIN (shared_subjects);
UPDATE exams SET total_questions = 20 WHERE total_questions < 20;

-- Book subscribers (email-gated Concrete in the Gulf download; Brevo best-effort)
CREATE TABLE IF NOT EXISTS book_subscribers (
    email VARCHAR(254) PRIMARY KEY,
    source VARCHAR(80) NOT NULL DEFAULT 'concrete-book-2026',
    consent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    download_count INT NOT NULL DEFAULT 0,
    last_download_at TIMESTAMPTZ,
    brevo_synced_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
