import type { SubjectMaterial } from './types';

export const durabilityMarineMaterial: SubjectMaterial = {
  code: 'DM',
  subject: 'Durability & Marine',
  slug: 'durability-marine',
  overview:
    'Durability decides whether a Gulf structure reaches its design life or needs repair within a decade, because hot, saline groundwater, airborne chlorides and splash-zone wetting and drying attack concrete far faster than in temperate climates. This subject links exposure classification to practical QA/QC decisions: cover, water-cement ratio, cement and addition selection, curing, testing and protection. The aim is to specify and verify concrete that keeps steel passive and the matrix sound for the intended service life.',
  learningOutcomes: [
    'Classify exposure for Gulf inland, coastal, splash, tidal and submerged elements and translate the class into cover, maximum water-cement ratio and minimum strength requirements.',
    'Explain chloride ingress, carbonation, sulfate attack and alkali-aggregate reaction, and select preventive measures for each mechanism.',
    'Specify and check cover, crack control, curing and permeability-related testing as durability controls, not paperwork.',
    'Review marine mix submittals for cement type, mineral additions, chloride limits and placing method before approval.',
    'Plan condition assessment and repair principles for chloride- or carbonation-damaged concrete, including when cathodic protection is considered.',
  ],
  studyNotes: [
    {
      topic: 'Exposure classes',
      keyPoints: [
        'Exposure is assigned per element face, not per project: a pile cap in saline groundwater, a splash-zone beam and an internal slab on the same job need different classes, covers and mixes.',
        'The main families are carbonation-induced corrosion, chloride-induced corrosion (airborne or seawater), sulfate and chemical attack, freeze-thaw, and abrasion; several can apply to one element at once, and the most onerous requirement governs.',
        'In the Gulf, airborne chloride plus high temperature and humidity makes even structures well back from the shoreline a chloride exposure; do not default to a mild carbonation-only class without evidence.',
        'Design service life is an explicit input: a longer life is bought with more cover, lower permeability, better curing and sometimes protection systems, and the QA/QC plan must verify each of those, not strength alone.',
        'Record the exposure class, design life and resulting limits on the mix submittal and pour card so plant, site and inspector are checking the same requirement.',
      ],
    },
    {
      topic: 'Chloride attack & corrosion',
      keyPoints: [
        'Chlorides reach steel by diffusion through saturated pores, capillary absorption during wetting, and convection in the surface zone; splash and tidal zones combine all three and are usually the most severe.',
        'Steel in sound alkaline concrete is passive; corrosion starts when free chloride at the bar exceeds a threshold that depends on cement type, additions, moisture and oxygen, so a single universal threshold number should be treated with caution.',
        'Once active, corrosion products occupy more volume than the steel consumed, causing longitudinal cracking, delamination and spalling; rust staining and cracks parallel to bars are classic warning signs.',
        'Control chlorides at source: limits apply to the total chloride in fresh concrete from cement, aggregates, water and admixtures, expressed relative to cement content, and calcium chloride accelerator has no place in reinforced concrete.',
        'Low water-cement ratio, adequate cover, well-cured surface zone and chloride-binding additions such as GGBS or fly ash all delay initiation; none compensates for honeycombing or missing cover.',
      ],
    },
    {
      topic: 'Sulfate attack',
      keyPoints: [
        'Sulfates in Gulf sabkha soils and groundwater react with cement hydration products to form expansive compounds, causing cracking, softening and loss of section, typically starting at buried faces.',
        'Risk is graded from soil and groundwater sulfate testing, not assumed: sample at foundation depth, test both soil and water, and repeat where conditions vary across the site.',
        'Sulfate-resisting Portland cement limits the reactive aluminate phase, and GGBS or fly ash blends can also perform well; the choice must match the sulfate level and any accompanying chloride exposure.',
        'Ettringite-related expansion is the familiar mechanism; thaumasite attack, which destroys the binding matrix itself, is associated with cold, wet, carbonate-bearing conditions and is uncommon in hot Gulf ground.',
        'Low permeability and good compaction matter as much as cement type: a porous sulfate-resisting mix still lets sulfate solution in, so water-cement ratio and curing remain primary controls.',
      ],
    },
    {
      topic: 'Cover & crack control',
      keyPoints: [
        'Nominal cover equals the minimum cover required for durability, bond and fire plus an allowance for construction deviation; the drawing value is nominal, and site must achieve at least the minimum everywhere.',
        'Cover is the cheapest durability available: doubling effective cover roughly quadruples diffusion initiation time, which is why spacer type, spacing and fixing before the pour are QA/QC items, not labourer details.',
        'Verify cover with a calibrated cover meter survey after striking, on a planned grid, and investigate low readings while repair or added protection is still practical.',
        'Crack width limits depend on exposure and function; tight, well-distributed cracks from adequate reinforcement behave very differently from a few wide cracks, and through-cracks in water-retaining or marine elements need specific treatment.',
        'Distinguish crack causes before specifying repair: plastic shrinkage, thermal, drying shrinkage, settlement, corrosion and structural overload each need a different response.',
      ],
    },
    {
      topic: 'Permeability & pore structure',
      keyPoints: [
        'Permeability is governed by connected capillary pores: lowering water-cement ratio and extending moist curing disconnect the pore network, while extra mixing water leaves permanent pathways after evaporation.',
        'The surface zone (roughly the cover depth) controls ingress and is the zone most damaged by early drying, bleeding, over-trowelling and late curing, especially in hot windy Gulf conditions.',
        'Mineral additions refine pores over time through secondary reactions, so GGBS and fly ash concretes keep improving beyond 28 days, provided curing is long enough to support those reactions.',
        'Durability indicator tests such as water penetration, sorptivity, chloride migration or rapid chloride permeability compare mixes and check production consistency; they complement, and do not replace, cover and curing control.',
        'Strength is an imperfect durability proxy: a high-strength but poorly cured or cracked element can admit chlorides faster than a moderate-strength, well-cured one.',
      ],
    },
    {
      topic: 'Marine concrete practice',
      keyPoints: [
        'Zone the structure: submerged concrete stays saturated with limited oxygen, tidal concrete wets and dries, and splash-zone concrete above high water often suffers the fastest chloride build-up and corrosion.',
        'Marine mixes typically combine low water-cement ratio, adequate cementitious content, mineral additions for chloride resistance, and strict fresh-concrete chloride limits; check all four on the submittal.',
        'Placing underwater demands anti-washout thinking: tremie or pump placement with the outlet kept buried in fresh concrete, no free fall through water, and a cohesive mix that resists segregation and cement loss.',
        'Formwork, spacers and tie systems must not create chloride paths or corrosion sites; plastic spacers and sealed tie holes are preferred in marine faces.',
        'Plan curing and early-age protection against seawater contact: fresh concrete should gain maturity before tidal immersion, and construction joints in the splash zone should be avoided or detailed with waterstops where possible.',
      ],
    },
    {
      topic: 'Alkali-aggregate reaction',
      keyPoints: [
        'Alkali-silica reaction occurs when reactive silica in some aggregates, sufficient alkalis from cement and other sources, and moisture combine to form an expansive gel that cracks the concrete from within.',
        'Typical symptoms are map cracking, gel exudation, pop-outs and expansion that continues while moisture is available; symptoms alone do not prove ASR, so petrographic examination is used for confirmation.',
        'Prevention starts with aggregate assessment and source history; where aggregates are potentially reactive, control total alkali loading and use proven additions such as fly ash, GGBS or silica fume at effective dosages.',
        'External alkalis and chlorides from seawater or de-icing salts can aggravate the reaction, which is relevant to marine and coastal elements using marginal aggregates.',
        'Changing aggregate source mid-project invalidates earlier ASR clearance: re-assess reactivity whenever the quarry, seam or supplier changes.',
      ],
    },
    {
      topic: 'Carbonation',
      keyPoints: [
        'Carbon dioxide from air neutralises the alkaline pore solution from the surface inward; when the carbonation front reaches steel and moisture is present, passivity is lost and corrosion can proceed.',
        'Carbonation depth grows approximately with the square root of time, and rate depends on permeability, curing, humidity and shelter: cyclic wetting and drying carbonates faster than permanently dry or saturated concrete.',
        'Cover depth must exceed predicted carbonation depth over the design life with margin; porous, poorly cured cover carbonates quickly even at moderate strength.',
        'Depth is measured on a freshly broken surface or core with a pH indicator spray, reading the colour-change boundary at several points and reporting the mean and maximum.',
        'In coastal Gulf structures carbonation rarely acts alone: it lowers chloride binding and can release bound chlorides, so combined carbonation-plus-chloride exposure is more aggressive than either alone.',
      ],
    },
    {
      topic: 'Waterproofing & protection systems',
      keyPoints: [
        'Protection systems supplement durable concrete, they do not rescue porous or under-covered concrete; specify the substrate preparation, moisture condition and adhesion testing as part of QA/QC.',
        'Membranes suit buried and water-retaining faces where continuity, laps, penetrations and protection from backfill damage can be inspected before covering.',
        'Surface coatings and impregnations for marine structures aim to reduce water and chloride uptake or bridge fine cracks; selection must match exposure, crack movement and maintenance access.',
        'Waterstops and joint sealants are only as good as their installation: check positioning, splices, cleanliness and concrete compaction around them during the pour, not after leakage.',
        'Every protection system has a service life shorter than the structure; hand over inspection and renewal intervals with the QA records so the owner can maintain it.',
      ],
    },
    {
      topic: 'Durability assessment & repair',
      keyPoints: [
        'Start assessment with records and visual survey, then target testing: cover survey, carbonation depth, chloride profiles at depth increments, half-cell potential mapping and cores where needed.',
        'Interpret results against remaining service life, not just present condition: chloride content at bar depth approaching threshold means intervention planning starts before spalling appears.',
        'Patch repair principles: remove contaminated and delaminated concrete beyond the visible defect, clean or supplement corroded steel, use compatible low-permeability repair material, and cure properly; patching only the spall invites ring-anode corrosion around it.',
        'Cathodic protection controls corrosion electrochemically where chloride contamination is widespread and removal is impractical; it needs design, power, monitoring and maintenance commitment.',
        'Close every repair with verification: bond or pull-off checks where specified, cover confirmation, curing records and a monitoring plan entered in the structure file.',
      ],
    },
  ],
  keyFormulas: [
    {
      name: 'Chloride diffusion (Fick second law solution)',
      formula: 'C(x,t) = Cs × [1 − erf( x / (2 × √(Dapp × t)) )]',
      notes: 'C(x,t) is chloride content at depth x after time t, Cs the surface chloride content and Dapp the apparent diffusion coefficient. Used to estimate when chloride at cover depth reaches the corrosion threshold.',
    },
    {
      name: 'Carbonation depth',
      formula: 'x = K × √t',
      notes: 'x is carbonation depth, t is exposure time and K the carbonation coefficient for the concrete and environment. Compare predicted x over the design life with available cover.',
    },
    {
      name: 'Nominal cover',
      formula: 'c_nom = c_min + Δc_dev',
      notes: 'Nominal cover on drawings equals minimum required cover (durability, bond, fire) plus the allowance for construction deviation. Site acceptance is judged against c_min being achieved.',
    },
    {
      name: 'Chloride content relative to cement',
      formula: 'Cl % by mass of cement = (mass of chloride / mass of cement) × 100',
      notes: 'Fresh-concrete chloride limits are expressed this way, summing contributions from cement, aggregates, water and admixtures. State the basis (cement or cementitious) when reporting.',
    },
    {
      name: 'Sorptivity',
      formula: 'i = S × √t',
      notes: 'i is cumulative water absorption per unit area, t is time and S the sorptivity coefficient from the slope of i against √t. A surface-zone quality indicator, sensitive to curing.',
    },
    {
      name: 'Rapid chloride permeability charge passed',
      formula: 'Q = 900 × (I0 + 2I30 + 2I60 + … + 2I330 + I360)',
      notes: 'Q is total charge in coulombs over 6 hours from currents I (amperes) read every 30 minutes. Higher charge indicates a more permeable, conductive pore system; additions and pore-solution chemistry also affect the result.',
    },
    {
      name: 'Characteristic crack width',
      formula: 'w_k = s_r,max × (ε_sm − ε_cm)',
      notes: 'Crack width equals maximum crack spacing times the difference between mean steel strain and mean concrete strain between cracks. More, smaller bars at closer spacing give narrower, better-distributed cracks.',
    },
  ],
  standards: {
    indian: [
      'IS 456 — Plain and Reinforced Concrete: Code of Practice (exposure, cover and durability requirements)',
      'IS 1343 — Prestressed Concrete: Code of Practice',
      'IS 3370 — Concrete Structures for Storage of Liquids (series)',
      'IS 3085 — Method of Test for Permeability of Cement Mortar and Concrete',
      'IS 516 — Methods of Tests for Strength of Concrete',
    ],
    international: [
      'BS EN 206 — Concrete: Specification, Performance, Production and Conformity (exposure classes)',
      'BS 8500-1 / BS 8500-2 — Complementary British Standards to BS EN 206',
      'BS EN 1992-1-1 — Eurocode 2: Design of Concrete Structures (cover and crack control)',
      'ASTM C1202 — Electrical Indication of Concrete Ability to Resist Chloride Ion Penetration',
      'ASTM C1556 — Apparent Chloride Diffusion Coefficient by Bulk Diffusion',
      'ASTM C1012 — Length Change of Hydraulic-Cement Mortars Exposed to a Sulfate Solution',
      'BS EN 14630 — Products and Systems for Protection and Repair: Determination of Carbonation Depth',
    ],
    common: [
      'Assign exposure per element face and design life before selecting mix limits; the most onerous applicable exposure governs.',
      'Verify durability controls in production and on site: cover surveys, curing records, fresh-concrete chloride accounting and indicator testing.',
      'Cite standards by number and title in submittals and reports; always work from the current licensed copy for limiting values.',
    ],
  },
  commonMistakes: [
    'Assigning one mild exposure class to a whole coastal project instead of classifying each element face, including buried and splash zones.',
    'Approving a marine mix on 28-day strength alone without checking water-cement ratio, additions, chloride content and curing requirements.',
    'Treating nominal cover as the minimum, so normal construction deviation leaves steel below the durability minimum.',
    'Using sulfate-resisting cement in a porous, high water-cement ratio mix and assuming sulfate resistance is assured.',
    'Ending curing early in hot, windy weather, leaving the cover zone permeable even though cubes cured in water pass easily.',
    'Patching visible spalls without removing chloride-contaminated concrete around them, producing new corrosion at the patch boundary.',
  ],
  revisionChecklist: [
    'Can I classify exposure per element face for a Gulf coastal structure and state what each class changes?',
    'Can I explain chloride initiation versus propagation and why splash zones are usually worst?',
    'Can I account total fresh-concrete chloride from all constituents and express it on the correct basis?',
    'Can I distinguish sulfate attack mechanisms and match cement/addition choice to tested ground conditions?',
    'Can I calculate nominal cover and plan a cover-meter survey with acceptance actions?',
    'Can I explain how water-cement ratio, curing and additions change pore structure and indicator test results?',
    'Can I review a marine mix submittal and an underwater placing method statement for durability gaps?',
    'Can I outline assessment testing and repair principles, including when cathodic protection is considered?',
  ],
  videoCourse: {
    slug: 'durability-marine',
    title: 'Durability & Marine Concrete QA/QC',
    lessons: [
      { title: 'Exposure Classes for Gulf and Marine Structures', topic: 'Exposure classes', durationMinutes: 12, kind: 'video', status: 'planned', freePreview: true },
      { title: 'Chloride Ingress and Steel Corrosion', topic: 'Chloride attack & corrosion', durationMinutes: 14, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Sulfate Attack in Saline Ground', topic: 'Sulfate attack', durationMinutes: 11, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Cover and Crack Control in Practice', topic: 'Cover & crack control', durationMinutes: 12, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Permeability, Pores and Curing', topic: 'Permeability & pore structure', durationMinutes: 11, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Marine Zones, Mixes and Underwater Placing', topic: 'Marine concrete practice', durationMinutes: 14, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Alkali-Aggregate Reaction: Prevention', topic: 'Alkali-aggregate reaction', durationMinutes: 10, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Carbonation and Combined Attack', topic: 'Carbonation', durationMinutes: 9, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Waterproofing and Surface Protection Systems', topic: 'Waterproofing & protection systems', durationMinutes: 11, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Condition Assessment, Repair and Cathodic Protection', topic: 'Durability assessment & repair', durationMinutes: 12, kind: 'video', status: 'planned', freePreview: false },
    ],
    totalMinutes: 116,
  },
};
