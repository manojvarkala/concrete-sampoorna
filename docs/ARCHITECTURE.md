# Concrete Sampoorna — modular architecture & roadmap

Principle (Manoj, 2026-12-26): **future features are added as modules.
Nothing already working gets rewritten to accommodate them.** Every new
feature = new tables/columns (additive) + new `modules/<name>/` types +
new `api/<name>.ts` + new page/route + one entry in `modules/registry.ts`.

## Module map

| Module | Status | Tables | API | UI |
|---|---|---|---|---|
| auth | live | `users` | `/api/auth`, `/api/admin-users` | `/login`, `/admin` |
| exams | live | `exams`, `questions_cache`, `user_attempts` | `/api/exams`, `/api/questions`, `/api/attempts` | `/dashboard`, `/exam/…` |
| profile | ready | `user_profiles` | `/api/profile` GET/PUT | `/profile` |
| exam-history | ready | `exam_results` | `/api/results` GET/POST | `/profile` |
| certificates | ready | `certificates` | `/api/certificates` GET/POST, public `?verify=` | `/certificate`, `/profile` |
| payments | placeholder | `plans`, `orders`, `payments`, `entitlements`, `webhook_events` | `/api/payments` (checkout 501) | `/profile` plan section |
| courses | ready | `courses`, `course_modules`, `lessons`, `enrollments`, `lesson_progress` | — | — |
| trainers | ready | `trainers`, `trainer_exams`, `trainer_courses` | — (admin API later) | `/trainers` |
| question-bank | ready | `question_bank` | `/api/admin-question-bank` | `/admin` |
| notifications | planned | `notifications` | — | — |
| analytics | planned | `audit_log` (+ reads others) | — | — |

Source of truth in code: `modules/registry.ts`.

## How the pieces connect

- **Identity vs profile:** `users` = login, role, security only.
  `user_profiles` = descriptive fields (phone, company, qualification…).
  New profile fields go into `metadata` JSONB first; promote to a column
  only when stable. Auth code never changes for profile features.
- **Attempts vs history:** `user_attempts` = counter + limits (existing,
  unchanged). `exam_results` = one detailed row per completed exam —
  the record book behind profile history, analytics and certificates.
- **Certificates** are issued from a passed `exam_results` row, snapshot
  holder/exam names, and carry a public `verification_id`
  (`CS-YYYY-XXXXXX`) checked at `/api/certificates?verify=…`
  (employer lookup returns no email/profile data). ExamPage issues the
  certificate right after saving the result and stores the issued
  `verification_id` on `lastResult`; the client-side PDF prints that
  DB ID (never a client-derived one) with a clickable
  `concrete.examsampoorna.com/#/verify?id=…` link. If issuance fails,
  the certificate page shows the error and offers a retry instead of
  printing a PDF with an unissued ID.
- **Premium/entitlements:** today `users.role` (admin-granted). When
  payments go live, a paid order writes an `entitlements` row and syncs
  `users.role='premium'` (`lib/entitlements.ts`), so every existing role
  check keeps working. Entitlements also cover future per-exam /
  per-course access (`exam:<id>`, `course:<id>`) without new tables.

## Trainers — adding more trainers

Trainer details are **not on the home page** (Manoj, 2026-12-26); they
live on the public `/trainers` page. To add a trainer today, append one
entry to `data/trainers.ts` (`slug`, name/title/role, qualifications, bio,
`subjects`, `standardsTracks`, `isActive`, `sortOrder`) — the page renders
every active entry automatically. The additive `trainers` table mirrors
those fields (plus `trainer_exams`/`trainer_courses` assignment joins), so
a future admin UI/API can add/edit/deactivate trainers in the DB with no
restructure; `data/trainers.ts` then becomes seed/fallback.

## Payments — switching it on later (no restructure needed)

1. Manoj picks a provider (Stripe / Razorpay / PayTabs / Telr / manual)
   and sets prices: update `plans.amount_minor/currency`, `is_active=TRUE`.
   Amounts are integer minor units (fils/paise/cents).
2. Implement `PaymentProvider` (`lib/payments/provider.ts`) in
   `lib/payments/<provider>.ts`; set `PAYMENT_PROVIDER` + provider keys
   in Vercel env (never in chat/repo).
3. In `/api/payments` checkout: insert `orders` (pending) →
   `provider.createCheckout()` → return checkout URL.
4. Webhook: verify signature → store raw event in `webhook_events`
   (unique provider event id = idempotent) → mark order/payment →
   `grantEntitlement({code:'premium', source:'payment', orderId})`.
5. Refunds/expiry: revoke entitlement, sync role back if no other
   entitlement remains. **Never store card data.**

⚠️ Before charging money, also required (from `docs/AUTH.md`):
server-side grading (scores are client-reported today — history records
them, but a paid certificate must be graded server-side), email
verification + password reset, IP rate limiting.

## Adding a future module (checklist)

1. `modules/<name>/types.ts` + `index.ts`; entry in `modules/registry.ts`.
2. Additive schema block at the end of `schema.sql`
   (`CREATE TABLE IF NOT EXISTS`, `ADD COLUMN IF NOT EXISTS`, indexes).
   Never rename/drop a column a live module reads — deprecate, migrate,
   remove in a later release. `metadata JSONB` on new tables for fields
   that aren't settled yet.
3. `api/<name>.ts` (edge runtime): `requireUser(request)` for auth,
   user id from session only, graceful 503 before schema is run.
4. Page in `pages/` + one route in `App.tsx`; client calls in
   `services/modulesApi.ts` (or a module service) that degrade to
   null/[] when the API is unavailable.
5. Cross-module effects go through records/entitlements/audit_log —
   a module never rewrites another module's tables directly
   (exception: `lib/entitlements.ts` syncing `users.role`).
6. Verify `npm run build` + `npx tsc --noEmit`; update this file.

## Roadmap candidates (each = one module, in rough order)

1. **Server-side grading** — questions without `correctAnswer` to the
   client; grade + issue certificate from stored answers. (Pre-payment.)
2. **Question bank serving + review** — import is built (syllabus + AI prompt
   generator + bulk CSV upload with duplicate check, `/admin`); next: serve
   `status='approved'` rows first (Gemini fallback) + draft→approved review UI.
   See `docs/QUESTION_BANK.md`.
3. **Payments** — provider + pricing per steps above; coupons via
   `entitlements.source='coupon'`.
4. **Courses** — lessons/video/PDF, enrolment, progress; bundle with
   exams via entitlements.
5. **Notifications** — email/WhatsApp outbox worker (welcome, result,
   certificate, payment receipts, renewal reminders).
6. **Analytics/admin reports** — pass rates per subject, revenue,
   certificate register, audit trail views.
7. **Public verify page** — done (`/#/verify?id=…` over the lookup
   API; the PDF prints that link as text). A real QR code on the PDF
   would need a QR library — none is bundled, and no fake QR pattern
   is printed.
8. **Jobs/career module** — candidate profile + employer view (profile
   module already holds the fields); referrals/affiliate tracking.

## Deploy note

The module schema is additive and `schema.sql` is safe to re-run in
Neon. New APIs return 503 (and the profile page degrades gracefully)
until it has been run. Nothing here changes existing routes, tables or
flows; deploy order = run schema → deploy code (either order is safe,
schema-first avoids the graceful-degradation path).
