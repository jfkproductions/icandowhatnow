import { PersonalityTypeInfo } from '../types';

export const PERSONALITY_PROFILES: Record<string, PersonalityTypeInfo> = {
  INTJ: {
    code: "INTJ",
    name: "The Mastermind Strategist",
    title: "Strategic Systems Architect",
    archetype: "The Architect",
    tagline: "Turns complex chaos into elegant, long-range systems.",
    description: "You have a relentless drive to understand the fundamental mechanics of how things work and design better systems.",
    coreSuperpower: "High-leverage foresight and deep strategic synthesis.",
    blindspot: "Impatience with inefficient bureaucracy or emotional hesitation.",
    workStyle: "Autonomous, deep focus blocks, asynchronous communication.",
    idealEnvironment: "High autonomy, analytical autonomy, solving multi-year problems.",
    traits: {
      energy: { label: "Introverted Focus", percent: 85 },
      mind: { label: "Intuitive Vision", percent: 90 },
      nature: { label: "Logical Decisioning", percent: 88 },
      tactics: { label: "Structured Planning", percent: 82 }
    }
  },
  INTP: {
    code: "INTP",
    name: "The Philosophical Thinker",
    title: "Innovative Problem Solver",
    archetype: "The Logician",
    tagline: "Dissects first principles to pioneer novel breakthroughs.",
    description: "You thrive when unraveling intricate puzzles, deconstructing theories, and inventing unconventional technical or conceptual solutions.",
    coreSuperpower: "First-principles deduction and rapid pattern decoding.",
    blindspot: "Over-optimizing theory without finalizing routine execution.",
    workStyle: "Exploratory, lab-like freedom, flexible deliverables.",
    idealEnvironment: "R&D labs, open architecture exploration, zero micro-management.",
    traits: {
      energy: { label: "Quiet Contemplation", percent: 80 },
      mind: { label: "Abstract Systems", percent: 92 },
      nature: { label: "Objective Analysis", percent: 90 },
      tactics: { label: "Fluid Adaptation", percent: 86 }
    }
  },
  ENTJ: {
    code: "ENTJ",
    name: "The Decisive Commander",
    title: "Executive Venture Builder",
    archetype: "The Commander",
    tagline: "Mobilizes talent and capital to turn ambitious visions into reality.",
    description: "A natural leader who sees bottlenecks as invitations to streamline, scale operations, and drive impactful results.",
    coreSuperpower: "Ruthless clarity, operational momentum, and strategic ambition.",
    blindspot: "Can steamroll nuanced feelings in pursuit of speed.",
    workStyle: "Fast-paced, metric-oriented, high accountability.",
    idealEnvironment: "High-growth startups, executive leadership, turnaround situations.",
    traits: {
      energy: { label: "Dynamic Outgoing", percent: 88 },
      mind: { label: "Strategic Foresight", percent: 85 },
      nature: { label: "Direct Rationality", percent: 92 },
      tactics: { label: "Decisive Execution", percent: 90 }
    }
  },
  ENTP: {
    code: "ENTP",
    name: "The Inventive Catalyst",
    title: "Venture Innovator",
    archetype: "The Debater",
    tagline: "Challenges stale orthodoxies to spark next-generation ideas.",
    description: "You thrive on the frontier of what's possible, connecting disparate concepts and brainstorming bold new business models.",
    coreSuperpower: "Quick-witted ideation and lateral connection making.",
    blindspot: "Starting 10 brilliant prototypes before finishing the first.",
    workStyle: "High energy, sprint-based, collaborative whiteboarding.",
    idealEnvironment: "Incubators, zero-to-one product innovation, consulting.",
    traits: {
      energy: { label: "Magnetic Energy", percent: 84 },
      mind: { label: "Expansive Vision", percent: 90 },
      nature: { label: "Stress-Testing Logic", percent: 82 },
      tactics: { label: "Agile Pivoting", percent: 88 }
    }
  },
  INFJ: {
    code: "INFJ",
    name: "The Insightful Guide",
    title: "Human Potential Catalyst",
    archetype: "The Advocate",
    tagline: "Bridges deep empathy with structured purpose to uplift humanity.",
    description: "Quietly visionary, you possess a rare sixth sense for human psychology paired with the commitment to make a lasting ethical difference.",
    coreSuperpower: "Profound human insight and purpose-driven perseverance.",
    blindspot: "Risk of burnout from absorbing other people's emotional baggage.",
    workStyle: "Quiet reflection, 1-on-1 mentorship, deliberate mission focus.",
    idealEnvironment: "Mission-aligned non-profits, ethical tech, transformative coaching.",
    traits: {
      energy: { label: "Reflective Depth", percent: 82 },
      mind: { label: "Holistic Intuition", percent: 88 },
      nature: { label: "Value Alignment", percent: 86 },
      tactics: { label: "Purposeful Organization", percent: 80 }
    }
  },
  INFP: {
    code: "INFP",
    name: "The Authentic Idealist",
    title: "Creative Storyteller & Ethicist",
    archetype: "The Mediator",
    tagline: "Infuses soul, creativity, and authenticity into everything.",
    description: "Guided by deep internal values, you express your world through writing, design, and championing the dignity of every individual.",
    coreSuperpower: "Empathetic resonance and authentic creative expression.",
    blindspot: "Struggling to confront harsh transactional corporate politics.",
    workStyle: "Self-paced, values-centric, expressive freedom.",
    idealEnvironment: "Creative studios, social causes, human-centered product teams.",
    traits: {
      energy: { label: "Internal Richness", percent: 85 },
      mind: { label: "Poetic Vision", percent: 86 },
      nature: { label: "Core Integrity", percent: 90 },
      tactics: { label: "Open-Ended Flow", percent: 88 }
    }
  },
  ENFJ: {
    code: "ENFJ",
    name: "The Inspirational Mentor",
    title: "Community Growth Leader",
    archetype: "The Protagonist",
    tagline: "Unlocks the greatness in individuals and unites communities.",
    description: "Charismatic and deeply caring, you bring out the best in people, fostering collaboration and aligning groups around a shared dream.",
    coreSuperpower: "Elevating human morale and orchestrating team harmony.",
    blindspot: "Over-extending yourself by saying yes to everyone's needs.",
    workStyle: "Collaborative, workshop facilitation, inspiring presentations.",
    idealEnvironment: "People operations, leadership development, educational innovation.",
    traits: {
      energy: { label: "Radiant Connection", percent: 88 },
      mind: { label: "Empathetic Foresight", percent: 82 },
      nature: { label: "Heart-Centered Deciding", percent: 85 },
      tactics: { label: "Structured Support", percent: 84 }
    }
  },
  ENFP: {
    code: "ENFP",
    name: "The Vibrant Explorer",
    title: "Creative Spark & Brand Champion",
    archetype: "The Campaigner",
    tagline: "Infuses contagious enthusiasm into novel ideas and human stories.",
    description: "A free-spirited connector who sees life as a tapestry of possibilities, constantly discovering new passions and inspiring others.",
    coreSuperpower: "Unstoppable enthusiasm and bridging diverse groups.",
    blindspot: "Difficulty with repetitive, detail-heavy administrative chores.",
    workStyle: "Dynamic, storytelling-driven, community-facing.",
    idealEnvironment: "Marketing, multimedia storytelling, early community building.",
    traits: {
      energy: { label: "Infectious Warmth", percent: 90 },
      mind: { label: "Boundless Curiosity", percent: 88 },
      nature: { label: "Values & Passion", percent: 84 },
      tactics: { label: "Spontaneous Action", percent: 89 }
    }
  },
  ISTJ: {
    code: "ISTJ",
    name: "The Reliable Anchor",
    title: "Operational Integrity Expert",
    archetype: "The Logistician",
    tagline: "Builds unshakeable foundations through discipline and precision.",
    description: "Pragmatic, thorough, and principled. You are the bedrock of any successful organization, ensuring promises are delivered with zero defect.",
    coreSuperpower: "Methodical execution, rock-solid consistency, and precision.",
    blindspot: "Resistance to unproven, chaotic changes without empirical data.",
    workStyle: "Orderly, clear processes, measurable milestones.",
    idealEnvironment: "Financial governance, infrastructure reliability, data systems.",
    traits: {
      energy: { label: "Grounded Independence", percent: 82 },
      mind: { label: "Factual Precision", percent: 90 },
      nature: { label: "Objective Fairness", percent: 88 },
      tactics: { label: "Meticulous Protocol", percent: 94 }
    }
  },
  ISFJ: {
    code: "ISFJ",
    name: "The Dedicated Guardian",
    title: "Human Support Specialist",
    archetype: "The Defender",
    tagline: "Protects team stability with quiet devotion and practical care.",
    description: "Warm-hearted and meticulous, you notice the small details that make a huge difference to customer experience and team well-being.",
    coreSuperpower: "Attentive reliability and nurturing operational care.",
    blindspot: "Reluctance to advocate for your own credit and promotions.",
    workStyle: "Supportive, organized, detail-focused, reliable.",
    idealEnvironment: "Healthcare, education, customer success, dependable institutions.",
    traits: {
      energy: { label: "Gentle Presence", percent: 80 },
      mind: { label: "Practical Detail", percent: 88 },
      nature: { label: "Empathetic Loyalty", percent: 86 },
      tactics: { label: "Orderly Care", percent: 90 }
    }
  },
  ESTJ: {
    code: "ESTJ",
    name: "The Operational Director",
    title: "Process & Scale Optimizer",
    archetype: "The Executive",
    tagline: "Brings order to chaos with undeniable efficiency and momentum.",
    description: "A consummate project leader who knows how to structure workflows, enforce quality benchmarks, and get things done on time and under budget.",
    coreSuperpower: "Operational rigor, pragmatic leadership, and decisive action.",
    blindspot: "Can be overly rigid when unconventional solutions emerge.",
    workStyle: "Direct, structured, milestone-driven, clear hierarchy.",
    idealEnvironment: "Operations management, supply chain, regulatory leadership.",
    traits: {
      energy: { label: "Action-Oriented", percent: 86 },
      mind: { label: "Concrete Realism", percent: 88 },
      nature: { label: "Logical Fairness", percent: 90 },
      tactics: { label: "Systematic Rule", percent: 92 }
    }
  },
  ESFJ: {
    code: "ESFJ",
    name: "The Harmonious Facilitator",
    title: "People & Culture Champion",
    archetype: "The Consul",
    tagline: "Builds tight-knit communities where everyone feels supported.",
    description: "Highly social and conscientious, you thrive on creating hospitable environments, organizing memorable events, and fostering team morale.",
    coreSuperpower: "Interpersonal warmth and logistical hospitality.",
    blindspot: "Taking interpersonal conflict personally.",
    workStyle: "High-touch, relationship-focused, organized.",
    idealEnvironment: "People operations, hospitality, community events, healthcare.",
    traits: {
      energy: { label: "Welcoming Warmth", percent: 90 },
      mind: { label: "Practical Realism", percent: 84 },
      nature: { label: "Harmonious Care", percent: 88 },
      tactics: { label: "Structured Coordination", percent: 86 }
    }
  },
  ISTP: {
    code: "ISTP",
    name: "The Master Craftsman",
    title: "Technical Troubleshooter",
    archetype: "The Virtuoso",
    tagline: "Diagnoses real-world mechanics and fixes what is broken.",
    description: "Calm under pressure, you excel at tearing things apart, understanding physical and software mechanics, and engineering practical fixes.",
    coreSuperpower: "Tactical troubleshooting and emergency composure.",
    blindspot: "Impatience with overly theoretical or touchy-feely meetings.",
    workStyle: "Hands-on, autonomous, problem-driven.",
    idealEnvironment: "Cybersecurity forensics, emergency response, engineering, trades.",
    traits: {
      energy: { label: "Quiet Autonomy", percent: 84 },
      mind: { label: "Practical Mechanics", percent: 86 },
      nature: { label: "Rational Precision", percent: 90 },
      tactics: { label: "Adaptive Agility", percent: 88 }
    }
  },
  ISFP: {
    code: "ISFP",
    name: "The Expressive Artisan",
    title: "Visual Designer & Experience Creator",
    archetype: "The Adventurer",
    tagline: "Translates lived aesthetics into moving, tactile experiences.",
    description: "Sensory-aware and deeply authentic, you transform everyday spaces, interfaces, and products into visually pleasing works of art.",
    coreSuperpower: "Refined aesthetic eye and mindful presence.",
    blindspot: "Struggling with aggressive sales pitches or strict micromanagement.",
    workStyle: "Visual, experimental, self-guided.",
    idealEnvironment: "UI/UX design, culinary arts, video production, green architecture.",
    traits: {
      energy: { label: "Quiet Sensitivity", percent: 82 },
      mind: { label: "Sensory Immersion", percent: 86 },
      nature: { label: "Personal Harmony", percent: 88 },
      tactics: { label: "Spontaneous Craft", percent: 86 }
    }
  },
  ESTP: {
    code: "ESTP",
    name: "The High-Stakes Dealmaker",
    title: "Growth Catalyst & Negotiator",
    archetype: "The Entrepreneur",
    tagline: "Seizes fast-moving market opportunities with fearless charisma.",
    description: "Living on the edge of action, you excel in dynamic environments where rapid reading of rooms, negotiation, and quick pivots create huge wins.",
    coreSuperpower: "Real-time persuasion and crisis agility.",
    blindspot: "Boredom with long-term theoretical planning and repetitive routine.",
    workStyle: "High adrenaline, live pitching, on-the-ground execution.",
    idealEnvironment: "Venture sales, real estate development, crisis PR, trading.",
    traits: {
      energy: { label: "Dynamic Presence", percent: 92 },
      mind: { label: "Tactical Awareness", percent: 88 },
      nature: { label: "Pragmatic Directness", percent: 86 },
      tactics: { label: "Opportunistic Speed", percent: 90 }
    }
  },
  ESFP: {
    code: "ESFP",
    name: "The Charismatic Performer",
    title: "Experience Creator & Brand Host",
    archetype: "The Entertainer",
    tagline: "Lights up the room and makes work engaging, fun, and memorable.",
    description: "Generous, spontaneous, and vivacious. You possess an undeniable talent for captivating an audience, storytelling, and building memorable moments.",
    coreSuperpower: "Magnetic audience engagement and situational humor.",
    blindspot: "Neglecting dry administrative paperwork and long-term savings plans.",
    workStyle: "Social, interactive, expressive, event-driven.",
    idealEnvironment: "Entertainment media, public relations, experiential marketing.",
    traits: {
      energy: { label: "Electric Charm", percent: 94 },
      mind: { label: "Vivid Sensory", percent: 84 },
      nature: { label: "Compassionate Warmth", percent: 86 },
      tactics: { label: "Playful Freedom", percent: 90 }
    }
  }
};
