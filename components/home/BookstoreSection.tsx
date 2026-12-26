import React from 'react';
import { BookOpen, ExternalLink } from 'lucide-react';

/**
 * Amazon bookstore — recommended concrete QA/QC reading.
 * Affiliate links only (Manoj's Associates tags per region), NO prices
 * are ever written here: price/availability is whatever Amazon shows.
 */
const REGIONS = [
  { label: 'Amazon India', domain: 'amazon.in', tag: 'httpcodingonl-21' },
  { label: 'Amazon UAE', domain: 'amazon.ae', tag: 'gifthouse-21' },
  { label: 'Amazon.com', domain: 'amazon.com', tag: 'Mykada-20' },
];

const BOOKS = [
  { title: 'Concrete Technology', author: 'M. S. Shetty', note: 'The classic Indian reference — materials, mix design and testing, aligned with IS practice.', query: 'Concrete Technology Shetty' },
  { title: 'Properties of Concrete', author: 'A. M. Neville', note: 'The international standard reference on concrete behaviour, durability and testing.', query: 'Properties of Concrete Neville' },
  { title: 'Concrete Mix Design, Quality Control and Specification', author: 'Ken W. Day', note: 'Practical mix design and QC systems for ready-mix and precast production.', query: 'Concrete Mix Design Quality Control Specification Day' },
  { title: 'Design of Concrete Mixes', author: 'N. Krishna Raju', note: 'Worked mix-design methods with Indian standards context.', query: 'Design of Concrete Mixes Krishna Raju' },
  { title: 'Concrete: Microstructure, Properties, and Materials', author: 'P. Kumar Mehta & Paulo Monteiro', note: 'Deep material science: hydration, durability mechanisms, marine exposure.', query: 'Concrete Microstructure Properties Materials Mehta Monteiro' },
  { title: 'Trouble Shooting Concrete Construction', author: 'Per Fidjestøl & Nils S. Apeland', note: 'Site defects, cracking and repair — the practical problem-solver.', query: 'Trouble Shooting Concrete Construction' },
];

const BookstoreSection: React.FC = () => (
  <section id="bookstore" className="mt-16">
    <div className="flex items-center gap-3">
      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold-500 text-primary-950"><BookOpen className="h-6 w-6" /></span>
      <div>
        <h2 className="text-2xl font-extrabold sm:text-3xl">Concrete Bookstore</h2>
        <p className="text-sm text-slate-500">Recommended reading for every Concrete Sampoorna subject.</p>
      </div>
    </div>
    <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
      {BOOKS.map((b) => (
        <article key={b.title} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-lg font-bold leading-snug">{b.title}</h3>
          <p className="mt-1 text-sm font-medium text-gold-600">{b.author}</p>
          <p className="mt-2 flex-1 text-sm text-slate-500">{b.note}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {REGIONS.map((r) => (
              <a key={r.domain} href={`https://www.${r.domain}/s?k=${encodeURIComponent(b.query)}&tag=${r.tag}`}
                 target="_blank" rel="nofollow sponsored noopener noreferrer"
                 className="inline-flex items-center gap-1 rounded-lg bg-primary-700 px-3 py-2 text-xs font-semibold text-white hover:bg-primary-800">
                {r.label} <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ))}
          </div>
        </article>
      ))}
    </div>
    <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900 dark:bg-amber-950 dark:text-amber-200">
      <strong>Affiliate disclosure:</strong> As an Amazon Associate, Exam Sampoorna earns from qualifying
      purchases made through the links above, at no extra cost to you. Prices and availability are shown
      on Amazon and may change; we do not list prices here. Book titles are recommendations for study —
      always verify the edition and syllabus relevance before buying.
    </p>
  </section>
);
export default BookstoreSection;
