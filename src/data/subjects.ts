import { SubjectDefinition } from '../types/allestudia';

export const SUBJECT_CATALOG: SubjectDefinition[] = [
  {
    id: 'mathematics-reasoning',
    name: 'Mathematics & Quantitative Reasoning',
    domain: 'STEM & Logic',
    ageFloor: 'Age 3 upward',
    stages: ['Early Childhood', 'Primary', 'Middle', 'Secondary / High', 'Transition', 'Degree 18+'],
    overview:
      'Progresses from tactile Montessori quantities and geometric solids at age 3 to proportional ratios, algebraic proof, and multivariable modeling in degree programs.',
    lessons: [
      {
        id: 'math-ratios-proportions',
        title: 'Proportional Ratios & Visual Scaling',
        durationMinutes: 20,
        stageScope: 'Primary · Middle · Transition (Ages 7–14)',
        objectives: [
          'Compare two quantities multiplicatively using simplified whole-number ratios.',
          'Observe how scaling both parts preserves equivalence across visual bars.',
          'Apply ratio reasoning to real-world mixtures and map scales.',
        ],
        conceptSummary:
          'A ratio compares the relative size of two quantities. Multiplying or dividing both terms by the same non-zero factor creates an equivalent ratio with the same proportion.',
        methodAdaptations: {
          'Inquiry & Problem-Based': 'Explore what happens to color balance and density when doubling one component without the other.',
          'Montessori Tactile & Self-Paced': 'Treat each unit segment as a physical colored rod; group rods into equal clusters to see equivalence directly.',
          'Classical Trivium & Socratic': 'Define ratio (Grammar), prove equivalence via common factors (Logic), and explain a real-world scaling scenario (Rhetoric).',
          'Competency Mastery': 'Master interactive scaling sliders at your own pace before attempting the 2-question verification check.',
        },
        interactiveLab: 'ratio_mixer',
        labPrompt: 'Adjust Component A (Spring Red) and Component B (Leaf Green) along with the Scale Multiplier to inspect equivalent proportions.',
        quiz: [
          {
            id: 'q-ratio-1',
            prompt: 'If a study mixture uses 3 parts A to 5 parts B, which scaled batch preserves the exact same ratio?',
            options: ['6 parts A to 8 parts B', '9 parts A to 15 parts B', '12 parts A to 15 parts B', '5 parts A to 3 parts B'],
            correctIndex: 1,
            explanation: 'Multiplying both 3 and 5 by 3 yields 9:15, keeping the ratio 3:5 invariant.',
          },
          {
            id: 'q-ratio-2',
            prompt: 'In an equivalent ratio of 4:6, what is the simplified unit ratio?',
            options: ['2:3', '1:2', '3:4', '4:3'],
            correctIndex: 0,
            explanation: 'Dividing both 4 and 6 by their greatest common divisor (2) simplifies the ratio to 2:3.',
          },
        ],
      },
      {
        id: 'math-polygon-geometry',
        title: 'Polygon Symmetry & Interior Angle Sum',
        durationMinutes: 25,
        stageScope: 'Early Childhood · Primary · Secondary (Ages 4–17)',
        objectives: [
          'Observe how increasing polygon sides affects interior angles and vertex symmetry.',
          'Verify the formula (n − 2) × 180° for any simple n-sided polygon.',
        ],
        conceptSummary:
          'Every convex polygon can be triangulated into (n − 2) triangles from a single vertex. Because each triangle totals 180°, the sum of interior angles grows linearly with side count.',
        methodAdaptations: {
          'Inquiry & Problem-Based': 'Test why a regular hexagon tiles a plane cleanly while a regular pentagon leaves gaps.',
          'Montessori Tactile & Self-Paced': 'Count each vertex and trace the interior diagonals connecting one corner to all opposite corners.',
          'Classical Trivium & Socratic': 'Derive (n − 2) × 180° deductively from Euclid’s triangle sum theorem.',
          'Competency Mastery': 'Step from 3-sided triangles up to 10-sided decagons and verify every single angle measure.',
        },
        interactiveLab: 'geometry_polygon',
        labPrompt: 'Change the number of sides (3 to 10) and radius to inspect live triangulation, single interior angle, and total angle sum.',
        quiz: [
          {
            id: 'q-geo-1',
            prompt: 'How many triangles are formed when triangulating a convex hexagon (6 sides) from one vertex?',
            options: ['2 triangles', '3 triangles', '4 triangles', '6 triangles'],
            correctIndex: 2,
            explanation: 'Using n − 2 with n = 6 gives 4 triangles, totaling 4 × 180° = 720°.',
          },
          {
            id: 'q-geo-2',
            prompt: 'What is each interior angle of a regular pentagon (5 equal sides)?',
            options: ['90°', '108°', '120°', '135°'],
            correctIndex: 1,
            explanation: 'Total interior sum is (5 − 2) × 180° = 540°. Divided equally by 5 vertices gives 108°.',
          },
        ],
      },
    ],
  },
  {
    id: 'natural-sciences',
    name: 'Natural Sciences & Ecology',
    domain: 'Biology, Physics & Earth',
    ageFloor: 'Age 3 upward',
    stages: ['Early Childhood', 'Primary', 'Middle', 'Secondary / High', 'Transition', 'Degree 18+'],
    overview:
      'Observation-first nature study for early years, experimental physics and chemistry through secondary school, and environmental systems research at degree level.',
    lessons: [
      {
        id: 'sci-ecosystem-balance',
        title: 'Trophic Energy Flow & Carrying Capacity',
        durationMinutes: 25,
        stageScope: 'Primary · Middle · High · Degree (Ages 8–18+)',
        objectives: [
          'Model how sunlight and producer biomass sustain primary and secondary consumers.',
          'Predict ecosystem stability when rainfall or producer density shifts.',
        ],
        conceptSummary:
          'Energy enters ecosystems via primary producers and transfers upward with roughly 10% efficiency per trophic level. Abrupt drops in producers cascade rapidly through consumer populations.',
        methodAdaptations: {
          'Inquiry & Problem-Based': 'Simulate a seasonal drought and observe which trophic level stabilizes slowest.',
          'Montessori Tactile & Self-Paced': 'Trace the energy chain visually from sunlight to leaves, herbivores, and predators.',
          'Classical Trivium & Socratic': 'Distinguish energy flow (one-way dissipation) from nutrient cycling (closed loop).',
          'Competency Mastery': 'Balance sunlight, moisture, and consumer pressure to achieve a Nominal Stable Ecosystem.',
        },
        interactiveLab: 'ecosystem_balance',
        labPrompt: 'Adjust Sunlight Intensity, Moisture Level, and Consumer Load to monitor live biomass stability and trophic balance.',
        quiz: [
          {
            id: 'q-eco-1',
            prompt: 'Approximately what percentage of energy transfers from one trophic level to the next?',
            options: ['About 10%', 'About 50%', 'About 75%', '100%'],
            correctIndex: 0,
            explanation: 'Roughly 90% of energy is used for metabolism or lost as heat, leaving ~10% for the next trophic level.',
          },
          {
            id: 'q-eco-2',
            prompt: 'What happens first if primary producer biomass collapses due to severe drought?',
            options: [
              'Herbivore populations decline from food scarcity',
              'Sunlight intensity drops to zero',
              'Predator numbers double permanently',
              'Soil minerals evaporate immediately',
            ],
            correctIndex: 0,
            explanation: 'Primary consumers (herbivores) depend directly on producer biomass, so scarcity hits them first.',
          },
        ],
      },
    ],
  },
  {
    id: 'languages-literature',
    name: 'Languages, Literacy & Rhetoric',
    domain: 'Communication & Humanities',
    ageFloor: 'Age 3 upward',
    stages: ['Early Childhood', 'Primary', 'Middle', 'Secondary / High', 'Transition', 'Degree 18+'],
    overview:
      'Connects seamlessly with AlleRead for joyful reading fluency, multilingual writing, comparative literature, and structured argumentative rhetoric.',
    lessons: [
      {
        id: 'lang-rhetoric-structure',
        title: 'Claim, Evidence & Counter-Argument Architecture',
        durationMinutes: 20,
        stageScope: 'Middle · High · Secondary · Degree (Ages 11–18+)',
        objectives: [
          'Distinguish an arguable thesis claim from a mere factual summary.',
          'Pair empirical or textual evidence with explicit reasoning warrants.',
        ],
        conceptSummary:
          'Persuasive academic writing balances three pillars: a clear debatable Claim, verifiable Evidence, and an explicit Warrant explaining why the evidence proves the claim.',
        methodAdaptations: {
          'Inquiry & Problem-Based': 'Evaluate two competing historical interpretations using primary source quotes.',
          'Montessori Tactile & Self-Paced': 'Color-code Claim (Spring Red), Evidence (Sunflower Yellow), and Warrant (Leaf Green) clauses.',
          'Classical Trivium & Socratic': 'Practice ethos, logos, and rebuttal anticipation in short structured paragraphs.',
          'Competency Mastery': 'Assemble a complete balanced argument block before progressing to peer-style self-review.',
        },
        interactiveLab: 'rhetoric_builder',
        labPrompt: 'Toggle Claim specificity, Evidence grounding, and Warrant reasoning to inspect real-time argument coherence.',
        quiz: [
          {
            id: 'q-lit-1',
            prompt: 'Which element explains HOW a quoted piece of evidence supports the thesis claim?',
            options: ['The Title', 'The Warrant / Reasoning', 'The Bibliography', 'The Margin Note'],
            correctIndex: 1,
            explanation: 'A warrant connects concrete evidence logically back to the central claim.',
          },
        ],
      },
    ],
  },
  {
    id: 'computing-arts-design',
    name: 'Computing, Visual Craft & Degree Studios',
    domain: 'Applied Sciences & Arts',
    ageFloor: 'Age 3 upward',
    stages: ['Early Childhood', 'Primary', 'Middle', 'Secondary / High', 'Transition', 'Degree 18+'],
    overview:
      'Covers algorithmic thinking, visual arts, design, ethics, and full 1-year to 4-year degree capstone studio planning for post-18 learners.',
    lessons: [
      {
        id: 'deg-capstone-planner',
        title: 'Cross-Curricular Credit & Capstone Architecture',
        durationMinutes: 30,
        stageScope: 'High / Secondary · Degree 18+ (Ages 15–Adult)',
        objectives: [
          'Structure a multi-term study roadmap matching 1-Year, 2-Year, 3-Year, or 4-Year degree loads.',
          'Balance asynchronous deep-work hours around employment, travel, or medical schedules.',
        ],
        conceptSummary:
          'Post-18 degree completion does not require rigid campus residency. Modular credit allocation distributes core seminars, studio labs, and capstone research across your real-life weekly rhythm.',
        methodAdaptations: {
          'Inquiry & Problem-Based': 'Frame your capstone around an unresolved real-world problem in your community or field.',
          'Competency Mastery': 'Allocate weekly deep-work blocks dynamically and verify credit completion term by term.',
          'Project & Studio Craft': 'Anchor every term with one tangible artifact—codebase, scientific paper, design dossier, or policy brief.',
        },
        interactiveLab: 'degree_planner',
        labPrompt: 'Choose a Degree Length (1–4 Years) and Weekly Available Hours to calculate sustainable term pacing and capstone milestones.',
        quiz: [
          {
            id: 'q-deg-1',
            prompt: 'Who is eligible to enter AlleStudia’s 1-Year to 4-Year Degree Programs?',
            options: [
              'Students aged above 18 years who have finished all foundation education types',
              'Only students who attended traditional brick-and-mortar campuses',
              'Students aged 6–9 only',
              'Only full-time daytime residents',
            ],
            correctIndex: 0,
            explanation: 'All AlleStudia degree programs are open to learners aged 18+ who have finished any of the 9 foundation education types.',
          },
        ],
      },
    ],
  },
];
