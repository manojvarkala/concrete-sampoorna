import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Award, BookOpen, Clock, ListChecks, Target } from 'lucide-react';
import { ExamConfig, AttemptType } from '../../types';
import { useAppContext } from '../../context/AppContext';
import { FREE_PRACTICE_LIMIT, PAID_EXAM_LIMIT } from '../../constants';

const ExamCard: React.FC<{ exam: ExamConfig }> = ({ exam }) => {
  const navigate = useNavigate();
  const { user, attempts } = useAppContext();
  const practiceAttempts = attempts[`${exam.id}_practice`] || 0;
  const paidAttempts = attempts[`${exam.id}_paid`] || 0;
  const canPractice = user?.type === 'premium' || user?.type === 'admin' || practiceAttempts < FREE_PRACTICE_LIMIT;
  const canPaid = user?.type !== 'free' && paidAttempts < PAID_EXAM_LIMIT;
  const start = (t: AttemptType) => navigate(`/exam/${exam.id}/${t}`);
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card transition hover:-translate-y-1 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900">
      <div className="h-1.5 bg-gradient-to-r from-primary-800 via-primary-600 to-gold-500" />
      <div className="flex-1 p-6">
        <h3 className="text-xl font-bold">{exam.title}</h3>
        <p className="mt-2 min-h-10 text-sm text-slate-500">{exam.topic}</p>
        <div className="mt-5 grid grid-cols-3 gap-2 text-center text-xs">
          <span className="rounded-xl bg-slate-100 px-2 py-3 dark:bg-slate-800"><ListChecks className="mx-auto mb-1 h-4 w-4 text-primary-600" />{exam.totalQuestions} questions</span>
          <span className="rounded-xl bg-slate-100 px-2 py-3 dark:bg-slate-800"><Clock className="mx-auto mb-1 h-4 w-4 text-primary-600" />{exam.duration} mins</span>
          <span className="rounded-xl bg-slate-100 px-2 py-3 dark:bg-slate-800"><Target className="mx-auto mb-1 h-4 w-4 text-primary-600" />{exam.passingScore}% pass</span>
        </div>
      </div>
      <div className="space-y-3 border-t border-slate-100 p-5 dark:border-slate-800">
        <div>
          <button onClick={() => start('practice')} disabled={!canPractice} className="flex w-full items-center justify-center rounded-xl bg-primary-700 px-4 py-3 text-sm font-semibold text-white hover:bg-primary-800 disabled:cursor-not-allowed disabled:bg-slate-300"><BookOpen className="mr-2 h-4 w-4" />Practice — no certificate</button>
          <p className="mt-1 text-center text-xs text-slate-500">{canPractice ? `${Math.max(0, FREE_PRACTICE_LIMIT - practiceAttempts)} free attempts left` : 'No practice attempts left'}</p>
        </div>
        <div>
          <button onClick={() => start('paid')} disabled={!canPaid} className="flex w-full items-center justify-center rounded-xl bg-gold-500 px-4 py-3 text-sm font-bold text-primary-950 hover:bg-gold-400 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"><Award className="mr-2 h-4 w-4" />Certification exam</button>
          <p className="mt-1 text-center text-xs text-slate-500">{user?.type === 'free' ? 'Premium only · certificate on pass' : `${Math.max(0, PAID_EXAM_LIMIT - paidAttempts)} attempts remaining · certificate on pass`}</p>
        </div>
      </div>
    </article>
  );
};
export default ExamCard;
