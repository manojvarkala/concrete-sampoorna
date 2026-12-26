# Concrete Sampoorna — Concrete QA/QC Academy

Training & exam portal for **concrete.examsampoorna.com**, by **Manoj Balakrishnan**
(QA/QC Manager / Concrete Technologist; Founder, Exam Sampoorna & Olympiad Sampoorna).
Adapted from `manojvarkala/Exam-Portal` — original repo untouched.

## Subjects (seeded)
Mix Design · Concrete Testing · Ready-Mix QC · Precast / Prestressed ·
Durability & Marine · Materials · ISO / NCR · Site QC

Subject catalogue + sample questions: `data/concreteSubjects.ts`
(also the offline fallback if the API/DB is unreachable).
DB seed with matching fixed UUIDs: `schema.sql`.

## Features kept from Exam-Portal
Real email+password login with admin-first registration (see `docs/AUTH.md`), dashboard, exam with timer,
practice + paid/certification modes, results, PDF certificate, admin
exam configuration, attempts tracking.

## Architecture
Modular, future-proof structure (profile / exam history / certificates /
payments placeholder / courses / question bank): see `docs/ARCHITECTURE.md`
and `modules/registry.ts`. New features are added as modules — existing
flows are not rewritten.

- Frontend: React + Vite (CDN import map in `index.html`), Tailwind CDN.
- API: Vercel serverless functions in `api/` (exams, questions, attempts).
- DB: Neon Postgres via `@neondatabase/serverless` (`lib/db.ts`).
- Questions: Gemini (`gemini-2.5-flash`) generated per subject topic and
  cached 24h in `questions_cache`; sample-bank fallback if API/key missing.
- Not linked to WordPress — standalone app on its own subdomain.

## Environment variables (see `.env.example`)
| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Neon Postgres connection string |
| `GEMINI_API_KEY` | Google Gemini API key (`API_KEY` also accepted) |
| `AUTH_SECRET` | Session signing secret, 32+ random characters |
| `ADMIN_BOOTSTRAP_CODE` | One-time code to create the first admin account; remove/rotate after use |

Never commit real values. Set them in Vercel → Project → Settings →
Environment Variables (and `.env.local` for local dev).

## Local run
```bash
npm install
cp .env.example .env.local   # fill DATABASE_URL + GEMINI_API_KEY
npx vercel dev               # serves frontend + /api functions together
```
Without DB/key the app still loads: built-in subject catalogue and
sample questions are used as fallback.

## Deploy (Vercel + subdomain) — not done yet
1. Push this copy to a **new** GitHub repo (e.g. `concrete-sampoorna-portal`).
2. Create a Neon database; run `schema.sql` in the Neon SQL editor
   (creates tables + seeds the 8 subjects; safe to re-run).
3. Import the repo in Vercel; add `DATABASE_URL` and `GEMINI_API_KEY`
   env vars; deploy.
4. Vercel → Project → Settings → Domains → add `concrete.examsampoorna.com`.
5. DNS at the examsampoorna.com DNS host (Cloudflare): add the record
   Vercel shows — typically `CNAME concrete -> cname.vercel-dns.com`
   (DNS-only/grey-cloud if Cloudflare proxy causes SSL issues).
6. Verify: login → dashboard shows 8 subjects → practice exam loads
   questions → timer/results → premium pass gives certificate PDF.

## Before launch checklist
- [ ] Real logo + signature URLs in `constants.ts` (`CERTIFICATE_CONFIG`)
- [x] Real user auth (admin-first registration, `docs/AUTH.md`) — needs env vars + schema before deploy
- [ ] Payments provider + pricing (structure ready, `docs/ARCHITECTURE.md`) + server-side grading before paid launch (see `docs/AUTH.md`)
- [ ] Master question bank: Manoj's CSV structure → Google Sheet → import
      (replace/augment Gemini generation + sample bank)
- [x] Admin route + API protection (server-side role check)

## Known limitations inherited from Exam-Portal
- `package.json` only declares serverless deps (next, @google/genai,
  @neondatabase/serverless); frontend libs load via CDN import map, so a
  plain `vite build` needs react/react-dom/react-router-dom/lucide-react/
  @react-pdf/renderer + vite/typescript added as devDependencies first.
- Attempts are tracked per real user account (session-derived id).
