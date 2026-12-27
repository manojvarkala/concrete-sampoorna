import type { SubjectMaterial } from './types';

export const isoNcrMaterial: SubjectMaterial = {
  code: 'IN',
  subject: 'ISO / NCR',
  slug: 'iso-ncr',
  overview:
    'This subject turns quality management from paperwork into daily control of a concrete operation: clear processes, controlled documents, calibrated equipment, and honest handling of anything that goes wrong. It is written for Gulf ready-mix plants, precast yards and site QA/QC teams who must satisfy consultants and auditors while pours keep moving in hot weather. The emphasis throughout is on evidence — if a check happened, the record should prove it, and if a defect happened, the system should stop it happening again.',
  learningOutcomes: [
    'Explain how a quality management system is structured and map plant, laboratory and site activities onto its process approach.',
    'Control documents and records so that only current work instructions are in use and completed records stay traceable and retrievable.',
    'Manage calibration of batching, testing and measuring equipment, including what to do when an instrument is found out of tolerance.',
    'Raise, grade, contain and close non-conformance reports with defensible dispositions such as use-as-is, repair or reject.',
    'Use root-cause tools and quality KPIs to drive corrective action, internal audits and management review that prevent repeat failures.',
  ],
  studyNotes: [
    {
      topic: 'ISO 9001 structure & principles',
      keyPoints: [
        'Plan-Do-Check-Act is the operating loop: plan the process and its controls, run it, check the results against targets, then act on what the checks reveal before the next cycle.',
        'The process approach means managing linked activities as one chain — order taking, mix approval, batching, delivery, placing, testing — because a weak link anywhere becomes a defect at the pour.',
        'Risk-based thinking asks what could go wrong before it does: in the Gulf that includes summer concrete temperature, aggregate supply interruption, and a single calibrated scale with no backup.',
        'Know the shape of the standard well enough to locate requirements quickly: context and leadership, planning, support, operation, performance evaluation, and improvement.',
        'A certificate on the wall proves nothing by itself; auditors and consultants look for the system working in batch records, cube results and closed-out actions.',
      ],
    },
    {
      topic: 'Documented information',
      keyPoints: [
        'Every controlled document needs a unique identity, revision status, approval, and a defined place of use, so an operator never works from an obsolete mix sheet or checklist.',
        'When a document changes, withdraw the old revision from points of use — including printed copies pinned in the batching cabin and laboratory.',
        'Records are evidence, not documents to edit: correct a record with a single line-through, initial and date, never with correction fluid or a rewritten page.',
        'Set retention periods by record type — batch records, cube reports, calibration certificates and NCRs — and store them so a pour from two years ago can still be reconstructed.',
        'Work instructions and checklists should be short enough to use at 2 a.m. during a night pour; a procedure nobody can follow under pressure will be bypassed.',
      ],
    },
    {
      topic: 'Calibration & metrology',
      keyPoints: [
        'Keep an equipment register listing each instrument, its unique ID, calibration interval, last and next due dates, and the person responsible for it.',
        'Calibration must be traceable through an unbroken chain to recognised measurement standards, and the certificate should state the as-found and as-left condition.',
        'Intervals are set by risk and use, not habit: a compression machine and batching scales carrying daily production deserve tighter control than a rarely used thermometer.',
        'When equipment is found out of tolerance, assess the impact on work done since the last good calibration — which batches, cubes or elements could be affected — and record that assessment.',
        'Label equipment with its calibration status and due date, and physically segregate or tag out anything overdue so it cannot be used by mistake.',
      ],
    },
    {
      topic: 'Non-conformance (NCR) process',
      keyPoints: [
        'Raise the NCR as soon as the non-conformance is confirmed, describing facts only: what was required, what was found, where, and which pour, element or batch is affected.',
        'Grade severity honestly — a documentation slip, a repairable surface defect and a low cube result in a column are not the same level of risk and should not follow the same approval path.',
        'Contain first, decide second: stop further affected work, identify and mark suspect concrete or elements, and prevent dispatch or covering-up until disposition.',
        'Dispositions include use-as-is with technical justification, repair to an approved method, downgrade to a lower-duty use, or reject and remove; each needs the right authority to approve it.',
        'Close an NCR only with objective evidence — retest results, repair inspection records, photographs and sign-off — not with a promise that it will be watched next time.',
      ],
    },
    {
      topic: 'Root-cause analysis',
      keyPoints: [
        'Separate the symptom from the cause: low 28-day cubes are the symptom; the cause might be added water, hot aggregates, poor curing, or a testing error, and each demands a different fix.',
        'The 5 Whys works when each answer is verified with evidence rather than opinion; stop when you reach a cause the organisation can actually control.',
        'A fishbone diagram organises possible causes under headings such as materials, method, machine, people, measurement and environment, which suits concrete problems well.',
        'Pareto analysis of defect counts shows the vital few causes behind most NCRs, so effort goes where it removes the most failures rather than the most recent one.',
        'Beware the single-cause trap in concrete: strength and durability failures are usually a combination, for example high temperature plus delayed curing plus extra water.',
      ],
    },
    {
      topic: 'Corrective action & effectiveness',
      keyPoints: [
        'Correction fixes the instance — repair this element; corrective action fixes the system so the same failure does not recur on the next pour or the next project.',
        'A good corrective action has an owner, a completion date, and a defined change to a process, document, training or equipment, not just a toolbox talk.',
        'Verify effectiveness after enough time or production has passed to prove the change worked, for example by trending cube results or NCR counts for the following month.',
        'Share lessons across plants and sites: a segregation problem solved at one batching plant is free knowledge for every other plant running the same mix.',
        'If the same NCR keeps returning, the previous corrective action failed; reopen it and dig deeper instead of issuing a fresh number for the same problem.',
      ],
    },
    {
      topic: 'Internal audit',
      keyPoints: [
        'Plan audits by risk and importance, covering the full quality system over the audit cycle, with extra attention to areas with repeat NCRs or recent changes.',
        'Auditors must be independent of the work they audit — the laboratory supervisor should not audit the laboratory — and competent in both auditing and the process.',
        'Audit with evidence trails: pick a delivered load and follow it from order and batch record through delivery ticket, slump result and cube report to final acceptance.',
        'Classify findings consistently: a major finding means a system breakdown or serious risk, a minor is an isolated lapse, and an observation is an improvement opportunity.',
        'Report findings factually with the requirement, the evidence seen, and the gap; then track agreed actions to closure and confirm them at the next audit.',
      ],
    },
    {
      topic: 'Management review & KPIs',
      keyPoints: [
        'Quality objectives must be measurable and tied to what customers feel: cube failure rate, on-time delivery, complaint numbers, and NCR closure time are typical concrete KPIs.',
        'Trend KPIs over time and by plant, mix and customer; a single month figure hides whether performance is improving, stable or drifting.',
        'Management review inputs include audit results, customer feedback, process performance, NCR and corrective action status, and changes that could affect the system.',
        'Outputs must be decisions with resources attached — new equipment, extra staff, revised targets — minuted with owners and dates, not a general discussion.',
        'Present KPIs honestly, including bad months; a review that only shows green charts teaches the organisation to hide problems instead of solving them.',
      ],
    },
    {
      topic: 'Supplier & subcontractor control',
      keyPoints: [
        'Approve suppliers of cement, aggregates, admixtures and testing services against defined criteria, and keep the approved list current with periodic re-evaluation.',
        'Verify incoming materials against purchase requirements: delivery documents, mill certificates, and acceptance tests at a frequency matched to the risk.',
        'Control subcontractors such as pump operators, coring firms and external laboratories through clear scopes, competence checks and inspection of their output.',
        'Feed supplier performance data — late deliveries, rejected loads, certificate errors — back into re-approval decisions instead of renewing by habit.',
        'A change of material source is a quality event: re-approve the source and, where the mix could be affected, re-verify the mix before routine supply.',
      ],
    },
    {
      topic: 'Customer focus & complaints',
      keyPoints: [
        'Log every complaint with date, project, mix, pour details and the exact concern, whether it arrives formally, by phone, or on site from the consultant.',
        'Acknowledge quickly and investigate with records — batch data, delivery times, test results — before agreeing or disputing the claim.',
        'Respond with findings and actions, not excuses; customers in a competitive Gulf market remember how a supplier behaved when something went wrong.',
        'Analyse complaint trends alongside cube and delivery KPIs, because repeat complaints about slump or finish usually point to a process cause worth fixing.',
        'Monitor satisfaction proactively through feedback after major pours and periodic customer reviews, rather than waiting for complaints to reveal problems.',
      ],
    },
  ],
  keyFormulas: [
    {
      name: 'Cube failure rate',
      formula: 'Cube failure rate (%) = (number of failing cube results / total cube results) x 100',
      notes: 'Track monthly by plant and grade; define clearly whether a result means a single cube or the average of a pair, and keep that definition fixed for trending.',
    },
    {
      name: 'NCR rate per production volume',
      formula: 'NCR rate = (number of NCRs raised / concrete produced in m3) x 1000',
      notes: 'Normalising by volume lets a large plant and a small plant be compared fairly; also split internal NCRs from customer or consultant raised ones.',
    },
    {
      name: 'First-pass acceptance rate',
      formula: 'First-pass acceptance (%) = (loads or elements accepted without rework / total loads or elements) x 100',
      notes: 'A practical right-first-time measure for deliveries and precast elements; falling values usually appear before formal complaints do.',
    },
    {
      name: 'Calibration compliance',
      formula: 'Calibration compliance (%) = (instruments calibrated on or before due date / instruments due in period) x 100',
      notes: 'Report alongside the count of overdue items; a high percentage with one overdue compression machine is still a serious exposure.',
    },
    {
      name: 'Days to calibration due',
      formula: 'Days remaining = calibration due date - today',
      notes: 'Use a look-ahead list at 30, 14 and 7 days so instruments are booked in before they expire, especially where external calibration labs have waiting times.',
    },
    {
      name: 'On-time NCR closure',
      formula: 'On-time closure (%) = (NCRs closed within target days / NCRs closed in period) x 100',
      notes: 'Set target days by NCR grade; also monitor the age of the oldest open NCR, which a percentage alone can hide.',
    },
    {
      name: 'Repeat NCR rate',
      formula: 'Repeat rate (%) = (NCRs whose root cause matches a previous NCR / total NCRs) x 100',
      notes: 'A rising repeat rate means corrective actions are not effective; it is one of the most honest indicators in the whole system.',
    },
  ],
  standards: {
    indian: [
      'IS/ISO 9001 — Quality management systems: Requirements',
      'IS/ISO 9000 — Quality management systems: Fundamentals and vocabulary',
      'IS/ISO 19011 — Guidelines for auditing management systems',
      'IS 456 — Code of practice for plain and reinforced concrete',
      'IS 4926 — Ready-mixed concrete: Code of practice',
      'IS 516 — Methods of tests for strength of concrete',
    ],
    international: [
      'ISO 9001 — Quality management systems: Requirements',
      'ISO 9000 — Quality management systems: Fundamentals and vocabulary',
      'ISO 19011 — Guidelines for auditing management systems',
      'ISO 10012 — Measurement management systems: Requirements for measurement processes and measuring equipment',
      'BS EN 206 — Concrete: Specification, performance, production and conformity',
      'ASTM C94/C94M — Standard specification for ready-mixed concrete',
    ],
    common: [
      'Project quality plan and inspection and test plan (ITP) agreed with the consultant, including hold and witness points',
      'Client and consultant specifications for the project, which prevail where they are stricter than general standards',
      'Equipment manufacturer calibration and maintenance instructions for batching, testing and measuring instruments',
      'Internal procedures for document control, NCR handling, corrective action and record retention, audited against the chosen standards track',
    ],
  },
  commonMistakes: [
    'Treating ISO 9001 as a certificate to frame rather than a way of running the plant, so procedures describe an ideal operation nobody actually follows.',
    'Closing NCRs with a repair photograph but no root-cause analysis, guaranteeing the same defect returns on a later pour.',
    'Letting calibration lapse on a compression machine or batching scale, then being unable to defend months of results when a dispute arises.',
    'Rewriting records neatly after the event instead of correcting them transparently, which destroys credibility with consultants and auditors.',
    'Grading every NCR as minor to keep reports looking good, so management never sees the true risk picture.',
    'Measuring KPIs that are easy to collect but meaningless, while cube failure rate, repeat NCRs and complaint trends go unreported.',
  ],
  revisionChecklist: [
    'Can I sketch the Plan-Do-Check-Act loop and give a concrete plant example of each stage?',
    'Do I know how documents are approved, revised, withdrawn and archived, and how records differ from documents?',
    'Can I explain calibration traceability and the impact assessment needed when equipment is found out of tolerance?',
    'Can I walk through an NCR from raising and containment to disposition, approval authority and evidence-based closure?',
    'Can I apply 5 Whys, a fishbone diagram and Pareto analysis to a low cube strength problem without jumping to one cause?',
    'Do I know the difference between correction and corrective action, and how effectiveness is verified over time?',
    'Can I plan an internal audit, maintain auditor independence, and classify major, minor and observation findings?',
    'Can I name the KPIs a concrete operation should trend and state what management review must take in and decide?',
  ],
  videoCourse: {
    slug: 'iso-ncr',
    title: 'ISO 9001 & NCR Management for Concrete QA/QC',
    lessons: [
      { title: 'ISO 9001 in Plain Language for Concrete Teams', topic: 'ISO 9001 structure & principles', durationMinutes: 10, kind: 'video', status: 'planned', freePreview: true },
      { title: 'Document and Record Control That Survives an Audit', topic: 'Documented information', durationMinutes: 11, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Calibration Registers, Traceability and Out-of-Tolerance Actions', topic: 'Calibration & metrology', durationMinutes: 12, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Raising, Grading and Closing NCRs with Evidence', topic: 'Non-conformance (NCR) process', durationMinutes: 14, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Root-Cause Tools: 5 Whys, Fishbone and Pareto', topic: 'Root-cause analysis', durationMinutes: 12, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Corrective Action That Actually Prevents Recurrence', topic: 'Corrective action & effectiveness', durationMinutes: 11, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Planning and Running an Internal Audit', topic: 'Internal audit', durationMinutes: 12, kind: 'video', status: 'planned', freePreview: false },
      { title: 'KPIs and Management Review for a Concrete Operation', topic: 'Management review & KPIs', durationMinutes: 10, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Approving and Monitoring Suppliers and Subcontractors', topic: 'Supplier & subcontractor control', durationMinutes: 9, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Handling Customer Complaints Professionally', topic: 'Customer focus & complaints', durationMinutes: 8, kind: 'video', status: 'planned', freePreview: false },
    ],
    totalMinutes: 109,
  },
};
