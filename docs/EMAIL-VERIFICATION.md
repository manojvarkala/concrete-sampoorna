# Email verification + password reset — implemented with Brevo (2026-12-28)

See docs/MIGRATION-2026-12-28-brevo-email.md for migration, env vars,
and Brevo sender/domain SPF/DKIM setup. Login allowed unverified
(flagged + resend); reset revokes all sessions.
