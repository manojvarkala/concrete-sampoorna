import React from 'react';
import { useAppContext } from '../context/AppContext';
import ExamCard from '../components/dashboard/ExamCard';
import Spinner from '../components/common/Spinner';

const DashboardPage: React.FC = () => {
  const { exams, user, isLoading } = useAppContext();

  if (isLoading) {
    return <Spinner text="Loading exams..." />;
  }

  return (
    <div className="container mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Concrete QA/QC Exams</h1>
        <p className="mt-2 text-lg text-gray-600 dark:text-gray-400">Welcome back, {user?.name}! Choose a subject exam to begin.</p>
      </div>
      {exams.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {exams.map(exam => (
            <ExamCard key={exam.id} exam={exam} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-gray-100 dark:bg-gray-800 rounded-lg">
          <h2 className="text-xl font-semibold">No Exams Available</h2>
          <p className="text-gray-500 mt-2">Please check back later or contact an administrator.</p>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;