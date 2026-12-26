import { ExamConfig, Question } from '../types';

/**
 * Concrete QA/QC subject catalogue for Concrete Sampoorna.
 * IDs are fixed UUIDs and MUST match the seed rows in schema.sql so the
 * /api/exams + /api/questions routes work against the seeded Neon database.
 * These also act as the offline fallback catalogue when the API/DB is
 * unreachable (local preview), so login/dashboard/exam still work.
 */
export const CONCRETE_EXAMS: ExamConfig[] = [
  { id: 'c1000000-0000-4000-8000-000000000001', title: 'Mix Design', topic: 'Concrete mix design: target mean strength, water-cement ratio, aggregate grading, admixtures, trial mixes and mix adjustments for ready-mix and precast.', duration: 30, totalQuestions: 20, passingScore: 70 },
  { id: 'c1000000-0000-4000-8000-000000000002', title: 'Concrete Testing', topic: 'Concrete testing: slump/flow, cube and cylinder compressive strength, curing, sampling frequency, acceptance criteria and non-conforming results.', duration: 30, totalQuestions: 20, passingScore: 70 },
  { id: 'c1000000-0000-4000-8000-000000000003', title: 'Ready-Mix QC', topic: 'Ready-mix concrete quality control: batching plant calibration, moisture correction, transit mixer control, delivery tickets, site rejection and plant audits.', duration: 25, totalQuestions: 15, passingScore: 70 },
  { id: 'c1000000-0000-4000-8000-000000000004', title: 'Precast / Prestressed', topic: 'Precast and prestressed concrete QA/QC: mould and reinforcement inspection, prestressing, steam curing, demoulding strength, handling, storage and repair of defects.', duration: 30, totalQuestions: 20, passingScore: 70 },
  { id: 'c1000000-0000-4000-8000-000000000005', title: 'Durability & Marine', topic: 'Concrete durability and marine concrete: chloride and sulfate attack, cover, permeability, exposure classes, waterproofing and service-life design in Gulf/coastal conditions.', duration: 30, totalQuestions: 20, passingScore: 70 },
  { id: 'c1000000-0000-4000-8000-000000000006', title: 'Materials', topic: 'Concrete materials: cement types, aggregates, water, chemical and mineral admixtures (fly ash, GGBS, silica fume), material testing and acceptance.', duration: 25, totalQuestions: 15, passingScore: 65 },
  { id: 'c1000000-0000-4000-8000-000000000007', title: 'ISO / NCR', topic: 'ISO 9001 quality management for concrete operations: document control, calibration, internal audit, non-conformance reports (NCR), root-cause analysis and corrective action.', duration: 25, totalQuestions: 15, passingScore: 70 },
  { id: 'c1000000-0000-4000-8000-000000000008', title: 'Site QC', topic: 'Site quality control of concrete: pour planning, placing and compaction, curing on site, formwork checks, cube sampling at site and common site defects and prevention.', duration: 25, totalQuestions: 15, passingScore: 65 },
];

/** Sample questions per subject — used as offline/mock fallback and as the
 *  seed pattern for the master question bank (CSV -> Google Sheet later). */
export const SAMPLE_QUESTIONS: Record<string, Question[]> = {
  'Mix Design': [
    { question: 'Target mean strength in mix design is calculated as:', options: ['Characteristic strength only', 'Characteristic strength + k × standard deviation', 'Characteristic strength − standard deviation', 'Average of trial mix results'], correctAnswer: 1 },
    { question: 'Reducing the water-cement ratio (with workability maintained by admixture) generally:', options: ['Reduces strength', 'Increases strength and durability', 'Has no effect on durability', 'Increases bleeding'], correctAnswer: 1 },
    { question: 'Aggregate moisture correction in batching is needed because:', options: ['Wet aggregates add free water to the mix', 'Dry aggregates add water', 'Moisture changes cement content', 'It changes the colour of concrete'], correctAnswer: 0 },
  ],
  'Concrete Testing': [
    { question: 'The slump test primarily measures:', options: ['Compressive strength', 'Workability/consistency of fresh concrete', 'Air content', 'Setting time'], correctAnswer: 1 },
    { question: 'Standard cube specimens for compressive strength are normally cured in water and tested at:', options: ['3 days only', '7 and 28 days', '90 days only', '1 day'], correctAnswer: 1 },
    { question: 'If a 28-day cube result fails the acceptance criteria, the correct first step is to:', options: ['Ignore it if the structure looks fine', 'Raise an NCR and investigate (records, curing, possible core tests)', 'Add more cement to the next pour without records', 'Demolish immediately'], correctAnswer: 1 },
  ],
  'Ready-Mix QC': [
    { question: 'Batching plant scales and admixture dispensers must be:', options: ['Calibrated at defined intervals with records', 'Checked only when a complaint comes', 'Never adjusted', 'Calibrated by the driver'], correctAnswer: 0 },
    { question: 'Adding extra water to a transit mixer at site without authorisation:', options: ['Improves strength', 'Increases w/c ratio and can reduce strength/durability', 'Is always permitted', 'Improves durability'], correctAnswer: 1 },
    { question: 'A delivery ticket should record, among other things:', options: ['Only the driver name', 'Mix grade, quantity, batching/loading time and added water', 'The weather forecast', 'The customer phone bill'], correctAnswer: 1 },
  ],
  'Precast / Prestressed': [
    { question: 'Before prestressing strands are tensioned, you must verify:', options: ['Paint colour', 'Strand grade, jack calibration and elongation calculations', 'Truck availability', 'Office attendance'], correctAnswer: 1 },
    { question: 'Demoulding/transfer of prestress should only happen after:', options: ['A fixed clock time', 'Concrete reaches the specified transfer strength, verified by test specimens', 'The mould is needed again', 'Lunch break'], correctAnswer: 1 },
    { question: 'Steam curing of precast elements mainly helps to:', options: ['Slow down strength gain', 'Accelerate early strength gain for faster mould turnover', 'Reduce cement content to zero', 'Avoid curing altogether'], correctAnswer: 1 },
  ],
  'Durability & Marine': [
    { question: 'Chloride-induced corrosion of reinforcement is mainly controlled by:', options: ['Low cover and high permeability', 'Adequate cover, low permeability concrete and proper curing', 'Adding extra water', 'Using sea water for mixing'], correctAnswer: 1 },
    { question: 'For marine/sulfate exposure, a suitable cement choice is often:', options: ['Ordinary cement with high C3A', 'Sulfate-resisting cement / blended cement as specified', 'White cement only', 'No cement, only lime'], correctAnswer: 1 },
    { question: 'Mineral admixtures such as GGBS and silica fume generally:', options: ['Increase permeability', 'Reduce permeability and improve long-term durability', 'Prevent curing', 'Replace aggregates'], correctAnswer: 1 },
  ],
  'Materials': [
    { question: 'Fineness of cement mainly affects:', options: ['Rate of hydration and early strength gain', 'Aggregate size', 'Formwork pressure only', 'Colour of aggregates'], correctAnswer: 0 },
    { question: 'Flaky and elongated aggregates generally:', options: ['Improve workability', 'Reduce workability and can reduce strength', 'Have no effect', 'Reduce water demand'], correctAnswer: 1 },
    { question: 'Retarding admixtures are used to:', options: ['Speed up setting in cold weather', 'Delay setting, useful in hot weather/long hauls', 'Increase air content always', 'Replace curing'], correctAnswer: 1 },
  ],
  'ISO / NCR': [
    { question: 'An NCR (Non-Conformance Report) should include:', options: ['Only a signature', 'Description, root-cause analysis, corrective action and verification of effectiveness', 'The price of concrete', 'A photograph only'], correctAnswer: 1 },
    { question: 'Calibration of testing equipment under ISO 9001 must be:', options: ['Done once at purchase', 'Planned, traceable and recorded at defined intervals', 'Optional', 'Done by untrained staff without records'], correctAnswer: 1 },
    { question: 'Corrective action differs from correction because corrective action:', options: ['Only fixes the single defect', 'Eliminates the root cause to prevent recurrence', 'Is faster', 'Needs no records'], correctAnswer: 1 },
  ],
  'Site QC': [
    { question: 'Proper curing of site concrete is essential because it:', options: ['Only improves appearance', 'Allows hydration to continue, improving strength and durability', 'Replaces compaction', 'Reduces cement cost'], correctAnswer: 1 },
    { question: 'Honeycombing in concrete is commonly caused by:', options: ['Excess curing', 'Poor compaction / congested reinforcement / stiff mix', 'Low w/c ratio alone', 'Good formwork'], correctAnswer: 1 },
    { question: 'Cube samples at site should be taken:', options: ['From the first wheelbarrow only', 'Representatively during discharge, as per sampling plan/specification', 'After the pour is finished', 'Only when the consultant visits'], correctAnswer: 1 },
  ],
};

export const sampleQuestionsFor = (topic: string, count: number): Question[] => {
  const hay = topic.toLowerCase();
  // Score by distinctive subject words (ignore generic 'concrete').
  const key = Object.keys(SAMPLE_QUESTIONS)
    .map((k) => ({
      k,
      score: (hay.includes(k.toLowerCase()) ? 3 : 0) + k.toLowerCase().split(/[^a-z]+/).filter((w) => w && w !== 'concrete' && new RegExp(`\\b${w}\\b`).test(hay)).length,
    }))
    .sort((a, b) => b.score - a.score)
    .find((x) => x.score > 0)?.k;
  const bank = key ? SAMPLE_QUESTIONS[key] : Object.values(SAMPLE_QUESTIONS).flat();
  return Array.from({ length: count }, (_, i) => bank[i % bank.length]);
};
