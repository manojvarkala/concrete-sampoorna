import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { Question, ExamConfig, AttemptType, ExamResult } from '../types';
import { modulesApi } from '../services/modulesApi';
import Spinner from '../components/common/Spinner';
import { AlertCircle, ArrowLeft, ArrowRight, CheckSquare } from 'lucide-react';
import Timer from '../components/exam/Timer';
import {
  STANDARDS_TRACKS, StandardsTrack, getStoredStandardsTrack,
  standardsTrackLabel, storeStandardsTrack, suggestStandardsTrack,
} from '../data/standards';
import { FREE_PRACTICE_LIMIT, PAID_EXAM_LIMIT } from '../constants';

const ExamPage: React.FC = () => {
  const { examId, type } = useParams<{ examId: string; type: AttemptType }>();
  const navigate = useNavigate();
  const { user, exams, attempts, dispatch } = useAppContext();
  
  const [exam, setExam] = useState<ExamConfig | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Standards track: default from profile (geo-coded by country), candidate
  // may override for this exam where their country offers a choice.
  const [residenceCountry, setResidenceCountry] = useState<string | null>(null);
  const [nationality, setNationality] = useState<string | null>(null);
  const [trackConfirmed, setTrackConfirmed] = useState(false);
  // Initial track: the home-page selector choice (persisted), else International.
  const [track, setTrack] = useState<StandardsTrack>(
    () => getStoredStandardsTrack() ?? 'international');
  const [started, setStarted] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [paperInfo, setPaperInfo] = useState<{configured:number;available:number;served:number}|null>(null);
  const validType = type === 'practice' || type === 'paid';
  const paidBlockedForFree = type === 'paid' && user?.type === 'free';
  const attemptsUsed = examId && validType ? (attempts[`${examId}_${type}`] || 0) : 0;
  const attemptLimit = type === 'paid' ? PAID_EXAM_LIMIT
    : user?.type === 'free' ? FREE_PRACTICE_LIMIT : null;
  const limitReached = attemptLimit !== null && attemptsUsed >= attemptLimit;
  const suggestion = suggestStandardsTrack({ residenceCountry, nationality });
  
  useEffect(() => {
    const currentExam = exams.find(e => e.id === examId);
    if (!currentExam) {
      if (exams.length > 0) setError("Exam not found.");
      return;
    }
    setExam(currentExam);
  }, [examId, exams]);

  // Load profile default track + country (geo options). Failure = International.
  useEffect(() => {
    modulesApi.fetchProfile().then((d) => {
      if (!d) return;
      setResidenceCountry(d.profile.country);
      setNationality(d.profile.nationality);
      setTrackConfirmed(d.profile.standardsTrackConfirmed);
      // A confirmed profile track wins; an unconfirmed suggestion does
      // not overwrite the candidate's persisted home-page selector choice.
      if (d.profile.standardsTrackConfirmed || !getStoredStandardsTrack())
        setTrack(d.profile.standardsTrack);
    });
  }, []);

  const startExam = async () => {
    if (!exam || !validType || paidBlockedForFree || limitReached) return;
    const chosen = track; // starting the exam confirms the candidate's choice
    setTrack(chosen);
    storeStandardsTrack(chosen);
    try {
      setLoading(true);
      setError(null);
      const paper = await modulesApi.startExamSession({
        examId: exam.id, type: type as AttemptType, standards: chosen });
      if (!paper.questions?.length)
        throw new Error('No approved questions are available for this standards track yet.');
      setSessionId(paper.sessionId);
      setPaperInfo({ configured: paper.configuredQuestions ?? exam.totalQuestions,
        available: paper.availableQuestions ?? paper.questions.length,
        served: paper.servedQuestions ?? paper.questions.length });
      setQuestions(paper.questions);
      setAnswers(new Array(paper.questions.length).fill(null));
      // Starting consumes the attempt server-side (resume does not).
      if (!paper.resumed)
        dispatch({ type: 'INCREMENT_ATTEMPT',
                   payload: { examId: exam.id, type: type as AttemptType } });
      setStarted(true);
    } catch (err: any) {
      // Surface the server's reason (e.g. no approved questions for the
      // track) — never substitute a sample paper silently.
      setError(err?.message || 'Failed to load exam questions. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSelect = (optionIndex: number) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestionIndex] = optionIndex;
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePrev = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSubmit = useCallback(async () => {
    if (!exam || !user || !sessionId || submitting) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      // Grading is server-side: answers go to the session, the score,
      // pass/fail and (practice) review come back from the server.
      const { result: graded, review } =
        await modulesApi.submitExamSession(sessionId,
          Array.from({ length: questions.length }, (_, i) =>
            Number.isInteger(answers[i]) ? answers[i] : null));
      const result: ExamResult = {
        examId: exam.id,
        examTitle: graded.examTitle || exam.title,
        score: graded.score,
        totalQuestions: graded.totalQuestions,
        correctAnswers: graded.correctAnswers,
        passed: graded.passed,
        attemptType: type as AttemptType,
        standardsTrack: graded.standardsTrack || track,
        passingScore: graded.passingScore,
        date: graded.completedAt || new Date().toISOString(),
        resultId: graded.id,
        ...(review ? { review } : {}),
      };
      dispatch({ type: 'SET_LAST_RESULT', payload: result });
      const patchResult = (patch: Partial<ExamResult>) =>
        dispatch({ type: 'PATCH_LAST_RESULT',
                   payload: { examId: result.examId, date: result.date, patch } });
      if (graded.passed && type === 'paid') {
        // Certificate only from this server-graded paid result.
        modulesApi.issueCertificate(graded.id)
          .then((certificate) => patchResult({
            certificateVerificationId: certificate.verificationId,
            certificateIssuedAt: certificate.issuedAt,
            certificateError: undefined,
          }))
          .catch(async (err: any) => {
            const existing = (await modulesApi.fetchCertificates())
              .find((c) => c.resultId === graded.id);
            patchResult(existing
              ? { certificateVerificationId: existing.verificationId,
                  certificateIssuedAt: existing.issuedAt,
                  certificateError: undefined }
              : { certificateError:
                  err?.message || 'Certificate issuance failed. Please try again.' });
          });
      }
      navigate('/results');
    } catch (err: any) {
      // Inline + retryable: never replace the paper with an error screen.
      setSubmitError(err?.message || 'Could not submit the exam. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }, [exam, user, sessionId, submitting, answers, questions.length, dispatch, navigate, type, track]);

  if (loading) return <Spinner text="Generating your exam..." />;
  if (error) return (
      <div className="text-center p-8 bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-200 rounded-lg">
        <AlertCircle className="w-12 h-12 mx-auto mb-4" />
        <h2 className="text-2xl font-bold">An Error Occurred</h2>
        <p>{error}</p>
      </div>
    );
  if (!exam) return <div>Exam data is not available.</div>;
  if (!validType || paidBlockedForFree || limitReached) return (
      <div className="mx-auto max-w-lg rounded-2xl bg-white p-8 text-center shadow-card dark:bg-slate-900">
        <AlertCircle className="mx-auto mb-4 h-12 w-12 text-amber-500" />
        <h2 className="text-2xl font-bold">
          {!validType ? 'Invalid exam type'
            : paidBlockedForFree ? 'Premium account required'
            : 'Attempt limit reached'}
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          {!validType
            ? 'This exam link is not valid. Start a practice or certification exam from your dashboard.'
            : paidBlockedForFree
              ? 'Certification exams are for premium accounts. You can keep practising free, or ask the admin about premium access.'
              : `You have used all ${attemptLimit} ${type} attempts for this exam.`}
        </p>
        <button onClick={() => navigate('/dashboard')}
          className="mt-5 rounded-xl bg-primary-700 px-5 py-2.5 font-semibold text-white hover:bg-primary-800">
          Back to Dashboard
        </button>
      </div>
    );

  if (!started) return (
    <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 p-6 sm:p-8 rounded-2xl shadow-2xl">
      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">{exam.title}</h1>
      <p className="text-sm text-gray-500 dark:text-gray-400 capitalize mt-1">
        {type} Mode · {exam.totalQuestions} questions{typeof exam.approvedQuestions === 'number' ? ` · ${exam.approvedQuestions} approved available` : ''} · {exam.duration} mins · {exam.passingScore}% to pass
      </p>
      <h2 className="mt-6 font-semibold text-gray-900 dark:text-white">Standards track</h2>
      <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
        {trackConfirmed
          ? 'Your confirmed profile track is pre-selected — change it here for this exam only if you wish.'
          : `Suggested for you${residenceCountry || nationality
              ? ` (${[nationality, residenceCountry].filter(Boolean).join(' · ')})` : ''}: ${suggestion.reason}`}
        {suggestion.localModuleNote ? ` ${suggestion.localModuleNote}.` : ''}
        {' '}Please confirm by starting the exam.
      </p>
      <div className="mt-3 space-y-2">
        {suggestion.options.map((value) => {
          const t = STANDARDS_TRACKS.find((x) => x.value === value)!;
          return (
            <label key={value}
              className={`flex items-start gap-3 p-3 rounded-lg border-2 cursor-pointer ${
                track === value
                  ? 'border-primary-500 bg-primary-50 dark:bg-gray-700'
                  : 'border-gray-200 dark:border-gray-600'}`}>
              <input type="radio" name="standardsTrack" value={value}
                checked={track === value}
                onChange={() => { setTrack(value); storeStandardsTrack(value); }} className="mt-1" />
              <span>
                <span className="block font-medium text-gray-900 dark:text-white">
                  {t.label}
                  {value === suggestion.suggestedTrack && !trackConfirmed &&
                    <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300">Suggested</span>}
                </span>
                <span className="block text-sm text-gray-500 dark:text-gray-400">{t.description}</span>
              </span>
            </label>
          );
        })}
      </div>
      {(!residenceCountry || !nationality) && (
        <p className="mt-3 text-xs text-gray-500">
          Tip: add your residence country and nationality in your profile so
          the suggestion is right for you — we never guess from your IP.
        </p>
      )}
      <button onClick={startExam} disabled={loading}
        className="mt-6 w-full px-6 py-3 text-base font-medium text-white bg-primary-600 rounded-md hover:bg-primary-700 disabled:opacity-50">
        {loading ? 'Preparing your exam…' : `Start exam — ${standardsTrackLabel(track)}`}
      </button>
    </div>
  );
  if (questions.length === 0) return <div>Exam data is not available.</div>;

  const currentQuestion = questions[currentQuestionIndex];
  
  return (
    <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 p-6 sm:p-8 rounded-2xl shadow-2xl">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">{exam.title}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 capitalize">{type} Mode · {standardsTrackLabel(track)} standards</p>
        </div>
        <Timer durationInMinutes={exam.duration} onTimeUp={handleSubmit} />
      </div>

{paperInfo && paperInfo.served < paperInfo.configured && (
        <p className="mt-4 rounded-lg bg-amber-50 dark:bg-amber-900/30 text-amber-800 dark:text-amber-200 px-4 py-3 text-sm">
          This exam is configured for {paperInfo.configured} questions, but only {paperInfo.available} approved
          questions are available for your standards track right now, so this paper has {paperInfo.served}.
          More questions are being added daily.
        </p>)}
      <div className="my-6">
        <div className="flex justify-between text-sm text-gray-600 dark:text-gray-300 mb-2">
            <span>Question {currentQuestionIndex + 1} of {questions.length}</span>
            <span>{answers.filter(a => a !== null).length} answered</span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
          <div className="bg-primary-600 h-2.5 rounded-full" style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}></div>
        </div>
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-6">{currentQuestion.question}</h2>
        <div className="space-y-4">
          {currentQuestion.options.map((option, index) => (
            <button
              key={index}
              onClick={() => handleAnswerSelect(index)}
              className={`w-full text-left p-4 rounded-lg border-2 transition-all duration-200 flex items-center
                ${answers[currentQuestionIndex] === index
                  ? 'bg-primary-100 dark:bg-primary-900 border-primary-500 ring-2 ring-primary-500'
                  : 'bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 hover:border-primary-400 hover:bg-primary-50 dark:hover:bg-gray-600'
                }`}
            >
              <span className={`w-6 h-6 rounded-full mr-4 flex-shrink-0 flex items-center justify-center font-bold text-sm
                ${answers[currentQuestionIndex] === index ? 'bg-primary-500 text-white' : 'bg-gray-300 dark:bg-gray-500'}`}>
                {String.fromCharCode(65 + index)}
              </span>
              {option}
            </button>
          ))}
        </div>
      </div>

      {submitError && <p className="mt-6 rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">{submitError} Your answers are kept — press Submit again.</p>}
      <div className="mt-8 flex justify-between items-center">
        <button onClick={handlePrev} disabled={currentQuestionIndex === 0} className="flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white dark:bg-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-50">
          <ArrowLeft className="w-4 h-4 mr-2"/> Previous
        </button>
        {currentQuestionIndex === questions.length - 1 ? (
          <button onClick={handleSubmit} disabled={submitting} className="flex items-center px-6 py-3 disabled:opacity-50 text-base font-medium text-white bg-green-600 border border-transparent rounded-md shadow-sm hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500">
            <CheckSquare className="w-5 h-5 mr-2" />
            {submitting ? 'Grading…' : 'Submit Exam'}
          </button>
        ) : (
          <button onClick={handleNext} className="flex items-center px-4 py-2 text-sm font-medium text-white bg-primary-600 border border-transparent rounded-md shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500">
            Next <ArrowRight className="w-4 h-4 ml-2"/>
          </button>
        )}
      </div>
    </div>
  );
};

export default ExamPage;