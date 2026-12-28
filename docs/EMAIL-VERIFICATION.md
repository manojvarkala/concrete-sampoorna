# Email verification + password reset — blocker (2026-12-28)

**Not implemented: there is no mail-sending capability in the code or
env today.** Checked: no Resend/SendGrid/SMTP dependency in
`package.json`, no mail API route, `.env.example` has no mail keys
(`DATABASE_URL`, `GEMINI_API_KEY`, `AUTH_SECRET`,
`ADMIN_BOOTSTRAP_CODE`, `PAYMENT_PROVIDER` only). Faking verification
(e.g. marking emails verified without sending) would be worse than
none, so this stays a Level 2 gate item.

## What is needed from Manoj (one decision + one env var)

Pick a transactional sender and create an account, then set its key in
Vercel env (never in chat/code):

| Option | Env var | Notes |
|---|---|---|
| Resend (recommended) | `RESEND_API_KEY`, `MAIL_FROM` | Simple API, free tier, needs a verified sending domain (SPF/DKIM DNS on examsampoorna.com) |
| SendGrid | `SENDGRID_API_KEY`, `MAIL_FROM` | Same domain-auth requirement |
| Amazon SES | `SES_*` keys, `MAIL_FROM` | Cheapest at volume, more setup |

Also decide the From identity, e.g.
`Concrete Sampoorna <no-reply@examsampoorna.com>`.

## Implementation plan once a sender exists (additive)

1. `auth_tokens` table: user_id, purpose (`verify_email` |
   `password_reset`), token_hash (SHA-256, never raw), expires_at,
   used_at. Single-use, 24 h verify / 1 h reset.
2. Register → send verify link `/#/verify-email?token=…`;
   `users.email_verified_at` already exists in schema. Decide policy:
   practice allowed unverified, paid/certification requires verified.
3. `POST /api/auth {action:'forgot-password'}` → always generic 200
   (no account enumeration), rate-limited per IP+email; reset link
   `/#/reset-password?token=…` sets password and bumps
   `token_version` (revokes all sessions).
4. Until then: anyone can register another person's email, and a
   forgotten password needs manual admin intervention. Do not open
   public paid registration before this lands.
