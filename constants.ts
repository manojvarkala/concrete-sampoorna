import { TRAINERS } from './data/trainers';

export const APP_TITLE = "Concrete Sampoorna";
export const APP_SUBTITLE = "Concrete QA/QC Exams by Exam Sampoorna";
export const BRAND_NAME = "Exam Sampoorna";
export const APP_TAGLINE =
  "Sampoorna — from Sanskrit sampurna: complete, whole, perfected. Complete concrete QA/QC mastery.";
export const FREE_PRACTICE_LIMIT = 10;
export const PAID_EXAM_LIMIT = 3;

// Trainer profiles live in data/trainers.ts (add trainers there / later via
// admin). This legacy export = the founder entry, for login/about pages.
// Trainer details are NOT shown on the home page; see /trainers.
const founder = TRAINERS.find((t) => t.isFounder) ?? TRAINERS[0];
export const TRAINER_PROFILE = {
  name: founder.name,
  title: founder.title,
  role: founder.role,
  qualifications: founder.qualifications ?? '',
};

export const CERTIFICATE_CONFIG = {
  instituteHeadName: 'Manoj Balakrishnan',
  instituteHeadTitle: 'Founder, Concrete Sampoorna',
  instituteHeadRole: 'QA/QC Manager | Concrete Technologist',
  instituteName: 'Concrete Sampoorna',
  instituteSubtitle: 'Exam Sampoorna',
  tagline: APP_TAGLINE,
  // Public verification page. The app uses HashRouter, so the printed
  // URL must carry the hash route; the certificate appends
  // ?id=<DB-issued verification ID> (see components/certificate).
  verificationBaseUrl: 'concrete.examsampoorna.com/#/verify',
  // Context references only — this certificate does not claim accreditation
  // or certification by ISO, BSI, ASTM or any standards body.
  standardsNote:
    'Curriculum aligned with current industry practice, referencing ISO 9001 quality management principles and BS EN / ASTM concrete testing methods.',
  disclaimer:
    'This certificate records successful completion of a Concrete Sampoorna examination. It is not an accredited professional licence or a certification issued by ISO, BSI, ASTM or any standards body.',
};
