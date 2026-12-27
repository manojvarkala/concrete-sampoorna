import type { SubjectMaterial } from './types';

export const siteQcMaterial: SubjectMaterial = {
  code: 'SQ',
  subject: 'Site QC',
  slug: 'site-qc',
  overview:
    'Site QC is where approved mix designs either become durable structures or expensive defects, and most of the difference is decided in the hours around each pour. This subject covers the full site routine — pre-pour sign-off, formwork, placing, compaction, curing, sampling and records — with the hot-weather realities of Gulf construction built in. The goal is a site engineer or QC inspector who can prevent defects at the pour face instead of explaining them afterwards.',
  learningOutcomes: [
    'Plan a pour end to end, including pre-pour inspection, sign-off, sequence, supply rate and weather checks, so cold joints and delays are avoided.',
    'Inspect formwork, falsework and reinforcement for tightness, alignment, cover and stability before concrete is ordered.',
    'Control placing and compaction to prevent segregation, honeycombing and bleeding, including pumped concrete in congested sections.',
    'Apply correct curing methods and durations, with evaporation control suited to Gulf summer conditions.',
    'Sample, test, accept or reject loads at site, keep pour records that stand up to scrutiny, and work safely around pumps and fresh concrete.',
  ],
  studyNotes: [
    {
      topic: 'Pour planning & pre-pour checks',
      keyPoints: [
        'Never order concrete until the pre-pour checklist is signed: formwork, reinforcement, cover, embedments, cleanliness and access all verified and released at the agreed hold point.',
        'Plan the pour sequence and rate so each layer is placed and compacted while the layer below is still workable, preventing cold joints in walls, rafts and transfer slabs.',
        'Match supply rate to placing capacity — trucks queuing in Gulf heat lose workability and gain temperature, while a starved pump leaves joints forming in the element.',
        'Check the weather before and during the pour: air temperature, wind, humidity and dust storms all change evaporation, setting time and the curing effort needed.',
        'Confirm the practicalities in advance — pump position and pipeline route, lighting for night pours, standby vibrators, curing materials on site, and a backup plan if the plant breaks down.',
      ],
    },
    {
      topic: 'Formwork & falsework QC',
      keyPoints: [
        'Formwork must be tight, clean, correctly aligned and coated with release agent; leaking joints lose cement paste and leave honeycombing and sand streaks on the face.',
        'Check props, falsework and back-propping for plumb, bearing, bracing and load path, because fresh concrete loads are heaviest while the concrete is still fluid.',
        'Verify dimensions, levels, openings and cast-in items against drawings before the pour, since correcting a misplaced sleeve after casting means core drilling and repair.',
        'Strike formwork only when the concrete has gained enough strength for the element and its loading, judging by test results or maturity rather than habit or programme pressure.',
        'Inspect formwork faces for damage and reuse limits; worn or patched panels telegraph defects onto every element cast against them.',
      ],
    },
    {
      topic: 'Placing & compaction',
      keyPoints: [
        'Limit free-fall height and direct the discharge close to its final position; dropping concrete through congested reinforcement segregates coarse aggregate from mortar.',
        'Compact systematically with immersion vibrators: vertical insertions on a regular grid, slow withdrawal, and slight penetration into the layer below to knit layers together.',
        'Under-vibration leaves honeycombing and entrapped air; over-vibration causes segregation, bleeding and aggregate settlement, so watch the surface response rather than timing blindly.',
        'Prime pump lines with grout or mortar that is wasted outside the element, and manage blockages by stopping and clearing safely instead of forcing pressure into a choked line.',
        'Place concrete in layers of manageable thickness and keep the placing front advancing evenly, especially in deep walls and heavily reinforced beams and columns.',
      ],
    },
    {
      topic: 'Curing on site',
      keyPoints: [
        'Curing keeps moisture in the concrete and controls temperature so hydration continues; the surface zone that protects reinforcement depends on it most.',
        'Start curing as soon as finishing allows without damaging the surface, and keep it continuous for the specified duration — intermittent wetting and drying is worse than a steady method.',
        'Choose the method to suit the element: ponding or wet hessian and polythene for slabs, continuous water or wrapped wet coverings for columns and walls, curing compounds where water curing is impractical.',
        'In Gulf summer, evaporation can exceed bleeding within minutes, so use windbreaks, fogging, evaporation retarders and night pours to prevent plastic shrinkage cracking.',
        'Do not let curing compound be an excuse for neglect: apply it evenly at the correct coverage rate immediately after finishing, and check coverage visually.',
      ],
    },
    {
      topic: 'Site sampling & testing',
      keyPoints: [
        'Check every load on arrival against the delivery ticket — grade, mix code, batching time, volume — and measure slump or flow and concrete temperature before discharge.',
        'Sample representatively from the middle portion of the discharge, not the first or last concrete out of the drum, and make cubes promptly with correct compaction and labelling.',
        'Reject loads that fail the specified criteria, such as excessive temperature, slump outside tolerance, or expired discharge time, and record the rejection with reasons and signatures.',
        'Never allow water addition at site beyond the approved procedure; extra water raises the water-cement ratio, cutting strength and durability invisibly.',
        'Protect fresh specimens from sun, vibration and drying, demould and cure them under controlled conditions, and keep the chain of identity from truck to test report unbroken.',
      ],
    },
    {
      topic: 'Construction joints & finishes',
      keyPoints: [
        'Locate construction joints where the design allows them, prepare the hardened surface by removing laitance and roughening, and clean and pre-wet it before the next pour.',
        'A poorly prepared joint is a built-in leak path and weak plane, which matters most in water-retaining and below-ground Gulf structures with aggressive groundwater.',
        'Agree the required surface finish class before casting and match formwork quality, release agent and compaction effort to it, rather than arguing about blowholes afterwards.',
        'Time finishing operations to the concrete, not the clock: bleed water must disappear before floating and trowelling, or the surface will dust, craze and delaminate.',
        'Cut or form control joints at the planned spacing and depth to guide shrinkage cracking to straight, sealable lines instead of random cracks.',
      ],
    },
    {
      topic: 'Common site defects',
      keyPoints: [
        'Honeycombing comes from poor compaction, leaking formwork, congested reinforcement or a mix too stiff for the section; prevention is access, workability and vibration discipline.',
        'Plastic shrinkage cracks appear while concrete is still fresh when evaporation outruns bleeding; plastic settlement cracks form over reinforcement as concrete settles.',
        'Bleeding and laitance weaken the surface layer, causing dusting and poor bond for toppings and coatings; finishing bleed water back into the surface makes it worse.',
        'Segregation and sand streaks signal excessive drop height, over-vibration, leaking joints or an unstable mix, and they leave weak, permeable zones in the element.',
        'Thermal cracking in mass pours follows the temperature rise and fall of hydration; control it with mix design, pour size, insulation and temperature monitoring.',
        'Diagnose before repairing: map the defect, find its cause and depth, and agree whether it is cosmetic or structural before choosing a repair method.',
      ],
    },
    {
      topic: 'Mass concrete on site',
      keyPoints: [
        'Treat thick rafts, pile caps and transfer elements as thermal problems as well as strength problems, because heat of hydration cannot escape quickly from the core.',
        'Monitor core and surface temperatures with embedded sensors and act on the differential, since steep gradients between a hot core and cool surface drive cracking.',
        'Use insulation to slow surface cooling, and where specified, cooling pipes or chilled mix constituents to limit the peak temperature itself.',
        'Plan pour size, layer thickness and sequence so placement stays continuous without cold joints, while keeping the thermal load within the design assumptions.',
        'Keep formwork and insulation in place until temperature differences have fallen to safe levels, not simply until a fixed number of days has passed.',
      ],
    },
    {
      topic: 'Site records & communication',
      keyPoints: [
        'Complete a pour card or concrete log for every pour: element, grade, volume, start and finish times, weather, truck sequence, test results and the people who supervised it.',
        'Check and file delivery tickets against the pour record, noting arrival and discharge times, added water if any, and loads rejected with reasons.',
        'Link cube identities to the exact element and load sampled, so a low result can be traced to the concrete it represents without guesswork.',
        'Report non-conformances from site promptly and factually through the NCR system, with photographs taken before anything is covered up.',
        'Communicate the next pour early — to the plant, the consultant for inspection, and the site team — because most site QC failures begin as surprises.',
      ],
    },
    {
      topic: 'Safety in concreting',
      keyPoints: [
        'Treat pump pipelines as pressure equipment: secure couplings, support lines, keep people clear of the hose end, and never open a line that may still be pressurised.',
        'Plan safe access and edge protection for pours at height, with stable platforms for the hose crew and vibrator operators instead of balancing on reinforcement.',
        'Fresh concrete is strongly alkaline and causes chemical burns; gloves, boots, eye protection and prompt washing are essential, especially for finishers kneeling in it.',
        'Control truck movements with a banksman, defined routes and exclusion zones, since mixer and pump setups concentrate heavy vehicles around people on foot.',
        'Manage heat stress during Gulf summer pours with shade, water, rest cycles and night working where the programme allows, for both safety and concrete quality.',
      ],
    },
  ],
  keyFormulas: [
    {
      name: 'Concrete order quantity',
      formula: 'Order volume = net element volume x (1 + waste allowance)',
      notes: 'Use a small waste allowance for pump priming, spillage and overbreak, agreed in advance; running short mid-pour risks a cold joint, while large over-order wastes money.',
    },
    {
      name: 'Required placing rate',
      formula: 'Placing rate (m3/h) = pour volume (m3) / planned pour duration (h)',
      notes: 'Compare this rate with pump output and truck cycle time before the pour; the slowest link sets the real programme and the cold-joint risk.',
    },
    {
      name: 'Trucks required per hour',
      formula: 'Trucks per hour = placing rate (m3/h) / truck capacity (m3)',
      notes: 'Check this against plant output and travel time in Gulf traffic and heat, so trucks neither queue with ageing concrete nor leave the pump starved.',
    },
    {
      name: 'Vibrator insertion spacing',
      formula: 'Insertion spacing is about 1.5 x the radius of action of the vibrator head',
      notes: 'Grid insertions so zones of influence overlap; watch for the surface to level and air bubbles to stop, then withdraw slowly without dragging concrete sideways.',
    },
    {
      name: 'Remaining discharge time',
      formula: 'Time remaining = allowed time from batching - (current time - batching time)',
      notes: 'Read batching time from the delivery ticket on arrival; a load with little time remaining should be prioritised, tested fast, or rejected before discharge starts.',
    },
    {
      name: 'Mass concrete temperature differential',
      formula: 'Temperature differential = core temperature - surface temperature',
      notes: 'Compare the differential with the project limit and respond with insulation or cooling adjustments; trend it over time rather than reacting to single readings.',
    },
    {
      name: 'Fresh concrete yield check',
      formula: 'Yield (m3) = total batch mass (kg) / fresh density (kg/m3)',
      notes: 'A site density check on a sampled load confirms the volume actually delivered and can reveal batching or air-content problems early.',
    },
  ],
  standards: {
    indian: [
      'IS 456 — Code of practice for plain and reinforced concrete',
      'IS 4926 — Ready-mixed concrete: Code of practice',
      'IS 1199 — Methods of sampling and analysis of concrete',
      'IS 516 — Methods of tests for strength of concrete',
      'IS 14687 — Falsework for concrete structures: Guidelines',
      'IS 2502 — Code of practice for bending and fixing of bars for concrete reinforcement',
    ],
    international: [
      'BS EN 206 — Concrete: Specification, performance, production and conformity',
      'BS EN 13670 — Execution of concrete structures',
      'BS EN 12350 — Testing fresh concrete',
      'ASTM C94/C94M — Standard specification for ready-mixed concrete',
      'ASTM C31/C31M — Standard practice for making and curing concrete test specimens in the field',
      'ACI 305R — Guide to hot weather concreting',
      'ACI 304R — Guide for measuring, mixing, transporting, and placing concrete',
    ],
    common: [
      'Project specification, drawings and inspection and test plan (ITP), including pre-pour hold points and finish requirements',
      'Approved mix design submittal and trial mix results for each grade and exposure condition used on the project',
      'Pump, vibrator and formwork manufacturer instructions for safe operation, pressures and striking guidance',
      'Site quality plan procedures for pour cards, sampling frequency, load rejection and non-conformance reporting',
    ],
  },
  commonMistakes: [
    'Ordering concrete before pre-pour sign-off, then placing it into formwork or reinforcement that was never properly inspected because trucks are already waiting.',
    'Adding water at site to make placing easier, silently raising the water-cement ratio and sacrificing the strength and durability the mix was designed for.',
    'Finishing and curing by the clock instead of by the condition of the concrete, trapping bleed water or letting Gulf evaporation crack the surface.',
    'Sampling cubes from the first concrete out of the drum or leaving specimens baking in the sun, producing results that represent nothing in the structure.',
    'Striking formwork and back-props early to free materials for the next floor, overloading young concrete that has not gained the assumed strength.',
    'Covering up defects and uninspected work to protect the programme, converting a small repair into a dispute when the consultant finds it later.',
  ],
  revisionChecklist: [
    'Can I run a pre-pour inspection from checklist to sign-off and state what must stop the pour?',
    'Do I know how formwork tightness, alignment, propping and striking times affect quality and safety?',
    'Can I describe correct placing and vibration technique for congested walls, columns and slabs, and the defects each error causes?',
    'Can I choose curing methods by element and season, and explain evaporation control for a Gulf summer slab?',
    'Do I know arrival checks, sampling positions, cube making and the criteria and paperwork for rejecting a load?',
    'Can I explain construction joint preparation, finish classes and why finishing must wait for bleed water to leave?',
    'Can I diagnose honeycombing, plastic shrinkage, bleeding, segregation and thermal cracking back to their causes?',
    'Can I complete a pour card, link cubes to elements, raise a site NCR, and brief a crew on pump, height and fresh-concrete safety?',
  ],
  videoCourse: {
    slug: 'site-qc',
    title: 'Site QC for Concrete Pours: From Pre-Pour Check to Curing',
    lessons: [
      { title: 'Pour Planning and the Pre-Pour Sign-Off', topic: 'Pour planning & pre-pour checks', durationMinutes: 14, kind: 'video', status: 'planned', freePreview: true },
      { title: 'Formwork and Falsework Inspection Essentials', topic: 'Formwork & falsework QC', durationMinutes: 11, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Placing and Compaction Without Segregation', topic: 'Placing & compaction', durationMinutes: 13, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Curing on Site in Hot Weather', topic: 'Curing on site', durationMinutes: 12, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Sampling, Testing and Rejecting Loads at Site', topic: 'Site sampling & testing', durationMinutes: 12, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Construction Joints and Surface Finishes', topic: 'Construction joints & finishes', durationMinutes: 10, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Diagnosing Common Site Defects', topic: 'Common site defects', durationMinutes: 14, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Mass Concrete: Temperature Control on Site', topic: 'Mass concrete on site', durationMinutes: 12, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Pour Cards, Tickets and Site Communication', topic: 'Site records & communication', durationMinutes: 9, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Staying Safe Around Pumps and Fresh Concrete', topic: 'Safety in concreting', durationMinutes: 8, kind: 'video', status: 'planned', freePreview: false },
    ],
    totalMinutes: 115,
  },
};
