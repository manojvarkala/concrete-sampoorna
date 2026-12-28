import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { ExamConfig } from '../types';
import { Save, Settings, Users } from 'lucide-react';
import QuestionBankAdmin from '../components/admin/QuestionBankAdmin';
import QuestionReviewAdmin from '../components/admin/QuestionReviewAdmin';

const AdminPage: React.FC = () => {
  const { exams, updateExam } = useAppContext();
  const [selectedExamId, setSelectedExamId] = useState<string>('');
  const [currentConfig, setCurrentConfig] = useState<ExamConfig | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [users, setUsers] = useState<any[]>([]);
  const [userError, setUserError] = useState('');

  const loadUsers = async () => {
    try {
      const res = await fetch('/api/admin-users');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load users');
      setUsers(data.users || []);
    } catch (e: any) { setUserError(e?.message || 'Failed to load users'); }
  };
  useEffect(() => { loadUsers(); }, []);

  const setRole = async (userId: string, role: string) => {
    setUserError('');
    const res = await fetch('/api/admin-users', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, role }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { setUserError(data.error || 'Failed to update role'); return; }
    loadUsers();
  };

  useEffect(() => {
    if (exams.length > 0 && !selectedExamId) {
        setSelectedExamId(exams[0].id);
    }
  }, [exams, selectedExamId]);

  useEffect(() => {
    setCurrentConfig(exams.find(e => e.id === selectedExamId) || null);
  }, [selectedExamId, exams]);

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedExamId(e.target.value);
  };
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (currentConfig) {
      const { name, value } = e.target;
      setCurrentConfig({
        ...currentConfig,
        [name]: name === 'totalQuestions' || name === 'duration' || name === 'passingScore' ? Number(value) : value
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentConfig) {
      updateExam(currentConfig);
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2000);
    }
  };
  
  if (exams.length === 0) {
    return <div>Loading exam configurations...</div>;
  }
  
  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8 flex items-center gap-3">
        <Settings className="w-8 h-8 text-primary-600 dark:text-primary-400" />
        <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h1>
            <p className="mt-1 text-lg text-gray-600 dark:text-gray-400">Configure exam settings.</p>
        </div>
      </div>
      
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
        <div className="mb-6">
          <label htmlFor="exam-select" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Select Exam to Configure</label>
          <select
            id="exam-select"
            value={selectedExamId}
            onChange={handleSelectChange}
            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md"
          >
            {exams.map(exam => (
              <option key={exam.id} value={exam.id}>{exam.title}</option>
            ))}
          </select>
        </div>
        
        {currentConfig && (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Exam Title</label>
              <input type="text" name="title" id="title" value={currentConfig.title} onChange={handleInputChange} className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 dark:border-gray-600 dark:bg-gray-700 rounded-md" />
            </div>
            <div>
              <label htmlFor="topic" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Exam Topic (for AI)</label>
              <textarea name="topic" id="topic" value={currentConfig.topic} onChange={handleInputChange} rows={3} className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 dark:border-gray-600 dark:bg-gray-700 rounded-md" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label htmlFor="totalQuestions" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Number of Questions</label>
                <input type="number" name="totalQuestions" id="totalQuestions" value={currentConfig.totalQuestions} onChange={handleInputChange} className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 dark:border-gray-600 dark:bg-gray-700 rounded-md" />
              </div>
              <div>
                <label htmlFor="duration" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Duration (minutes)</label>
                <input type="number" name="duration" id="duration" value={currentConfig.duration} onChange={handleInputChange} className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 dark:border-gray-600 dark:bg-gray-700 rounded-md" />
              </div>
              <div>
                <label htmlFor="passingScore" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Passing Score (%)</label>
                <input type="number" name="passingScore" id="passingScore" value={currentConfig.passingScore} onChange={handleInputChange} className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 dark:border-gray-600 dark:bg-gray-700 rounded-md" />
              </div>
            </div>
            <div className="flex justify-end items-center">
              {isSaved && <span className="text-green-600 dark:text-green-400 mr-4">Changes saved!</span>}
              <button
                type="submit"
                className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
              >
                <Save className="w-4 h-4 mr-2" />
                Save Changes
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md mt-8">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          <Users className="w-5 h-5" /> Users &amp; roles
        </h2>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          Registration always creates a free account. Grant premium (certification exams) or admin here.
        </p>
        {userError && <p className="mt-3 text-sm text-red-600 dark:text-red-400">{userError}</p>}
        <div className="mt-4 divide-y dark:divide-gray-700">
          {users.map((u) => (
            <div key={u.id} className="py-3 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="font-medium text-gray-900 dark:text-white truncate">{u.name}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{u.email}{u.disabled ? ' · disabled' : ''}</p>
              </div>
              <select
                value={u.role}
                onChange={(e) => setRole(u.id, e.target.value)}
                className="rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white text-sm"
                aria-label={`Role for ${u.email}`}
              >
                <option value="free">Free</option>
                <option value="premium">Premium</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          ))}
          {users.length === 0 && !userError && <p className="py-3 text-sm text-gray-500">No users yet.</p>}
        </div>
      </div>

      <QuestionBankAdmin />
      <QuestionReviewAdmin />
    </div>
  );
};

export default AdminPage;