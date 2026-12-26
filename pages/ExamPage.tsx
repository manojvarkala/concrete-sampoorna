import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { Question, ExamConfig, AttemptType, ExamResult } from '../types';
import { generateQuestions } from '../services/geminiService';
import { mockApi } from '../services/mockApi';
import { modulesApi } from '../services/modulesApi';
import Spinner from '../components/common/Spinner';
import { AlertCircle, ArrowLeft, ArrowRight, CheckSquare } from 'lucide-react';
import Timer from '../components/exam/Timer';
import {
  STANDARDS_TRACKS, StandardsTrack, standardsTrackLabel, suggestStandardsTrack,
} from '../data/standards';

const ExamPage: React.FC = () => {
  const { examId, type } = useParams<{ examId: string; type: AttemptType }>();
  const navigate = useNavigate();
  const { user, exams, dispatch } = useAppContext();
  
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
  const [track, setTrack] = useState<StandardsTrack>('international');
  const [started, setStarted] = useState(false);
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
      // Profile API already returns confirmed choice or the suggestion.
      setTrack(d.profile.standardsTrack);
    });
  }, []);

  const startExam = async () => {
    if (!exam) return;
    const chosen = track; // starting the exam confirms the candidate's choice
    setTrack(chosen);
    try {
      setLoading(true);
      setError(null);
      const fetchedQuestions = await generateQuestions(
        exam.id, exam.topic, exam.totalQuestions, chosen);
      if (!fetchedQuestions.length)
        throw new Error('No questions available for this standards track yet.');
      setQuestions(fetchedQuestions);
      setAnswers(new Array(fetchedQuestions.length).fill(null));
      setStarted(true);
    } catch (err) {
      setError("Failed to load exam questions. Please try again later.");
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

  const handleSubmit = useCallback(() => {
    if (!exam || !user) return;

    let correctCount = 0;
    questions.forEach((q, index) => {
      if (answers[index] === q.correctAnswer) {
        correctCount++;
      }
    });

    const score = Math.round((correctCount / questions.length) * 100);
    const passed = score >= exam.passingScore;
    
    const result: ExamResult = {
      examId: exam.id,
      examTitle: exam.title,
      score,
      totalQuestions: questions.length,
      correctAnswers: correctCount,
      passed,
      attemptType: type as AttemptType,
      standardsTrack: track,
      passingScore: exam.passingScore,
      date: new Date().toISOString(),
    };

    dispatch({ type: 'SET_LAST_RESULT', payload: result });
    dispatch({ type: 'INCREMENT_ATTEMPT', payload: { examId: exam.id, type: type as AttemptType } });
    mockApi.saveUserAttempt(exam.id, type as AttemptType);
    // Additive modules: permanent history record (+ certificate record on
    // a passed certification exam). Fire-and-forget — never blocks or
    // breaks the existing results/certificate flow if DB isn't set up.
    modulesApi.recordResult({
      examId: exam.id,
      attemptType: type as AttemptType,
      standardsTrack: track,
      score,
      totalQuestions: questions.length,
      correctAnswers: correctCount,
      passingScore: exam.passingScore,
      answers,
    }).then((record) => {
      if (record && passed && type === 'paid') modulesApi.issueCertificate(record.id);
    });

    navigate('/results');
  }, [exam, questions, answers, user, dispatch, navigate, type, track]);

  if (loading) return <Spinner text="Generating your exam..." />;
  if (error) return (
      <div className="text-center p-8 bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-200 rounded-lg">
        <AlertCircle className="w-12 h-12 mx-auto mb-4" />
        <h2 className="text-2xl font-bold">An Error Occurred</h2>
        <p>{error}</p>
      </div>
    );
  if (!exam) return <div>Exam data is not available.</div>;

  if (!started) return (
    <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 p-6 sm:p-8 rounded-2xl shadow-2xl">
      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">{exam.title}</h1>
      <p className="text-sm text-gray-500 dark:text-gray-400 capitalize mt-1">
        {type} Mode · up to {exam.totalQuestions} questions · {exam.duration} mins · {exam.passingScore}% to pass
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
                onChange={() => setTrack(value)} className="mt-1" />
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
        <h2 className="text-xl font-semibold mb-6 h-16">{currentQuestion.question}</h2>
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

      <div className="mt-8 flex justify-between items-center">
        <button onClick={handlePrev} disabled={currentQuestionIndex === 0} className="flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white dark:bg-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-50">
          <ArrowLeft className="w-4 h-4 mr-2"/> Previous
        </button>
        {currentQuestionIndex === questions.length - 1 ? (
          <button onClick={handleSubmit} className="flex items-center px-6 py-3 text-base font-medium text-white bg-green-600 border border-transparent rounded-md shadow-sm hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500">
            <CheckSquare className="w-5 h-5 mr-2" />
            Submit Exam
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