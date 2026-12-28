import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { Shield } from 'lucide-react';
import { APP_TAGLINE, TRAINER_PROFILE } from '../constants';
import Logo from '../components/common/Logo';
import { mockApi, AuthStatus } from '../services/mockApi';

// Real email + password login. Registration flow is admin-first:
// until the admin account exists, only the admin setup form is shown
// (requires the server setup code); afterwards users register as free.
type Mode = 'login' | 'register' | 'setup' | 'forgot';

const inputCls =
  'mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm px-3 py-2 border';

const LoginPage: React.FC = () => {
  const { login, register, bootstrapAdmin, user } = useAppContext();
  const navigate = useNavigate();
  const [status, setStatus] = useState<AuthStatus | null>(null);
  const [mode, setMode] = useState<Mode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [setupCode, setSetupCode] = useState('');
  const [phone, setPhone] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [socialProfiles, setSocialProfiles] = useState('');
  const [talentPoolOptIn, setTalentPoolOptIn] = useState(false);
  const [reminderOptIn, setReminderOptIn] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    mockApi.authStatus().then((s) => {
      setStatus(s);
      if (s.configured && !s.hasAdmin) setMode('setup');
    });
  }, []);

  useEffect(() => {
    if (user) navigate('/dashboard');
  }, [user, navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'setup') await bootstrapAdmin(name, email, password, setupCode);
      else if (mode === 'register') await register(name, email, password, {
        phone: phone.trim() || undefined,
        linkedinUrl: linkedinUrl.trim() || undefined,
        socialProfiles: socialProfiles.trim() || undefined,
        talentPoolOptIn, reminderOptIn,
      });
      else if (mode === 'forgot') {
        setNotice(await mockApi.forgotPassword(email));
        return;
      }
      else await login(email, password);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err?.message || 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex items-center justify-center">
      <div className="w-full max-w-md">
        <div className="overflow-hidden rounded-t-3xl bg-primary-900 px-8 py-9 text-center text-white shadow-card">
          <div className="flex justify-center"><Logo size={64} variant="wide" /></div>
          <p className="mt-3 text-xs font-bold uppercase tracking-[.25em] text-gold-400">Exam Sampoorna</p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight">Concrete Sampoorna</h1>
          <p className="mt-3 text-sm text-primary-100">
            {APP_TAGLINE}
          </p>
        </div>

        <div className="rounded-b-3xl border-t-4 border-gold-500 bg-white p-6 shadow-card dark:bg-slate-900">
          {status && !status.configured ? (
            <div className="text-sm text-gray-700 dark:text-gray-300 space-y-2">
              <p className="font-semibold flex items-center gap-2"><Shield className="w-4 h-4" /> Sign-in is being set up</p>
              <p>
                Authentication is not configured on the server yet. The admin must set
                DATABASE_URL and AUTH_SECRET, run the database schema, then create the
                admin account here first — user registration opens after that.
              </p>
            </div>
          ) : (
            <>
              {mode === 'setup' ? (
                <div className="mb-4 text-sm text-gray-700 dark:text-gray-300">
                  <p className="font-semibold flex items-center gap-2"><Shield className="w-4 h-4" /> Create the admin account first</p>
                  <p className="mt-1">No admin exists yet, so registration is closed. Enter the server setup code to create the admin account; user registration opens afterwards.</p>
                </div>
              ) : (
                <div className="flex mb-4 rounded-md overflow-hidden border dark:border-gray-600">
                  {(['login', 'register'] as Mode[]).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => { setMode(m); setError(''); }}
                      className={`flex-1 py-2 text-sm font-medium ${mode === m ? 'bg-primary-600 text-white' : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300'}`}
                    >
                      {m === 'login' ? 'Sign in' : 'Register'}
                    </button>
                  ))}
                </div>
              )}

              <form onSubmit={submit} className="space-y-4">
                {mode !== 'login' && (
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Full name</label>
                    <input id="name" className={inputCls} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required />
                  </div>
                )}
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
                  <input id="email" type="email" className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
                </div>
                {mode !== 'forgot' && (
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Password</label>
                  <input
                    id="password" type="password" className={inputCls} value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    minLength={mode === 'login' ? undefined : 10} required
                  />
                  {mode !== 'login' && <p className="mt-1 text-xs text-gray-500">At least 10 characters.</p>}
                </div>
                )}
                {mode === 'register' && (
                  <>
                    <div>
                      <label htmlFor="phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Mobile number (optional)</label>
                      <input id="phone" type="tel" className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" />
                    </div>
                    <div>
                      <label htmlFor="linkedinUrl" className="block text-sm font-medium text-gray-700 dark:text-gray-300">LinkedIn profile (optional)</label>
                      <input id="linkedinUrl" type="url" className={inputCls} value={linkedinUrl} onChange={(e) => setLinkedinUrl(e.target.value)} placeholder="https://www.linkedin.com/in/…" />
                    </div>
                    <div>
                      <label htmlFor="socialProfiles" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Other social profiles (optional)</label>
                      <input id="socialProfiles" className={inputCls} value={socialProfiles} onChange={(e) => setSocialProfiles(e.target.value)} placeholder="Facebook / Instagram / X profile links" />
                    </div>
                    <label className="flex items-start gap-3 text-sm text-gray-700 dark:text-gray-300">
                      <input type="checkbox" className="mt-0.5" checked={talentPoolOptIn}
                        onChange={(e) => setTalentPoolOptIn(e.target.checked)} />
                      <span>
                        <strong>Talent pool (optional, separate consent):</strong> include my
                        profile in the Concrete Sampoorna talent pool and contact me about
                        relevant job opportunities. My profile/CV will not be shared with any
                        employer without my specific consent. Leaving this unticked does not
                        affect my exams or training in any way.
                      </span>
                    </label>
                    <label className="flex items-start gap-3 text-sm text-gray-700 dark:text-gray-300">
                      <input type="checkbox" className="mt-0.5" checked={reminderOptIn}
                        onChange={(e) => setReminderOptIn(e.target.checked)} />
                      <span>
                        <strong>Reminder (optional):</strong> email me a reminder if I do
                        not finish verifying my account. No reminder is sent without
                        this tick.
                      </span>
                    </label>
                  </>
                )}
                {mode === 'setup' && (
                  <div>
                    <label htmlFor="setupCode" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Admin setup code</label>
                    <input id="setupCode" type="password" className={inputCls} value={setupCode} onChange={(e) => setSetupCode(e.target.value)} autoComplete="off" required />
                  </div>
                )}
                {error && <p className="text-sm text-red-600 dark:text-red-400" role="alert">{error}</p>}
                {notice && <p className="text-sm text-green-700" role="status">{notice}</p>}
                {mode === 'login' && (
                  <p className="text-sm"><button type="button" className="font-medium text-primary-600 hover:underline"
                    onClick={() => { setMode('forgot'); setError(''); setNotice(''); }}>Forgot password?</button></p>
                )}
                {mode === 'forgot' && (
                  <p className="text-sm"><button type="button" className="font-medium text-primary-600 hover:underline"
                    onClick={() => { setMode('login'); setError(''); setNotice(''); }}>Back to sign in</button></p>
                )}
                <button
                  type="submit" disabled={busy}
                  className="w-full py-2 px-4 rounded-md bg-primary-600 hover:bg-primary-700 text-white font-medium disabled:opacity-50"
                >
                  {busy ? 'Please wait…' : mode === 'setup' ? 'Create admin account' : mode === 'register' ? 'Create free account' : mode === 'forgot' ? 'Send reset link' : 'Sign in'}
                </button>
                {mode === 'register' && (
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Free account: practice exams with limited attempts. Premium/certification access is granted by the admin.
                    {' '}By creating an account you agree to our{' '}
                    <Link to="/terms" className="font-medium text-primary-600 hover:underline">Terms of Use</Link>
                    {' '}and{' '}
                    <Link to="/privacy" className="font-medium text-primary-600 hover:underline">Privacy Policy</Link>.
                  </p>
                )}
              </form>
            </>
          )}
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
