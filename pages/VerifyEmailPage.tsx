import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { mockApi } from '../services/mockApi';

const VerifyEmailPage: React.FC = () => {
  const [params] = useSearchParams();
  const [state, setState] = useState<'working' | 'ok' | 'error'>('working');
  const [msg, setMsg] = useState('');
  useEffect(() => {
    const token = params.get('token') || '';
    mockApi.verifyEmail(token)
      .then(() => setState('ok'))
      .catch((e: any) => { setState('error'); setMsg(e?.message || 'Verification failed.'); });
  }, [params]);
  return (
    <div className="mx-auto max-w-md rounded-3xl bg-white p-8 text-center shadow-card dark:bg-slate-900">
      <h1 className="text-2xl font-bold">Email verification</h1>
      {state === 'working' && <p className="mt-4">Verifying…</p>}
      {state === 'ok' && <p className="mt-4 text-green-700">✅ Your email is verified. Thank you.</p>}
      {state === 'error' && <p className="mt-4 text-red-600" role="alert">{msg}</p>}
      <p className="mt-6"><Link to="/dashboard" className="font-medium text-primary-600 hover:underline">Go to dashboard</Link></p>
    </div>
  );
};
export default VerifyEmailPage;
