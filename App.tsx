
import React from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AppProvider, useAppContext } from './context/AppContext';
import Header from './components/common/Header';
import DashboardPage from './pages/DashboardPage';
import ExamPage from './pages/ExamPage';
import ResultsPage from './pages/ResultsPage';
import AdminPage from './pages/AdminPage';
import LoginPage from './pages/LoginPage';
import CertificatePage from './pages/CertificatePage';
import InstructionsPage from './pages/InstructionsPage';
import ProfilePage from './pages/ProfilePage';
import HomePage from './pages/HomePage';
import PolicyPage from './pages/PolicyPage';
import TrainersPage from './pages/TrainersPage';
import VerifyPage from './pages/VerifyPage';
import VerifyEmailPage from './pages/VerifyEmailPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import BookstoreSection from './components/home/BookstoreSection';
import { Link } from 'react-router-dom';

const App: React.FC = () => {
  return (
    <AppProvider>
      <HashRouter>
        <Main />
      </HashRouter>
    </AppProvider>
  );
};

/** Scroll to top on every route change (HashRouter keeps scroll otherwise). */
const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  React.useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
};

const Main: React.FC = () => {
  const { user, isAuthLoading } = useAppContext();
  if (isAuthLoading) {
    return <div className="min-h-screen flex items-center justify-center text-gray-500">Loading…</div>;
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-100 dark:bg-slate-950">
      <ScrollToTop />
      <Header />
      <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<PolicyPage page="about" />} />
          <Route path="/privacy" element={<PolicyPage page="privacy" />} />
          <Route path="/terms" element={<PolicyPage page="terms" />} />
          <Route path="/refund" element={<PolicyPage page="refund" />} />
          <Route path="/disclaimer" element={<PolicyPage page="disclaimer" />} />
          <Route path="/bookstore" element={<div className="mx-auto max-w-7xl"><BookstoreSection /></div>} />
          <Route path="/trainers" element={<TrainersPage />} />
          <Route path="/verify" element={<VerifyPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/dashboard" element={user ? <DashboardPage /> : <Navigate to="/login" />} />
          <Route path="/exam/:examId/:type" element={user ? <ExamPage /> : <Navigate to="/login" />} />
          <Route path="/results" element={user ? <ResultsPage /> : <Navigate to="/login" />} />
          <Route path="/certificate" element={user ? <CertificatePage /> : <Navigate to="/login" />} />
          <Route path="/instructions" element={user ? <InstructionsPage /> : <Navigate to="/login" />} />
          <Route path="/profile" element={user ? <ProfilePage /> : <Navigate to="/login" />} />
          <Route path="/admin" element={!user ? <Navigate to="/login" /> : user.type === 'admin' ? <AdminPage /> : <Navigate to="/dashboard" />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
      <footer className="bg-primary-900 py-6 text-center text-sm text-primary-200">
        <p className="font-semibold text-white">Concrete Sampoorna <span className="text-gold-400">· Exam Sampoorna</span></p>
        <p className="mt-1 text-xs">Practice free. Certify when ready. Certificates only for passed certification exams.</p>
        <nav className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs">
          {[['/about','About Us'],['/trainers','Trainers'],['/privacy','Privacy Policy'],['/terms','Terms of Use'],['/refund','Refund Policy'],['/disclaimer','Disclaimer'],['/verify','Verify Certificate'],['/bookstore','Bookstore']].map(([to,label]) => (
            <Link key={to} to={to} className="hover:text-gold-400">{label}</Link>
          ))}
        </nav>
      </footer>
    </div>
  );
};

export default App;
