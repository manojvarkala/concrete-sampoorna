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
CREATE TABLE IF NOT EXISTS user_attempts (
    user_id INT NOT NULL,
    exam_id UUID NOT NULL,
    attempt_type VARCHAR(50) NOT NULL, -- 'practice' or 'paid'
    attempt_count INT NOT NULL DEFAULT 0,
    PRIMARY KEY (user_id, exam_id, attempt_type),
    FOREIGN KEY (exam_id) REFERENCES exams(id) ON DELETE CASCADE
);

-- Seed the 'exams' table with the 8 Concrete QA/QC subjects.
-- Fixed UUIDs match data/concreteSubjects.ts; re-running updates in place.
INSERT INTO exams (id, title, topic, duration, total_questions, passing_score) VALUES
('c1000000-0000-4000-8000-000000000001','Mix Design','Concrete mix design: target mean strength, water-cement ratio, aggregate grading, admixtures, trial mixes and mix adjustments for ready-mix and precast.',30,20,70),
('c1000000-0000-4000-8000-000000000002','Concrete Testing','Concrete testing: slump/flow, cube and cylinder compressive strength, curing, sampling frequency, acceptance criteria and non-conforming results.',30,20,70),
('c1000000-0000-4000-8000-000000000003','Ready-Mix QC','Ready-mix concrete quality control: batching plant calibration, moisture correction, transit mixer control, delivery tickets, site rejection and plant audits.',25,15,70),
('c1000000-0000-4000-8000-000000000004','Precast / Prestressed','Precast and prestressed concrete QA/QC: mould and reinforcement inspection, prestressing, steam curing, demoulding strength, handling, storage and repair of defects.',30,20,70),
('c1000000-0000-4000-8000-000000000005','Durability & Marine','Concrete durability and marine concrete: chloride and sulfate attack, cover, permeability, exposure classes, waterproofing and service-life design in Gulf/coastal conditions.',30,20,70),
('c1000000-0000-4000-8000-000000000006','Materials','Concrete materials: cement types, aggregates, water, chemical and mineral admixtures (fly ash, GGBS, silica fume), material testing and acceptance.',25,15,65),
('c1000000-0000-4000-8000-000000000007','ISO / NCR','ISO 9001 quality management for concrete operations: document control, calibration, internal audit, non-conformance reports (NCR), root-cause analysis and corrective action.',25,15,70),
('c1000000-0000-4000-8000-000000000008','Site QC','Site quality control of concrete: pour planning, placing and compaction, curing on site, formwork checks, cube sampling at site and common site defects and prevention.',25,15,65)
ON CONFLICT (id) DO UPDATE SET title=EXCLUDED.title, topic=EXCLUDED.topic,
  duration=EXCLUDED.duration, total_questions=EXCLUDED.total_questions,
  passing_score=EXCLUDED.passing_score;
