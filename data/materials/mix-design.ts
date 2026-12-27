import type { SubjectMaterial } from './types';

export const mixDesignMaterial: SubjectMaterial = {
  code: 'MD',
  subject: 'Mix Design',
  slug: 'mix-design',
  overview:
    'Mix design is the disciplined balancing of strength, durability, workability and cost for the materials actually available, not a recipe copied from a previous project. In Gulf QA/QC practice the designer must also control concrete temperature, slump loss during long hauls, chloride and sulfate exposure, and the evidence trail that lets a consultant approve the mix before the first structural pour.',
  learningOutcomes: [
    'Calculate a target mean strength from the specified characteristic strength and a realistic standard deviation.',
    'Select a water-cement or water-binder ratio that satisfies both strength and the durability limits for the exposure conditions.',
    'Proportion aggregates, water, binder and admixtures by absolute volume and check yield against fresh density.',
    'Design and interpret trial mixes, then adjust proportions for workability, strength, density and temperature results.',
    'Prepare a complete mix submittal and recognise the changes that require a fresh trial or re-approval.',
  ],
  studyNotes: [
    {
      topic: 'Design basis & target mean strength',
      keyPoints: [
        'Characteristic strength is the specified value below which only a small, defined proportion of results may fall; the mix must therefore be aimed at a higher target mean strength, not at the grade value itself.',
        'The margin above characteristic strength grows with production variability: a plant with a larger standard deviation needs a larger margin to keep the same risk of a low result.',
        'Grade designations such as C40/50 pair a cylinder strength with a cube strength, so always confirm which specimen shape the specification and the acceptance rules are based on before comparing numbers.',
        'Use a standard deviation from recent production of a similar mix and plant where available; an assumed value should be reviewed once enough production results exist.',
        'Strength is only one design basis: exposure class, maximum aggregate size, placing method, early-age strength for striking or prestress transfer, and temperature limits can each govern the final proportions.',
      ],
    },
    {
      topic: 'Water-cement ratio & durability limits',
      keyPoints: [
        'For a given set of materials, compressive strength falls as the free water-cement ratio rises, which is why the ratio is chosen from a strength relationship and then checked against durability limits.',
        'Exposure conditions impose a maximum water-cement (or water-binder) ratio and a minimum binder content; the more severe of the strength requirement and the durability requirement governs.',
        'Free water is the water available to the paste: batch water plus surface moisture on aggregates, minus water absorbed into aggregate pores. Total water added at the mixer is not the same figure.',
        'Adding water on site to restore slump raises the effective ratio and can silently move a compliant mix outside its durability limit, even if later cube results still look acceptable.',
        'In chloride and sulfate ground conditions common around the Gulf coast, a low ratio must be paired with adequate cover and curing; mix proportions alone do not deliver the design service life.',
      ],
    },
    {
      topic: 'Aggregate grading & proportions',
      keyPoints: [
        'A continuous combined grading packs efficiently, reduces voids and paste demand, and usually gives a more cohesive, pumpable mix than a gap-graded blend of the same materials.',
        'Fineness modulus summarises a grading in one number and is useful for spotting source drift, but two very different gradings can share a similar modulus, so inspect the full curve as well.',
        'Fine aggregate proportion is tuned for cohesion and finishability: too little sand invites bleeding and segregation, too much raises water demand and shrinkage.',
        'Particle shape matters as much as size distribution; flaky or elongated coarse aggregate increases voids and water demand and can harm pumpability and surface finish.',
        'Check aggregate absorption and specific gravity for each source, because both feed directly into batch-water correction and absolute-volume calculations.',
      ],
    },
    {
      topic: 'Workability design',
      keyPoints: [
        'Specify workability as a class or a target with a tolerance at the point of placing, and design for the slump or flow still needed after transport, waiting and pumping losses.',
        'Water demand rises with finer or more angular aggregates, higher fines content, higher concrete temperature and longer mixing; estimate it from trials with the actual materials rather than a generic table alone.',
        'Workability retention is a separate property from initial slump: admixture type, binder chemistry, temperature and haul time decide how much consistence survives to discharge.',
        'Pumpable mixes need enough mortar and fines for a lubricating layer in the line, controlled coarse-aggregate size relative to line diameter, and resistance to segregation under pump pressure.',
        'Judge workability together with cohesion and bleeding: a high slump achieved with excess water is a defect, while the same slump achieved with a superplasticiser at a fixed ratio can be sound design.',
      ],
    },
    {
      topic: 'Admixture selection in mix design',
      keyPoints: [
        'Plasticisers give a modest water reduction or slump gain, while superplasticisers give a large one and are the usual tool for low water-binder ratios and high consistence without extra water.',
        'Retarders buy placing time in hot weather and on long hauls, but over-retardation delays finishing, striking and early loading, so dose against measured setting behaviour at expected temperatures.',
        'Compatibility is binder-specific: the same admixture can behave differently with a different cement source, supplementary materials, or a second admixture, so confirm performance in trials with the production materials.',
        'Air entrainment protects against freeze-thaw where that exposure applies and can improve cohesion, but entrained air also reduces strength, which the proportions must allow for.',
        'Record admixture type, dose range and addition sequence in the approved design; a silent product or dose change is a mix change, not a batching detail.',
      ],
    },
    {
      topic: 'Mineral additions in mix design',
      keyPoints: [
        'Fly ash and ground granulated blast-furnace slag (GGBS) replace part of the Portland cement, usually lowering heat of hydration and improving later-age strength and resistance to chloride ingress.',
        'High replacement levels slow early strength gain, which affects striking, precast demoulding and prestress transfer times, especially in cooler conditions or with retarding admixtures.',
        'Silica fume is used at low dosages to densify the paste and raise strength and impermeability, but it increases water demand and stickiness and makes curing discipline more critical.',
        'The k-value concept credits a mineral addition with an equivalent cementing efficiency when checking effective water-binder ratio and minimum binder content; the permitted value depends on the addition and the governing standard.',
        'Mineral additions are more curing-sensitive than plain Portland cement mixes, so the curing regime assumed in design must be achievable on site before high replacement levels are approved.',
      ],
    },
    {
      topic: 'Trial mixes & adjustments',
      keyPoints: [
        'Trial at least the design ratio and ratios above and below it where the method requires a strength-versus-ratio curve, so the chosen ratio rests on measured behaviour of the actual materials.',
        'Measure consistence, fresh density, air content where specified, temperature and yield on every trial, and cast specimens for the ages that matter, not only 28 days.',
        'Adjust one variable at a time and re-trial: changing water, sand proportion and admixture dose together leaves no way to attribute the result.',
        'Compare measured fresh density with the theoretical density from absolute volumes; a persistent gap signals wrong specific gravities, air content or batch quantities, and the yield correction follows from it.',
        'A trial done in mild conditions does not prove hot-weather performance; where placing temperatures will be far higher, repeat or supplement trials under representative conditions.',
      ],
    },
    {
      topic: 'Special mixes',
      keyPoints: [
        'High-strength concrete relies on a low water-binder ratio, strong well-graded aggregate, superplasticiser and often silica fume, with tight control of every batching and curing variable because margins for error shrink.',
        'Self-compacting concrete must flow, pass through reinforcement and resist segregation at the same time, so it is assessed with flow, passing-ability and segregation tests rather than slump alone.',
        'Mass concrete and low-heat mixes limit temperature rise and thermal gradients through binder selection, replacement levels, aggregate size and placing temperature, coordinated with insulation and monitoring on site.',
        'Shotcrete and grout have their own governing properties, such as rebound and build-up for shotcrete or flow and bleed for grout, and should not be approved on cube strength alone.',
        'Special mixes need their own trial evidence and acceptance tests; approval of a conventional mix from the same plant does not extend to them.',
      ],
    },
    {
      topic: 'Hot-weather mix design (Gulf)',
      keyPoints: [
        'High ambient and material temperatures accelerate slump loss and setting, raise water demand and increase plastic-shrinkage risk, so temperature control is part of the mix design, not only a site concern.',
        'Chilled batch water and ice substitution are effective levers, provided the ice is fully melted during mixing and its water is counted in the free-water calculation.',
        'Aggregate shading and sprinkling, cool cement, night pours and short haul routes each remove part of the heat load; combine measures rather than relying on one.',
        'Retardation strategy should be set from trials at realistic concrete temperatures, with a defined maximum dose so site additions cannot push setting beyond finishing capacity.',
        'Specify a maximum concrete temperature at discharge or placing in the submittal, and state what happens to a load that exceeds it before the first pour, not during it.',
      ],
    },
    {
      topic: 'Mix submittals & approvals',
      keyPoints: [
        'A complete submittal states proportions per cubic metre, material sources and test certificates, design basis and exposure assumptions, trial results, and the fresh and hardened properties being guaranteed.',
        'Source approvals cover each constituent: cement, aggregates, additions, admixtures and water, with current test results rather than a supplier brochure.',
        'State the validity conditions of the approval, including which changes trigger re-trial or re-approval, such as a new aggregate source, cement type, admixture product or exposure requirement.',
        'Keep the approved design, batching tolerances and permitted site adjustments in one controlled document so plant, site and laboratory are all working to the same revision.',
        'Approval is for the stated materials, plant and conditions; transferring a mix design to another plant or source without verification transfers the paperwork, not the performance.',
      ],
    },
  ],
  keyFormulas: [
    {
      name: 'Target mean strength',
      formula: 'f_target = f_characteristic + k × σ',
      notes: 'σ is the standard deviation of production results; k = 1.65 corresponds to about 5% of results below characteristic strength for a normal distribution.',
    },
    {
      name: 'Binder content from water demand',
      formula: 'Binder content (kg/m³) = Free water content (kg/m³) ÷ Water-binder ratio',
      notes: 'Use free water, after aggregate moisture and absorption corrections, and check the result against the minimum binder content for the exposure conditions.',
    },
    {
      name: 'Absolute volume balance',
      formula: 'Σ (mass of each constituent ÷ (specific gravity × 1000)) + air volume = 1.000 m³',
      notes: 'The volumes of binder, water, aggregates, additions and entrapped or entrained air must sum to one cubic metre of compacted concrete.',
    },
    {
      name: 'Fineness modulus',
      formula: 'FM = (sum of cumulative % retained on the standard sieve series) ÷ 100',
      notes: 'A single-number grading index for tracking source consistency; always read it alongside the full grading curve.',
    },
    {
      name: 'Effective binder with k-value',
      formula: 'Effective binder = C + k × A;  Effective w/b = W ÷ (C + k × A)',
      notes: 'C is Portland cement content, A is the mineral addition content, W is free water, and k is the efficiency factor permitted by the governing standard for that addition.',
    },
    {
      name: 'Yield check',
      formula: 'Yield (m³) = Total batch mass (kg) ÷ Fresh density (kg/m³)',
      notes: 'Yield above the intended volume means the cubic metre is diluted; below it means over-yield of materials and cost. Compare with the theoretical density from absolute volumes.',
    },
    {
      name: 'Aggregate moisture correction',
      formula: 'Free surface moisture = Total moisture content − Absorption (both % of oven-dry mass)',
      notes: 'Positive free surface moisture adds to batch water and must be deducted from added water; aggregate drier than saturated surface-dry absorbs mix water instead.',
    },
  ],
  standards: {
    indian: [
      'IS 10262 — Concrete mix proportioning: guidelines',
      'IS 456 — Plain and reinforced concrete: code of practice',
      'IS 383 — Coarse and fine aggregate for concrete: specification',
      'IS 9103 — Concrete admixtures: specification',
      'IS 3812 — Pulverized fuel ash: specification',
      'IS 12089 — Ground granulated blast furnace slag: specification',
      'IS 15388 — Silica fume: specification',
      'IS 7861 (Part 1) — Extreme weather concreting: hot weather',
    ],
    international: [
      'BS EN 206 — Concrete: specification, performance, production and conformity',
      'BS 8500-1 and BS 8500-2 — Complementary British Standard to BS EN 206',
      'BS EN 197-1 — Cement: composition, specifications and conformity criteria',
      'BS EN 12620 — Aggregates for concrete',
      'BS EN 934-2 — Admixtures for concrete, mortar and grout',
      'BS EN 450 — Fly ash for concrete',
      'BS EN 15167 — Ground granulated blast furnace slag for use in concrete',
      'ACI 211.1 — Standard practice for selecting proportions for normal-density concrete',
      'ACI 305R — Guide to hot weather concreting',
    ],
    common: [
      'Confirm which standards track the project specification invokes before selecting limits; do not mix a maximum ratio from one track with acceptance rules from another.',
      'Design for the exposure conditions and design service life stated in the project documents, and record those assumptions in the submittal.',
      'Every proportion in an approved design is traceable to trial evidence with the production materials, or to a documented, approved extrapolation from such trials.',
    ],
  },
  commonMistakes: [
    'Aiming the mix at the characteristic strength instead of a target mean strength, so roughly half of production results fall below the grade value.',
    'Choosing the water-binder ratio for strength only and forgetting the maximum ratio and minimum binder content imposed by exposure conditions.',
    'Using total added water instead of free water, ignoring aggregate surface moisture and absorption in the ratio calculation.',
    'Copying proportions from another project or plant without trials on the actual aggregate grading, cement and admixture combination.',
    'Restoring slump on site with uncontrolled water instead of a designed admixture adjustment within the approved dose range.',
    'Approving a high-replacement fly ash or GGBS mix without checking early-age strength for striking times and the curing regime the site can actually deliver.',
  ],
  revisionChecklist: [
    'Can I calculate target mean strength from characteristic strength and standard deviation, and explain what the k factor represents?',
    'Can I decide whether strength or durability governs the water-binder ratio for a given exposure condition?',
    'Can I convert a grading into a fineness modulus and judge whether a combined grading is continuous and well packed?',
    'Can I explain the difference between initial slump, workability retention and pumpability, and what controls each?',
    'Can I select between plasticiser, superplasticiser, retarder and air entrainer for a stated placing problem, and name the trial checks for compatibility?',
    'Can I state typical roles of fly ash, GGBS and silica fume, their effect on early strength and curing sensitivity, and how the k-value is applied?',
    'Can I plan a trial-mix programme, check yield from fresh density, and adjust proportions one variable at a time?',
    'Can I list the contents of a mix submittal and the changes that trigger re-trial or re-approval, including hot-weather temperature control measures?',
  ],
  videoCourse: {
    slug: 'mix-design',
    title: 'Mix Design Video Course',
    lessons: [
      { title: 'Design basis and target mean strength', topic: 'Design basis & target mean strength', durationMinutes: 12, kind: 'video', status: 'planned', freePreview: true },
      { title: 'Water-cement ratio and durability limits', topic: 'Water-cement ratio & durability limits', durationMinutes: 13, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Aggregate grading and proportions', topic: 'Aggregate grading & proportions', durationMinutes: 12, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Designing for workability and pumpability', topic: 'Workability design', durationMinutes: 10, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Choosing admixtures for the mix', topic: 'Admixture selection in mix design', durationMinutes: 12, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Fly ash, GGBS and silica fume in design', topic: 'Mineral additions in mix design', durationMinutes: 12, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Trial mixes and proportion adjustments', topic: 'Trial mixes & adjustments', durationMinutes: 13, kind: 'video', status: 'planned', freePreview: false },
      { title: 'High-strength, SCC, mass and other special mixes', topic: 'Special mixes', durationMinutes: 14, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Hot-weather mix design for Gulf conditions', topic: 'Hot-weather mix design (Gulf)', durationMinutes: 12, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Mix submittals, approvals and re-approval triggers', topic: 'Mix submittals & approvals', durationMinutes: 9, kind: 'video', status: 'planned', freePreview: false },
    ],
    totalMinutes: 119,
  },
};
