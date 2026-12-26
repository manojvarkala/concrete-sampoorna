// Concrete Sampoorna syllabus — single source of truth for the question bank.
// Target: 150 approved questions per subject (1,200 total). Topic targets in
// each subject sum to 150. Admin prompt generator + CSV validation read this
// file, and docs are generated from it — edit here, nowhere else.
//
// Standards tracks: candidates choose Indian (IS), International
// (BS EN/ASTM/ISO) or Both (data/standards.ts). The 150/subject is the TOTAL
// across tags, balanced so every track has a viable pool: aim per subject
// for ~60 both (common) + ~45 indian + ~45 international. Then an
// Indian-only or International-only candidate still sees ~105 questions
// per subject, and a Both candidate sees all 150.

export interface SyllabusTopic {
  title: string;
  targetQuestions: number;
  subtopics: string[];
}

export interface SyllabusSubject {
  code: string; // ID prefix: CS-<code>-0001
  examId: string;
  subject: string; // must match data/concreteSubjects.ts title + CSV `subject`
  targetQuestions: 150;
  difficultyMix: { easy: number; medium: number; hard: number }; // % of 150
  topics: SyllabusTopic[];
}

const t = (title: string, targetQuestions: number, subtopics: string[]): SyllabusTopic =>
  ({ title, targetQuestions, subtopics });

export const SYLLABUS: SyllabusSubject[] = [
  {
    code: 'MD', examId: 'c1000000-0000-4000-8000-000000000001', subject: 'Mix Design',
    targetQuestions: 150, difficultyMix: { easy: 30, medium: 50, hard: 20 },
    topics: [
      t('Design basis & target mean strength', 20, ['Characteristic vs target mean strength', 'Standard deviation and k factor', 'Grade designation C40/50 etc.', 'Margin and compliance criteria']),
      t('Water-cement ratio & durability limits', 20, ['Strength vs w/c relationship', 'Maximum w/c by exposure class', 'Minimum cement content', 'Free water content']),
      t('Aggregate grading & proportions', 18, ['Grading curves and fineness modulus', 'Combined aggregate grading', 'Aggregate/cement ratio', 'Voids and packing']),
      t('Workability design', 14, ['Slump/flow classes', 'Water demand factors', 'Workability retention', 'Pumpability']),
      t('Admixture selection in mix design', 16, ['Plasticisers and superplasticisers', 'Retarders in hot weather', 'Dosage and compatibility', 'Air entrainment']),
      t('Mineral additions in mix design', 14, ['Fly ash replacement levels', 'GGBS replacement levels', 'Silica fume dosage', 'k-value concept']),
      t('Trial mixes & adjustments', 16, ['Trial mix procedure', 'Strength vs w/c curve from trials', 'Adjusting for slump/strength results', 'Yield and density checks']),
      t('Special mixes', 12, ['High-strength concrete', 'Self-compacting concrete (SCC)', 'Mass concrete / low-heat mixes', 'Shotcrete and grout basics']),
      t('Hot-weather mix design (Gulf)', 12, ['Chilled water and ice', 'Concrete temperature limits', 'Retardation strategy', 'Evaporation control']),
      t('Mix submittals & approvals', 8, ['Mix design report contents', 'Source approvals', 'Validity and re-approval triggers']),
    ],
  },
  {
    code: 'CT', examId: 'c1000000-0000-4000-8000-000000000002', subject: 'Concrete Testing',
    targetQuestions: 150, difficultyMix: { easy: 35, medium: 45, hard: 20 },
    topics: [
      t('Fresh concrete tests', 20, ['Slump test procedure and limits', 'Flow table / slump-flow', 'Fresh density and yield', 'Air content (pressure method)', 'Concrete temperature']),
      t('Sampling', 14, ['Representative sampling', 'Sampling frequency', 'Sample identification and traceability']),
      t('Specimen making & curing', 18, ['Cube/cylinder moulding and compaction', 'Demoulding time', 'Water curing conditions', 'Specimen labelling']),
      t('Compressive strength testing', 20, ['Cube vs cylinder strength', 'Loading rate and machine calibration', 'Failure patterns', '7-day vs 28-day results']),
      t('Acceptance criteria', 18, ['Identity testing criteria', 'Mean and individual result rules', 'Characteristic strength compliance']),
      t('Non-conforming results', 16, ['Investigation steps', 'Core testing', 'Rebound hammer / UPV as supplementary evidence', 'Load testing basics']),
      t('Durability tests', 14, ['Water permeability', 'Chloride penetration / migration', 'Sorptivity and absorption', 'Rapid chloride permeability basics']),
      t('Aggregate & cement tests (lab)', 12, ['Sieve analysis', 'Specific gravity and absorption', 'Cement setting time and soundness']),
      t('Testing equipment & calibration', 10, ['Compression machine calibration', 'Slump cone and mould checks', 'Curing tank temperature control']),
      t('Test reports & records', 8, ['Report contents', 'Result trending', 'Retention of records']),
    ],
  },
  {
    code: 'RM', examId: 'c1000000-0000-4000-8000-000000000003', subject: 'Ready-Mix QC',
    targetQuestions: 150, difficultyMix: { easy: 30, medium: 50, hard: 20 },
    topics: [
      t('Batching plant QC', 20, ['Batching tolerances', 'Scale and dispenser calibration', 'Mixer efficiency / uniformity', 'Plant daily checks']),
      t('Moisture correction & batch water', 18, ['Aggregate moisture measurement', 'SSD condition', 'Free surface moisture correction', 'Added water control']),
      t('Raw material stockpile control', 14, ['Segregation prevention', 'Contamination control', 'Stockpile rotation and testing frequency']),
      t('Production control', 16, ['Mix selection and order verification', 'Batch records', 'Strength production control charts']),
      t('Transit mixer control', 16, ['Drum revolutions and mixing time', 'Discharge time limits', 'Water addition rules at site', 'Drum washout control']),
      t('Delivery & tickets', 14, ['Delivery ticket contents', 'Arrival slump checks', 'Rejection criteria at site', 'Waiting time management']),
      t('Hot-weather production', 14, ['Ice and chilled water systems', 'Aggregate shading/sprinkling', 'Temperature monitoring']),
      t('Plant audits & certification', 12, ['Internal plant audit points', 'Third-party certification basics', 'Corrective actions from audits']),
      t('Customer complaints & claims', 12, ['Complaint investigation', 'Evidence and records', 'Root cause in supply chain']),
      t('Safety & environment at plant', 14, ['Dust and washout water control', 'Truck movement safety', 'Chemical storage']),
    ],
  },
  {
    code: 'PP', examId: 'c1000000-0000-4000-8000-000000000004', subject: 'Precast / Prestressed',
    targetQuestions: 150, difficultyMix: { easy: 30, medium: 50, hard: 20 },
    topics: [
      t('Mould & dimensional control', 16, ['Mould inspection and tolerances', 'Dimensional checks of elements', 'Cover blocks and spacers']),
      t('Reinforcement & embedments', 18, ['Rebar inspection before casting', 'Laps, anchorage and cover', 'Cast-in items and lifting anchors']),
      t('Prestressing operations', 22, ['Strand grade and storage', 'Jack calibration and pressure-elongation', 'Tensioning sequence and records', 'Elongation tolerance and investigation']),
      t('Casting & compaction (precast)', 14, ['Concrete supply to moulds', 'Vibration and finish', 'Self-compacting concrete in precast']),
      t('Curing & steam curing', 16, ['Steam curing cycle control', 'Temperature limits and gradients', 'Maturity concept']),
      t('Demoulding & transfer strength', 16, ['Transfer strength verification', 'Match-cured specimens', 'Strand release sequence', 'Camber measurement']),
      t('Handling, storage & transport', 14, ['Lifting points and sling angles', 'Stacking and support positions', 'Transport damage prevention']),
      t('Defects & repairs', 16, ['Honeycombing, blowholes, cracks', 'Repair materials and methods', 'Accept/reject criteria for elements']),
      t('Erection QC', 10, ['Bearing and alignment checks', 'Grouting of joints', 'Connection inspection']),
      t('Precast documentation & traceability', 8, ['Element marking and traceability', 'QC checklists per element', 'Dispatch records']),
    ],
  },
  {
    code: 'DM', examId: 'c1000000-0000-4000-8000-000000000005', subject: 'Durability & Marine',
    targetQuestions: 150, difficultyMix: { easy: 25, medium: 50, hard: 25 },
    topics: [
      t('Exposure classes', 18, ['Carbonation, chloride, sulfate, freeze-thaw classes', 'Selecting exposure class for Gulf/marine', 'Design service life concept']),
      t('Chloride attack & corrosion', 22, ['Chloride ingress mechanisms', 'Threshold chloride content', 'Corrosion process and cracking/spalling', 'Chloride limits in fresh concrete']),
      t('Sulfate attack', 16, ['Sulfate sources in soil/groundwater', 'Sulfate-resisting cement', 'Ettringite and thaumasite basics']),
      t('Cover & crack control', 18, ['Nominal vs minimum cover', 'Cover surveys', 'Crack width limits and causes']),
      t('Permeability & pore structure', 16, ['w/c and permeability', 'Curing effect on surface zone', 'Mineral additions for low permeability']),
      t('Marine concrete practice', 18, ['Tidal/splash/submerged zones', 'Mix requirements for marine works', 'Placing concrete underwater basics']),
      t('Alkali-aggregate reaction', 12, ['ASR mechanism and symptoms', 'Prevention: aggregates, cement, additions']),
      t('Carbonation', 10, ['Carbonation depth and rate', 'Cover vs carbonation', 'Testing carbonation']),
      t('Waterproofing & protection systems', 12, ['Membranes and coatings', 'Waterstops and joint sealing', 'Surface protection for marine structures']),
      t('Durability assessment & repair', 8, ['Condition surveys', 'Patch repair principles', 'Cathodic protection basics']),
    ],
  },
  {
    code: 'MT', examId: 'c1000000-0000-4000-8000-000000000006', subject: 'Materials',
    targetQuestions: 150, difficultyMix: { easy: 35, medium: 45, hard: 20 },
    topics: [
      t('Cement types & properties', 22, ['CEM I/II/III types', 'Fineness and setting', 'Heat of hydration', 'Strength classes', 'Storage and shelf life']),
      t('Aggregates — properties', 22, ['Grading and particle shape', 'Flakiness and elongation', 'Specific gravity and absorption', 'Crushing/abrasion resistance', 'Deleterious materials and chlorides/sulfates in aggregates']),
      t('Mixing water', 10, ['Water quality requirements', 'Recycled wash water limits', 'Sea water restrictions']),
      t('Chemical admixtures', 22, ['Water reducers and superplasticisers', 'Retarders and accelerators', 'Air-entraining agents', 'Compatibility and side effects', 'Storage and dosing accuracy']),
      t('Mineral additions', 20, ['Fly ash properties and classes', 'GGBS properties', 'Silica fume handling', 'Effects on strength gain and curing sensitivity']),
      t('Reinforcement steel (QC view)', 14, ['Rebar grades and certificates', 'Bend/rebend and tensile tests', 'Rust and storage']),
      t('Material acceptance & testing frequency', 16, ['Mill certificates and third-party tests', 'Sampling frequency by material', 'Rejection of non-conforming materials']),
      t('Fibres & special materials', 10, ['Steel and synthetic fibres', 'Dosage and mixing issues']),
      t('Material storage & handling', 8, ['Silo management', 'Aggregate bay separation', 'Admixture tank control']),
      t('Sustainability of materials', 6, ['Cement replacement and CO2', 'Recycled aggregates basics']),
    ],
  },
  {
    code: 'IN', examId: 'c1000000-0000-4000-8000-000000000007', subject: 'ISO / NCR',
    targetQuestions: 150, difficultyMix: { easy: 35, medium: 45, hard: 20 },
    topics: [
      t('ISO 9001 structure & principles', 18, ['Plan-Do-Check-Act', 'Process approach', 'Risk-based thinking', 'Clause map for concrete operations']),
      t('Documented information', 16, ['Document control and revisions', 'Records control and retention', 'Work instructions and checklists']),
      t('Calibration & metrology', 18, ['Calibration intervals and traceability', 'Out-of-calibration impact assessment', 'Equipment registers']),
      t('Non-conformance (NCR) process', 22, ['Raising and grading NCRs', 'Containment and disposition', 'Use-as-is / repair / reject decisions', 'NCR closure evidence']),
      t('Root-cause analysis', 18, ['5 Whys', 'Fishbone (Ishikawa)', 'Pareto analysis of defects']),
      t('Corrective action & effectiveness', 16, ['Correction vs corrective action', 'Verifying effectiveness', 'Preventing recurrence across plants/sites']),
      t('Internal audit', 16, ['Audit planning and checklists', 'Auditor independence', 'Findings: major/minor/observation']),
      t('Management review & KPIs', 12, ['Quality objectives and KPIs', 'Cube failure rate, complaint trends', 'Management review inputs/outputs']),
      t('Supplier & subcontractor control', 8, ['Approved supplier evaluation', 'Incoming material verification']),
      t('Customer focus & complaints', 6, ['Complaint logging and response', 'Customer satisfaction monitoring']),
    ],
  },
  {
    code: 'SQ', examId: 'c1000000-0000-4000-8000-000000000008', subject: 'Site QC',
    targetQuestions: 150, difficultyMix: { easy: 35, medium: 45, hard: 20 },
    topics: [
      t('Pour planning & pre-pour checks', 20, ['Pre-pour inspection checklist', 'Formwork and reinforcement sign-off', 'Pour sequence and cold-joint prevention', 'Weather checks']),
      t('Formwork & falsework QC', 16, ['Formwork tightness and alignment', 'Props and back-propping basics', 'Striking times']),
      t('Placing & compaction', 20, ['Free-fall height and segregation', 'Vibrator use and spacing', 'Placing in congested reinforcement', 'Pump line priming and blockages']),
      t('Curing on site', 18, ['Curing methods and duration', 'Curing compounds', 'Hot-weather curing and evaporation', 'Plastic shrinkage prevention']),
      t('Site sampling & testing', 16, ['Slump and temperature at arrival', 'Cube sampling at site', 'Rejecting loads: criteria and records']),
      t('Construction joints & finishes', 12, ['Joint preparation', 'Surface finish classes', 'Crack prevention at joints']),
      t('Common site defects', 20, ['Honeycombing causes', 'Plastic and drying shrinkage cracks', 'Bleeding and laitance', 'Segregation and sand streaks', 'Thermal cracking in mass pours']),
      t('Mass concrete on site', 12, ['Temperature monitoring', 'Insulation and cooling measures', 'Pour size planning']),
      t('Site records & communication', 8, ['Pour cards and concrete logs', 'Delivery ticket checks', 'Reporting non-conformances from site']),
      t('Safety in concreting', 8, ['Pump and hose safety', 'Working at height during pours', 'Chemical burns from fresh concrete']),
    ],
  },
];

export const syllabusSubject = (subject: string) =>
  SYLLABUS.find((s) => s.subject.toLowerCase() === subject.trim().toLowerCase());
export const TOTAL_TARGET = SYLLABUS.reduce((n, s) => n + s.targetQuestions, 0);

/** Recommended tag balance inside each subject's 150 (sums to 150). */
export const STANDARDS_MIX_TARGET = { both: 60, indian: 45, international: 45 } as const;
