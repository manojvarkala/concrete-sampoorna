# Migration — Brevo email verification + password reset (2026-12-28)

Run in Neon (Vercel → Storage → Neon → Query) BEFORE deploying.
Additive, safe to re-run; same statements at tail of `schema.sql`.

```sql
ALTER TABLE users ADD COLUMN IF NOT EXISTS verification_sent_at TIMESTAMPTZ;
CREATE TABLE IF NOT EXISTS auth_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    purpose VARCHAR(20) NOT NULL CHECK (purpose IN ('verify_email','password_reset')),
    token_hash VARCHAR(64) NOT NULL UNIQUE,
    expires_at TIMESTAMPTZ NOT NULL,
    used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS auth_tokens_user_idx
    ON auth_tokens (user_id, purpose, used_at);
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS registration_reminder_opt_in
    BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS registration_reminder_opted_at TIMESTAMPTZ;
UPDATE users SET email_verified_at = COALESCE(email_verified_at, NOW())
 WHERE role = 'admin';
```

## Behaviour
- Register → Brevo verification mail (24h, single-use, hashed token).
  Login allowed unverified, dashboard shows flag + resend (3/hour).
  Existing users/admin never locked out.
- Forgot password: enumeration-safe generic response, 1h single-use
  reset link; reset bumps `token_version` (all sessions revoked) and
  marks email verified (mailbox ownership proven).
- Reminder opt-in is a separate unchecked checkbox; no unsolicited
  mail. Fields are analytics-ready only until a consented reminder
  flow is approved.
- If Brevo env is missing, registration still succeeds and mail is
  simply not sent (`verificationSent:false`); resend returns 503.

## Vercel env vars (Manoj sets, never in chat/code)
- `BREVO_API_KEY` — Brevo → SMTP & API → API Keys (v3 key)
- `MAIL_FROM_EMAIL` — e.g. `no-reply@examsampoorna.com`
- `MAIL_FROM_NAME` — `Concrete Sampoorna` (optional)
- `APP_BASE_URL` — `https://concrete.examsampoorna.com` (optional)

## Brevo sender/domain setup
1. Brevo → Senders & IP → Domains → Add `examsampoorna.com`.
2. Add the DKIM TXT/CNAME records Brevo shows in Cloudflare DNS
   (DNS only), plus SPF TXT `v=spf1 include:spf.brevo.com ~all`
   (merge into existing SPF if one exists — only one SPF record).
3. Authenticate/verify in Brevo until DKIM + SPF show green.
4. Add sender `no-reply@examsampoorna.com` (or use domain sender).
Free tier: 300 emails/day — ample for verify/reset.
