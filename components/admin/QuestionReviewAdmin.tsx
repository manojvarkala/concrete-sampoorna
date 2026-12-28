import React, { useCallback, useEffect, useState } from 'react';
import { ClipboardCheck } from 'lucide-react';
import { SYLLABUS } from '../../data/syllabus';

// Admin question review: list/filter bank rows, read question + options +
// answer + explanation, approve/unapprove one, selected, or every
// non-approved (draft/review) row in a subject. Status changes only —
// row content is never edited or overwritten here, so pre-existing rows
// (e.g. Manoj's Mix Design CS-MD-0006..0050) activate safely in place.
interface ReviewQuestion {
  id: string;
  externalId: string | null;
  subject: string;
  topic: string | null;
  difficulty: string;
  standards: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string | null;
  reference: string | null;
  status: string;
}

const LETTERS = ['A', 'B', 'C', 'D'];

const QuestionReviewAdmin: React.FC = () => {
  const [subject, setSubject] = useState('Mix Design');
  const [status, setStatus] = useState('non-approved');
  const [rows, setRows] = useState<ReviewQuestion[]>([]);
  const [total, setTotal] = useState(0);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [openId, setOpenId] = useState<string | null>(null);
  const [busy, setBusy] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      const q = new URLSearchParams({ view: 'list', status, limit: '500' });
      if (subject) q.set('subject', subject);
      const res = await fetch(`/api/admin-question-bank?${q.toString()}`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
      setRows(data.questions || []);
      setTotal(data.total ?? (data.questions || []).length);
      setSelected(new Set());
    } catch (e: any) {
      setError(e?.message || 'Could not load questions');
      setRows([]); setTotal(0);
    }
  }, [subject, status]);

  useEffect(() => { load(); }, [load]);

  const put = async (body: unknown, label: string) => {
    setBusy(label); setMessage(''); setError('');
    try {
      const res = await fetch('/api/admin-question-bank', {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
      setMessage(`${data.updated} question(s) updated.`);
      await load();
    } catch (e: any) {
      setError(e?.message || 'Update failed');
    } finally { setBusy(''); }
  };

  const rowKey = (r: ReviewQuestion) => r.externalId || r.id;
  const toggle = (key: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });

  const inputCls = 'mt-1 block rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm sm:text-sm';
  const btnCls = 'inline-flex items-center justify-center px-3 py-1.5 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-50';
  const ghostCls = 'inline-flex items-center justify-center px-3 py-1.5 text-sm font-medium rounded-md border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50';

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md mt-8">
      <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
        <ClipboardCheck className="w-5 h-5" /> Question review — approve / unapprove
      </h2>
      <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
        Only <b>approved</b> questions are served in exams. Approving changes status
        only — question text is never overwritten. Default view shows the
        non-approved Mix Design rows waiting for activation.
      </p>

      <div className="mt-4 flex flex-wrap items-end gap-4">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
          Subject
          <select className={inputCls} value={subject} onChange={(e) => setSubject(e.target.value)}>
            <option value="">All subjects</option>
            {SYLLABUS.map((s) => <option key={s.code} value={s.subject}>{s.subject}</option>)}
          </select>
        </label>
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
          Status
          <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="non-approved">Non-approved (draft + review)</option>
            <option value="approved">Approved</option>
            <option value="draft">Draft</option>
            <option value="review">Review</option>
            <option value="retired">Retired</option>
            <option value="all">All</option>
          </select>
        </label>
        <button type="button" className={ghostCls} onClick={load}>Refresh</button>
        <span className="text-sm text-gray-500">{total} question(s) match</span>
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" className={btnCls} disabled={!selected.size || !!busy}
          onClick={() => put({ action: 'set-status', ids: [...selected], status: 'approved' }, 'bulk-approve')}>
          {busy === 'bulk-approve' ? 'Approving…' : `Approve selected (${selected.size})`}
        </button>
        <button type="button" className={ghostCls} disabled={!selected.size || !!busy}
          onClick={() => put({ action: 'set-status', ids: [...selected], status: 'draft' }, 'bulk-unapprove')}>
          {busy === 'bulk-unapprove' ? 'Unapproving…' : `Unapprove selected (${selected.size})`}
        </button>
        <button type="button" className={btnCls} disabled={!subject || !!busy}
          onClick={() => {
            if (window.confirm(`Approve ALL non-approved (draft/review) questions in ${subject}? Retired rows stay untouched.`))
              put({ action: 'approve-all-non-approved', subject }, 'approve-all');
          }}>
          {busy === 'approve-all' ? 'Approving…' : `Approve all non-approved in ${subject || 'subject'}`}
        </button>
      </div>

      {message && <p className="mt-3 text-sm text-green-600 dark:text-green-400">{message}</p>}
      {error && <p className="mt-3 text-sm text-red-600 dark:text-red-400">{error}</p>}

      <div className="mt-4 divide-y dark:divide-gray-700">
        {rows.map((r) => {
          const key = rowKey(r);
          const open = openId === key;
          return (
            <div key={key} className="py-3">
              <div className="flex items-start gap-3">
                <input type="checkbox" className="mt-1" checked={selected.has(key)}
                  onChange={() => toggle(key)} aria-label={`Select ${key}`} />
                <div className="min-w-0 flex-1">
                  <button type="button" className="text-left w-full"
                    onClick={() => setOpenId(open ? null : key)}>
                    <span className="text-xs font-mono text-gray-500">{r.externalId || r.id}</span>
                    <span className={`ml-2 text-xs px-2 py-0.5 rounded-full ${r.status === 'approved'
                      ? 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300'
                      : 'bg-amber-100 dark:bg-amber-900 text-amber-700 dark:text-amber-300'}`}>
                      {r.status}
                    </span>
                    <span className="ml-2 text-xs text-gray-500">
                      {r.subject}{r.topic ? ` · ${r.topic}` : ''} · {r.difficulty} · {r.standards}
                    </span>
                    <span className="block mt-1 text-sm text-gray-900 dark:text-white">{r.question}</span>
                  </button>
                  {open && (
                    <div className="mt-2 text-sm text-gray-700 dark:text-gray-300">
                      <ol className="space-y-1">
                        {r.options.map((opt, i) => (
                          <li key={i} className={i === r.correctAnswer ? 'font-semibold text-green-700 dark:text-green-400' : ''}>
                            {LETTERS[i]}. {opt}{i === r.correctAnswer ? ' ✓ correct' : ''}
                          </li>
                        ))}
                      </ol>
                      {r.explanation && <p className="mt-2"><b>Explanation:</b> {r.explanation}</p>}
                      {r.reference && <p className="mt-1 text-gray-500"><b>Reference:</b> {r.reference}</p>}
                    </div>
                  )}
                </div>
                {r.status === 'approved' ? (
                  <button type="button" className={ghostCls} disabled={!!busy}
                    onClick={() => put({ action: 'set-status', ids: [key], status: 'draft' }, key)}>
                    Unapprove
                  </button>
                ) : (
                  <button type="button" className={btnCls} disabled={!!busy}
                    onClick={() => put({ action: 'set-status', ids: [key], status: 'approved' }, key)}>
                    Approve
                  </button>
                )}
              </div>
            </div>
          );
        })}
        {rows.length === 0 && !error && (
          <p className="py-4 text-sm text-gray-500">No questions match this filter.</p>
        )}
      </div>
    </div>
  );
};

export default QuestionReviewAdmin;
