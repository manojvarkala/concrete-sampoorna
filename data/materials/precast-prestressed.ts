import type { SubjectMaterial } from './types';

export const precastPrestressedMaterial: SubjectMaterial = {
  code: 'PP',
  subject: 'Precast / Prestressed',
  slug: 'precast-prestressed',
  overview:
    'Precast and prestressed production moves quality control from the site pour into the factory, where every element is a product with a name, a drawing and a release decision. This subject follows an element from mould preparation and strand tensioning through steam curing, transfer, storage and erection, as practised in Gulf precast yards supplying bridges, buildings and marine works. The recurring theme is hold points: the checks that must pass before concrete, prestress or a crane makes the decision irreversible.',
  learningOutcomes: [
    'Control moulds, dimensions, reinforcement and embedments against approved shop drawings before casting.',
    'Run prestressing operations safely and verifiably — strand control, jack calibration, pressure-elongation reconciliation and tensioning records.',
    'Manage casting, compaction and steam/maturity curing so elements reach transfer strength without thermal damage.',
    'Verify transfer strength, release strands in sequence, and measure camber against prediction.',
    'Handle, store, transport, repair and erect elements under documented QC, with full traceability from casting bed to final position.',
  ],
  studyNotes: [
    {
      topic: 'Mould & dimensional control',
      keyPoints: [
        'The mould is the element\'s first drawing: check it against the approved shop drawing for length, width, depth, squareness, flatness and the position of block-outs, ducts, plates and lifting anchors before reinforcement is fixed. Mould tolerances are tighter than element tolerances because casting and demoulding add their own variation.',
        'Inspect mould condition every cycle — dents, weld build-up, damaged seals and release-agent residue all print into the element surface. Clean, repair and apply release agent thinly and evenly; excess release agent causes blowholes and staining, too little causes tearing at demoulding.',
        'Dimensional checks of finished elements cover overall size, diagonal/squareness, bow and twist, cover, and the position of embedments and connection hardware, measured with calibrated tapes, squares and straightedges against the specified tolerance class.',
        'Cover blocks and spacers must suit the exposure and fire requirements, be stable during casting, and not leave rust paths or weak spots on the face. In marine/Gulf exposure, cover is a durability dimension, not a cosmetic one — verify it before the pour, not with a cover meter afterwards.',
        'Record mould ID, casting bed and date against each element number so a dimensional drift can be traced to the mould that produced it.',
      ],
    },
    {
      topic: 'Reinforcement & embedments',
      keyPoints: [
        'Pre-casting inspection verifies bar grade and diameter, spacing, laps and anchorage lengths, links/stirrups, bursting and spalling reinforcement at anchorages, and any additional bars around openings — all against the bar bending schedule and shop drawing, with mill certificates on file.',
        'Cover and bar position are checked with the cage in the mould, including chairs, spacers and tying quality; a cage that moves under the concrete stream or vibrator loses cover exactly where congestion is worst.',
        'Cast-in items — lifting anchors, connection plates, threaded inserts, sleeves, ducts, earthing and drainage fittings — are checked for type, grade, position, orientation and fixing security. A displaced lifting anchor is both a structural and a lifting-safety defect.',
        'Lifting anchor capacity depends on the concrete strength at lifting, edge distances and the specified sling arrangement; anchors are used only within the manufacturer\'s rated conditions, with matching lifting clutches/rings inspected before use.',
        'Galvanised, stainless or coated components need material verification on receipt in Gulf marine work — substitution with plain steel embedments is a corrosion failure built in at casting.',
      ],
    },
    {
      topic: 'Prestressing operations',
      keyPoints: [
        'Strand control starts at receipt: grade, diameter, relaxation class and mill/test certificates verified, coils stored off the ground, dry and protected from salt spray and damage. Corroded, kinked or weld-splashed strand is rejected — prestressing steel has no ductility to spare for abuse.',
        'Jack and gauge are calibrated as a pair, giving the pressure-to-force relationship used on the bed; recalibrate at the specified interval, after repair, and whenever readings and elongations stop agreeing. Never swap gauges between jacks without the matching calibration.',
        'Tensioning is controlled by two independent measures — jack pressure (force) and measured elongation — reconciled strand by strand against the predicted elongation. Agreement within the specified tolerance confirms force, strand properties, seating and freedom from slip or blockage.',
        'Elongation outside tolerance is investigated before casting, not averaged away: check gauge/jack calibration, strand area and modulus from certificates, anchorage seating and wedge draw-in, strand slip marks, bed/abutment movement and measurement datum errors. The signed tensioning record (bed/element, strand pattern, jack/gauge IDs, target and actual force and elongation per strand) is completed before concrete is ordered.',
        'Safety is absolute around tensioned strand: exclusion zones in line with strands, no personnel behind jacks or anchorages during stressing, strand restraints/guards where required, and a written sequence for tensioning and for any de-tensioning. A strand failure releases stored energy violently.',
      ],
    },
    {
      topic: 'Casting & compaction (precast)',
      keyPoints: [
        'Concrete supply to the mould is verified like any structural pour: approved mix, slump/flow and temperature on arrival, batching-to-discharge time, and specimens taken for both standard strength and match-cured transfer checks.',
        'Place concrete to avoid displacing reinforcement, strand and embedments: controlled discharge height and rate, sequenced along long beds/elements so no cold joints form, and no dragging concrete horizontally with vibrators.',
        'Compaction method matches the element: immersion vibrators with correct spacing and duration in congested zones, external/mould vibrators or vibrating tables for thin sections, watching for over-vibration segregation and under-vibration honeycombing around anchors and ducts.',
        'Self-compacting concrete suits congested precast moulds and fine finishes, but only with verified flow, passing ability and stability at the mould — an SCC that segregates in the hopper gives honeycombing that looks like a vibration problem.',
        'Finishing, curing start and surface protection are timed from casting: trowel finishes, exposed-aggregate or textured faces, and immediate curing/covering so Gulf wind and sun do not plastic-crack the surface before steam or membrane curing begins.',
      ],
    },
    {
      topic: 'Curing & steam curing',
      keyPoints: [
        'Steam curing accelerates strength gain for fast bed turnover, run as a controlled cycle: pre-steam rest period, controlled temperature rise, holding at the specified maximum temperature, and controlled cooling — each phase timed and logged, not left to the boiler operator\'s habit.',
        'Excessive peak temperature or heating before initial set damages later strength and durability and can drive delayed expansion problems in susceptible mixes; the specified maximum concrete temperature is a limit on the concrete, measured in or on the element, not just the steam supply.',
        'Temperature gradients within the element and between element and mould/ambient cause thermal cracking, especially at cooling and demoulding in air-conditioned or winter-morning conditions. Insulated covers and gradual cooling keep gradients within the specified band.',
        'The maturity concept links time-temperature history to in-place strength: maturity (or equivalent-age) functions calibrated for the actual mix let the yard predict transfer strength from embedded temperature loggers instead of guessing from clock time.',
        'After steam, elements still need moisture curing/protection to reach design durability — steam is an accelerator, not a substitute for curing. Log cycle charts against element numbers for traceability.',
      ],
    },
    {
      topic: 'Demoulding & transfer strength',
      keyPoints: [
        'Prestress is transferred only when concrete has reached the specified transfer strength, verified by match-cured specimens (cured alongside/under the same cover as the element) or a calibrated maturity system — standard-cured cubes from the lab tank do not prove bed strength.',
        'Match-cured specimens must genuinely match: same concrete, stored with the element through the steam cycle, tested at the release decision. A specimen left outside the cover reads low and delays the bed; one tucked against a steam pipe reads high and endangers the element.',
        'Strand release follows the specified sequence — gradual, symmetric release (hydraulic detensioning or controlled cutting pattern) so prestress enters the element evenly without shock, end-zone cracking or sudden camber jump. Flame cutting, where permitted, follows the approved order and safety procedure.',
        'At transfer, check the element for end-zone and longitudinal cracking, strand slip at the ends, and measure camber against the predicted value; camber far from prediction signals wrong prestress, wrong modulus, wrong support condition during measurement, or a cracked section.',
        'Demoulding and first lifting use the designed lifting points only after transfer/handling strength is proven; side forms are struck without levering against arrises, and elements are supported at the specified points immediately on landing.',
      ],
    },
    {
      topic: 'Handling, storage & transport',
      keyPoints: [
        'Lifting is engineered, not improvised: element weight including dynamic allowance, lifting points and anchor ratings, sling angles (flatter slings multiply leg tension sharply), spreader/lifting beams where needed, and a lift plan with exclusion zones under suspended elements.',
        'Stacking and storage supports sit at the designed bearing points, level and aligned through the stack so loads pass down without bending elements the wrong way; bearers are sound timber or purpose blocks, never random offcuts, and stacks are stable against wind and accidental impact.',
        'Long prestressed elements are stored and transported supported at the specified points to control camber growth and cracking; overhangs beyond supports are limited to the design assumption.',
        'Transport damage prevention covers trailer bed flatness, packing and lashing that restrain without crushing arrises, route/height/weight permits, escort needs, and protection of projecting reinforcement, ducts and connection hardware.',
        'Inspect elements before dispatch and on arrival at site; damage found and recorded at handover is a repair decision, damage found later is an argument.',
      ],
    },
    {
      topic: 'Defects & repairs',
      keyPoints: [
        'Classify defects by cause before repairing: honeycombing (compaction/flow), blowholes (release agent, vibration, mix), plastic and thermal cracks, strand-zone cracking at transfer, handling cracks, and dimensional or embedment errors. The cause decides whether the element is repairable at all.',
        'Accept/reject criteria come from the specification and structural function: cover loss over reinforcement or strand, cracks in tension/anchorage zones, displaced lifting anchors and low transfer strength are engineering decisions, not cosmetic ones, and need the designer\'s disposition where specified.',
        'Repair materials are selected for compatibility — repair mortars/concretes with suitable strength, shrinkage, bond and exposure resistance, applied to properly prepared, sound, pre-wetted or primed substrates following the manufacturer method. Feather-edged cosmetic smears over honeycombing trap corrosion.',
        'Structural repairs (section reinstatement, crack injection, anchor replacement) follow an approved repair method statement with inspection hold points and, where required, testing of the repaired zone.',
        'Every repair is recorded against the element number with photographs before/after, materials and batch numbers, and the accepting signature — the element\'s history travels with it to site.',
      ],
    },
    {
      topic: 'Erection QC',
      keyPoints: [
        'Before erection, verify bearings and supports: level, position, bearing pad type and condition, grout bed or shim arrangement, and that the supporting structure has reached the strength the erection sequence assumes.',
        'Alignment checks cover position, level, plumb and joint widths as elements are placed, with temporary bracing/propping installed to the erection design before crane release — an unbraced precast element is a falling hazard, not a structure.',
        'Connections are inspected as they are made: bolted, welded, loop-and-bar, coupler and grouted sleeve/duct connections each with their own hold points — grout type, flow, venting and specimens for grouted joints; weld inspection and coating repair for welded plates.',
        'Joint grouting and stitch concrete use approved materials placed and cured properly in Gulf heat; dry-packed or grouted bearings that are honeycombed or uncured do not carry the design bearing stress.',
        'Erection records — element numbers in final grid positions, alignment survey, connection sign-offs, grout test results — close the traceability chain from casting bed to structure.',
      ],
    },
    {
      topic: 'Precast documentation & traceability',
      keyPoints: [
        'Every element carries a unique mark linking it to its full history: drawing revision, mould/bed, casting date, concrete batches, tensioning record, curing cycle, transfer and standard strength results, dimensional checks, repairs and dispatch details.',
        'QC checklists per element run in production order with hold points — mould/reinforcement/embedment inspection, tensioning sign-off, casting record, transfer release, final inspection — each signed by inspector and, where required, the client/consultant witness.',
        'Dispatch records confirm element identity, condition at loading, trailer and restraint arrangement, and delivery documentation; site receipt inspection closes the loop.',
        'Non-conformances are raised against element numbers with disposition (use-as-is with designer approval, repair, downgrade or scrap) and root cause fed back to mould, mix or process control.',
        'Retention of records follows the contract/quality system — prestressing, strength and traceability records for structural elements are long-life documents, not yard paperwork.',
      ],
    },
  ],
  keyFormulas: [
    {
      name: 'Jacking force per strand',
      formula: 'P_j = A_ps × f_pj',
      notes:
        'A_ps is strand cross-sectional area from the certificate/standard size and f_pj the jacking stress set by the design (a specified fraction of strand tensile strength). Total bed force is the sum over strands tensioned.',
    },
    {
      name: 'Predicted strand elongation',
      formula: 'ΔL = P × L / (A_ps × E_ps)',
      notes:
        'P average strand force, L free length between anchorages, E_ps strand modulus from certificates. Compare measured elongation (corrected for seating/wedge draw-in and any initial slack take-up datum) with prediction within the specified tolerance.',
    },
    {
      name: 'Concrete stress at transfer',
      formula: 'f = P/A ± P·e·c/I ∓ M_sw·c/I',
      notes:
        'P prestress after immediate losses, A and I section properties, e tendon eccentricity, c distance to the fibre checked, M_sw self-weight moment at the section. Sign convention must be set once and used consistently for top and bottom fibres.',
    },
    {
      name: 'Elastic shortening loss (pretensioned)',
      formula: 'Δf_pES = (E_ps / E_ci) × f_cgp',
      notes:
        'E_ci is concrete modulus at transfer and f_cgp the concrete stress at tendon level due to prestress and self-weight. Higher transfer strength raises E_ci and cuts this loss — one reason transfer strength is verified, not assumed.',
    },
    {
      name: 'Camber from straight tendon and self-weight',
      formula: 'δ ≈ P·e·L²/(8·E·I) upward − 5·w·L⁴/(384·E·I) downward',
      notes:
        'For a simply supported element with constant eccentricity e and uniform self-weight w. Compare measured camber at transfer (on specified supports) with prediction; large deviation is an investigation trigger.',
    },
    {
      name: 'Maturity (temperature-time factor)',
      formula: 'M = Σ (T − T_0) × Δt',
      notes:
        'T is concrete temperature over interval Δt and T_0 the datum temperature below which strength gain is taken as negligible, both from mix-specific calibration. Strength is read from the calibrated maturity-strength curve for that mix and curing regime.',
    },
    {
      name: 'Sling leg tension',
      formula: 'T_leg = W / (n × sin θ)',
      notes:
        'W element weight (with dynamic allowance), n number of sling legs sharing the load, θ sling angle to the horizontal. As θ flattens, leg tension and horizontal squeeze on anchors rise rapidly — keep angles within the lift plan.',
    },
  ],
  standards: {
    indian: [
      'IS 1343 — Prestressed Concrete, Code of Practice',
      'IS 456 — Plain and Reinforced Concrete, Code of Practice',
      'IS 6006 — Uncoated Stress-Relieved Strand for Prestressed Concrete, Specification',
      'IS 1785 — Plain Hard-Drawn Steel Wire for Prestressed Concrete, Specification',
      'IS 15916 — Building Design and Erection Using Prefabricated Concrete, Code of Practice',
      'IS 516 — Methods of Tests for Strength of Concrete',
    ],
    international: [
      'BS EN 13369 — Common Rules for Precast Concrete Products',
      'BS EN 1168 — Precast Concrete Products: Hollow Core Slabs',
      'BS EN 13225 — Precast Concrete Products: Linear Structural Elements',
      'BS EN 1992-1-1 — Eurocode 2: Design of Concrete Structures, General Rules',
      'BS EN 206 — Concrete: Specification, Performance, Production and Conformity',
      'ASTM A416/A416M — Low-Relaxation, Seven-Wire Steel Strand for Prestressed Concrete, Specification',
      'ISO 9001 — Quality Management Systems, Requirements',
    ],
    common: [
      'Approved shop drawings, bar bending schedules and prestressing calculations — the governing geometry and forces for each element',
      'Strand, anchorage and lifting-anchor manufacturer data — rated capacities, seating values and conditions of use',
      'Jack and gauge calibration certificates, used as a matched pair',
      'Yard quality plan and element checklists — hold points, tolerance classes and repair/acceptance criteria for the project',
    ],
  },
  commonMistakes: [
    'Tensioning to gauge pressure alone without reconciling measured elongation, so slip, blockage or a wrong calibration passes unnoticed into the element.',
    'Swapping pressure gauges between jacks, or using an expired calibration, while still quoting forces from the old calibration chart.',
    'Releasing prestress on standard-cured cube results or clock time instead of match-cured specimens or calibrated maturity proving transfer strength.',
    'Running steam curing by boiler habit — no rest period, uncontrolled ramp or peak concrete temperature — and trading bed turnover for cracked, low-durability elements.',
    'Storing or transporting long elements on supports at the wrong points, then treating the resulting cracks and excess camber as manufacturing defects.',
    'Cosmetically smearing repair mortar over honeycombing or cover loss without removing unsound concrete or getting an engineering disposition.',
  ],
  revisionChecklist: [
    'Can I inspect a mould and finished element dimensionally against the shop drawing and tolerance class?',
    'Can I verify reinforcement, cover, laps/anchorage and cast-in lifting anchors before casting?',
    'Can I calculate jacking force and predicted elongation, apply the jack-gauge calibration, and investigate an out-of-tolerance elongation?',
    'Do I know the steam-curing cycle phases, peak-temperature and gradient limits, and how maturity predicts transfer strength?',
    'Can I prove transfer strength with match-cured specimens, release strands in sequence, and check camber against prediction?',
    'Can I plan lifting (anchor rating, sling angle tension), stacking supports and transport restraint for a long element?',
    'Can I classify defects, decide accept/repair/reject with the right authority, and specify a compatible repair?',
    'Can I trace one element from strand certificate and tensioning record through curing, dispatch and erection sign-off?',
  ],
  videoCourse: {
    slug: 'precast-prestressed',
    title: 'Precast / Prestressed — Yard QC and Transfer Control',
    lessons: [
      { title: 'Mould and Dimensional Control: The Element Starts at the Mould', topic: 'Mould & dimensional control', durationMinutes: 11, kind: 'video', status: 'planned', freePreview: true },
      { title: 'Reinforcement and Embedments: The Pre-Casting Hold Point', topic: 'Reinforcement & embedments', durationMinutes: 13, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Prestressing Operations: Force, Elongation and Safety', topic: 'Prestressing operations', durationMinutes: 15, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Casting and Compaction in Precast Moulds', topic: 'Casting & compaction (precast)', durationMinutes: 12, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Curing and Steam Curing Without Thermal Damage', topic: 'Curing & steam curing', durationMinutes: 13, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Demoulding and Transfer Strength: Release Decisions', topic: 'Demoulding & transfer strength', durationMinutes: 14, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Handling, Storage and Transport of Elements', topic: 'Handling, storage & transport', durationMinutes: 12, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Defects and Repairs: Accept, Repair or Reject', topic: 'Defects & repairs', durationMinutes: 13, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Erection QC: Bearings, Alignment and Connections', topic: 'Erection QC', durationMinutes: 11, kind: 'video', status: 'planned', freePreview: false },
      { title: 'Documentation and Traceability: Every Element Has a History', topic: 'Precast documentation & traceability', durationMinutes: 10, kind: 'video', status: 'planned', freePreview: false },
    ],
    totalMinutes: 124,
  },
};
