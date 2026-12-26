# Authentication & admin-first registration

## Flow (admin registers first, then users)
1. **Server setup (one time):** in Vercel set `DATABASE_URL`, `AUTH_SECRET`
   (32+ random chars), `ADMIN_BOOTSTRAP_CODE` (12+ chars, one-time), and
   `GEMINI_API_KEY`. Run `schema.sql` in Neon. Redeploy.
   ⚠️ Do not deploy this auth build before those env vars + schema are in
   place — sign-in will (deliberately) show "being set up" and nobody can
   enter, instead of the old open profile picker.
2. **Admin first:** open the site → "Create the admin account first" →
   name, email, password (10+ chars) + the setup code. This is the only
   way to create an admin from the public site, and it works exactly once
   (unique index on the bootstrap admin). Afterwards remove/rotate
   `ADMIN_BOOTSTRAP_CODE` in Vercel.
3. **Users next:** registration then opens to everyone, always as `free`.
   Nobody can self-select premium/admin.
4. **Granting access:** Admin page → Users & roles → set Free/Premium/Admin.
   Role changes revoke that user's existing sessions immediately.

## How it works
- Passwords: PBKDF2-SHA256 (210k iterations, per-user salt), never stored plain.
- Session: HMAC-signed cookie, `HttpOnly; Secure; SameSite=Lax`, 7 days.
  No token in JavaScript/localStorage. Role, disabled flag and token
  version are re-checked in the DB on every protected API call, so logout,
  demotion or disabling takes effect immediately.
- Login errors are generic; 8 failed attempts lock the account 15 minutes.
- API protection: `POST /api/exams` admin-only; `/api/attempts` and
  `/api/questions` signed-in only, user id taken from the session (never
  from the client); paid attempts require premium/admin server-side;
  `/api/admin-users` admin-only. Exam catalogue `GET /api/exams` stays public.

## Still to add before charging money
- Email verification + password reset (needs an email sender, e.g. Resend).
- Rate limiting by IP (Vercel Firewall / Upstash) on top of account lockout.
- Server-side exam grading: questions currently include `correctAnswer`
  in the API response and grading is client-side, so a determined user can
  inspect answers / forge a result + certificate. Move grading to the
  server and issue certificates from stored results before paid launch.
- Payments webhook as the source of premium (admin grant is manual for now).
- Optional: Google sign-in, 2FA for admin.
