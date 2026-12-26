// MODULE: certificates — issued from a passed exam result, verifiable
// publicly by verificationId (printed on the PDF as CS-YYYY-XXXXXX).
import type { StandardsTrack } from '../../data/standards';
export type CertificateStatus = 'issued' | 'revoked' | 'expired';

export interface CertificateRecord {
  id: string;
  verificationId: string;
  userId: string;
  examId: string | null;
  resultId: string | null;
  holderName: string; // snapshot at issue time
  examTitle: string; // snapshot at issue time
  score: number;
  grade: string;
  standardsTrack: StandardsTrack;
  status: CertificateStatus;
  pdfUrl: string | null;
  issuedAt: string;
  expiresAt: string | null;
}

/** What an employer sees on the public verify lookup — no email/profile. */
export interface CertificateVerification {
  verificationId: string;
  holderName: string;
  examTitle: string;
  score: number;
  grade: string;
  standardsTrack: StandardsTrack;
  status: CertificateStatus;
  issuedAt: string;
  expiresAt: string | null;
}

export const gradeForScore = (score: number): string =>
  score >= 90 ? 'Distinction' : score >= 80 ? 'Merit' : 'Pass';
