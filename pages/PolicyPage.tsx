import React from 'react';
import { Link } from 'react-router-dom';
import { TRAINER_PROFILE } from '../constants';

/** About Us + policy pages (privacy / terms / refund / disclaimer).
 *  Plain, honest wording for the current stage: free practice,
 *  certification access granted by admin, payments not yet live.
 *  Update the refund/terms text when a payment provider goes live. */

type Section = { h: string; p: string[] };
const PAGES: Record<string, { title: string; intro: string; sections: Section[] }> = {
  about: {
    title: 'About Us',
    intro: 'Concrete Sampoorna is the concrete QA/QC training and examination portal of Exam Sampoorna.',
    sections: [
      { h: 'What we do', p: [
        'We help concrete professionals — ready-mix, precast, site, laboratory and marine — practise, prove and certify their QA/QC knowledge across eight subjects: Mix Design, Concrete Testing, Ready-Mix QC, Precast / Prestressed, Durability & Marine, Materials, ISO / NCR and Site QC.',
        'Candidates choose the standards track that fits their work: Indian Standards (IS), International (BS EN / ASTM / ISO), or Both. We suggest a track from residence and nationality; the candidate always confirms.',
      ]},
      { h: 'Founder & trainer', p: [
        `${TRAINER_PROFILE.name} — ${TRAINER_PROFILE.title}; ${TRAINER_PROFILE.role}. ${TRAINER_PROFILE.qualifications}. Over 20 years in concrete QA/QC across cement, ready-mix, precast and marine projects in India and the Gulf.`,
      ]},
      { h: 'How certification works', p: [
        'Practice exams are free and carry no certificate. A certificate is issued only when a candidate passes a certification exam. Each certificate carries a unique verification ID.',
        'Our certificates record successful completion of a Concrete Sampoorna examination. They are not an accredited professional licence and are not issued by ISO, BSI, ASTM, BIS or any standards body.',
      ]},
      { h: 'Contact', p: ['For support, course questions or corporate training enquiries, contact the Exam Sampoorna team through concrete.examsampoorna.com.'] },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    intro: 'What we collect, why, and what we never do with it.',
    sections: [
      { h: 'Data we collect', p: [
        'Account data: name, email and a securely hashed password. Profile data you choose to add: mobile number, residence country, nationality, city, company, job title, qualification, years of experience, standards-track preference, LinkedIn and other social profile links, and your talent-pool and marketing preferences. Exam data: attempts, scores, results and certificates issued.',
        'In addition to your email address and mobile number, you may optionally provide links to your LinkedIn and other social media profiles. If you separately opt in, we may include your profile in our talent pool and contact you about relevant job opportunities. We will not share your profile or CV with any employer without your specific consent. You may withdraw from the talent pool or request deletion of your data at any time by contacting us.',
        'We do not collect payment card details on this site. If online payments are introduced, they will be processed by a regulated payment provider and this policy will be updated first.',
      ]},
      { h: 'How we use it', p: [
        'To run your account and exams, suggest the right standards track, issue and verify certificates, and improve question quality. We do not sell personal data.',
        'Transactional email: we use Brevo to send account emails you trigger — email verification and password-reset links. A reminder about an unfinished verification is sent only if you separately ticked the reminder opt-in at registration; we never send unsolicited mail to incomplete registrations. Verification/reset tokens are stored only as hashes and expire automatically.',
      ]},
      { h: 'Cookies & sessions', p: ['We use a secure session cookie to keep you signed in. We do not use advertising trackers on the exam portal.'] },
      { h: 'Your rights', p: ['You may request access to, correction of, or deletion of your account data by contacting us. Certificate verification records may be retained so issued certificates remain verifiable.'] },
    ],
  },
  terms: {
    title: 'Terms of Use',
    intro: 'The rules for using Concrete Sampoorna.',
    sections: [
      { h: 'Accounts', p: ['One account per person. Keep your password confidential; activity under your account is your responsibility. Free accounts include limited practice attempts; certification access is granted by the administrator or through a paid plan when available.'] },
      { h: 'Exams & certificates', p: [
        'Practice exams do not carry a certificate. Certificates are issued only for passed certification exams and may be withdrawn if obtained by impersonation, copying or other misconduct.',
        'Exam content, questions and explanations are the intellectual property of Exam Sampoorna and may not be copied, scraped or redistributed.',
      ]},
      { h: 'Fair use', p: ['Do not attempt to access other users’ data, disrupt the service, or automate exam attempts. We may suspend accounts that break these terms.'] },
      { h: 'Availability', p: ['We aim for continuous availability but do not guarantee uninterrupted service. Exam rules shown at the start of each paper (duration, pass mark, attempts) form part of these terms.'] },
    ],
  },
  refund: {
    title: 'Refund Policy',
    intro: 'Fair and simple.',
    sections: [
      { h: 'Current stage', p: ['Practice is free. Certification access is currently granted by the administrator, so no payment is taken on this site yet and no refund situation arises.'] },
      { h: 'When paid plans launch', p: [
        'If you pay for a certification exam or plan and cannot access it due to a fault on our side, we will restore access or refund the amount paid for the unused item.',
        'Fees for a certification exam already attempted are not refundable, because the examination service has been delivered. Duplicate payments will always be refunded in full.',
        'This policy will be updated with the payment provider’s process and timelines before any payment is accepted.',
      ]},
    ],
  },
  disclaimer: {
    title: 'Disclaimer',
    intro: 'Please read before relying on any content here.',
    sections: [
      { h: 'Training, not a licence', p: [
        'Concrete Sampoorna provides training and examinations. Our certificates are not an accredited professional licence, degree, or certification by ISO, BSI, ASTM, BIS or any standards or government body, and must not be presented as such.',
      ]},
      { h: 'Standards references', p: [
        'References to IS, BS EN, ASTM and ISO standards are for study and curriculum alignment. Always work to the current edition of the applicable standard and your project specification; in case of any conflict, the standard and specification govern.',
      ]},
      { h: 'Professional judgement', p: [
        'Exam questions and explanations are educational. They do not replace project-specific engineering judgement, consultant approval, or statutory requirements on a live project.',
      ]},
      { h: 'External links', p: ['Bookstore links lead to Amazon; availability, price and delivery are Amazon’s responsibility. See the affiliate disclosure on the bookstore section.'] },
    ],
  },
};

const PolicyPage: React.FC<{ page: keyof typeof PAGES }> = ({ page }) => {
  const doc = PAGES[page];
  return (
    <div className="mx-auto max-w-3xl">
      <div className="overflow-hidden rounded-3xl bg-white shadow-card dark:bg-slate-900">
        <div className="border-b-4 border-gold-500 bg-primary-900 px-8 py-8 text-white">
          <p className="text-xs font-bold uppercase tracking-[.25em] text-gold-400">Exam Sampoorna</p>
          <h1 className="mt-1 text-3xl font-extrabold">{doc.title}</h1>
          <p className="mt-2 text-sm text-primary-100">{doc.intro}</p>
        </div>
        <div className="space-y-7 px-8 py-8">
          {doc.sections.map((s) => (
            <section key={s.h}>
              <h2 className="text-lg font-bold">{s.h}</h2>
              {s.p.map((para, i) => (
                <p key={i} className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{para}</p>
              ))}
            </section>
          ))}
          <nav className="flex flex-wrap gap-2 border-t pt-5 text-sm dark:border-slate-800">
            {[['/about', 'About Us'], ['/privacy', 'Privacy'], ['/terms', 'Terms'], ['/refund', 'Refund'], ['/disclaimer', 'Disclaimer'], ['/bookstore', 'Bookstore']].map(([to, label]) => (
              <Link key={to} to={to} className="rounded-lg bg-slate-100 px-3 py-1.5 font-medium hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700">{label}</Link>
            ))}
          </nav>
        </div>
      </div>
    </div>
  );
};
export default PolicyPage;
