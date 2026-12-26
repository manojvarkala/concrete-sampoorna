import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Award, BookOpen, Download, XCircle } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

const ResultsPage: React.FC = () => {
  const { lastResult } = useAppContext();
  const navigate = useNavigate();
  if (!lastResult) return <div className="mx-auto max-w-lg rounded-2xl bg-white p-10 text-center shadow-card dark:bg-slate-900"><p>No result to display.</p><button onClick={() => navigate('/dashboard')} className="mt-4 rounded-xl bg-primary-700 px-5 py-2.5 font-semibold text-white">Go to Dashboard</button></div>;
  const { examTitle, score, passed, totalQuestions, correctAnswers, passingScore, attemptType } = lastResult;
  const isCertification = attemptType === 'paid';
  return (
    <div className="mx-auto max-w-2xl overflow-hidden rounded-3xl bg-white text-center shadow-card dark:bg-slate-900">
      <div className="bg-primary-900 px-8 py-8 text-white"><p className="text-xs font-bold uppercase tracking-[.25em] text-gold-400">{isCertification ? 'Certification result' : 'Practice result'}</p><h1 className="mt-2 text-2xl font-bold">{examTitle}</h1></div>
      <div className="p-8">
        <div className={`mx-auto flex h-24 w-24 items-center justify-center rounded-full ${passed ? 'bg-emerald-100' : 'bg-red-100'}`}>{passed ? <Award className="h-14 w-14 text-emerald-600" /> : <XCircle className="h-14 w-14 text-red-500" />}</div>
        <p className={`mt-5 text-6xl font-extrabold ${passed ? 'text-emerald-600' : 'text-red-500'}`}>{score}%</p>
        <p className="mt-2 text-slate-500">{correctAnswers} of {totalQuestions} correct · passing score {passingScore}%</p>
        <div className="mt-6 rounded-2xl bg-slate-100 p-4 dark:bg-slate-800">
          <p className="font-semibold">{passed ? 'Congratulations, you passed!' : 'Not passed yet — keep practising.'}</p>
          {!isCertification && <p className="mt-1 flex items-center justify-center gap-2 text-sm text-slate-500"><BookOpen className="h-4 w-4" />Practice exams do not carry a certificate.</p>}
          {isCertification && passed && <p className="mt-1 text-sm text-slate-500">Your certificate is ready to view and download.</p>}
        </div>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <button onClick={() => navigate('/dashboard')} className="flex items-center justify-center rounded-xl border border-slate-300 px-6 py-3 font-semibold"><ArrowLeft className="mr-2 h-5 w-5" />Back to Dashboard</button>
          {passed && isCertification && <button onClick={() => navigate('/certificate')} className="flex items-center justify-center rounded-xl bg-gold-500 px-6 py-3 font-bold text-primary-950 hover:bg-gold-400"><Download className="mr-2 h-5 w-5" />View Certificate</button>}
        </div>
      </div>
    </div>
  );
};
export default ResultsPage;
