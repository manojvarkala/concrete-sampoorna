import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Copy, Check, Upload, FileDown, Sparkles } from 'lucide-react';
import { SYLLABUS, TOTAL_TARGET, STANDARDS_MIX_TARGET } from '../../data/syllabus';
import { STANDARDS_TRACKS, StandardsTrack } from '../../data/standards';
import { CSV_HEADER, validateQuestionCsv, ValidationResult } from '../../modules/question-bank/csv';
import { buildQuestionPrompt } from '../../modules/question-bank/prompt';

// Admin: syllabus + AI prompt generator + bulk CSV upload for the question
// bank. Workflow: pick subject/topic -> copy prompt -> generate questions in
// any AI tool -> paste/upload the CSV here -> validate (duplicates flagged)
// -> import as draft -> review/approve in the bank before serving.
const QuestionBankAdmin: React.FC = () => {
  const [subjectName, setSubjectName] = useState(SYLLABUS[0].subject);
  const subject = SYLLABUS.find((s) => s.subject === subjectName) || SYLLABUS[0];
  const [topicTitle, setTopicTitle] = useState(''); // '' = whole subject
  const [count, setCount] = useState(25);
  const [startNumber, setStartNumber] = useState(1);
  const [avoid, setAvoid] = useState('');
  const [standards, setStandards] = useState<StandardsTrack>('both');
  const [prompt, setPrompt] = useState('');
  const [copied, setCopied] = useState(false);

  const [csvText, setCsvText] = useState('');
  const [filename, setFilename] = useState('');
  const [onDuplicate, setOnDuplicate] = useState<'skip' | 'update'>('skip');
  const [serverReport, setServerReport] = useState<any>(null);
  const [busy, setBusy] = useState('');
  const [counts, setCounts] = useState<any[]>([]);
  const [coverage, setCoverage] = useState<any[]>([]);

  const preview: ValidationResult | null = useMemo(
    () => (csvText.trim() ? validateQuestionCsv(csvText) : null), [csvText]);

  const loadCounts = async () => {
    try {
      const res = await fetch('/api/admin-question-bank');
      const data = await res.json().catch(() => ({}));
      if (res.ok) { setCounts(data.counts || []); setCoverage(data.coverage || []); }
    } catch { /* DB not configured yet — syllabus/prompt still work */ }
  };
  useEffect(() => { loadCounts(); }, []);

  const countFor = (subj: string, status?: string, std?: string) =>
    counts.filter((c) => c.subject === subj && (!status || c.status === status)
      && (!std || c.standards === std))
      .reduce((n, c) => n + Number(c.n || 0), 0);

  const generatePrompt = () => {
    setPrompt(buildQuestionPrompt({
      subject, topicTitle: topicTitle || undefined,
      count: Math.max(1, Math.min(200, count || 25)),
      startNumber: Math.max(1, startNumber || 1),
      avoidQuestions: avoid,
      standards,
    }));
    setCopied(false);
  };

  const copyPrompt = async () => {
    try { await navigator.clipboard.writeText(prompt); setCopied(true); }
    catch { /* clipboard blocked — admin can select the text manually */ }
    setTimeout(() => setCopied(false), 2000);
  };

  const download = (name: string, text: string) => {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url; a.download = name; a.click();
    URL.revokeObjectURL(url);
  };

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFilename(file.name);
    setCsvText(await file.text());
    setServerReport(null);
  };

  const sendToServer = async (mode: 'validate' | 'import') => {
    setBusy(mode); setServerReport(null);
    try {
      const res = await fetch('/api/admin-question-bank', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ csv: csvText, mode, onDuplicate, filename: filename || 'pasted.csv' }),
      });
      const data = await res.json().catch(() => ({}));
      setServerReport(res.ok ? data : { error: data.error || `Request failed (${res.status})` });
      if (res.ok && mode === 'import') loadCounts();
    } catch (err: any) {
      setServerReport({ error: err?.message || 'Network error' });
    } finally { setBusy(''); }
  };

  const inputCls = 'mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm sm:text-sm';
  const labelCls = 'block text-sm font-medium text-gray-700 dark:text-gray-300';
  const btnCls = 'inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-50';

  const issueList = (title: string, issues: any[] | undefined, cls: string) =>
    issues && issues.length > 0 ? (
      <div className="mt-3">
        <p className={`text-sm font-medium ${cls}`}>{title} ({issues.length})</p>
        <ul className="mt-1 text-sm text-gray-600 dark:text-gray-400 list-disc pl-5 max-h-40 overflow-auto">
          {issues.slice(0, 50).map((i, k) => (
            <li key={k}>Line {i.line}{i.id ? ` (${i.id})` : ''}: {i.message}</li>
          ))}
          {issues.length > 50 && <li>…and {issues.length - 50} more</li>}
        </ul>
      </div>
    ) : null;

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md mt-8">
      <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
        <BookOpen className="w-5 h-5" /> Question bank — syllabus, AI prompt &amp; bulk upload
      </h2>
      <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
        Target {TOTAL_TARGET} questions (150 per subject; tag balance per subject
        ~{STANDARDS_MIX_TARGET.both} both/common + {STANDARDS_MIX_TARGET.indian} Indian +
        {' '}{STANDARDS_MIX_TARGET.international} International, so Indian-only and
        International-only candidates each have a viable pool). Copy the prompt into any AI tool,
        generate a CSV, then upload it here — duplicates (same id or same question text) are
        flagged before anything is imported. Imported rows keep their CSV status; AI output
        arrives as <b>draft</b> for review before approval.
      </p>

      {/* Syllabus + progress */}
      <div className="mt-4 overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-left text-gray-500 dark:text-gray-400">
              <th className="py-1 pr-4">Subject</th><th className="py-1 pr-4">Topics</th>
              <th className="py-1 pr-4">In bank</th><th className="py-1 pr-4">Approved</th><th className="py-1 pr-4">Approved Indian / Intl / Both</th><th className="py-1 pr-4">Coverage primary+shared</th><th className="py-1">Target</th>
            </tr>
          </thead>
          <tbody className="text-gray-800 dark:text-gray-200">
            {SYLLABUS.map((s) => (
              <tr key={s.code} className="border-t dark:border-gray-700">
                <td className="py-1 pr-4 font-medium">{s.subject} <span className="text-gray-400">({s.code})</span></td>
                <td className="py-1 pr-4">{s.topics.length}</td>
                <td className="py-1 pr-4">{countFor(s.subject)}</td>
                <td className="py-1 pr-4">{countFor(s.subject, 'approved')}</td>
                <td className="py-1 pr-4">{countFor(s.subject, 'approved', 'indian')} / {countFor(s.subject, 'approved', 'international')} / {countFor(s.subject, 'approved', 'both')}</td>
                <td className="py-1 pr-4">{(() => { const c = coverage.find((x) => x.subject === s.subject); return c ? `${c.primary_approved}+${c.shared_approved} = ${c.total_approved}` : '—'; })()}</td>
                <td className="py-1">{s.targetQuestions}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <details className="mt-3 text-sm text-gray-600 dark:text-gray-400">
        <summary className="cursor-pointer font-medium">View syllabus topics &amp; subtopics</summary>
        {SYLLABUS.map((s) => (
          <div key={s.code} className="mt-3">
            <p className="font-semibold text-gray-800 dark:text-gray-200">
              {s.subject} — {s.targetQuestions} questions
              (easy {s.difficultyMix.easy}% / medium {s.difficultyMix.medium}% / hard {s.difficultyMix.hard}%)
            </p>
            <ul className="list-disc pl-5 mt-1">
              {s.topics.map((t) => (
                <li key={t.title}><b>{t.title}</b> ({t.targetQuestions}): {t.subtopics.join('; ')}</li>
              ))}
            </ul>
          </div>
        ))}
      </details>

      {/* Prompt generator */}
      <h3 className="mt-8 text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
        <Sparkles className="w-5 h-5" /> 1. Get the question-generation prompt
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mt-3">
        <div>
          <label className={labelCls}>Subject</label>
          <select className={inputCls} value={subjectName}
            onChange={(e) => { setSubjectName(e.target.value); setTopicTitle(''); }}>
            {SYLLABUS.map((s) => <option key={s.code} value={s.subject}>{s.subject}</option>)}
          </select>
        </div>
        <div>
          <label className={labelCls}>Topic</label>
          <select className={inputCls} value={topicTitle} onChange={(e) => setTopicTitle(e.target.value)}>
            <option value="">Whole subject (all topics)</option>
            {subject.topics.map((t) => (
              <option key={t.title} value={t.title}>{t.title} (target {t.targetQuestions})</option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls}>Standards scope</label>
          <select className={inputCls} value={standards}
            onChange={(e) => setStandards(e.target.value as StandardsTrack)}>
            {STANDARDS_TRACKS.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls}>How many questions</label>
          <input type="number" min={1} max={200} className={inputCls} value={count}
            onChange={(e) => setCount(Number(e.target.value))} />
        </div>
        <div>
          <label className={labelCls}>First ID number (CS-{subject.code}-…)</label>
          <input type="number" min={1} className={inputCls} value={startNumber}
            onChange={(e) => setStartNumber(Number(e.target.value))} />
        </div>
      </div>
      <div className="mt-3">
        <label className={labelCls}>Existing questions to avoid repeating (optional, one per line)</label>
        <textarea rows={3} className={inputCls} value={avoid} onChange={(e) => setAvoid(e.target.value)}
          placeholder="Paste question texts already in the bank for this subject/topic…" />
      </div>
      <div className="mt-3 flex flex-wrap gap-3">
        <button type="button" className={btnCls} onClick={generatePrompt}>
          <Sparkles className="w-4 h-4 mr-2" /> Generate prompt
        </button>
        {prompt && (
          <>
            <button type="button" className={btnCls} onClick={copyPrompt}>
              {copied ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
              {copied ? 'Copied!' : 'Copy prompt'}
            </button>
            <button type="button" className={btnCls}
              onClick={() => download(`prompt-${subject.code}.txt`, prompt)}>
              <FileDown className="w-4 h-4 mr-2" /> Download .txt
            </button>
          </>
        )}
      </div>
      {prompt && (
        <textarea readOnly rows={14} className={`${inputCls} mt-3 font-mono text-xs`} value={prompt}
          onFocus={(e) => e.target.select()} />
      )}

      {/* Bulk upload */}
      <h3 className="mt-8 text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
        <Upload className="w-5 h-5" /> 2. Bulk upload questions (CSV)
      </h3>
      <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
        Columns: <code className="text-xs">{CSV_HEADER.join(',')}</code> (shared_subjects optional, pipe-separated other subjects this question may also serve).{' '}
        <button type="button" className="underline"
          onClick={() => download('question-bank-template.csv', CSV_HEADER.join(',') + '\n')}>
          Download blank template
        </button>
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-4">
        <input type="file" accept=".csv,text/csv" onChange={onFile}
          className="text-sm text-gray-700 dark:text-gray-300" />
        {filename && <span className="text-sm text-gray-500">{filename}</span>}
        <label className="text-sm text-gray-700 dark:text-gray-300 flex items-center gap-2">
          If id already exists:
          <select className="rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white text-sm"
            value={onDuplicate} onChange={(e) => setOnDuplicate(e.target.value as 'skip' | 'update')}>
            <option value="skip">Skip duplicate</option>
            <option value="update">Update existing row</option>
          </select>
        </label>
      </div>
      <textarea rows={6} className={`${inputCls} mt-3 font-mono text-xs`} value={csvText}
        onChange={(e) => { setCsvText(e.target.value); setServerReport(null); }}
        placeholder="…or paste the CSV generated by the AI tool here" />

      {preview && (
        <div className="mt-3 text-sm text-gray-700 dark:text-gray-300">
          <p>
            Preview: <b>{preview.totalDataRows}</b> rows · <b>{preview.rows.length}</b> valid &amp; importable ·{' '}
            <b>{preview.errors.length}</b> errors · <b>{preview.duplicatesInFile.length}</b> duplicates in file ·{' '}
            <b>{preview.warnings.length}</b> warnings
          </p>
          {issueList('Errors (rows will not import)', preview.errors, 'text-red-600 dark:text-red-400')}
          {issueList('Duplicates inside this file (excluded)', preview.duplicatesInFile, 'text-red-600 dark:text-red-400')}
          {issueList('Warnings', preview.warnings, 'text-amber-600 dark:text-amber-400')}
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" className={btnCls} disabled={!csvText.trim() || !!busy}
          onClick={() => sendToServer('validate')}>
          {busy === 'validate' ? 'Checking…' : 'Check duplicates against bank'}
        </button>
        <button type="button" className={btnCls}
          disabled={!preview || preview.rows.length === 0 || !!busy}
          onClick={() => sendToServer('import')}>
          {busy === 'import' ? 'Importing…' : `Import ${preview?.rows.length ?? 0} valid rows`}
        </button>
      </div>

      {serverReport && (
        <div className="mt-4 text-sm text-gray-700 dark:text-gray-300">
          {serverReport.error
            ? <p className="text-red-600 dark:text-red-400">{serverReport.error}</p>
            : (
              <>
                <p>
                  Server {serverReport.mode}: {serverReport.importableRows} importable of{' '}
                  {serverReport.totalDataRows} rows
                  {serverReport.mode === 'import' &&
                    <> · <b>{serverReport.inserted} inserted</b> · <b>{serverReport.updated} updated</b></>}
                </p>
                {issueList('Duplicates already in bank', serverReport.duplicatesInDb, 'text-amber-600 dark:text-amber-400')}
              </>
            )}
        </div>
      )}
    </div>
  );
};

export default QuestionBankAdmin;
