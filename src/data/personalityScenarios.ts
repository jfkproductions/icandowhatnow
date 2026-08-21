import { ScenarioCard } from '../types';

export const PERSONALITY_SCENARIOS: ScenarioCard[] = [
  // ==========================================
  // DICHOTOMY 1: J vs P (Judging vs Perceiving / Structure vs Adaptation)
  // ==========================================
  {
    id: "s1",
    scenario: "You are assigned a massive, ambiguous project with a tight deadline. What is your first instinct?",
    optionA: { label: "Create a detailed step-by-step timeline and tackle it methodically.", weights: { J: 2, S: 1 } },
    optionB: { label: "Brainstorm the big-picture vision and figure out the details as I go.", weights: { P: 2, N: 1 } },
    contextTag: "Execution Style",
    questTitle: "Trial I: The Citadel Blueprint",
    location: "The Astral Citadel",
    dmNarrative: "The High Artificer summons your party to the Grand Planning Chamber. An epic structure of unprecedented scale must be erected before the winter solstice. Panic brews among the junior engineers. What is your command?",
    reasoningTrace: {
      dichotomy: "J_VS_P",
      dichotomyLabel: "Judging (J) vs Perceiving (P)",
      dimensionTitle: "Cognitive Orientation to Closure vs Open Exploration",
      step1_situation: "High ambiguity paired with severe temporal pressure creates an immediate clash between systematic risk containment and emergent agility.",
      step2_internalMonologue: "Type J thinks: 'Ambiguity without order leads to cascade failures. I must construct the scaffolding first.' Type P thinks: 'Premature structuring locks us into flawed initial assumptions. We need room to pivot as new data surfaces.'",
      optionA_reasoning: "Prioritizes deterministic milestones, reduction of cognitive load, and measurable variance tracking.",
      optionB_reasoning: "Prioritizes non-linear discovery, preserving optionality, and opportunistic breakthrough potential.",
      cognitiveTradeoff: "MBTI-in-Thoughts benchmark: Structural discipline minimizes downside execution risk, while fluid perceptual exploration maximizes upside novelty.",
      knowMeDimensionInsight: "KnowMe Insight: In team settings, J-types thrive as project architects, while P-types excel at high-uncertainty R&D exploration."
    },
    npc: {
      name: "High Artificer Vane",
      title: "Master of the Astral Forge"
    },
    relicReward: {
      name: "Chronometer of Cadence",
      category: "Artifact",
      bonus: "+2 Structure / +1 Insight",
      description: "A ticking obsidian pendulum that stabilizes chaotic sprint timelines."
    },
    suggestedActions: [
      "Draft structured milestone blueprints",
      "Convene vision brainstorm circle",
      "Roll D20 for tactical composure"
    ]
  },
  {
    id: "s2",
    scenario: "A sudden change in project scope is announced after weeks of preparation. Your internal reaction is:",
    optionA: { label: "Frustration. I had an optimized plan and now I must redo the schedule.", weights: { J: 2, S: 1 } },
    optionB: { label: "Intrigue. A pivot means we can experiment with a superior approach.", weights: { P: 2, N: 1 } },
    contextTag: "Adaptability & Scope Shift",
    questTitle: "Trial II: The Shifting Labyrinth",
    location: "The Morphing Citadel",
    dmNarrative: "Tremors shake the fortress! The stone walls and corridors reconfigure before your very eyes, obliterating your carefully drawn map and exposing brand new unmapped corridors.",
    reasoningTrace: {
      dichotomy: "J_VS_P",
      dichotomyLabel: "Judging (J) vs Perceiving (P)",
      dimensionTitle: "Psychological Reaction to Disrupted Equilibrium",
      step1_situation: "A sudden external pivot renders previous planning sunk cost, demanding rapid psychological re-anchoring.",
      step2_internalMonologue: "Type J thinks: 'Wasted operational efficiency pains me; we had a contract of delivery.' Type P thinks: 'The previous plan was just a working hypothesis anyway; this shakeup brings vital fresh energy.'",
      optionA_reasoning: "Values predictability, respecting commitments, and minimizing rework churn.",
      optionB_reasoning: "Thrives in fluid ambiguity, embracing chaos as a catalyst for leapfrog innovation.",
      cognitiveTradeoff: "Closure-focused cognitive functions seek predictable stability, while adaptive cognitive functions resist premature lock-in.",
      knowMeDimensionInsight: "KnowMe Insight: In high-growth startups, understanding your pivot tolerance prevents burnout and friction during strategic recalibrations."
    },
    npc: {
      name: "Geomancer Tara",
      title: "Architect of Shifting Realities"
    },
    relicReward: {
      name: "Core of Dynamic Equilibrium",
      category: "Orb",
      bonus: "+2 Pivot Agility / +1 Resilience",
      description: "Allows the bearer to pivot strategy effortlessly without loss of velocity."
    },
    suggestedActions: [
      "Recalculate structural coordinates immediately",
      "Embrace the new layout with eager exploration",
      "Roll D20 for adaptation dexterity"
    ]
  },
  {
    id: "s3",
    scenario: "When managing your calendar and weekly commitments, which style brings you peace of mind?",
    optionA: { label: "Time-blocked hours with dedicated buffers and zero surprise meetings.", weights: { J: 2, T: 1 } },
    optionB: { label: "Spacious, flexible blocks that allow me to ride waves of inspiration as they strike.", weights: { P: 2, N: 1 } },
    contextTag: "Time Sovereignty",
    questTitle: "Trial III: The Hourglass of Chronos",
    location: "The Temporal Observatory",
    dmNarrative: "The Chronomancer places two enchanted sandglasses before you: one rings precisely on every stroke of the hour; the other glows organically when your mental flow reaches peak resonance.",
    reasoningTrace: {
      dichotomy: "J_VS_P",
      dichotomyLabel: "Judging (J) vs Perceiving (P)",
      dimensionTitle: "Temporal Allocation & Flow State Governance",
      step1_situation: "Managing cognitive capacity through either deterministic scheduling or emergent responsiveness.",
      step2_internalMonologue: "Type J: 'Without strict boundaries, urgent trivia consumes strategic priorities.' Type P: 'Enforced rigid blocks strangle creative serendipity and deep non-linear breakthroughs.'",
      optionA_reasoning: "Eliminates decision fatigue through pre-committed focus blocks and systematic routines.",
      optionB_reasoning: "Maximizes opportunistic focus during spontaneous peak creative and associative bursts.",
      cognitiveTradeoff: "Deterministic scheduling guarantees consistency; spontaneous flow unlocks bursts of high-intensity creative output.",
      knowMeDimensionInsight: "KnowMe Insight: Aligning your calendar with your natural cognitive rhythm is the single biggest predictor of sustainable peak performance."
    },
    npc: {
      name: "Chronomancer Oris",
      title: "Guardian of Epochs"
    },
    relicReward: {
      name: "Hourglass of Pristine Cadence",
      category: "Relic",
      bonus: "+2 Focus Hygiene / +1 Flow State",
      description: "Protects deep work blocks from fragmented distractions."
    },
    suggestedActions: [
      "Enforce rigorous time-blocked perimeter",
      "Leave open horizon for serendipitous ideation",
      "Roll D20 for temporal mastery"
    ]
  },
  {
    id: "s4",
    scenario: "What gives you the deepest satisfaction at the end of an intensive work cycle?",
    optionA: { label: "Crossing the last checklist item off, knowing everything is orderly and finalized.", weights: { J: 2, S: 1 } },
    optionB: { label: "Having generated an unmapped breakthrough or profound realization, even if loose ends remain.", weights: { P: 2, N: 1 } },
    contextTag: "Definition of Completion",
    questTitle: "Trial IV: The Final Ledger",
    location: "The Scribe's Hall",
    dmNarrative: "The sun descends over the kingdom. The Chief Scribe invites you to stamp the royal seal onto today's expedition parchment. What defines today's true victory?",
    reasoningTrace: {
      dichotomy: "J_VS_P",
      dichotomyLabel: "Judging (J) vs Perceiving (P)",
      dimensionTitle: "Intrinsic Reward Mechanisms for Completed Effort",
      step1_situation: "Evaluating task closure: Is value created through 100% operational completion or through exploratory conceptual breakthroughs?",
      step2_internalMonologue: "Type J: 'Unfinished tasks create open loops in my working memory.' Type P: 'Checking boxes is mechanical; finding the golden thread of insight is what truly moves mountains.'",
      optionA_reasoning: "Derives peace from closure, operational integrity, and eliminating unresolved backlog.",
      optionB_reasoning: "Derives energy from novelty, conceptual leaps, and transformative discovery.",
      cognitiveTradeoff: "Operational completion drives reliability; open exploration creates catalytic innovation.",
      knowMeDimensionInsight: "KnowMe Insight: Pair J-type finishers with P-type explorers to create unbeatable product delivery engines."
    },
    npc: {
      name: "Scribe Master Aaron",
      title: "Keeper of Royal Ledgers"
    },
    relicReward: {
      name: "Seal of Absolute Finality",
      category: "Artifact",
      bonus: "+2 Closure / +1 Clarity",
      description: "Banishes open-loop cognitive fatigue upon project delivery."
    },
    suggestedActions: [
      "Stamp 100% closed ledger with pride",
      "Document the conceptual breakthrough spark",
      "Roll D20 for accomplishment triumph"
    ]
  },

  // ==========================================
  // DICHOTOMY 2: T vs F (Thinking vs Feeling / Logic vs Empathy)
  // ==========================================
  {
    id: "s5",
    scenario: "A colleague makes an honest mistake that delayed team delivery. How do you address it first?",
    optionA: { label: "Diagnose the system breakdown objectively so it never happens again (Logic & Process).", weights: { T: 2, J: 1 } },
    optionB: { label: "Check in on their emotional state and reassure them before touching the code (Empathy & Morale).", weights: { F: 2, E: 1 } },
    contextTag: "Crisis Intervention & Support",
    questTitle: "Trial V: The Broken Conduit Ward",
    location: "The Mechanist Labs",
    dmNarrative: "Alarms blare across the deck! A junior spellsmith misaligned an energy conduit, halting the vessel's departure. The apprentice is trembling with guilt as senior officers glare.",
    reasoningTrace: {
      dichotomy: "T_VS_F",
      dichotomyLabel: "Thinking (T) vs Feeling (F)",
      dimensionTitle: "Incident Response: Objective Causality vs Human Psychological Safety",
      step1_situation: "A high-friction team failure occurs where addressing the technical defect immediately competes with soothing human vulnerability.",
      step2_internalMonologue: "Type T thinks: 'Fixing the root cause is the most compassionate long-term solution because it prevents future pain.' Type F thinks: 'If the person feels humiliated, their psychological safety collapses and they will hide future errors.'",
      optionA_reasoning: "Addresses causal mechanisms, procedural invariants, and blameless post-mortem diagnostics.",
      optionB_reasoning: "Fortifies trust, validates human vulnerability, and restores self-efficacy before analytical debrief.",
      cognitiveTradeoff: "Logical detachment isolates procedural flaws quickly; empathetic buffering preserves long-term psychological capital.",
      knowMeDimensionInsight: "KnowMe Insight: High-performing engineering teams require both blameless systemic post-mortems (T) and empathetic psychological safety (F)."
    },
    npc: {
      name: "Apprentice Kaelen",
      title: "Novice Spell-Weaver"
    },
    relicReward: {
      name: "Aegis of Steadfast Morale",
      category: "Armor",
      bonus: "+2 Empathy / +1 Logic",
      description: "An enchanted breastplate that neutralizes toxic blame and inspires loyalty."
    },
    suggestedActions: [
      "Inspect diagnostic logbooks logically",
      "Offer immediate reassurance and support",
      "Roll D20 for crisis de-escalation"
    ]
  },
  {
    id: "s6",
    scenario: "When giving candid performance feedback to a direct report, your priority is:",
    optionA: { label: "Unvarnished honesty with concrete metrics and clear areas for improvement.", weights: { T: 2, S: 1 } },
    optionB: { label: "Constructive encouragement that protects their confidence and honors their personal values.", weights: { F: 2, N: 1 } },
    contextTag: "Feedback & Mentorship",
    questTitle: "Trial VI: The Master's Crucible",
    location: "The Sanctum of Mastery",
    dmNarrative: "You sit before a promising apprentice who has stumbled during their trial run. The Master of Apprentices watches closely to see your leadership approach.",
    reasoningTrace: {
      dichotomy: "T_VS_F",
      dichotomyLabel: "Thinking (T) vs Feeling (F)",
      dimensionTitle: "Constructive Feedback: Metric Precision vs Motivational Resonance",
      step1_situation: "Delivering corrective feedback where objective gap analysis must be weighed against interpersonal encouragement.",
      step2_internalMonologue: "Type T: 'Clarity is kindness. Fluffing the truth delays their growth.' Type F: 'Without emotional resonance and belief, critical feedback triggers defensiveness instead of growth.'",
      optionA_reasoning: "Provides high-resolution behavioral benchmarks, error analysis, and unambiguous expectations.",
      optionB_reasoning: "Frames feedback around human potential, strengths reinforcement, and psychological alignment.",
      cognitiveTradeoff: "Direct objective critique maximizes clarity; empathetic framing maximizes receptivity and long-term motivation.",
      knowMeDimensionInsight: "KnowMe Insight: T-types excel at setting unambiguous standards; F-types excel at inspiring people to surpass their perceived limits."
    },
    npc: {
      name: "Grand Mentor Lyra",
      title: "Warden of Apprentices"
    },
    relicReward: {
      name: "Mirror of Honest Growth",
      category: "Relic",
      bonus: "+2 Development / +1 Compassion",
      description: "Reflects both technical precision and inner potential."
    },
    suggestedActions: [
      "Present quantitative rubric scores & benchmarks",
      "Nurture inner confidence and passion alignment",
      "Roll D20 for mentorship resonance"
    ]
  },
  {
    id: "s7",
    scenario: "In an executive debate where two departments propose mutually exclusive strategies, you lean toward:",
    optionA: { label: "The proposal backed by cold ROI numbers, unit economics, and operational efficiency.", weights: { T: 2, J: 1 } },
    optionB: { label: "The proposal that protects team culture, employee well-being, and brand trust.", weights: { F: 2, P: 1 } },
    contextTag: "Strategic Tradeoffs",
    questTitle: "Trial VII: The Council of Resource Allocation",
    location: "The High Guild Senate",
    dmNarrative: "Two guild leaders stand before the throne: the Quartermaster shows ledger models yielding 40% surplus, while the Emissary warns it will overburden the craftspeople and erode community morale.",
    reasoningTrace: {
      dichotomy: "T_VS_F",
      dichotomyLabel: "Thinking (T) vs Feeling (F)",
      dimensionTitle: "Resource Allocation: Quantitative ROI vs Human Culture & Moral Trust",
      step1_situation: "A high-stakes organizational tradeoff where economic efficiency clashes with organizational culture and human sustainability.",
      step2_internalMonologue: "Type T: 'Without financial solvency and efficiency, we cannot sustain any mission.' Type F: 'A company that burns out its people and breaches trust will rot from within regardless of short-term numbers.'",
      optionA_reasoning: "Focuses on capital preservation, risk-adjusted returns, and mathematical optimization.",
      optionB_reasoning: "Focuses on cultural capital, human retention, ethical reputation, and stakeholder harmony.",
      cognitiveTradeoff: "Quantitative rigor ensures economic survival; human-centric values ensure organizational soul and long-term loyalty.",
      knowMeDimensionInsight: "KnowMe Insight: True career wisdom is understanding how to translate human values (F) into compelling business cases (T)."
    },
    npc: {
      name: "Supreme Chancellor Theresa",
      title: "Vanguard Strategist"
    },
    relicReward: {
      name: "Gavel of Objective Synthesis",
      category: "Weapon",
      bonus: "+2 Pragmatism / +1 Harmony",
      description: "Strikes a resounding chord that clarifies truth amidst heated debate."
    },
    suggestedActions: [
      "Audit operational budgets and stress-test assumptions",
      "Rally the council around an inspiring consensus",
      "Roll D20 for diplomatic leverage"
    ]
  },
  {
    id: "s8",
    scenario: "When making a major career transition, what gives you final conviction?",
    optionA: { label: "A rigorous spreadsheet evaluating compensation, equity upside, and career ladder trajectory.", weights: { T: 2, J: 1 } },
    optionB: { label: "A deep intuitive gut feeling that this mission aligns with my personal identity and ethics.", weights: { F: 2, P: 1 } },
    contextTag: "Career Crossroads",
    questTitle: "Trial VIII: The Scale of Destiny",
    location: "The Chamber of Equinox",
    dmNarrative: "An ancient oracle presents you with two glowing contracts of destiny: one forged in molten gold representing high compensation and leverage; the other woven of luminous silk representing deep moral alignment.",
    reasoningTrace: {
      dichotomy: "T_VS_F",
      dichotomyLabel: "Thinking (T) vs Feeling (F)",
      dimensionTitle: "Career Selection: Quantitative Optimization vs Moral Resonance",
      step1_situation: "Evaluating career pivots where analytical market optimization meets internal core values.",
      step2_internalMonologue: "Type T: 'Data, leverage, and career trajectories don't lie.' Type F: 'If my day-to-day work violates my core values, no salary can compensate for the existential drain.'",
      optionA_reasoning: "Optimizes for tangible leverage, market value, and structural career progression.",
      optionB_reasoning: "Optimizes for intrinsic meaning, moral congruence, and authentic life alignment.",
      cognitiveTradeoff: "Logical career planning secures financial freedom; values-driven career choices secure psychological fulfillment.",
      knowMeDimensionInsight: "KnowMe Insight: The sweet spot of Ikigai occurs when your financial strategy (T) fuels your moral purpose (F)."
    },
    npc: {
      name: "The Fate-Weaver",
      title: "Oracle of Crossroads"
    },
    relicReward: {
      name: "Talisman of True Purpose",
      category: "Amulet",
      bonus: "+2 Alignment / +1 Wealth",
      description: "Aligns career trajectory with internal psychological core truth."
    },
    suggestedActions: [
      "Calculate quantitative compensation multipliers",
      "Weigh qualitative mission and moral resonance",
      "Roll D20 for destiny alignment"
    ]
  },

  // ==========================================
  // DICHOTOMY 3: S vs N (Sensing vs Intuition / Empirical vs Visionary)
  // ==========================================
  {
    id: "s9",
    scenario: "When learning a complex new domain or software stack, your natural entry point is:",
    optionA: { label: "Study the verified documentation and follow working code examples step-by-step.", weights: { S: 2, J: 1 } },
    optionB: { label: "Deconstruct the underlying architecture, mental models, and future possibilities.", weights: { N: 2, P: 1 } },
    contextTag: "Epistemic Acquisition",
    questTitle: "Trial IX: The Crypt of Ancient Tech",
    location: "The Archives of Lore",
    dmNarrative: "You discover a locked celestial terminal containing lost civilization technology. A thick ancient codex rests on a pedestal beside an active holographic control matrix.",
    reasoningTrace: {
      dichotomy: "S_VS_N",
      dichotomyLabel: "Sensing (S) vs Intuition (N)",
      dimensionTitle: "Information Intake: Empirical Specifics vs Abstract Mental Models",
      step1_situation: "Acquiring complex domain knowledge through bottom-up empirical mastery or top-down conceptual schemas.",
      step2_internalMonologue: "Type S thinks: 'I need hands-on proof and exact syntax before theorizing.' Type N thinks: 'Once I grasp the fundamental design paradigm, syntax details become trivial.'",
      optionA_reasoning: "Builds grounded competence through concrete steps, empirical validation, and proven patterns.",
      optionB_reasoning: "Builds systemic leverage through pattern recognition, conceptual metaphors, and first-principles abstraction.",
      cognitiveTradeoff: "Sensing ensures bulletproof accuracy in execution; Intuition enables rapid lateral transfer across unfamiliar domains.",
      knowMeDimensionInsight: "KnowMe Insight: S-types build foundational operational excellence; N-types invent paradigm shifts and disruptive architectures."
    },
    npc: {
      name: "Archivist Solas",
      title: "Guardian of Ancient Knowledge"
    },
    relicReward: {
      name: "Prism of Intuitive Sight",
      category: "Ring",
      bonus: "+2 Intuition / +1 Mastery",
      description: "Allows the wielder to grasp hidden system shortcuts at a glance."
    },
    suggestedActions: [
      "Study official codex and verified schemas",
      "Manipulate controls experimentally",
      "Roll D20 for rapid skill acquisition"
    ]
  },
  {
    id: "s10",
    scenario: "When presenting a strategic proposal to leadership, what makes your argument feel most compelling?",
    optionA: { label: "Historical case studies, verified operational data, and concrete execution steps.", weights: { S: 2, T: 1 } },
    optionB: { label: "A provocative vision of future industry transformation and paradigm shifts.", weights: { N: 2, F: 1 } },
    contextTag: "Persuasion & Strategy",
    questTitle: "Trial X: The Library of Infinite Visions",
    location: "The Astral Athenaeum",
    dmNarrative: "Surrounded by floating crystal tomes, the Chief Librarian offers you access to either the Vault of Historical Empirical Chronicles or the Observatory of Speculative Future Paradigms.",
    reasoningTrace: {
      dichotomy: "S_VS_N",
      dichotomyLabel: "Sensing (S) vs Intuition (N)",
      dimensionTitle: "Strategic Persuasion: Empirical Provenance vs Speculative Vision",
      step1_situation: "Building strategic credibility by demonstrating historical precedent or painting compelling future scenarios.",
      step2_internalMonologue: "Type S: 'Vague visions without operational proof are just hallucinations.' Type N: 'Focusing solely on past data guarantees you will be disrupted by tomorrow's paradigm shifts.'",
      optionA_reasoning: "Grounds arguments in tangible realities, risk management, and tested benchmarks.",
      optionB_reasoning: "Inspires bold collective action by anticipating technological and societal inflections.",
      cognitiveTradeoff: "Empirical proof minimizes downside skepticism; visionary forecasting unlocks market-making venture bets.",
      knowMeDimensionInsight: "KnowMe Insight: Master communicators hook visionary executives with the big picture (N) and seal executive trust with concrete execution data (S)."
    },
    npc: {
      name: "Keeper Nimue",
      title: "Curator of Infinite Volumes"
    },
    relicReward: {
      name: "Monocle of Empirical Horizon",
      category: "Accessory",
      bonus: "+2 Synthesis / +1 Data Precision",
      description: "Bridges granular factual evidence with visionary future paradigms."
    },
    suggestedActions: [
      "Examine empirical case studies and metrics",
      "Ponder speculative future paradigm models",
      "Roll D20 for cognitive breakthrough"
    ]
  },
  {
    id: "s11",
    scenario: "When tackling a longstanding industry problem, your natural inclination is:",
    optionA: { label: "Benchmark current best practices and optimize existing mechanics for 2x efficiency.", weights: { S: 2, J: 1 } },
    optionB: { label: "Question the premise entirely and invent an unconventional 10x novel paradigm.", weights: { N: 2, P: 1 } },
    contextTag: "Innovation Vectors",
    questTitle: "Trial XI: The Riddle of the Sphinx",
    location: "The Labyrinth Gate",
    dmNarrative: "A legendary client challenge threatens the kingdom's trade routes. The Sphinx poses an unprecedented riddle requiring an immediate strategic proposal.",
    reasoningTrace: {
      dichotomy: "S_VS_N",
      dichotomyLabel: "Sensing (S) vs Intuition (N)",
      dimensionTitle: "Problem Solving: Continuous Optimization vs Radical Redesign",
      step1_situation: "A stubborn challenge where incremental operational optimization competes against radical first-principles reinvention.",
      step2_internalMonologue: "Type S: 'Optimization provides immediate, reliable yield with low variance.' Type N: 'Optimizing a flawed system is a trap; we need to reframe the problem entirely.'",
      optionA_reasoning: "Captures rapid tangible efficiency through continuous improvement, eliminating bottlenecks.",
      optionB_reasoning: "Discovers asymmetric breakthroughs by destroying outdated assumptions.",
      cognitiveTradeoff: "Optimization delivers immediate certainty; radical innovation captures exponential non-linear upside.",
      knowMeDimensionInsight: "KnowMe Insight: In your career pivot, identify whether your zone of genius is continuous operational excellence (S) or category creation (N)."
    },
    npc: {
      name: "The Gilded Sphinx",
      title: "Guardian of the Riddle"
    },
    relicReward: {
      name: "Staff of Original Invention",
      category: "Weapon",
      bonus: "+2 Innovation / +1 Precedent Mastery",
      description: "Illuminates hidden breakthroughs that defy conventional dogma."
    },
    suggestedActions: [
      "Consult archival precedents and historical blueprints",
      "Synthesize an unprecedented novel solution",
      "Roll D20 for inventive genius"
    ]
  },
  {
    id: "s12",
    scenario: "In daily discussions with colleagues, you get most animated when talking about:",
    optionA: { label: "Practical tools, recent project deliverables, metrics, and tangible real-world experiences.", weights: { S: 2, E: 1 } },
    optionB: { label: "Theoretical frameworks, philosophical ideas, AI futures, and what the world will look like in 2035.", weights: { N: 2, I: 1 } },
    contextTag: "Conversational Magnetism",
    questTitle: "Trial XII: The Forum of Philosophers",
    location: "The Agora of Thought",
    dmNarrative: "Scholars, engineers, and visionaries gather under the marble colonnade. At one table, builders debate tool benchmarks; at another, philosophers debate consciousness and future civilizations.",
    reasoningTrace: {
      dichotomy: "S_VS_N",
      dichotomyLabel: "Sensing (S) vs Intuition (N)",
      dimensionTitle: "Conversational Flow: Concrete Realities vs Abstract Possibilities",
      step1_situation: "Natural conversational engagement reveals how one's cognitive battery is recharged by ideas.",
      step2_internalMonologue: "Type S: 'I love practical conversations where I can apply what I learn immediately.' Type N: 'Abstract concepts and philosophical futures electrify my mind.'",
      optionA_reasoning: "Anchors social bonding in shared craft, tangible execution, and immediate reality.",
      optionB_reasoning: "Anchors social bonding in conceptual exploration, intellectual curiosity, and future possibilities.",
      cognitiveTradeoff: "Concrete topics ground teams in operational reality; abstract topics spark visionary enthusiasm.",
      knowMeDimensionInsight: "KnowMe Insight: Knowing whether your manager is S or N dictates whether you should open presentations with metrics or with the vision."
    },
    npc: {
      name: "Philosopher Kassian",
      title: "Master of Dialectics"
    },
    relicReward: {
      name: "Pendant of Conceptual Resonance",
      category: "Amulet",
      bonus: "+2 Dialectic Resonance / +1 Grounded Reality",
      description: "Bridges philosophical wonder with actionable reality."
    },
    suggestedActions: [
      "Discuss tangible tooling benchmarks and deliverables",
      "Engage in speculative future paradigm synthesis",
      "Roll D20 for dialectic charisma"
    ]
  },

  // ==========================================
  // DICHOTOMY 4: E vs I (Extraversion vs Introversion / Social Energy vs Solitary Depth)
  // ==========================================
  {
    id: "s13",
    scenario: "You have a rare free weekend with zero obligations. What sounds most genuinely restorative?",
    optionA: { label: "Hosting friends for a lively dinner party or attending a vibrant social gathering.", weights: { E: 2, S: 1 } },
    optionB: { label: "Diving deep into a solo personal project, reading, or quiet restorative contemplation.", weights: { I: 2, N: 1 } },
    contextTag: "Energy Recharge Dynamics",
    questTitle: "Trial XIII: The Crossroad of Respite",
    location: "The Twilight Oasis",
    dmNarrative: "After surviving fifty grueling hours of relentless dungeon trekking, your party emerges at a vibrant fork in the road. To the right lies the boisterous Lantern Tavern; to the left, the tranquil Whisperwood Grove.",
    reasoningTrace: {
      dichotomy: "E_VS_I",
      dichotomyLabel: "Extraversion (E) vs Introversion (I)",
      dimensionTitle: "Energy Restoration: Social Immersion vs Solitary Contemplation",
      step1_situation: "Identifying the baseline mechanism for biological and cognitive recharge.",
      step2_internalMonologue: "Type E: 'Being around people and exchanging energy revitalizes me.' Type I: 'Social interaction expends my internal battery; I need solitude to recharge.'",
      optionA_reasoning: "Draws vitality from external stimuli, social connection, and shared interactive experiences.",
      optionB_reasoning: "Draws vitality from internal reflection, solitary focus, and quiet integration of thoughts.",
      cognitiveTradeoff: "External engagement builds social momentum; internal solitude consolidates deep focus and mental synthesis.",
      knowMeDimensionInsight: "KnowMe Insight: Introverts who design dedicated solitary recharge rituals produce 3x higher quality output during collaborative sprints."
    },
    npc: {
      name: "Innkeeper Barnaby",
      title: "Keeper of the Hearth"
    },
    relicReward: {
      name: "Philosopher's Lantern",
      category: "Relic",
      bonus: "+2 Focus / +1 Vitality",
      description: "Glows with restorative warmth when balanced with the bearer's true nature."
    },
    suggestedActions: [
      "Join the roaring tavern festivities",
      "Retire to silent sanctuary beneath starlight",
      "Roll D20 for deep energy renewal"
    ]
  },
  {
    id: "s14",
    scenario: "In high-stakes team brainstorming meetings, what is your natural ideation process?",
    optionA: { label: "Think out loud, riffing off others' ideas in real time to develop thoughts collaboratively.", weights: { E: 2, N: 1 } },
    optionB: { label: "Reflect quietly, digest the problem privately, and write down a synthesized proposal afterward.", weights: { I: 2, T: 1 } },
    contextTag: "Ideation & Processing",
    questTitle: "Trial XIV: The War Room of Ideation",
    location: "The Council Chamber",
    dmNarrative: "The faction leaders sit around a glowing holographic war table, fiercely debating the guild's long-term expansion doctrine. Voices rise as clashing priorities collide.",
    reasoningTrace: {
      dichotomy: "E_VS_I",
      dichotomyLabel: "Extraversion (E) vs Introversion (I)",
      dimensionTitle: "Cognitive Processing: External Real-Time Verbalization vs Internal Asynchronous Synthesis",
      step1_situation: "Generating and validating novel ideas under synchronous group dynamics.",
      step2_internalMonologue: "Type E: 'Speaking my thoughts helps me discover what I actually think.' Type I: 'I need to process all variables internally before uttering an unformed idea.'",
      optionA_reasoning: "Leverages collective group synergy, spontaneous associations, and rapid feedback loops.",
      optionB_reasoning: "Protects against groupthink through rigorous internal critique, producing high-signal written memos.",
      cognitiveTradeoff: "Verbal real-time ideation creates rapid momentum; asynchronous synthesis delivers unmatched logical depth.",
      knowMeDimensionInsight: "KnowMe Insight: The most effective modern organizations pair live verbal brainstorming (E) with asynchronous written RFC memos (I)."
    },
    npc: {
      name: "Commander Theresa",
      title: "Vanguard Strategist"
    },
    relicReward: {
      name: "Scroll of Eloquent Conviction",
      category: "Scroll",
      bonus: "+2 Articulation / +1 Depth",
      description: "Imbues words with unshakeable authority whether spoken or penned."
    },
    suggestedActions: [
      "Address the grand hall with spontaneous vigor",
      "Draft an in-depth strategic treatise privately",
      "Roll D20 for rhetorical charisma"
    ]
  },
  {
    id: "s15",
    scenario: "At an industry conference with 500 attendees, your most energizing strategy is:",
    optionA: { label: "Work the floor, meet dozens of new people, and collect wide network connections.", weights: { E: 2, T: 1 } },
    optionB: { label: "Find 1 or 2 remarkable practitioners and have deep, memorable 1-on-1 conversations.", weights: { I: 2, F: 1 } },
    contextTag: "Networking & Relationships",
    questTitle: "Trial XV: The Grand Conclave of Realms",
    location: "The Celestial Gala",
    dmNarrative: "Hundreds of dignitaries, guildmasters, and tech pioneers mingle under sparkling crystal chandeliers. The hall buzzes with alliances, deals, and secret conversations.",
    reasoningTrace: {
      dichotomy: "E_VS_I",
      dichotomyLabel: "Extraversion (E) vs Introversion (I)",
      dimensionTitle: "Relationship Formation: Wide Network Topology vs High-Depth Dyads",
      step1_situation: "Navigating high-density social ecosystems to build professional leverage and meaningful relationships.",
      step2_internalMonologue: "Type E: 'More connections mean more serendipitous doors and surface area for luck.' Type I: 'Shallow surface chat drains me; one profound human bond is worth a hundred business cards.'",
      optionA_reasoning: "Maximizes serendipity, social surface area, and broad ecosystem awareness.",
      optionB_reasoning: "Builds deep trust, intellectual resonance, and long-term enduring alliances.",
      cognitiveTradeoff: "Broad networking expands opportunity flow; deep relationships create high-trust career champions.",
      knowMeDimensionInsight: "KnowMe Insight: Introverts build powerhouse careers by turning 1-on-1 intellectual depth into loyal sponsorship networks."
    },
    npc: {
      name: "Ambassador Vivienne",
      title: "Emissary of the High Realms"
    },
    relicReward: {
      name: "Ring of Resonant Rapport",
      category: "Ring",
      bonus: "+2 Alliance Building / +1 Depth",
      description: "Forges enduring bonds whether cast broadly or concentrated in profound dialogue."
    },
    suggestedActions: [
      "Circulate across diverse influential factions",
      "Engage one visionary in an intimate deep dive",
      "Roll D20 for social magnetism"
    ]
  },
  {
    id: "s16",
    scenario: "Your ideal daily work habitat that sustains your highest creative output is:",
    optionA: { label: "A collaborative, bustling office or interactive open workspace with high ambient energy.", weights: { E: 2, S: 1 } },
    optionB: { label: "A quiet, private sanctuary with noise-cancelling headphones and zero interruptions.", weights: { I: 2, N: 1 } },
    contextTag: "Workplace Habitat",
    questTitle: "Trial XVI: The Sanctuary of Creation",
    location: "The Great Guildhall",
    dmNarrative: "You are granted the keys to your personal workspace within the Grand Order. You can place your desk in the central bustling forum or in a high tower overlooking quiet forests.",
    reasoningTrace: {
      dichotomy: "E_VS_I",
      dichotomyLabel: "Extraversion (E) vs Introversion (I)",
      dimensionTitle: "Environmental Sensory Fit: Ambient Social Buzz vs Deep Work Isolation",
      step1_situation: "Designing the physical and digital environment that optimizes sustained cognitive performance.",
      step2_internalMonologue: "Type E: 'Silence makes me feel isolated; ambient bustle keeps my energy alert.' Type I: 'Every tap on the shoulder destroys a 45-minute mental palace construction.'",
      optionA_reasoning: "Thrives on rapid micro-interactions, osmotic knowledge transfer, and collective team buzz.",
      optionB_reasoning: "Protects deep focus state, long uninterrupted flow blocks, and cognitive architecture integrity.",
      cognitiveTradeoff: "Interactive environments maximize spontaneous collaboration; quiet sanctuaries maximize deep analytical and creative breakthroughs.",
      knowMeDimensionInsight: "KnowMe Insight: Setting clear environmental boundaries is the single most effective way to eliminate career burnout."
    },
    npc: {
      name: "Steward Corin",
      title: "Keeper of the Quarters"
    },
    relicReward: {
      name: "Cloak of Harmonic Focus",
      category: "Cloak",
      bonus: "+2 Deep Work / +1 Environmental Mastery",
      description: "Shields the mind from distraction while amplifying creative stamina."
    },
    suggestedActions: [
      "Claim a lively station in the central commons",
      "Ascend to the isolated high observatory",
      "Roll D20 for focus optimization"
    ]
  }
];
