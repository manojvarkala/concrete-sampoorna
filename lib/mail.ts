// Server-side only. Brevo transactional email (free tier is enough for
// verification / password-reset volume). Env, set in Vercel only:
//   BREVO_API_KEY, MAIL_FROM_EMAIL, MAIL_FROM_NAME (optional),
//   APP_BASE_URL (optional, defaults to request origin in callers).
// No key in code. If unconfigured, sendMail returns false and callers
// must not claim mail was sent.
export function mailConfigured(): boolean {
  return Boolean(process.env.BREVO_API_KEY && process.env.MAIL_FROM_EMAIL);
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
   .replace(/"/g, '&quot;');

export async function sendMail(opts: {
  to: string; toName?: string; subject: string; heading: string;
  body: string; ctaLabel: string; ctaUrl: string; footer: string;
}): Promise<boolean> {
  if (!mailConfigured()) {
    console.error('mail not configured: set BREVO_API_KEY + MAIL_FROM_EMAIL');
    return false;
  }
  const html = `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#0f2040">
<h2 style="color:#0f2040">${esc(opts.heading)}</h2>
<p>${esc(opts.body)}</p>
<p><a href="${esc(opts.ctaUrl)}" style="display:inline-block;background:#0f2040;color:#f2c14e;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:bold">${esc(opts.ctaLabel)}</a></p>
<p style="font-size:13px;color:#555">If the button does not work, copy this link:<br>${esc(opts.ctaUrl)}</p>
<p style="font-size:13px;color:#555">${esc(opts.footer)}</p>
<p style="font-size:13px;color:#555">Concrete Sampoorna — Exam Sampoorna</p></div>`;
  try {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': process.env.BREVO_API_KEY as string,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        sender: {
          email: process.env.MAIL_FROM_EMAIL,
          name: process.env.MAIL_FROM_NAME || 'Concrete Sampoorna',
        },
        to: [{ email: opts.to, name: opts.toName || undefined }],
        subject: opts.subject,
        htmlContent: html,
        textContent: `${opts.heading}\n\n${opts.body}\n\n${opts.ctaLabel}: ${opts.ctaUrl}\n\n${opts.footer}`,
      }),
    });
    if (!res.ok) {
      console.error('Brevo send failed:', res.status, await res.text().catch(() => ''));
      return false;
    }
    return true;
  } catch (e) {
    console.error('Brevo send error:', e);
    return false;
  }
}
