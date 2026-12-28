// Standards tracks — candidate choice, NOT inferred from nationality/country.
// A candidate in India may need International only, another Indian only,
// another Both. The profile stores the default; each exam can override it
// before starting.
//
// Question tag semantics:
//   indian        -> IS-code-specific (served to Indian + Both tracks)
//   international -> BS EN / ASTM / ISO-specific (International + Both)
//   both          -> answer is the same under Indian and International
//                    practice (common; served to every track)
export type StandardsTrack = 'indian' | 'international' | 'both';
export type QuestionStandards = StandardsTrack;

export const STANDARDS_TRACKS: {
  value: StandardsTrack;
  label: string;
  shortLabel: string;
  description: string;
}[] = [
  {
    value: 'indian',
    label: 'Indian standards (IS)',
    shortLabel: 'Indian (IS)',
    description: 'IS codes only, plus common questions that apply everywhere.',
  },
  {
    value: 'international',
    label: 'International standards (BS EN / ASTM / ISO)',
    shortLabel: 'International',
    description: 'BS EN / ASTM / ISO only, plus common questions.',
  },
  {
    value: 'both',
    label: 'Both Indian + International',
    shortLabel: 'Both',
    description: 'Indian, International and common questions together.',
  },
];

export const DEFAULT_STANDARDS_TRACK: StandardsTrack = 'both';

/** localStorage key for the home-page standards selector choice. */
export const STANDARDS_TRACK_STORAGE_KEY = 'concrete-sampoorna-standards-track';

/** Persisted selector choice (browser only; null on server/no choice). */
export function getStoredStandardsTrack(): StandardsTrack | null {
  try {
    if (typeof window === 'undefined') return null;
    return normalizeStandardsTrack(
      window.localStorage.getItem(STANDARDS_TRACK_STORAGE_KEY));
  } catch { return null; }
}

export function storeStandardsTrack(track: StandardsTrack): void {
  try {
    if (typeof window !== 'undefined')
      window.localStorage.setItem(STANDARDS_TRACK_STORAGE_KEY, track);
  } catch { /* storage unavailable (private mode) — choice just won't persist */ }
}

const ALIASES: Record<string, StandardsTrack> = {
  indian: 'indian', india: 'indian', is: 'indian', 'is-code': 'indian',
  international: 'international', intl: 'international',
  'bs en': 'international', 'bsen': 'international', astm: 'international',
  iso: 'international', gulf: 'international',
  both: 'both', common: 'both', all: 'both', mixed: 'both',
};

/** Normalize user/CSV input; returns null for anything unrecognized. */
export function normalizeStandardsTrack(value: unknown): StandardsTrack | null {
  if (typeof value !== 'string') return null;
  return ALIASES[value.trim().toLowerCase()] ?? null;
}

export const isStandardsTrack = (value: unknown): value is StandardsTrack =>
  value === 'indian' || value === 'international' || value === 'both';

/** Question tags a track may be served. */
export function allowedQuestionStandards(track: StandardsTrack): QuestionStandards[] {
  if (track === 'indian') return ['indian', 'both'];
  if (track === 'international') return ['international', 'both'];
  return ['indian', 'international', 'both'];
}

export const questionMatchesTrack = (
  tag: QuestionStandards | undefined | null,
  track: StandardsTrack,
): boolean => allowedQuestionStandards(track).includes(tag ?? 'both');

export const standardsTrackLabel = (track: StandardsTrack): string =>
  STANDARDS_TRACKS.find((t) => t.value === track)?.shortLabel ?? track;

/** Guidance injected into AI question-generation prompts. */
export function standardsPromptGuidance(scope: StandardsTrack): string {
  if (scope === 'indian')
    return [
      'STANDARDS SCOPE: Indian standards only (IS codes, e.g. IS 456, IS 10262,',
      'IS 516, IS 1199, IS 383, IS 8112/12269, IS 269/1489/455 as relevant).',
      'Tag a question standards=indian when the answer/limit/method is IS-specific;',
      'tag standards=both ONLY when the same answer holds under BS EN/ASTM/ISO too.',
      'Never write a question whose correct answer depends on a BS EN/ASTM/ISO-only rule.',
    ].join(' ');
  if (scope === 'international')
    return [
      'STANDARDS SCOPE: International standards only (BS EN, ASTM and ISO,',
      'e.g. BS EN 206, BS EN 12350/12390, BS EN 197-1, ASTM C39/C143, ISO 9001).',
      'Tag a question standards=international when the answer/limit/method is',
      'BS EN/ASTM/ISO-specific; tag standards=both ONLY when the same answer',
      'holds under Indian IS codes too. Never write a question whose correct',
      'answer depends on an IS-only rule.',
    ].join(' ');
  return [
    'STANDARDS SCOPE: Both Indian (IS) and International (BS EN / ASTM / ISO).',
    'Mix the batch across all three tags and label every row honestly:',
    'standards=indian for IS-specific answers, standards=international for',
    'BS EN/ASTM/ISO-specific answers, standards=both when the same answer holds',
    'under both systems. Where IS and International rules differ, name the',
    'system in the question itself so there is exactly one correct answer.',
  ].join(' ');
}

// ---- Residence vs nationality/origin ------------------------------------
// Residence country is NOT nationality: a UAE resident may be Indian,
// Pakistani or Filipino. Profile asks BOTH, the system SUGGESTS a track,
// and the candidate CONFIRMS it (profile save or exam start). Nothing is
// forced, and IP location is never used.
//
// Suggestion logic:
//   Indian nationality/origin (any residence) -> all tracks offered;
//       suggested Both if residing in India, International if residing
//       abroad (Gulf jobs usually need BS EN/ASTM/ISO) — Indian/Both
//       remain one tap away for those who need IS.
//   Pakistani / Filipino / Gulf / other origin -> suggested International,
//       even when residing in India (residence does not make IS the
//       suggestion for a non-Indian candidate); local standards later as
//       modules. Indian is not pushed (never the suggestion), but a
//       candidate who deliberately chooses Both/Indian is not blocked.
//   Unknown -> ask both fields, suggest International.
export const PROFILE_COUNTRIES = [
  'India', 'Pakistan', 'Philippines',
  'United Arab Emirates', 'Saudi Arabia', 'Qatar', 'Kuwait', 'Oman', 'Bahrain',
  'Other',
] as const;

const COUNTRY_ALIASES: Record<string, string> = {
  india: 'India', bharat: 'India', indian: 'India',
  pakistan: 'Pakistan', pakistani: 'Pakistan',
  philippines: 'Philippines', filipinas: 'Philippines', filipino: 'Philippines',
  uae: 'United Arab Emirates', 'united arab emirates': 'United Arab Emirates',
  emirates: 'United Arab Emirates', dubai: 'United Arab Emirates',
  'abu dhabi': 'United Arab Emirates', sharjah: 'United Arab Emirates',
  'saudi arabia': 'Saudi Arabia', ksa: 'Saudi Arabia', saudi: 'Saudi Arabia',
  qatar: 'Qatar', kuwait: 'Kuwait', oman: 'Oman', bahrain: 'Bahrain',
};

export function normalizeCountry(value: unknown): string | null {
  if (typeof value !== 'string' || !value.trim()) return null;
  return COUNTRY_ALIASES[value.trim().toLowerCase()] ?? value.trim();
}

export const GULF_COUNTRIES = [
  'United Arab Emirates', 'Saudi Arabia', 'Qatar', 'Kuwait', 'Oman', 'Bahrain',
];

/** Future local-standards modules (not selectable yet). */
export const LOCAL_STANDARDS_MODULES: Record<string, string> = {
  Pakistan: 'Pakistan local standards module — coming later',
  Philippines: 'Philippines (PNS) local standards module — coming later',
  'United Arab Emirates': 'UAE local standards module — coming later',
  'Saudi Arabia': 'Saudi local standards module — coming later',
  Qatar: 'Qatar local standards module — coming later',
  Kuwait: 'Kuwait local standards module — coming later',
  Oman: 'Oman local standards module — coming later',
  Bahrain: 'Bahrain local standards module — coming later',
};

export interface StandardsSuggestion {
  residenceCountry: string | null;
  nationality: string | null;
  /** All tracks remain choosable; ordering puts the suggestion first. */
  options: StandardsTrack[];
  suggestedTrack: StandardsTrack;
  reason: string;
  localModuleNote: string | null;
}

export function suggestStandardsTrack(input: {
  residenceCountry?: unknown;
  nationality?: unknown;
}): StandardsSuggestion {
  const residenceCountry = normalizeCountry(input.residenceCountry);
  const nationality = normalizeCountry(input.nationality);
  const localModuleNote =
    (nationality && LOCAL_STANDARDS_MODULES[nationality]) ||
    (residenceCountry && LOCAL_STANDARDS_MODULES[residenceCountry]) || null;

  if (nationality === 'India') {
    const inIndia = residenceCountry === 'India';
    return {
      residenceCountry, nationality,
      options: inIndia
        ? ['both', 'indian', 'international']
        : ['international', 'both', 'indian'],
      suggestedTrack: inIndia ? 'both' : 'international',
      reason: inIndia
        ? 'Indian origin residing in India: IS, International, or Both — Both keeps every door open.'
        : 'Indian origin residing abroad: International is usually what Gulf employers ask for; choose Indian or Both if you also need IS.',
      localModuleNote,
    };
  }
  if (!nationality && residenceCountry === 'India') {
    // Nationality unknown: residence in India alone suggests Both until
    // the candidate tells us their origin. A known non-Indian nationality
    // falls through to International below, even when residing in India.
    return {
      residenceCountry, nationality,
      options: ['both', 'indian', 'international'],
      suggestedTrack: 'both',
      reason: 'Residing in India: IS, International, or Both — Both keeps every door open. Add your nationality in your profile for a sharper suggestion.',
      localModuleNote,
    };
  }
  return {
    residenceCountry, nationality,
    options: ['international', 'both', 'indian'],
    suggestedTrack: 'international',
    reason: nationality || residenceCountry
      ? 'International (BS EN / ASTM / ISO) is the usual requirement for your audience; local standards will come as modules.'
      : 'Tell us your residence country and nationality and we will suggest a track — International is the safe default meanwhile.',
    localModuleNote,
  };
}

/**
 * Effective track: a candidate-confirmed choice always wins (never forced
 * by residence, nationality or IP). Only when nothing valid was chosen do
 * we fall back to the suggestion.
 */
export function effectiveStandardsTrack(
  residenceCountry: unknown,
  requested: unknown,
  nationality?: unknown,
): StandardsTrack {
  const track = normalizeStandardsTrack(requested);
  if (track) return track;
  return suggestStandardsTrack({ residenceCountry, nationality }).suggestedTrack;
}
