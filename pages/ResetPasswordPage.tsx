import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { mockApi } from '../services/mockApi';

const inputCls = 'mt-1 block w-full rounded-md border px-3 py-2 sm:text-sm dark:bg-gray-700 dark:text-white';

const ResetPasswordPage: React.FC = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      await mockApi.resetPassword(params.get('token') || '', password);
      navigate('/login');
    } catch (err: any) {
      setError(err?.message || 'Reset failed.');
    } finally { setBusy(false); }
  };
  return (
    <div className="mx-auto max-w-md rounded-3xl bg-white p-8 shadow-card dark:bg-slate-900">
      <h1 className="text-2xl font-bold">Set a new password</h1>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="password" className="block text-sm font-medium">New password</label>
          <input id="password" type="password" className={inputCls} value={password}
            onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" minLength={10} required />
          <p className="mt-1 text-xs text-gray-500">At least 10 characters. All existing sessions will be signed out.</p>
        </div>
        {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
        <button type="submit" disabled={busy}
          className="w-full rounded-md bg-primary-600 py-2 px-4 font-medium text-white hover:bg-primary-700 disabled:opacity-50">
          {busy ? 'Please wait…' : 'Reset password'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm"><Link to="/login" className="font-medium text-primary-600 hover:underline">Back to sign in</Link></p>
    </div>
  );
};
export default ResetPasswordPage;
