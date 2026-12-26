import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Award, BadgeCheck, CreditCard, History, Save, UserCircle } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { modulesApi } from '../services/modulesApi';
import type { UserProfile } from '../modules/profile/types';
import type { ExamResultRecord } from '../modules/exam-history/types';
import type { CertificateRecord } from '../modules/certificates/types';
import type { PaymentsStatus } from '../modules/payments/types';

// MODULES: profile + exam-history + certificates + payments (placeholder).
// Additive page: reads the new module APIs, degrades gracefully before
// the DB/schema is configured, and changes no existing flow.
const ProfilePage: React.FC = () => {
  const { user } = useAppContext();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [results, setResults] = useState<ExamResultRecord[]>([]);
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);
  const [payments, setPayments] = useState<PaymentsStatus | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    modulesApi.fetchProfile().then((d) => d && setProfile(d.profile));
    modulesApi.fetchResults().then(setResults);
    modulesApi.fetchCertificates().then(setCertificates);
    modulesApi.fetchPaymentsStatus().then(setPayments);
  }, []);

  if (!user) return null;

  const field = (label: string, key: keyof UserProfile, type = 'text') => (
    <label className="block">
      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</span>
      <input
        type={type}
        value={(profile?.[key] as string | number | null) ?? ''}
        onChange={(e) =>
          setProfile((p) => (p ? { ...p, [key]: e.target.value } : p))}
        className="mt-1 w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-gray-900 dark:text-white"
      />
    </label>
  );

  const save = async () => {
    if (!profile) return;
    setSaving(true);
    setMessage(null);
    try {
      const saved = await modulesApi.saveProfile({
        phone: profile.phone || null,
        country: profile.country || null,
        city: profile.city || null,
        company: profile.company || null,
        jobTitle: profile.jobTitle || null,
        qualification: profile.qualification || null,
        yearsExperience:
          profile.yearsExperience === null || profile.yearsExperience === ('' as never)
            ? null
            : Number(profile.yearsExperience),
        linkedinUrl: profile.linkedinUrl || null,
      });
      setProfile(saved);
      setMessage('Profile saved.');
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Could not save profile.');
    } finally {
      setSaving(false);
    }
  };

  const section = 'bg-white dark:bg-gray-800 rounded-xl shadow p-6';
  const heading = 'flex items-center gap-2 text-xl font-bold text-gray-900 dark:text-white mb-4';

  return (
    <div className="container mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{user.name}</h1>
        <p className="text-gray-600 dark:text-gray-400">
          {user.email} · <span className="capitalize">{user.type}</span> account
        </p>
      </div>

      <section className={section}>
        <h2 className={heading}><UserCircle className="w-5 h-5" /> My profile</h2>
        {profile ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {field('Phone / WhatsApp', 'phone', 'tel')}
              {field('Country', 'country')}
              {field('City', 'city')}
              {field('Company', 'company')}
              {field('Job title', 'jobTitle')}
              {field('Qualification', 'qualification')}
              {field('Years of experience', 'yearsExperience', 'number')}
              {field('LinkedIn URL', 'linkedinUrl', 'url')}
            </div>
            <button
              onClick={save}
              disabled={saving}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-md text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-60"
            >
              <Save className="w-4 h-4" /> {saving ? 'Saving…' : 'Save profile'}
            </button>
            {message && <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">{message}</p>}
          </>
        ) : (
          <p className="text-gray-500">Profile storage is being set up — your account works as before.</p>
        )}
      </section>

      <section className={section}>
        <h2 className={heading}><History className="w-5 h-5" /> My exams</h2>
        {results.length ? (
          <ul className="divide-y dark:divide-gray-700">
            {results.map((r) => (
              <li key={r.id} className="py-3 flex flex-wrap justify-between gap-2">
                <span className="text-gray-900 dark:text-white">
                  {r.examTitle ?? 'Exam'} · <span className="capitalize">{r.attemptType}</span>
                </span>
                <span className={r.passed ? 'text-green-600' : 'text-red-500'}>
                  {Math.round(r.score)}% · {r.passed ? 'Passed' : 'Not passed'} ·{' '}
                  {new Date(r.completedAt).toLocaleDateString('en-GB')}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-500">No completed exams recorded yet.</p>
        )}
        <button onClick={() => navigate('/dashboard')} className="mt-3 text-primary-600 hover:underline">
          Go to exams
        </button>
      </section>

      <section className={section}>
        <h2 className={heading}><Award className="w-5 h-5" /> My certificates</h2>
        {certificates.length ? (
          <ul className="divide-y dark:divide-gray-700">
            {certificates.map((c) => (
              <li key={c.id} className="py-3 flex flex-wrap justify-between gap-2">
                <span className="text-gray-900 dark:text-white">
                  {c.examTitle} · {c.grade} · {Math.round(c.score)}%
                </span>
                <span className="text-sm text-gray-500 flex items-center gap-1">
                  <BadgeCheck className="w-4 h-4 text-[#b8912f]" />
                  {c.verificationId} · {c.status} ·{' '}
                  {new Date(c.issuedAt).toLocaleDateString('en-GB')}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-500">Pass a certification exam to earn your first certificate.</p>
        )}
      </section>

      <section className={section}>
        <h2 className={heading}><CreditCard className="w-5 h-5" /> Plan &amp; payment</h2>
        <p className="text-gray-600 dark:text-gray-300">
          Current plan: <strong className="capitalize">{user.type}</strong>
          {payments && !payments.configured &&
            ' · Online payment is coming soon — premium is currently granted by the admin.'}
        </p>
        {payments?.plans?.length ? (
          <ul className="mt-3 space-y-1 text-sm text-gray-500">
            {payments.plans.map((p) => (
              <li key={p.id}>
                {p.name}
                {p.amountMinor !== null
                  ? ` — ${(p.amountMinor / 100).toFixed(2)} ${p.currency} / ${p.billingPeriod}`
                  : ' — price to be announced'}
                {!p.isActive && p.code !== 'free' ? ' (coming soon)' : ''}
              </li>
            ))}
          </ul>
        ) : null}
      </section>
    </div>
  );
};

export default ProfilePage;
