
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { Circle, Award, XCircle, ArrowLeft, Download } from 'lucide-react';

const ResultsPage: React.FC = () => {
  const { lastResult, user } = useAppContext();
  const navigate = useNavigate();

  if (!lastResult) {
    return (
      <div className="text-center">
        <p>No result to display. Please take an exam first.</p>
        <button onClick={() => navigate('/dashboard')} className="mt-4 px-4 py-2 text-white bg-primary-600 rounded-md">Go to Dashboard</button>
      </div>
    );
  }

  const { examTitle, score, passed, totalQuestions, correctAnswers, passingScore } = lastResult;

  const scoreColor = passed ? 'text-green-500' : 'text-red-500';

  return (
    <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 p-8 rounded-xl shadow-xl text-center">
      <div className={`mx-auto mb-6 w-24 h-24 flex items-center justify-center rounded-full ${passed ? 'bg-green-100 dark:bg-green-900' : 'bg-red-100 dark:bg-red-900'}`}>
        {passed ? <Award className="w-16 h-16 text-green-500" /> : <XCircle className="w-16 h-16 text-red-500" />}
      </div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Results for {examTitle}</h1>
      <p className={`mt-4 text-6xl font-bold ${scoreColor}`}>{score}%</p>
      <p className="mt-2 text-lg text-gray-600 dark:text-gray-400">
        You answered {correctAnswers} out of {totalQuestions} questions correctly.
      </p>
      <div className="mt-6 p-4 bg-gray-100 dark:bg-gray-700 rounded-lg">
        {passed ? (
          <p className="text-xl font-semibold text-green-600 dark:text-green-400">Congratulations, you passed!</p>
        ) : (
          <p className="text-xl font-semibold text-red-600 dark:text-red-400">Unfortunately, you did not pass.</p>
        )}
        <p className="text-sm text-gray-500 dark:text-gray-300 mt-1">Passing score was {passingScore}%.</p>
      </div>
      
      <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4">
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center justify-center px-6 py-3 text-base font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm hover:bg-gray-50 dark:hover:bg-gray-600"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Dashboard
        </button>
        {passed && (
          <button
            onClick={() => navigate('/certificate')}
            className="flex items-center justify-center px-6 py-3 text-base font-medium text-white bg-primary-600 border border-transparent rounded-md shadow-sm hover:bg-primary-700"
          >
            <Download className="w-5 h-5 mr-2" />
            View Certificate
          </button>
        )}
      </div>
    </div>
  );
};

export default ResultsPage;
