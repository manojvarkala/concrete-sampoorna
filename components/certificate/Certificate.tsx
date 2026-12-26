import React from 'react';
import { Page, Text, View, Document, StyleSheet } from '@react-pdf/renderer';
import { CERTIFICATE_CONFIG } from '../../constants';

/**
 * Concrete Sampoorna certificate — A4 landscape, print/PDF friendly.
 * Elegant navy & gold on ivory, typographic seal (no stock imagery),
 * verification ID with QR placeholder, score/grade and standards context.
 * Built-in PDF fonts only, so rendering never depends on network fetches.
 */

const NAVY = '#0b1f3a';
const NAVY_SOFT = '#1d3a5f';
const GOLD = '#b8912f';
const GOLD_LIGHT = '#d9bc6a';
const IVORY = '#fdfbf6';
const INK = '#1f2937';
const MUTED = '#5b6472';

const styles = StyleSheet.create({
  page: {
    backgroundColor: IVORY,
    color: INK,
    padding: 20,
    fontFamily: 'Helvetica',
  },
  outerFrame: {
    flex: 1,
    borderWidth: 2.5,
    borderColor: NAVY,
    padding: 7,
  },
  innerFrame: {
    flex: 1,
    borderWidth: 0.8,
    borderColor: GOLD,
    paddingHorizontal: 44,
    paddingTop: 14,
    paddingBottom: 10,
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  cornerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  corner: {
    width: 16,
    height: 16,
    borderColor: GOLD,
  },
  cornerTL: { borderTopWidth: 2, borderLeftWidth: 2 },
  cornerTR: { borderTopWidth: 2, borderRightWidth: 2 },
  cornerBL: { borderBottomWidth: 2, borderLeftWidth: 2 },
  cornerBR: { borderBottomWidth: 2, borderRightWidth: 2 },

  header: { alignItems: 'center' },
  seal: {
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 1.6,
    borderColor: GOLD,
    backgroundColor: NAVY,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  sealInner: {
    width: 37,
    height: 37,
    borderRadius: 18.5,
    borderWidth: 0.7,
    borderColor: GOLD_LIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sealText: {
    fontFamily: 'Times-Bold',
    fontSize: 17,
    color: GOLD_LIGHT,
    letterSpacing: 1,
  },
  institute: {
    fontFamily: 'Times-Bold',
    fontSize: 21,
    color: NAVY,
    letterSpacing: 3,
    textTransform: 'uppercase',
  },
  instituteSub: {
    fontSize: 9.5,
    color: NAVY_SOFT,
    letterSpacing: 4,
    textTransform: 'uppercase',
    marginTop: 3,
  },
  tagline: {
    fontFamily: 'Times-Italic',
    fontSize: 10,
    color: MUTED,
    marginTop: 7,
    textAlign: 'center',
  },
  ruleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 9,
    width: '72%',
  },
  rule: { flex: 1, height: 0.8, backgroundColor: GOLD },
  ruleDiamond: {
    width: 7,
    height: 7,
    backgroundColor: GOLD,
    transform: 'rotate(45deg)',
    marginHorizontal: 8,
  },

  titleBlock: { alignItems: 'center', marginTop: 6 },
  title: {
    fontFamily: 'Times-Bold',
    fontSize: 27,
    color: NAVY,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  certifies: {
    fontSize: 10.5,
    color: MUTED,
    letterSpacing: 2.5,
    textTransform: 'uppercase',
    marginTop: 12,
  },
  userName: {
    fontFamily: 'Times-BoldItalic',
    fontSize: 30,
    color: NAVY,
    marginTop: 8,
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: GOLD_LIGHT,
    minWidth: 380,
    textAlign: 'center',
  },
  achievement: {
    fontSize: 11.5,
    color: INK,
    lineHeight: 1.55,
    textAlign: 'center',
    marginTop: 12,
    maxWidth: 620,
  },
  examName: {
    fontFamily: 'Times-Bold',
    fontSize: 16,
    color: NAVY_SOFT,
    textAlign: 'center',
    marginTop: 6,
  },
  standards: {
    fontSize: 8.5,
    color: MUTED,
    lineHeight: 1.45,
    textAlign: 'center',
    marginTop: 9,
    maxWidth: 640,
  },

  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 11,
  },
  detailCell: {
    alignItems: 'center',
    paddingHorizontal: 22,
    borderLeftWidth: 0.7,
    borderLeftColor: GOLD_LIGHT,
  },
  detailCellFirst: { borderLeftWidth: 0 },
  detailLabel: {
    fontSize: 7.5,
    color: MUTED,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  detailValue: {
    fontFamily: 'Times-Bold',
    fontSize: 13,
    color: NAVY,
    marginTop: 3,
  },

  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: 9,
  },
  verifyBlock: { width: 190, alignItems: 'flex-start' },
  qrBox: {
    width: 62,
    height: 62,
    borderWidth: 0.9,
    borderColor: NAVY,
    backgroundColor: '#ffffff',
    padding: 4,
  },
  verifyId: {
    fontSize: 8,
    color: NAVY,
    marginTop: 5,
    letterSpacing: 0.6,
  },
  verifyNote: { fontSize: 7, color: MUTED, marginTop: 2, lineHeight: 1.4 },
  signatureBlock: { width: 230, alignItems: 'center' },
  signatureScript: {
    fontFamily: 'Times-Italic',
    fontSize: 21,
    color: NAVY_SOFT,
    marginBottom: 2,
  },
  signatureLine: {
    width: '100%',
    borderTopWidth: 0.9,
    borderTopColor: GOLD,
    paddingTop: 5,
    alignItems: 'center',
  },
  signatureName: { fontFamily: 'Times-Bold', fontSize: 11.5, color: NAVY },
  signatureTitle: { fontSize: 8.5, color: MUTED, marginTop: 2, letterSpacing: 1 },
  dateBlock: { width: 190, alignItems: 'flex-end' },
  dateValue: { fontFamily: 'Times-Bold', fontSize: 12, color: NAVY },
  dateLabel: {
    fontSize: 7.5,
    color: MUTED,
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginTop: 3,
  },
  disclaimer: {
    fontSize: 6.8,
    color: '#8a919c',
    textAlign: 'center',
    marginTop: 7,
    lineHeight: 1.35,
  },
});

/** Deterministic QR-style placeholder pattern seeded by the verification ID. */
const QrPlaceholder: React.FC<{ seed: string }> = ({ seed }) => {
  const cells = 21;
  const size = 54 / cells;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const next = () => {
    hash ^= hash << 13;
    hash ^= hash >> 17;
    hash ^= hash << 5;
    return ((hash >>> 0) % 100) / 100;
  };
  const inFinder = (x: number, y: number) =>
    (x < 7 && y < 7) || (x >= cells - 7 && y < 7) || (x < 7 && y >= cells - 7);
  const finderFilled = (x: number, y: number) => {
    const fx = x >= cells - 7 ? x - (cells - 7) : x;
    const fy = y >= cells - 7 ? y - (cells - 7) : y;
    const edge = fx === 0 || fx === 6 || fy === 0 || fy === 6;
    const core = fx >= 2 && fx <= 4 && fy >= 2 && fy <= 4;
    return edge || core;
  };
  const rows = [];
  for (let y = 0; y < cells; y++) {
    const row = [];
    for (let x = 0; x < cells; x++) {
      const filled = inFinder(x, y) ? finderFilled(x, y) : next() > 0.52;
      row.push(
        <View
          key={x}
          style={{
            width: size,
            height: size,
            backgroundColor: filled ? NAVY : '#ffffff',
          }}
        />,
      );
    }
    rows.push(
      <View key={y} style={{ flexDirection: 'row' }}>
        {row}
      </View>,
    );
  }
  return <View style={styles.qrBox}>{rows}</View>;
};

export interface CertificateProps {
  userName: string;
  examName: string;
  completionDate: string;
  /** Subject / examination area; defaults to the exam name. */
  subject?: string;
  /** Percentage score, e.g. 86. */
  score?: number;
  /** Grade label, e.g. "Distinction". Derived from score when omitted. */
  grade?: string;
  verificationId?: string;
}

export const gradeForScore = (score?: number): string | undefined => {
  if (score === undefined || Number.isNaN(score)) return undefined;
  if (score >= 90) return 'Distinction';
  if (score >= 75) return 'Merit';
  if (score >= 60) return 'Pass';
  return 'Completed';
};

const Certificate: React.FC<CertificateProps> = ({
  userName,
  examName,
  completionDate,
  subject,
  score,
  grade,
  verificationId = 'CS-PENDING-VERIFICATION',
}) => {
  const resolvedGrade = grade ?? gradeForScore(score);
  const details: Array<{ label: string; value: string }> = [
    { label: 'Subject', value: subject ?? examName },
    ...(score !== undefined ? [{ label: 'Score', value: `${Math.round(score)}%` }] : []),
    ...(resolvedGrade ? [{ label: 'Grade', value: resolvedGrade }] : []),
    { label: 'Date of Issue', value: completionDate },
  ];

  return (
    <Document
      title={`Certificate of Achievement — ${userName} — ${examName}`}
      author={CERTIFICATE_CONFIG.instituteName}
      subject={CERTIFICATE_CONFIG.tagline}
    >
      <Page size="A4" orientation="landscape" style={styles.page}>
        <View style={styles.outerFrame}>
          <View style={styles.innerFrame}>
            <View style={styles.cornerRow}>
              <View style={[styles.corner, styles.cornerTL]} />
              <View style={[styles.corner, styles.cornerTR]} />
            </View>

            <View style={styles.header}>
              <View style={styles.seal}>
                <View style={styles.sealInner}>
                  <Text style={styles.sealText}>CS</Text>
                </View>
              </View>
              <Text style={styles.institute}>{CERTIFICATE_CONFIG.instituteName}</Text>
              <Text style={styles.instituteSub}>{CERTIFICATE_CONFIG.instituteSubtitle}</Text>
              <Text style={styles.tagline}>{CERTIFICATE_CONFIG.tagline}</Text>
              <View style={styles.ruleRow}>
                <View style={styles.rule} />
                <View style={styles.ruleDiamond} />
                <View style={styles.rule} />
              </View>
            </View>

            <View style={styles.titleBlock}>
              <Text style={styles.title}>Certificate of Achievement</Text>
              <Text style={styles.certifies}>This is to certify that</Text>
              <Text style={styles.userName}>{userName}</Text>
              <Text style={styles.achievement}>
                has successfully completed the Concrete QA/QC examination in
              </Text>
              <Text style={styles.examName}>{examName}</Text>
              <Text style={styles.standards}>{CERTIFICATE_CONFIG.standardsNote}</Text>

              <View style={styles.detailsRow}>
                {details.map((d, i) => (
                  <View
                    key={d.label}
                    style={i === 0 ? [styles.detailCell, styles.detailCellFirst] : styles.detailCell}
                  >
                    <Text style={styles.detailLabel}>{d.label}</Text>
                    <Text style={styles.detailValue}>{d.value}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View>
              <View style={styles.footer}>
                <View style={styles.verifyBlock}>
                  <QrPlaceholder seed={verificationId} />
                  <Text style={styles.verifyId}>Verification ID: {verificationId}</Text>
                  <Text style={styles.verifyNote}>
                    Verify at {CERTIFICATE_CONFIG.verificationBaseUrl}
                  </Text>
                </View>

                <View style={styles.signatureBlock}>
                  <Text style={styles.signatureScript}>{CERTIFICATE_CONFIG.instituteHeadName}</Text>
                  <View style={styles.signatureLine}>
                    <Text style={styles.signatureName}>{CERTIFICATE_CONFIG.instituteHeadName}</Text>
                    <Text style={styles.signatureTitle}>
                      {CERTIFICATE_CONFIG.instituteHeadTitle}
                    </Text>
                    <Text style={styles.signatureTitle}>
                      {CERTIFICATE_CONFIG.instituteHeadRole}
                    </Text>
                  </View>
                </View>

                <View style={styles.dateBlock}>
                  <Text style={styles.dateValue}>{completionDate}</Text>
                  <Text style={styles.dateLabel}>Date of Issue</Text>
                </View>
              </View>
              <Text style={styles.disclaimer}>{CERTIFICATE_CONFIG.disclaimer}</Text>
            </View>

            <View style={styles.cornerRow}>
              <View style={[styles.corner, styles.cornerBL]} />
              <View style={[styles.corner, styles.cornerBR]} />
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );
};

export default Certificate;
