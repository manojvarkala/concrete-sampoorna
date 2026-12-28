// MODULE: profile — /api/profile
// GET: own account + profile (profile row may not exist yet -> nulls).
// PUT: upsert own profile fields. Identity (email/name/role) is NOT
// editable here; that stays with auth/admin. User id from session only.
import sql from '../lib/db';
import { authConfigured, authNotConfigured, requireUser, unauthorized } from '../lib/auth';
import {
  effectiveStandardsTrack, normalizeCountry, normalizeStandardsTrack,
  suggestStandardsTrack,
} from '../data/standards';

export const config = { runtime: 'edge' };

const TEXT_FIELDS: Record<string, [string, number]> = {
  phone: ['phone', 32],
  country: ['country', 80], // residence country
  nationality: ['nationality', 80],
  city: ['city', 80],
  company: ['company', 160],
  jobTitle: ['job_title', 160],
  qualification: ['qualification', 200],
  linkedinUrl: ['linkedin_url', 500],
  socialProfiles: ['social_profiles', 1000],
  avatarUrl: ['avatar_url', 500],
  locale: ['locale', 16],
  timezone: ['timezone', 64],
};

function toProfile(userId: string, row: any) {
  return {
    userId,
    phone: row?.phone ?? null,
    country: normalizeCountry(row?.country),
    nationality: normalizeCountry(row?.nationality),
    city: row?.city ?? null,
    company: row?.company ?? null,
    jobTitle: row?.job_title ?? null,
    qualification: row?.qualification ?? null,
    yearsExperience: row?.years_experience ?? null,
    linkedinUrl: row?.linkedin_url ?? null,
    socialProfiles: row?.social_profiles ?? null,
    talentPoolOptIn: row?.talent_pool_opt_in ?? false,
    avatarUrl: row?.avatar_url ?? null,
    locale: row?.locale ?? 'en',
    timezone: row?.timezone ?? null,
    marketingOptIn: row?.marketing_opt_in ?? false,
    // Suggested from residence + nationality until the candidate confirms;
    // a confirmed choice always wins (never forced, never by IP).
    standardsTrack: row?.standards_track_confirmed
      ? effectiveStandardsTrack(row?.country, row?.standards_track, row?.nationality)
      : suggestStandardsTrack({
          residenceCountry: row?.country, nationality: row?.nationality,
        }).suggestedTrack,
    standardsTrackConfirmed: row?.standards_track_confirmed ?? false,
    metadata: row?.metadata ?? {},
    createdAt: row?.created_at ?? null,
    updatedAt: row?.updated_at ?? null,
  };
}

export async function GET(request: Request) {
  if (!authConfigured()) return authNotConfigured();
  const user = await requireUser(request);
  if (!user) return unauthorized();
  try {
    const rows = await sql`SELECT * FROM user_profiles WHERE user_id = ${user.id} LIMIT 1`;
    return Response.json({ user, profile: toProfile(user.id, rows[0]) });
  } catch (error) {
    console.error('profile fetch failed:', error);
    return Response.json({ error: 'Profile unavailable — run the updated schema.sql' }, { status: 503 });
  }
}

export async function PUT(request: Request) {
  if (!authConfigured()) return authNotConfigured();
  const user = await requireUser(request);
  if (!user) return unauthorized();
  let body: any;
  try { body = await request.json(); } catch {
    return Response.json({ error: 'Invalid request' }, { status: 400 });
  }
  const values: Record<string, unknown> = {};
  for (const [key, [column, max]] of Object.entries(TEXT_FIELDS)) {
    if (body?.[key] === undefined) continue;
    const v = body[key];
    if (v !== null && (typeof v !== 'string' || v.length > max))
      return Response.json({ error: `${key} is invalid` }, { status: 400 });
    if ((key === 'linkedinUrl' || key === 'avatarUrl') && typeof v === 'string' && v.trim()) {
      let ok = false;
      try { ok = new URL(v.trim()).protocol === 'https:'; } catch { ok = false; }
      if (!ok) return Response.json({ error: `${key} must be an https URL` }, { status: 400 });
    }
    values[column] = key === 'country' || key === 'nationality'
      ? normalizeCountry(v)
      : typeof v === 'string' ? v.trim() || null : null;
  }
  if (body?.yearsExperience !== undefined) {
    const v = body.yearsExperience;
    if (v !== null && (!Number.isInteger(v) || v < 0 || v > 70))
      return Response.json({ error: 'yearsExperience is invalid' }, { status: 400 });
    values.years_experience = v;
  }
  if (body?.standardsTrack !== undefined) {
    const track = normalizeStandardsTrack(body.standardsTrack);
    if (!track)
      return Response.json({ error: 'standardsTrack must be indian, international or both' }, { status: 400 });
    // Candidate-confirmed choice: always honoured, whatever the
    // residence/nationality suggestion was.
    values.standards_track = track;
    values.standards_track_confirmed = true;
  }
  if (body?.talentPoolOptIn !== undefined) {
    if (typeof body.talentPoolOptIn !== 'boolean')
      return Response.json({ error: 'talentPoolOptIn is invalid' }, { status: 400 });
    values.talent_pool_opt_in = body.talentPoolOptIn;
    values.talent_pool_opted_at = body.talentPoolOptIn ? new Date().toISOString() : null;
  }
  if (body?.marketingOptIn !== undefined) {
    if (typeof body.marketingOptIn !== 'boolean')
      return Response.json({ error: 'marketingOptIn is invalid' }, { status: 400 });
    values.marketing_opt_in = body.marketingOptIn;
  }
  try {
    // Ensure a row exists, then apply only the fields sent.
    await sql`INSERT INTO user_profiles (user_id) VALUES (${user.id})
              ON CONFLICT (user_id) DO NOTHING`;
    for (const [column, value] of Object.entries(values)) {
      // Column names come from the fixed TEXT_FIELDS map above, never raw input.
      await sql.query(
        `UPDATE user_profiles SET ${column} = $1 WHERE user_id = $2`,
        [value, user.id],
      );
    }
    const rows = await sql`SELECT * FROM user_profiles WHERE user_id = ${user.id} LIMIT 1`;
    return Response.json({ user, profile: toProfile(user.id, rows[0]) });
  } catch (error) {
    console.error('profile save failed:', error);
    return Response.json({ error: 'Could not save profile — run the updated schema.sql' }, { status: 503 });
  }
}
