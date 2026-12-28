import React, { useState } from 'react';
import { mockApi } from '../services/mockApi';
import { Award, BookOpen, Layers, Target } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import ExamCard from '../components/dashboard/ExamCard';
import Spinner from '../components/common/Spinner';

const DashboardPage: React.FC = () => {
  const { exams, user, isLoading, attempts } = useAppContext();
  const [resendMsg, setResendMsg] = useState('');
  if (isLoading) return <Spinner text="Loading exams..." />;
  const practice = Object.entries(attempts).filter(([k]) => k.endsWith('_practice')).reduce((s, [, v]) => s + v, 0);
  const official = Object.entries(attempts).filter(([k]) => k.endsWith('_paid')).reduce((s, [, v]) => s + v, 0);
  const stats = [
    { icon: Layers, label: 'Subjects', value: exams.length },
    { icon: BookOpen, label: 'Practice attempts', value: practice },
    { icon: Award, label: 'Certification attempts', value: official },
    { icon: Target, label: 'Account', value: user?.type ?? '—' },
  ];
  return (
    <div className="mx-auto max-w-7xl">
      <section className="overflow-hidden rounded-3xl bg-primary-900 text-white shadow-card">
        <div className="border-b-4 border-gold-500 px-6 py-8 sm:px-10">
          <p className="text-xs font-bold uppercase tracking-[.25em] text-gold-400">Exam Sampoorna</p>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">Concrete QA/QC Dashboard</h1>
          <p className="mt-2 max-w-2xl text-primary-100">Welcome back, {user?.name}. Practise free, then take a certification exam when you are ready — certificates are issued only for passed certification exams.</p>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4">
          {stats.map(({ icon: Icon, label, value }) => (
            <div key={label} className="border-white/10 px-6 py-5 [&:nth-child(odd)]:border-r lg:border-r lg:last:border-r-0">
              <Icon className="h-5 w-5 text-gold-400" />
              <p className="mt-2 text-2xl font-bold capitalize">{value}</p>
              <p className="text-xs uppercase tracking-wide text-primary-200">{label}</p>
            </div>
          ))}
        </div>
      </section>
      {user && user.emailVerified === false && (
        <div className="mt-6 rounded-2xl border border-gold-500 bg-amber-50 p-4 text-sm text-amber-900">
          <strong>Please verify your email.</strong> We sent a verification link to {user.email}.
          You can keep practising meanwhile.
          <button type="button" className="ml-3 font-semibold underline"
            onClick={async () => {
              try { await mockApi.resendVerification(); setResendMsg('Verification email sent again.'); }
              catch (e: any) { setResendMsg(e?.message || 'Could not resend.'); }
            }}>Resend verification email</button>
          {resendMsg && <span className="ml-3" role="status">{resendMsg}</span>}
        </div>
      )}
      <div className="mb-5 mt-10 flex items-end justify-between">
        <div><h2 className="text-2xl font-bold">Subject exams</h2><p className="text-sm text-slate-500">Choose a subject to practise or certify.</p></div>
      </div>
      {exams.length ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">{exams.map(e => <ExamCard key={e.id} exam={e} />)}</div>
      ) : (
        <div className="rounded-2xl bg-white p-16 text-center shadow-card dark:bg-slate-900"><h2 className="text-xl font-semibold">No exams available</h2><p className="mt-2 text-slate-500">Please check back later.</p></div>
      )}
    </div>
  );
};
export default DashboardPage;
