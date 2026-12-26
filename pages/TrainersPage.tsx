import React from 'react';
import { Award, MapPin } from 'lucide-react';
import { activeTrainers, type Trainer } from '../data/trainers';

const TRACK_LABEL: Record<string, string> = {
  indian: 'Indian Standards (IS)',
  international: 'International (BS EN / ASTM / ISO)',
  both: 'Indian + International',
};

const initials = (name: string) =>
  name.split(/\s+/).map((p) => p[0]).slice(0, 2).join('').toUpperCase();

const TrainerCard: React.FC<{ trainer: Trainer }> = ({ trainer }) => (
  <article className="flex flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
    <div className="flex items-start gap-4">
      {trainer.avatarUrl ? (
        <img src={trainer.avatarUrl} alt={trainer.name}
          className="h-16 w-16 shrink-0 rounded-2xl object-cover" />
      ) : (
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-primary-900 text-xl font-extrabold text-gold-400">
          {initials(trainer.name)}
        </span>
      )}
      <div>
        <h2 className="text-xl font-extrabold leading-tight">{trainer.name}</h2>
        <p className="text-sm font-semibold text-gold-600">{trainer.title}</p>
        <p className="text-sm text-slate-600 dark:text-slate-300">{trainer.role}</p>
        {trainer.location && (
          <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
            <MapPin className="h-3.5 w-3.5" />{trainer.location}
            {trainer.yearsExperience ? ` · ${trainer.yearsExperience}+ years experience` : ''}
          </p>
        )}
      </div>
    </div>

    {trainer.qualifications && (
      <p className="mt-4 flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
        <Award className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />{trainer.qualifications}
      </p>
    )}
    {trainer.bio && <p className="mt-2 text-sm leading-relaxed text-slate-500">{trainer.bio}</p>}

    {trainer.subjects.length > 0 && (
      <div className="mt-4">
        <p className="text-xs font-bold uppercase tracking-wide text-slate-400">Subjects</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {trainer.subjects.map((s) => (
            <span key={s} className="rounded-full bg-primary-50 px-2.5 py-1 text-xs font-medium text-primary-800 dark:bg-slate-800 dark:text-primary-100">{s}</span>
          ))}
        </div>
      </div>
    )}
    {trainer.standardsTracks.length > 0 && (
      <p className="mt-4 text-xs text-slate-500">
        Standards: {trainer.standardsTracks.map((t) => TRACK_LABEL[t] ?? t).join(' · ')}
      </p>
    )}
    {trainer.linkedinUrl && (
      <a href={trainer.linkedinUrl} target="_blank" rel="noopener noreferrer"
        className="mt-4 text-sm font-semibold text-primary-700 hover:underline dark:text-primary-200">
        LinkedIn profile
      </a>
    )}
  </article>
);

/**
 * Public trainers page. Renders every active trainer from data/trainers.ts,
 * so adding a trainer is a data entry (later: an admin record), not a
 * page edit. Trainer details deliberately do not appear on the home page.
 */
const TrainersPage: React.FC = () => {
  const trainers = activeTrainers();
  return (
    <div className="mx-auto max-w-7xl">
      <section className="overflow-hidden rounded-3xl bg-primary-900 text-white shadow-card">
        <div className="border-b-4 border-gold-500 px-6 py-10 text-center sm:px-10">
          <p className="text-xs font-bold uppercase tracking-[.3em] text-gold-400">Exam Sampoorna</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Our Trainers</h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-primary-100 sm:text-base">
            Concrete QA/QC practitioners who set and review Concrete Sampoorna
            training and examinations. More specialist trainers are being added.
          </p>
        </div>
      </section>

      {trainers.length === 0 ? (
        <p className="mt-10 rounded-2xl bg-white p-8 text-center text-sm text-slate-500 shadow-card dark:bg-slate-900">
          Trainer profiles are being updated. Please check back soon.
        </p>
      ) : (
        <section className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {trainers.map((t) => <TrainerCard key={t.slug} trainer={t} />)}
        </section>
      )}
    </div>
  );
};
export default TrainersPage;
