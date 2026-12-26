import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Award, BookOpen, CheckCircle2, Clock, Factory, FlaskConical, Globe2,
  Layers, ListChecks, ShieldCheck, Target, Waves, Wrench, Building2,
  ClipboardCheck, Package, HardHat,
} from 'lucide-react';
import Logo from '../components/common/Logo';
import BookstoreSection from '../components/home/BookstoreSection';
import { CONCRETE_EXAMS } from '../data/concreteSubjects';
import { SYLLABUS } from '../data/syllabus';
import { APP_TAGLINE, TRAINER_PROFILE } from '../constants';
import { useAppContext } from '../context/AppContext';

/** Per-subject presentation detail for the large course cards. */
const META: Record<string, { icon: any; who: string; outcome: string; level: string }> = {
  'Mix Design': { icon: FlaskConical, who: 'Mix designers, plant QC engineers', outcome: 'Design and adjust mixes for strength, durability and hot-weather production.', level: 'Intermediate–Advanced' },
  'Concrete Testing': { icon: ClipboardCheck, who: 'Lab technicians, QC inspectors', outcome: 'Sample, test and judge fresh and hardened concrete correctly.', level: 'Foundation–Intermediate' },
  'Ready-Mix QC': { icon: Factory, who: 'Ready-mix plant and dispatch QC staff', outcome: 'Control batching, moisture correction, delivery and rejection decisions.', level: 'Intermediate' },
  'Precast / Prestressed': { icon: Building2, who: 'Precast yard QA/QC engineers', outcome: 'Inspect moulds, prestressing, steam curing and demoulding with confidence.', level: 'Intermediate–Advanced' },
  'Durability & Marine': { icon: Waves, who: 'Engineers on coastal / Gulf projects', outcome: 'Specify cover, cement and permeability control for long service life.', level: 'Advanced' },
  'Materials': { icon: Package, who: 'Materials engineers, lab staff', outcome: 'Accept or reject cement, aggregates and admixtures on evidence.', level: 'Foundation–Intermediate' },
  'ISO / NCR': { icon: ShieldCheck, who: 'QA managers, auditors, document controllers', outcome: 'Run calibration, audits, NCR and corrective action that actually closes.', level: 'Intermediate' },
  'Site QC': { icon: HardHat, who: 'Site engineers and supervisors', outcome: 'Plan pours, place, compact and cure concrete without defects.', level: 'Foundation–Intermediate' },
};

const TRACKS = [
  { id: 'indian', label: 'Indian Standards (IS)', note: 'IS 456, IS 10262, IS 383…' },
  { id: 'international', label: 'International (BS EN / ASTM / ISO)', note: 'Gulf, UK, US practice' },
  { id: 'both', label: 'Both', note: 'Full question pool' },
];

const HomePage: React.FC = () => {
  const { user } = useAppContext();
  const navigate = useNavigate();
  const [track, setTrack] = useState('both');
  const start = (examId: string) =>
    navigate(user ? `/exam/${examId}/practice` : '/login');

  return (
    <div className="mx-auto max-w-7xl">
      {/* ---------- Portal hero: logo + tagline + training selection ---------- */}
      <section className="overflow-hidden rounded-3xl bg-primary-900 text-white shadow-card">
        <div className="border-b-4 border-gold-500 px-6 py-12 text-center sm:px-10">
          <div className="flex justify-center"><Logo size={84} /></div>
          <p className="mt-5 text-xs font-bold uppercase tracking-[.3em] text-gold-400">Exam Sampoorna</p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">Concrete Sampoorna</h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-primary-100 sm:text-lg">{APP_TAGLINE}</p>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-primary-200">
            Concrete QA/QC training and certification exams for ready-mix, precast, site and marine
            concrete professionals — practise free, certify when you are ready.
          </p>

          <div className="mx-auto mt-8 max-w-3xl rounded-2xl bg-white/10 p-5 text-left">
            <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-gold-400">
              <Globe2 className="h-4 w-4" /> Select your training standards
            </p>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {TRACKS.map((t) => (
                <button key={t.id} onClick={() => setTrack(t.id)}
                  className={`rounded-xl px-4 py-3 text-left transition ${track === t.id ? 'bg-gold-500 text-primary-950' : 'bg-white/10 text-white hover:bg-white/20'}`}>
                  <span className="block text-sm font-bold">{t.label}</span>
                  <span className={`block text-xs ${track === t.id ? 'text-primary-800' : 'text-primary-200'}`}>{t.note}</span>
                </button>
              ))}
            </div>
            <p className="mt-3 text-xs text-primary-200">
              We suggest a track from your residence and nationality in your profile — you always confirm.
              An Indian engineer in the UAE, a Pakistani or Filipino candidate, and a candidate in India
              each get the standards that fit their work.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <a href="#courses" className="rounded-xl bg-gold-500 px-5 py-3 text-sm font-bold text-primary-950 hover:bg-gold-400">Browse courses</a>
              <Link to={user ? '/dashboard' : '/login'} className="rounded-xl bg-white px-5 py-3 text-sm font-bold text-primary-900 hover:bg-primary-50">
                {user ? 'Go to my dashboard' : 'Sign in / Register free'}
              </Link>
            </div>
          </div>

          <div className="mx-auto mt-8 grid max-w-3xl grid-cols-3 gap-4 text-center">
            {[{ v: '8', l: 'Subjects' }, { v: '1,200', l: 'Question blueprint' }, { v: '3', l: 'Standards tracks' }].map((s) => (
              <div key={s.l}><p className="text-3xl font-extrabold text-gold-400">{s.v}</p><p className="text-xs uppercase tracking-wide text-primary-200">{s.l}</p></div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- How it works ---------- */}
      <section className="mt-10 grid gap-6 md:grid-cols-3">
        {[
          { icon: BookOpen, t: '1 · Practise free', d: 'Free practice exams in every subject with explanations. Practice carries no certificate.' },
          { icon: Target, t: '2 · Prove your level', d: 'Timed papers in your standards track — Indian, International, or Both.' },
          { icon: Award, t: '3 · Certify', d: 'Pass a certification exam and receive a verifiable Concrete Sampoorna certificate.' },
        ].map(({ icon: Icon, t, d }) => (
          <div key={t} className="rounded-2xl bg-white p-6 shadow-card dark:bg-slate-900">
            <Icon className="h-7 w-7 text-gold-600" /><h3 className="mt-3 text-lg font-bold">{t}</h3>
            <p className="mt-1 text-sm text-slate-500">{d}</p>
          </div>
        ))}
      </section>

      {/* ---------- Large course cards ---------- */}
      <section id="courses" className="mt-16 scroll-mt-24">
        <h2 className="text-2xl font-extrabold sm:text-3xl">Courses &amp; Certification Subjects</h2>
        <p className="mt-1 text-sm text-slate-500">Select a training subject to start practising. Certification exams issue a certificate on pass; practice exams do not.</p>
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {CONCRETE_EXAMS.map((exam) => {
            const meta = META[exam.title];
            const Icon = meta?.icon ?? Layers;
            const syllabus = SYLLABUS.find((s) => s.subject === exam.title);
            return (
              <article key={exam.id} className="flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card transition hover:shadow-xl dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-start gap-4 bg-primary-900 px-6 py-5 text-white">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gold-500 text-primary-950"><Icon className="h-8 w-8" /></span>
                  <div>
                    <h3 className="text-2xl font-extrabold leading-tight">{exam.title}</h3>
                    <p className="text-xs font-semibold uppercase tracking-wide text-gold-400">{meta?.level} · {meta?.who}</p>
                  </div>
                </div>
                <div className="flex-1 p-6">
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{exam.topic}</p>
                  <p className="mt-3 flex items-start gap-2 text-sm font-medium"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />{meta?.outcome}</p>
                  {syllabus && (
                    <ul className="mt-4 grid gap-x-4 gap-y-1 text-sm text-slate-500 sm:grid-cols-2">
                      {syllabus.topics.slice(0, 6).map((t) => (
                        <li key={t.title} className="flex items-start gap-1.5"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-500" />{t.title}</li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-5 grid grid-cols-3 gap-2 text-center text-xs">
                    <span className="rounded-xl bg-slate-100 px-2 py-3 dark:bg-slate-800"><ListChecks className="mx-auto mb-1 h-4 w-4 text-primary-600" />{exam.totalQuestions} questions</span>
                    <span className="rounded-xl bg-slate-100 px-2 py-3 dark:bg-slate-800"><Clock className="mx-auto mb-1 h-4 w-4 text-primary-600" />{exam.duration} mins</span>
                    <span className="rounded-xl bg-slate-100 px-2 py-3 dark:bg-slate-800"><Target className="mx-auto mb-1 h-4 w-4 text-primary-600" />{exam.passingScore}% pass</span>
                  </div>
                </div>
                <div className="flex gap-3 border-t border-slate-100 p-5 dark:border-slate-800">
                  <button onClick={() => start(exam.id)} className="flex-1 rounded-xl bg-primary-700 px-4 py-3 text-sm font-semibold text-white hover:bg-primary-800">
                    <BookOpen className="mr-2 inline h-4 w-4" />Start practice — free
                  </button>
                  <button onClick={() => navigate(user ? '/dashboard' : '/login')} className="flex-1 rounded-xl bg-gold-500 px-4 py-3 text-sm font-bold text-primary-950 hover:bg-gold-400">
                    <Award className="mr-2 inline h-4 w-4" />Certification
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* ---------- Trainer ---------- */}
      <section className="mt-16 rounded-3xl bg-white p-8 text-center shadow-card dark:bg-slate-900">
        <p className="text-xs font-bold uppercase tracking-[.25em] text-gold-600">Your trainer</p>
        <h2 className="mt-2 text-2xl font-extrabold">{TRAINER_PROFILE.name}</h2>
        <p className="text-slate-600 dark:text-slate-300">{TRAINER_PROFILE.title} · {TRAINER_PROFILE.role}</p>
        <p className="mt-1 text-sm text-slate-500">{TRAINER_PROFILE.qualifications} · 20+ years in concrete QA/QC — ready-mix, precast, marine and cement.</p>
        <Link to="/about" className="mt-4 inline-block rounded-xl bg-primary-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-800">About Exam Sampoorna</Link>
      </section>

      <BookstoreSection />

      <section className="mt-16 flex items-start gap-3 rounded-2xl bg-slate-200/60 p-5 text-xs leading-relaxed text-slate-600 dark:bg-slate-900 dark:text-slate-400">
        <Wrench className="mt-0.5 h-4 w-4 shrink-0" />
        <p>Concrete Sampoorna certificates record successful completion of a Concrete Sampoorna examination.
        They are not an accredited professional licence and are not issued by ISO, BSI, ASTM, BIS or any
        standards body. Curriculum references ISO 9001 principles and IS / BS EN / ASTM concrete practice.</p>
      </section>
    </div>
  );
};
export default HomePage;
