import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, BadgeCheck, Search, ShieldCheck } from 'lucide-react';

interface VerifiedCertificate {
  verificationId: string;
  holderName: string;
  examTitle: string;
  score: number;
  grade: string;
  status: string;
  issuedAt: string;
  expiresAt: string | null;
}

const formatDate = (value: string | null) => {
  if (!value) return '—';
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? value
    : d.toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric' });
};

/** Public certificate verification: enter the ID printed on the
 *  certificate (CS-YYYY-XXXXXX); lookup via /api/certificates?verify=. */
const VerifyPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [verificationId, setVerificationId] = useState(searchParams.get('id') || '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [certificate, setCertificate] = useState<VerifiedCertificate | null>(null);

  const verify = useCallback(async (rawId: string) => {
    const id = rawId.trim().toUpperCase();
    if (!id) {
      setError('Enter the verification ID printed on the certificate.');
      setCertificate(null);
      return;
    }
    setBusy(true);
    setError(null);
    setCertificate(null);
    try {
      const res = await fetch(`/api/certificates?verify=${encodeURIComponent(id)}`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.certificate) {
        setError(data.error || 'No certificate found with that verification ID.');
        return;
      }
      setCertificate(data.certificate as VerifiedCertificate);
    } catch {
      setError('Verification is temporarily unavailable. Please try again later.');
    } finally {
      setBusy(false);
    }
  }, []);

  // Deep link support: /#/verify?id=CS-2026-XXXXXX checks immediately.
  useEffect(() => {
    const id = searchParams.get('id');
    if (id) verify(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const valid = certificate?.status === 'issued';

  return (
    <div className="mx-auto max-w-2xl">
      <div className="overflow-hidden rounded-3xl bg-white shadow-card dark:bg-slate-900">
        <div className="border-b-4 border-gold-500 bg-primary-900 px-8 py-8 text-white">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.25em] text-gold-400">
            <ShieldCheck className="h-4 w-4" /> Exam Sampoorna
          </p>
          <h1 className="mt-1 text-3xl font-extrabold">Verify a Certificate</h1>
          <p className="mt-2 text-sm text-primary-100">
            Enter the verification ID printed on a Concrete Sampoorna certificate
            (for example CS-2026-ABC123) to confirm it was issued by us.
          </p>
        </div>
        <div className="px-8 py-8">
          <form
            onSubmit={(e) => { e.preventDefault(); verify(verificationId); }}
            className="flex flex-col gap-3 sm:flex-row">
            <label htmlFor="verificationId" className="sr-only">Verification ID</label>
            <input
              id="verificationId"
              value={verificationId}
              onChange={(e) => setVerificationId(e.target.value)}
              placeholder="CS-2026-XXXXXXXXXX"
              autoComplete="off"
              className="w-full flex-1 rounded-xl border border-slate-300 px-4 py-3 font-mono text-sm uppercase tracking-wide focus:border-primary-500 focus:ring-primary-500 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
            />
            <button
              type="submit" disabled={busy}
              className="flex items-center justify-center rounded-xl bg-primary-700 px-5 py-3 text-sm font-semibold text-white hover:bg-primary-800 disabled:opacity-50">
              <Search className="mr-2 h-4 w-4" />
              {busy ? 'Checking…' : 'Verify'}
            </button>
          </form>

          {error && (
            <div className="mt-6 flex items-start gap-3 rounded-2xl bg-red-50 p-5 text-red-700 dark:bg-red-950 dark:text-red-300" role="alert">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}

          {certificate && (
            <div className={`mt-6 rounded-2xl border-2 p-6 ${valid
              ? 'border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950'
              : 'border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950'}`}>
              <p className={`flex items-center gap-2 font-bold ${valid
                ? 'text-emerald-700 dark:text-emerald-300'
                : 'text-amber-700 dark:text-amber-300'}`}>
                <BadgeCheck className="h-5 w-5" />
                {valid ? 'Valid certificate' : `Certificate status: ${certificate.status}`}
              </p>
              <dl className="mt-4 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                {[
                  ['Certificate holder', certificate.holderName],
                  ['Examination', certificate.examTitle],
                  ['Score', `${Math.round(certificate.score)}%`],
                  ['Grade', certificate.grade],
                  ['Verification ID', certificate.verificationId],
                  ['Date of issue', formatDate(certificate.issuedAt)],
                  ...(certificate.expiresAt
                    ? [['Expires', formatDate(certificate.expiresAt)]]
                    : []),
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</dt>
                    <dd className="mt-0.5 font-semibold text-slate-800 dark:text-slate-100">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          <p className="mt-6 text-xs leading-relaxed text-slate-500">
            Concrete Sampoorna certificates record successful completion of a
            Concrete Sampoorna examination. They are not an accredited
            professional licence and are not issued by ISO, BSI, ASTM, BIS or
            any standards body.
          </p>
        </div>
      </div>
    </div>
  );
};
export default VerifyPage;
