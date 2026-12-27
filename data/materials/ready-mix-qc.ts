import type { SubjectMaterial } from './types';

export const readyMixQcMaterial: SubjectMaterial = {
  code: 'RM',
  subject: 'Ready-Mix QC',
  slug: 'ready-mix-qc',
  overview:
    'Ready-mix QC is where an approved mix design either survives contact with production or quietly drifts away from it: batching accuracy, aggregate moisture, drum time and Gulf heat all act on every load. This subject follows one load from stockpile to site ticket, with the plant controls, records and rejection decisions a QA/QC engineer in the UAE or wider Gulf is expected to defend. The emphasis throughout is practical — what to check, what to record, and what to stop.',
  learningOutcomes: [
    'Verify batching plant accuracy through scale/dispenser calibration, tolerance checks and mixer uniformity evidence.',
    'Correct batch quantities and added water for aggregate moisture so the effective water-cement ratio stays as designed.',
    'Control stockpiles, production records and strength control charts to detect drift before it becomes non-conforming concrete.',
    'Manage transit mixer time, drum revolutions, site water addition and delivery-ticket evidence load by load.',
    'Run hot-weather production, plant audits, complaint investigations and plant safety/environment controls to an auditable standard.',
  ],
  studyNotes: [
    {
      topic: 'Batching plant QC',
      keyPoints: [
        'Batching accuracy is judged constituent by constituent against the specified tolerance for each material — cementitious materials and water are held tighter than aggregates because small errors there move strength and durability most. Judge every batch printout against the project/standard tolerance, not against "close enough".',
        'Scales, water meters and admixture dispensers need scheduled calibration with traceable test weights or volumetric checks, plus daily zero/span sanity checks. An out-of-calibration finding triggers an impact assessment on loads batched since the last good check, not just a recalibration.',
        'Mixer efficiency is proven by uniformity testing — samples taken from different parts of a discharge should agree closely on slump, density, air content and coarse-aggregate content. Worn blades, build-up in the pan/drum and shortened mixing time all show up first as scatter between the front and back of the load.',
        'Daily plant checks before first batch: silo and bin levels, moisture probe function, admixture tank levels and lines, water meter reading, drum condition of trucks, and washout area state. Log them; an unsigned checklist is the same as no check at audit.',
        'Interlocks and alarms (bin gates, silo filters, moisture-probe faults, batch override passwords) are QC devices. Overrides must be authorised, logged and reviewed — silent manual batching is how systematic under-cementing hides.',
      ],
    },
    {
      topic: 'Moisture correction & batch water',
      keyPoints: [
        'Mix designs are normally stated with aggregates in the saturated surface-dry (SSD) condition: pores full, surface dry. Aggregate wetter than SSD donates free water to the mix; aggregate drier than SSD absorbs batch water. Both must be corrected or the effective water-cement ratio is not the designed one.',
        'Total moisture is measured by oven/microwave drying of a representative sample or by calibrated in-bin probes; absorption is a laboratory property of each aggregate source. Free surface moisture is the difference between the two, and it is that difference — not total moisture — that adjusts added water.',
        'Correction runs both ways: wet aggregate means batch more aggregate mass and add less water; dry aggregate means batch less mass and add more water. Correcting only the water, or only the mass, leaves yield and cement content per cubic metre wrong.',
        'Probe readings drift with fines content, grading changes and probe fouling, so verify probes against oven-dry results on a set frequency and after every source or grading change. In Gulf summer, sprinkled or shaded stockpiles can vary sharply from top to toe — sample where the loader actually digs.',
        'All water counts toward the water-cement ratio: added batch water, free moisture on aggregates, water in admixtures and any ice. A load can meet its slump and still be over-watered if the moisture correction was skipped.',
      ],
    },
    {
      topic: 'Raw material stockpile control',
      keyPoints: [
        'Segregation starts at the stockpile: coarse aggregate rolling to the toe of a high cone separates sizes, so build piles in layers, keep drop heights low and load from the face across the full height rather than digging only the fine-rich top or coarse-rich toe.',
        'Separate bays with sound dividing walls prevent intermixing of sizes and sources; a single bucket spill of 20 mm into the sand bay contaminates grading for days. Keep bay signage matched to the batching software bin mapping — a swapped bin is a wrong mix in every load.',
        'Contamination control covers soil, dust, salts and washout solids: paved, drained bays; no loader traffic through piles; first material off a dusty yard surface rejected or screened. In coastal Gulf yards, wind-blown sand and saline dust are real chloride inputs.',
        'Rotate stock first-in-first-out and retest on a defined frequency and on every source change: grading, fines content, absorption, chloride/sulfate where relevant. Cement and additions in silos need level, aeration and shelf-life control; admixtures need temperature-shaded storage within the manufacturer range.',
        'Keep a stockpile/bay register linking material source approvals, delivery notes and test results to production dates — that link is what makes a later complaint investigation possible.',
      ],
    },
    {
      topic: 'Production control',
      keyPoints: [
        'Order verification is the first production control: grade, exposure/durability class, slump or flow class, maximum aggregate size, cement/addition type, admixture requirements, pump or tremie placement, and any temperature limit must match the approved mix code before batching starts.',
        'The batch record is the legal memory of the load: target and actual quantities per constituent, moisture values used, batch time, truck and driver, and any manual intervention. Review printouts daily for tolerance breaches and trends, not only when a complaint arrives.',
        'Strength production control uses running statistics — mean, standard deviation and margin over characteristic strength — plotted on control charts (including moving-average or CUSUM style plots) so a slow drift in cement quality or moisture correction is caught while results still pass.',
        'Fresh-concrete checks at plant (slump/flow, temperature, density/yield, air where specified) verify the load leaving the gate; cube/cylinder sampling frequency follows the specification and production volume, with specimens traceable to batch records.',
        'Non-conforming production — a tolerance breach, wrong material, failed fresh test — needs a defined hold/reject/regrade path decided before the truck leaves, with the decision and authority recorded.',
      ],
    },
    {
      topic: 'Transit mixer control',
      keyPoints: [
        'Mixing and agitating are different drum speeds with different purposes: full mixing revolutions homogenise the load; slow agitation keeps it uniform in transit. Count and record revolutions where the specification requires it, and keep drum blades and fins in good repair — a worn drum cannot re-mix a segregated load.',
        'Time is a quality limit, not a courtesy: specifications commonly cap the interval from batching (first cement-water contact) to completion of discharge, and Gulf heat shortens workable life further. Plan plant-to-site travel, traffic and pour rate so loads are discharged inside the limit, not argued about at the gate.',
        'Water addition at site is allowed only within the rules agreed in advance: never beyond the design water-cement ratio, only the quantity the ticket/design permits, recorded on the ticket with time and authorisation, followed by the specified remixing revolutions. The driver never adds water on verbal instruction alone.',
        'Retempering with admixture (for example a measured superplasticiser dose) is a controlled procedure with dosage, mixing and retest steps — not an improvised rescue for an over-aged load.',
        'Drum washout and returned concrete are controlled waste streams: wash only at designated pits/recyclers, never add wash water to the next load beyond the accounted quantity, and record returned loads and their disposal or approved reuse.',
      ],
    },
    {
      topic: 'Delivery & tickets',
      keyPoints: [
        'The delivery ticket is the contract document for the load: producer and plant, ticket serial number, date, truck, customer and site, mix code/grade and class, quantity, batching time, arrival and discharge start/finish times, added water or admixture at site, and signatures. Missing times make time-limit compliance unprovable.',
        'Arrival checks happen before discharge: ticket against order, slump/flow and temperature against specified limits, visual uniformity. Sample for specimens from the discharge stream at the specified point, not from the first splash or the last dregs.',
        'Rejection criteria must be agreed before the pour — wrong mix, exceeded time or temperature limit, slump outside tolerance after permitted adjustment, visible segregation or contamination. Reject on evidence, record the reason on the ticket, and inform the plant immediately so the next loads can be corrected.',
        'Waiting time is managed commercially and technically: demurrage terms, pour-rate matching and truck spacing prevent a queue of ageing drums. A load that waits beyond its limit does not become acceptable because the pump was busy.',
        'Reconcile tickets daily: batched volume vs delivered volume vs invoiced volume, returned loads, and specimen IDs against ticket numbers. Gaps in serial numbers are investigated, not filed away.',
      ],
    },
    {
      topic: 'Hot-weather production',
      keyPoints: [
        'Concrete temperature at discharge is controlled at the plant, not wished down at site: chilled mixing water, flake/chip ice replacing part of the batch water (counted in the water-cement ratio and fully melted before discharge), shaded and sprinkled aggregates, and cooled cement handling where available.',
        'Aggregate temperature dominates the heat balance because aggregate is most of the mass; shading bays and controlled sprinkling (with moisture correction updated for the added water) usually beats chilling water alone. Silos in direct Gulf sun deliver hot cement — monitor it.',
        'Retardation strategy is designed, not improvised: retarder or retarding superplasticiser dosage proven by trials at summer temperatures, matched to haul time and pour duration, watching for side effects such as delayed finishing, bleeding changes and air-content shifts.',
        'Schedule production around heat where the programme allows — night or early-morning pours for mass elements, shorter hauls from the nearest plant, and no batching ahead of a pump that is not ready.',
        'Monitor and log ambient and concrete temperatures load by load during summer; a rising trend across the day is the signal to step up ice/chilling before the specification limit is breached.',
      ],
    },
    {
      topic: 'Plant audits & certification',
      keyPoints: [
        'A plant audit walks the whole chain: material approvals and stockpiles, calibration status, batching records, moisture-probe verification, fresh and hardened test results, truck condition, ticket discipline, complaint log and corrective actions. Prepare evidence, not explanations.',
        'Third-party certification schemes for ready-mix plants audit the quality system and production control against the scheme rules; certification is maintained by surveillance audits and by closing findings on time, and lapses when records stop matching reality.',
        'Audit findings are graded and answered with correction (fix the instance), root cause and corrective action (fix the system), each with owner and date. Repeating the same finding at the next audit is treated as a system failure, not bad luck.',
        'Internal audits between external ones keep the plant honest: rotate auditors away from their own area, sample real batch printouts and tickets at random, and trace one load end-to-end from stockpile test to cube result.',
        'Calibration, training and competence records are audit staples: batcher, QC technician, drivers and lab staff each need defined competence, assessed and refreshed — especially for moisture correction, sampling and ticket completion.',
      ],
    },
    {
      topic: 'Customer complaints & claims',
      keyPoints: [
        'Log every complaint with date, site, element, mix, ticket numbers and the alleged defect, then preserve evidence before it is covered up: photographs, pour records, specimen results, batch printouts, weather and curing records from site.',
        'Investigation separates supply causes (batching error, moisture correction failure, over-aged load, wrong mix) from site causes (added water, poor compaction, curing failure, early loading) using the records — which is why ticket times, added-water entries and batch data must be complete.',
        'Low cube results are investigated statistically and physically: check specimen making/curing/testing first, compare companion results and production control charts, then consider in-situ evidence such as cores before anyone talks about demolition or payment.',
        'Root cause is stated in process terms that can be fixed — "moisture probe unverified after source change" leads to an action; "human error" does not. Corrective action is verified for effectiveness on later production.',
        'Commercial handling stays factual and prompt: acknowledge, investigate to a stated timetable, share findings, and settle valid claims without forcing the customer to prove the plant\'s own records wrong. Repeat complaints of one type are a KPI, not a nuisance.',
      ],
    },
    {
      topic: 'Safety & environment at plant',
      keyPoints: [
        'Truck movement is the plant\'s highest-energy hazard: one-way traffic routes, pedestrian walkways and exclusion zones around loading and washout, reversing controls, speed limits and driver induction for visiting vehicles.',
        'Dust from silo filling, aggregate handling and yard traffic is controlled by filters, enclosed conveyors, water sprays and housekeeping; cement and addition dust is also a health exposure, so respiratory protection and exposure monitoring apply where required.',
        'Washout water is alkaline and solids-laden: contain it in lined pits or recycling systems, control pH before any discharge, reuse only within specification limits, and never let it reach storm drains, soil or the sea — a particular risk for coastal Gulf plants.',
        'Chemical storage for admixtures and fuels: bunded, labelled, shaded from extreme heat, with safety data sheets available, spill kits in place and dispensing lines protected from vehicle impact.',
        'Confined spaces (silos, mixer drums, pits), work at height on plant steelwork, lockout/tagout for mixer and conveyor maintenance, and heat-stress management for outdoor crews in Gulf summer each need a written procedure and permit discipline.',
      ],
    },
  ],
  keyFormulas: [
    {
      name: 'Aggregate moisture correction (batch mass)',
      formula: 'M_wet = M_SSD × (1 + w_t/100) / (1 + a/100)',
      notes:
        'M_SSD is the design saturated surface-dry mass, w_t the total moisture and a the absorption, both as % of dry mass. Batch the wet mass so the dry solids delivered match the design.',
    },
    {
      name: 'Added batch water correction',
      formula: 'W_added = W_design − Σ [ M_dry × (w_t − a)/100 ]',
      notes:
        'Sum over all aggregates. Free surface moisture (w_t − a) is donated to the mix, so added water falls; aggregate drier than SSD (negative term) increases added water. Ice and admixture water are part of W_design.',
    },
    {
      name: 'Effective water-cement ratio',
      formula: 'w/c = (W_added + free moisture from aggregates + admixture water + ice) / cement content',
      notes:
        'The ratio that governs strength and durability is built from all water sources, not the water meter alone. With mineral additions the denominator follows the specification (cement only or cement plus credited addition).',
    },
    {
      name: 'Batching error',
      formula: 'Error (%) = (actual quantity − target quantity) / target quantity × 100',
      notes:
        'Compared constituent by constituent against the specified tolerance on the batch printout. A persistent one-sided error is a calibration or moisture problem, not random scatter.',
    },
    {
      name: 'Yield check',
      formula: 'Yield (m³) = total batch mass (kg) / fresh concrete density (kg/m³)',
      notes:
        'Yield above design volume means cement content per cubic metre is diluted (over-yield); below means the customer is short and cement content is higher than designed. Investigate persistent deviation beyond the specified band.',
    },
    {
      name: 'Target mean strength for production control',
      formula: 'f_target = f_ck + k × σ',
      notes:
        'f_ck is characteristic strength, σ the production standard deviation from control-chart data, and k the factor for the accepted proportion of results below f_ck. Falling σ earns a lower margin; rising σ must be priced into the target or fixed at source.',
    },
    {
      name: 'Fresh concrete temperature estimate',
      formula: 'T ≈ [0.22 × (M_c·T_c + M_a·T_a) + M_w·T_w] / [0.22 × (M_c + M_a) + M_w]',
      notes:
        'Approximate heat balance: masses M and temperatures T of cement (c), aggregates (a) and water (w), with 0.22 the relative specific heat of solids. Use it to size ice/chilled-water demand; ice needs its latent heat allowed for separately and must melt fully before discharge.',
    },
  ],
  standards: {
    indian: [
      'IS 4926 — Ready-Mixed Concrete, Code of Practice',
      'IS 456 — Plain and Reinforced Concrete, Code of Practice',
      'IS 383 — Coarse and Fine Aggregates for Concrete, Specification',
      'IS 9103 — Concrete Admixtures, Specification',
      'IS 2386 — Methods of Test for Aggregates for Concrete',
      'IS 1199 — Fresh Concrete, Methods of Sampling, Testing and Analysis',
      'IS 516 — Methods of Tests for Strength of Concrete',
    ],
    international: [
      'BS EN 206 — Concrete: Specification, Performance, Production and Conformity',
      'BS 8500 — Concrete: Complementary British Standard to BS EN 206',
      'ASTM C94/C94M — Ready-Mixed Concrete, Specification',
      'ASTM C172/C172M — Sampling Freshly Mixed Concrete, Practice',
      'ASTM C143/C143M — Slump of Hydraulic-Cement Concrete, Test Method',
      'ASTM C31/C31M — Making and Curing Concrete Test Specimens in the Field, Practice',
      'ISO 9001 — Quality Management Systems, Requirements',
    ],
    common: [
      'Project specification and approved mix design submittal — tolerances, time/temperature limits and sampling frequency for the job',
      'Admixture and cement manufacturer technical data sheets — storage, dosage range and compatibility limits',
      'Plant quality manual and work instructions — calibration intervals, daily checks and non-conforming load procedure',
      'Calibration certificates for scales, water meters, dispensers and moisture probes, traceable to national standards',
    ],
  },
  commonMistakes: [
    'Correcting batch water for total moisture instead of free surface moisture — the absorption portion is not available to the mix, so the load ends up under-watered and slump is then "fixed" at site.',
    'Trusting moisture probes for months without oven-dry verification, especially after an aggregate source or grading change.',
    'Signing delivery tickets with batching, arrival or discharge times missing, making time-limit and added-water disputes impossible to settle from evidence.',
    'Letting drivers add water at site on verbal instruction, unrecorded and beyond the design water-cement ratio.',
    'Judging production by individual cube results instead of control-chart mean and standard deviation, so drift is noticed only after failures.',
    'Treating washout and returned concrete as housekeeping rather than controlled waste, with alkaline water reaching drains or unrecorded reuse in later loads.',
  ],
  revisionChecklist: [
    'Can I correct both aggregate batch mass and added water from total moisture and absorption, and explain the SSD basis?',
    'Do I know the specified batching tolerance for each constituent and where it is written for my plant/project?',
    'Can I list the daily plant checks and the calibration/verification schedule for scales, meters, dispensers and moisture probes?',
    'Can I read a batch printout and a delivery ticket and spot tolerance, time and traceability gaps?',
    'Do I know the discharge time limit, site water-addition rules and rejection criteria agreed for a typical Gulf pour?',
    'Can I size a hot-weather response — ice/chilled water, aggregate shading/sprinkling, retarder strategy — from the temperature estimate?',
    'Can I trace one load end-to-end: stockpile test → batch record → ticket → fresh tests → specimen results?',
    'Can I run a complaint investigation from records, separating supply causes from site causes, to root cause and corrective action?',
  ],
  videoCourse: {
    slug: 'ready-mix-qc',
    title: 'Ready-Mix QC — Plant to Site Control',
    lessons: [
      { title: 'Batching Plant QC: Tolerances, Calibration and Mixer Uniformity', topic: 'Batching plant QC', durationMinutes: 12, kind: 'video', status: 'planned', freePreview: true },
      { title: 'Moisture Correction and Batch Water: Getting the Real w/c', topic: 'Moisture correction & batch water', durationMinutes: 14, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Stockpile Control: Segregation, Contamination and Rotation', topic: 'Raw material stockpile control', durationMinutes: 10, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Production Control: Batch Records and Strength Control Charts', topic: 'Production control', durationMinutes: 13, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Transit Mixer Control: Revolutions, Time Limits and Site Water', topic: 'Transit mixer control', durationMinutes: 12, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Delivery and Tickets: Arrival Checks and Rejection Decisions', topic: 'Delivery & tickets', durationMinutes: 11, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Hot-Weather Production: Ice, Chilled Water and Retardation', topic: 'Hot-weather production', durationMinutes: 13, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Plant Audits and Certification: Evidence That Survives Audit', topic: 'Plant audits & certification', durationMinutes: 10, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Customer Complaints and Claims: Investigating from Records', topic: 'Customer complaints & claims', durationMinutes: 11, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Safety and Environment at the Plant', topic: 'Safety & environment at plant', durationMinutes: 10, kind: 'video', status: 'planned', freePreview: false },
    ],
    totalMinutes: 116,
  },
};
