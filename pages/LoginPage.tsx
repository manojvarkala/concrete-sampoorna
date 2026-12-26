
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { User, Award, Shield } from 'lucide-react';
import { TRAINER_PROFILE } from '../constants';

type UserType = 'free' | 'premium' | 'admin';

const LoginPage: React.FC = () => {
  const { login } = useAppContext();
  const navigate = useNavigate();
  const [loadingType, setLoadingType] = useState<UserType | null>(null);

  const handleLogin = async (type: UserType) => {
    setLoadingType(type);
    await login(type);
    setLoadingType(null);
    navigate('/dashboard');
  };

  const LoginButton: React.FC<{ type: UserType; icon: React.ReactNode; label: string; description: string }> = ({ type, icon, label, description }) => (
    <button
      onClick={() => handleLogin(type)}
      disabled={loadingType !== null}
      className="flex flex-col items-center justify-center w-full p-6 text-center bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-xl hover:scale-105 transform transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed border-2 border-transparent hover:border-primary-500"
    >
      <div className="mb-4 text-primary-500">{icon}</div>
      <h3 className="text-xl font-semibold text-gray-800 dark:text-white">{label}</h3>
      <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">{description}</p>
      {loadingType === type && (
        <div className="mt-4">
            <div className="w-6 h-6 border-2 border-t-2 border-gray-200 border-t-primary-600 rounded-full animate-spin"></div>
        </div>
      )}
    </button>
  );

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-10rem)]">
      <div className="max-w-4xl w-full mx-auto p-4">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-5xl">Concrete Sampoorna</h1>
          <p className="mt-4 text-lg text-gray-600 dark:text-gray-300">
            Concrete QA/QC Academy by Manoj Balakrishnan. Select a profile to practise mix design, testing, ready-mix, precast and durability exams.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <LoginButton 
            type="free" 
            icon={<User size={48} />} 
            label="Free User" 
            description="Access practice exams with limited attempts." 
          />
          <LoginButton 
            type="premium" 
            icon={<Award size={48} />} 
            label="Premium User" 
            description="Unlimited practice and access to paid certification exams." 
          />
          <LoginButton 
            type="admin" 
            icon={<Shield size={48} />} 
            label="Admin" 
            description="Manage exams, questions, and system configurations." 
          />
        </div>
        <div className="mt-10 text-center">
          <p className="text-sm uppercase tracking-wide text-gray-500 dark:text-gray-400">Your trainer</p>
          <p className="mt-2 text-lg font-semibold text-gray-900 dark:text-white">{TRAINER_PROFILE.name}</p>
          <p className="text-gray-600 dark:text-gray-300">{TRAINER_PROFILE.title}</p>
          <p className="text-gray-600 dark:text-gray-300">{TRAINER_PROFILE.role}</p>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{TRAINER_PROFILE.qualifications}</p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
