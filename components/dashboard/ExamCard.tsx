
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ExamConfig, AttemptType } from '../../types';
import { useAppContext } from '../../context/AppContext';
import { FREE_PRACTICE_LIMIT, PAID_EXAM_LIMIT } from '../../constants';
import { BookOpen, Award, AlertTriangle, CheckCircle } from 'lucide-react';

interface ExamCardProps {
  exam: ExamConfig;
}

const ExamCard: React.FC<ExamCardProps> = ({ exam }) => {
  const navigate = useNavigate();
  const { user, attempts } = useAppContext();

  const practiceAttempts = attempts[`${exam.id}_practice`] || 0;
  const paidAttempts = attempts[`${exam.id}_paid`] || 0;

  const canTakePractice = user?.type === 'premium' || practiceAttempts < FREE_PRACTICE_LIMIT;
  const canTakePaid = user?.type !== 'free' && paidAttempts < PAID_EXAM_LIMIT;

  const handleStartExam = (type: AttemptType) => {
    navigate(`/exam/${exam.id}/${type}`);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden transition-transform duration-300 hover:scale-105 hover:shadow-xl">
      <div className="p-6">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white">{exam.title}</h3>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 h-10">{exam.topic}</p>
        <div className="mt-4 flex flex-wrap gap-2 text-xs text-gray-500 dark:text-gray-300">
            <span className="bg-primary-100 dark:bg-primary-900 text-primary-800 dark:text-primary-200 px-2 py-1 rounded-full">{exam.totalQuestions} Questions</span>
            <span className="bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 px-2 py-1 rounded-full">{exam.duration} mins</span>
            <span className="bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 px-2 py-1 rounded-full">{exam.passingScore}% to Pass</span>
        </div>
      </div>
      <div className="bg-gray-50 dark:bg-gray-700 p-4 space-y-4">
        {/* Practice Button */}
        <div>
            <button
              onClick={() => handleStartExam('practice')}
              disabled={!canTakePractice}
              className="w-full flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 disabled:bg-gray-400 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
            >
              <BookOpen className="w-4 h-4 mr-2"/>
              Practice
            </button>
            <div className="text-xs text-center mt-1 text-gray-500 dark:text-gray-400">
                {user?.type === 'premium' ? (
                     <span className="flex items-center justify-center text-green-600 dark:text-green-400"><CheckCircle className="w-3 h-3 mr-1"/>Unlimited attempts</span>
                ) : canTakePractice ? (
                    <span>{FREE_PRACTICE_LIMIT - practiceAttempts} of {FREE_PRACTICE_LIMIT} attempts left</span>
                ) : (
                    <span className="flex items-center justify-center text-red-500"><AlertTriangle className="w-3 h-3 mr-1"/>No attempts left</span>
                )}
            </div>
        </div>
        {/* Paid Exam Button */}
        <div>
            <button
              onClick={() => handleStartExam('paid')}
              disabled={!canTakePaid}
              className="w-full flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-primary-800 dark:text-primary-200 bg-yellow-400 hover:bg-yellow-500 disabled:bg-gray-400 disabled:text-gray-600 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500"
            >
              <Award className="w-4 h-4 mr-2"/>
              Take Official Exam
            </button>
            <div className="text-xs text-center mt-1 text-gray-500 dark:text-gray-400">
                {user?.type === 'free' ? (
                     <span className="flex items-center justify-center text-yellow-600 dark:text-yellow-400"><AlertTriangle className="w-3 h-3 mr-1"/>Premium only</span>
                ) : canTakePaid ? (
                    <span>{PAID_EXAM_LIMIT - paidAttempts} of {PAID_EXAM_LIMIT} attempts remaining</span>
                ) : (
                    <span className="flex items-center justify-center text-red-500"><AlertTriangle className="w-3 h-3 mr-1"/>No attempts left</span>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default ExamCard;
