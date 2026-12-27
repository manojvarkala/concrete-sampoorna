# Course materials (data/materials)

One file per subject — Mix Design, Concrete Testing, Ready-Mix QC,
Precast / Prestressed, Durability & Marine, Materials, ISO / NCR, Site QC.

Each file (`SubjectMaterial` in `types.ts`) holds:

- overview + 5 learning outcomes
- study-notes outline: one entry per syllabus topic (titles match
  `data/syllabus.ts` exactly), 4–6 original key points each
- 7 key formulas with notes
- standards references split Indian (IS) / International (BS EN, ASTM, ISO)
  / common — cited by number and short title only, no standards text
  reproduced; shown to candidates per their chosen standards track
- 6 common mistakes, 8-item revision checklist
- `videoCourse`: 10 planned video lessons (one per syllabus topic, first
  lesson free preview) — the future video course that sits alongside the
  practice exams. Flip lesson `status` planned → recorded → published as
  videos are made; DB side is `courses/course_modules/lessons`
  (additive video columns in `schema.sql`).

`index.ts` aggregates all 8 (`SUBJECT_MATERIALS`, lookup by subject/code/slug,
`ALL_VIDEO_LESSONS`, `TOTAL_VIDEO_MINUTES`).

Social promotion follows the same subject rotation — see the daily social
media schedule plan in the workspace proactivity folder.
