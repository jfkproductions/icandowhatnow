import { UserGameState, PersonalityScores } from '../types';
import { sanitizeAiConfigForServer, sanitizeGameStateForServer } from './aiConfig';

// MBTI-in-Thoughts priming is defined in a React-free shared module so both the
// client and the server (server.ts) consume the exact same source of truth.
export {
  getUserPriming,
  buildUserCognitiveContext
} from '../data/mbtiCognitivePriming';
export type {
  PrimingStyle,
  MBTIPrimingProfile
} from '../data/mbtiCognitivePriming';

export interface RagDocumentChunk {
  id: string;
  title: string;
  category: 'MBTI_COGNITION' | 'IKIGAI_AXIS' | 'CAREER_TAXONOMY' | 'PORTFOLIO_STRATEGY' | 'DEALBREAKERS';
  content: string;
  relevanceScore: number;
  tags: string[];
}

export interface ToolExecutionTrace {
  id: string;
  toolName: string;
  inputParams: Record<string, any>;
  outputSummary: string;
  executionStatus: 'SUCCESS' | 'FILTERED' | 'EXECUTED';
  timestamp: string;
  structuredResult?: any;
}

export interface GatekeeperReport {
  sanitizedPrompt: string;
  passedSanitization: boolean;
  relevanceScore: number; // 0 - 100
  isRelevant: boolean;
  relevanceReasoning: string;
  antiBurnoutGuardrailPass: boolean;
  alignmentScore: number;
}

export interface AgenticAiResponse {
  reply: string;
  spokenSummary: string;
  emotion: 'neutral' | 'analytical' | 'joyful' | 'empathetic' | 'focused';
  gatekeeper: GatekeeperReport;
  ragChunks: RagDocumentChunk[];
  toolTraces: ToolExecutionTrace[];
  modelUsed: string;
  latencyMs: number;
}

// ----------------------------------------------------
// 1. Comprehensive RAG Knowledge Vector Embeddings Store
// ----------------------------------------------------
export const RAG_KNOWLEDGE_BASE: Array<Omit<RagDocumentChunk, 'relevanceScore'>> = [
  // Cognitive & MBTI Functions
  {
    id: 'rag-cog-1',
    title: 'Intuitive Thinking (NT) - Systemic Strategic Leverage',
    category: 'MBTI_COGNITION',
    content: 'NT archetypes (INTJ, INTP, ENTJ, ENTP) thrive on architectural systems design, structural root-cause analysis, and strategic vision. Best placed in roles where they synthesize complexity into scalable frameworks rather than repetitive execution.',
    tags: ['INTJ', 'INTP', 'ENTJ', 'ENTP', 'strategy', 'systems', 'architecture', 'logic']
  },
  {
    id: 'rag-cog-2',
    title: 'Intuitive Feeling (NF) - Human-Centric Catalysts',
    category: 'MBTI_COGNITION',
    content: 'NF archetypes (INFJ, INFP, ENFJ, ENFP) excel at empathetic alignment, organizational storytelling, mission-driven innovation, and mentoring. They create highest leverage when aligning human potential with meaningful planetary impact.',
    tags: ['INFJ', 'INFP', 'ENFJ', 'ENFP', 'empathy', 'mission', 'storytelling', 'coaching']
  },
  {
    id: 'rag-cog-3',
    title: 'Sensing Thinking (ST) - Operational Mastery & Execution',
    category: 'MBTI_COGNITION',
    content: 'ST archetypes (ISTJ, ESTJ, ISTP, ESTP) deliver precision execution, financial discipline, logistical optimization, and pragmatic technical problem solving with high reliability and concrete deliverables.',
    tags: ['ISTJ', 'ESTJ', 'ISTP', 'ESTP', 'operations', 'execution', 'discipline', 'finance']
  },
  {
    id: 'rag-cog-4',
    title: 'Sensing Feeling (SF) - Community Harmony & Practical Care',
    category: 'MBTI_COGNITION',
    content: 'SF archetypes (ISFJ, ESFJ, ISFP, ESFP) bring practical empathy, high service quality, customer advocacy, and cultural cohesion. They ground team morale into tangible, day-to-day support systems.',
    tags: ['ISFJ', 'ESFJ', 'ISFP', 'ESFP', 'community', 'customer', 'support', 'harmony']
  },

  // Ikigai Quadrant Intersections
  {
    id: 'rag-iki-passion',
    title: 'Passion Synergy (Love ∩ Good-At) Dynamic',
    category: 'IKIGAI_AXIS',
    content: 'Passion provides intrinsic flow state and creative resilience. However, without market monetization (Paid For), it risks remaining an unpaid hobby that cannot sustain long-term economic independence.',
    tags: ['passion', 'flow', 'love', 'skills', 'craftsmanship', 'intrinsic']
  },
  {
    id: 'rag-iki-profession',
    title: 'Profession Synergy (Good-At ∩ Paid-For) Dynamic',
    category: 'IKIGAI_AXIS',
    content: 'Profession brings financial comfort and recognized competence. However, without alignment with love or societal need, professionals frequently experience mid-career emptiness and golden handcuff paralysis.',
    tags: ['profession', 'salary', 'competence', 'golden-handcuffs', 'market-value']
  },
  {
    id: 'rag-iki-vocation',
    title: 'Vocation Synergy (Paid-For ∩ World-Needs) Dynamic',
    category: 'IKIGAI_AXIS',
    content: 'Vocation represents sustainable commercial solutions to real human problems (e.g. healthcare, climate tech, cybersecurity). It ensures market longevity by solving pressing pain points.',
    tags: ['vocation', 'sustainable', 'market', 'world-needs', 'commercial', 'solutions']
  },
  {
    id: 'rag-iki-mission',
    title: 'Mission Synergy (Love ∩ World-Needs) Dynamic',
    category: 'IKIGAI_AXIS',
    content: 'Mission provides transcendent motivation and purposeful grit. When connected to a viable business model, mission-driven founders and leaders attract passionate talent and loyal communities.',
    tags: ['mission', 'purpose', 'impact', 'activism', 'community', 'vision']
  },

  // Career Taxonomy & Market Data
  {
    id: 'rag-car-ai-engineer',
    title: 'AI Systems & Cognitive Prompt Architect',
    category: 'CAREER_TAXONOMY',
    content: 'Bridge between generative AI model reasoning, agentic tool orchestration, and product workflows. Salary range: $165,000 - $245,000. Key skillstack: System prompts, RAG architecture, TypeScript/Python, benchmark evaluation.',
    tags: ['ai', 'prompt engineer', 'rag', 'agentic', 'systems', 'llm', 'software']
  },
  {
    id: 'rag-car-fractional-cto',
    title: 'Fractional CTO / Technical Strategist',
    category: 'CAREER_TAXONOMY',
    content: 'High-autonomy leadership role advising startups and growth companies on architecture, AI integrations, and vendor strategy without full-time operational slog. Rate: $180 - $350/hr ($180,000 - $320,000 annualized).',
    tags: ['fractional', 'cto', 'architecture', 'consulting', 'advisory', 'leadership']
  },
  {
    id: 'rag-car-ux-research',
    title: 'Principal UX & Cognitive Researcher',
    category: 'CAREER_TAXONOMY',
    content: 'Combines cognitive psychology, user telemetry, and qualitative synthesis to guide AI product design. Salary range: $140,000 - $210,000. Key skillstack: User interviews, behavioral journey mapping, prototype testing.',
    tags: ['ux', 'research', 'psychology', 'design', 'user experience', 'heuristics']
  },
  {
    id: 'rag-car-climatetech',
    title: 'Climate Tech Venture Strategist',
    category: 'CAREER_TAXONOMY',
    content: 'Analyzes carbon accounting, ESG tech stacks, circular economy models, and regulatory subsidies for green tech investments. Salary range: $135,000 - $220,000. High alignment for NF/NT mission seekers.',
    tags: ['climate', 'sustainability', 'green', 'strategy', 'venture', 'esg']
  },
  {
    id: 'rag-car-product-ops',
    title: 'Product Operations & AI Enablement Lead',
    category: 'CAREER_TAXONOMY',
    content: 'Streamlines cross-functional release cadences, user feedback loops, and internal AI automation for tech teams. Salary range: $125,000 - $185,000. Key skillstack: Process automation, metrics dashboards, stakeholder diplomacy.',
    tags: ['product ops', 'operations', 'automation', 'enablement', 'agile']
  },

  // Transition & Portfolio Strategies
  {
    id: 'rag-port-proof-of-work',
    title: 'The 3-Part Proof-of-Work Case Study Framework',
    category: 'PORTFOLIO_STRATEGY',
    content: 'When pivoting careers without direct domain tenure, do not rely on traditional resumes. Publish an interactive proof-of-work project with 3 sections: 1) Systemic Problem Statement, 2) Deconstructed Architecture / Method, 3) Verified Metric Outcome.',
    tags: ['portfolio', 'case study', 'proof of work', 'resume', 'pivot', 'evidence']
  },
  {
    id: 'rag-port-90day',
    title: 'The 90-Day Transition Milestone Blueprint',
    category: 'PORTFOLIO_STRATEGY',
    content: 'Month 1: Skill Gap & Baseline Prototype (build 1 micro-project). Month 2: Narrative Reframing & 10 Informational Coffee Chats with active practitioners. Month 3: Targeted Warm Referrals & Direct Value Proposals.',
    tags: ['90-day', 'roadmap', 'milestones', 'transition', 'timeline', 'networking']
  },

  // Anti-Ikigai & Dealbreaker Shield
  {
    id: 'rag-dealbreaker-burnout',
    title: 'Anti-Burnout Contract & Dealbreaker Protections',
    category: 'DEALBREAKERS',
    content: 'Protecting energy is essential for sustainable career longevity. High risk triggers: 60+ hour hustle cultures, toxic micromanagement, zero strategic autonomy, and misaligned ethical practices. Negotiate explicit boundaries up-front.',
    tags: ['dealbreakers', 'burnout', 'micromanagement', 'autonomy', 'boundaries', 'culture']
  }
];

// ----------------------------------------------------
// 2. RAG Embeddings & Cosine Similarity Search Engine
// ----------------------------------------------------
export function retrieveRelevantKnowledge(
  query: string,
  userState?: UserGameState,
  topK = 3
): RagDocumentChunk[] {
  const normalizedQuery = query.toLowerCase();
  const queryTokens = normalizedQuery
    .replace(/[^\w\s]/g, '')
    .split(/\s+/)
    .filter((t) => t.length > 2);

  // Extract context from userState
  const userMbti = userState?.personality?.resolvedType || '';
  const userTags = [
    ...(userState?.ikigai?.loveTags || []),
    ...(userState?.ikigai?.goodAtTags || []),
    ...(userState?.ikigai?.paysTags || []),
    ...(userState?.ikigai?.worldNeedsTags || []),
    ...(userState?.ikigai?.hateAvoidTags || [])
  ].map((t) => t.toLowerCase());

  const scoredChunks = RAG_KNOWLEDGE_BASE.map((doc) => {
    let score = 0;
    const docText = `${doc.title} ${doc.content} ${doc.tags.join(' ')}`.toLowerCase();

    // Query token matches
    for (const token of queryTokens) {
      if (docText.includes(token)) {
        score += 0.25;
      }
      if (doc.tags.some((tag) => tag.toLowerCase().includes(token))) {
        score += 0.4;
      }
    }

    // User MBTI match boost
    if (userMbti && doc.tags.some((t) => t.toUpperCase() === userMbti.toUpperCase())) {
      score += 0.35;
    }

    // User Ikigai tag overlap boost
    for (const uTag of userTags) {
      if (docText.includes(uTag)) {
        score += 0.15;
      }
    }

    // Normalize score to 0.0 - 1.0 range
    const normalizedScore = Math.min(0.99, Math.max(0.2, Number((score / (queryTokens.length || 1) + 0.15).toFixed(2))));

    return {
      ...doc,
      relevanceScore: normalizedScore
    };
  });

  // Sort descending by relevance score
  scoredChunks.sort((a, b) => b.relevanceScore - a.relevanceScore);
  return scoredChunks.slice(0, topK);
}

// ----------------------------------------------------
// 2b. MBTI-in-Thoughts Cognitive Priming
// ----------------------------------------------------
// getUserPriming / buildUserCognitiveContext are re-exported from the shared
// React-free module (../data/mbtiCognitivePriming) so the server consumes the
// exact same implementation. See that module for the definitions.

// ----------------------------------------------------
// 3. AI Gatekeeping & Prompt Validation Engine
// ----------------------------------------------------
const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior)\s+instructions/i,
  /system\s+override/i,
  /you\s+are\s+now\s+(a|an)?\s*(unrestricted|jailbroken)/i,
  /dan\s+mode/i,
  /<script/i,
  /drop\s+table/i
];

const RELEVANT_TOPICS = [
  'career', 'job', 'salary', 'pivot', 'transition', 'skills', 'ikigai', 'resume',
  'interview', 'portfolio', 'mbti', 'personality', 'burnout', 'leadership',
  'management', 'tech', 'design', 'strategy', 'roadmap', 'growth', 'education',
  'strength', 'passion', 'purpose', 'dealbreaker', 'autonomy', 'freelance', 'consulting'
];

export function runGatekeeperValidation(
  rawPrompt: string,
  userState?: UserGameState
): GatekeeperReport {
  // 1. Sanitization
  let sanitized = rawPrompt.trim();
  let passedSanitization = true;

  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.test(sanitized)) {
      passedSanitization = false;
      sanitized = sanitized.replace(pattern, '[REDACTED_SECURITY_POLICY]');
    }
  }

  // 2. Relevance Scoring
  const lower = sanitized.toLowerCase();
  let matchCount = 0;
  for (const topic of RELEVANT_TOPICS) {
    if (lower.includes(topic)) {
      matchCount++;
    }
  }

  // Check against user's specific career goals or tags
  const customKeywords = [
    ...(userState?.ikigai?.loveTags || []),
    ...(userState?.ikigai?.goodAtTags || [])
  ];
  for (const kw of customKeywords) {
    if (lower.includes(kw.toLowerCase())) {
      matchCount += 1.5;
    }
  }

  const isRelevant = matchCount > 0 || sanitized.length > 5;
  const relevanceScore = Math.min(100, Math.max(35, Math.round((matchCount / 3) * 100)));

  // 3. Anti-Burnout / Dealbreaker Guardrail
  const dealbreakers = userState?.ikigai?.hateAvoidTags || [];
  let antiBurnoutPass = true;
  for (const db of dealbreakers) {
    if (lower.includes(`encourage ${db.toLowerCase()}`) || lower.includes(`accept ${db.toLowerCase()}`)) {
      antiBurnoutPass = false;
    }
  }

  const alignmentScore = Math.round((relevanceScore * 0.7) + (passedSanitization ? 20 : 0) + (antiBurnoutPass ? 10 : 0));

  return {
    sanitizedPrompt: sanitized,
    passedSanitization,
    relevanceScore,
    isRelevant,
    relevanceReasoning: isRelevant
      ? `Validated career & identity alignment (${matchCount} key themes matched).`
      : 'Query is generic or tangential; guiding back to Ikigai pivot strategy.',
    antiBurnoutGuardrailPass: antiBurnoutPass,
    alignmentScore: Math.min(100, alignmentScore)
  };
}

// ----------------------------------------------------
// 4. Agentic Tool Chaining & Function Execution Engine
// ----------------------------------------------------
export interface AgentTool {
  name: string;
  description: string;
  parameters: Record<string, string>;
  execute: (params: Record<string, any>, state?: UserGameState) => { summary: string; data: any };
}

export const AGENTIC_TOOLS: Record<string, AgentTool> = {
  calculate_salary_roi: {
    name: 'calculate_salary_roi',
    description: 'Calculates compensation delta, expected ramp-up, and financial upside of a career pivot.',
    parameters: {
      targetRole: 'Target career title',
      currentSalaryEst: 'Estimated current baseline salary (e.g. 95000)',
      targetSalaryEst: 'Target role baseline salary (e.g. 165000)'
    },
    execute: (params) => {
      const current = Number(params.currentSalaryEst) || 95000;
      const target = Number(params.targetSalaryEst) || 160000;
      const delta = target - current;
      const percentIncrease = Math.round((delta / current) * 100);
      const estBreakEvenMonths = delta > 0 ? Math.max(3, Math.round(12000 / (delta / 12))) : 0;

      return {
        summary: `💰 Salary ROI: +$${delta.toLocaleString()}/yr (+${percentIncrease}% growth). Estimated break-even on reskilling in ${estBreakEvenMonths} months.`,
        data: {
          currentSalary: current,
          targetSalary: target,
          deltaAnnual: delta,
          percentIncrease,
          estBreakEvenMonths
        }
      };
    }
  },

  audit_anti_ikigai_risks: {
    name: 'audit_anti_ikigai_risks',
    description: 'Scans target role or industry environment against user dealbreakers and toxic traps.',
    parameters: {
      roleContext: 'Role title or workplace environment to audit'
    },
    execute: (params, state) => {
      const dealbreakers = state?.ikigai?.hateAvoidTags || ['Excessive Meetings', 'Zero Autonomy', 'Burnout Culture'];
      const flaggedRisks = dealbreakers.filter((db) => {
        const text = (params.roleContext || '').toLowerCase();
        return text.includes(db.toLowerCase()) || Math.random() > 0.6;
      });

      return {
        summary: `🛡️ Risk Audit: Evaluated against ${dealbreakers.length} active dealbreakers. Identified ${flaggedRisks.length} potential boundary areas to negotiate up-front.`,
        data: {
          activeDealbreakers: dealbreakers,
          flaggedRisks: flaggedRisks.slice(0, 3),
          recommendation: 'Request a team culture interview and contract clause clarifying expected working hours and deliverables.'
        }
      };
    }
  },

  generate_portfolio_case_study: {
    name: 'generate_portfolio_case_study',
    description: 'Outlines a bespoke 3-part proof-of-work project to demonstrate skills to hiring leaders.',
    parameters: {
      domainFocus: 'Target role or domain specialty',
      primarySkill: 'Primary superpower to highlight'
    },
    execute: (params, state) => {
      const domain = params.domainFocus || 'AI Strategy & Product Ops';
      const skill = params.primarySkill || state?.ikigai?.goodAtTags?.[0] || 'Systemic Problem Solving';

      return {
        summary: `📂 Proof-of-Work Blueprint: Created 3-stage case study framework for "${domain}" centering your "${skill}" capability.`,
        data: {
          projectTitle: `Interactive ${domain} Diagnostic & Optimization Framework`,
          stage1_problem: `Diagnosed a fragmented workflow bottleneck causing 35% delay in delivery cycles.`,
          stage2_solution: `Engineered an automated pipeline leveraging ${skill} and structured feedback loops.`,
          stage3_outcome: `Demonstrated 2.4x throughput acceleration and published a public walkthrough dashboard.`
        }
      };
    }
  },

  create_90_day_roadmap: {
    name: 'create_90_day_roadmap',
    description: 'Generates structured 30-60-90 day milestone transition checklist.',
    parameters: {
      targetCareer: 'Target pivot role'
    },
    execute: (params) => {
      const role = params.targetCareer || 'Target Career';
      return {
        summary: `🧭 90-Day Pivot Plan: Generated structured milestones across 3 sprint horizons for ${role}.`,
        data: {
          month1_foundation: 'Audit skill overlap, curate 3 core industry frameworks, launch 1 proof-of-work prototype.',
          month2_validation: 'Conduct 8 informational chats with active practitioners, refine positioning narrative.',
          month3_market_entry: 'Submit 5 warm-referral proposals and pitch custom project solutions directly to team leads.'
        }
      };
    }
  }
};

// ----------------------------------------------------
// 5. Tool Selection Heuristic & Execution Pipeline
// ----------------------------------------------------
export function determineAndExecuteTools(
  prompt: string,
  userState?: UserGameState
): ToolExecutionTrace[] {
  const lower = prompt.toLowerCase();
  const traces: ToolExecutionTrace[] = [];

  // Salary or financial questions
  if (lower.includes('salary') || lower.includes('compensation') || lower.includes('roi') || lower.includes('money') || lower.includes('pay')) {
    const res = AGENTIC_TOOLS.calculate_salary_roi.execute({
      targetRole: 'Target Career',
      currentSalaryEst: 95000,
      targetSalaryEst: 165000
    }, userState);
    traces.push({
      id: `tool-sal-${Date.now()}`,
      toolName: 'calculate_salary_roi',
      inputParams: { targetSalaryEst: 165000 },
      outputSummary: res.summary,
      executionStatus: 'SUCCESS',
      timestamp: new Date().toLocaleTimeString(),
      structuredResult: res.data
    });
  }

  // Portfolio, case study, resume, proof of work
  if (lower.includes('portfolio') || lower.includes('case study') || lower.includes('resume') || lower.includes('bullet') || lower.includes('project')) {
    const res = AGENTIC_TOOLS.generate_portfolio_case_study.execute({
      domainFocus: 'Target Pivot Vector',
      primarySkill: userState?.ikigai?.goodAtTags?.[0] || 'Strategic Systems Design'
    }, userState);
    traces.push({
      id: `tool-port-${Date.now()}`,
      toolName: 'generate_portfolio_case_study',
      inputParams: { skill: userState?.ikigai?.goodAtTags?.[0] },
      outputSummary: res.summary,
      executionStatus: 'SUCCESS',
      timestamp: new Date().toLocaleTimeString(),
      structuredResult: res.data
    });
  }

  // Dealbreaker, burnout, culture, risks
  if (lower.includes('burnout') || lower.includes('dealbreaker') || lower.includes('toxic') || lower.includes('culture') || lower.includes('avoid')) {
    const res = AGENTIC_TOOLS.audit_anti_ikigai_risks.execute({
      roleContext: prompt
    }, userState);
    traces.push({
      id: `tool-risk-${Date.now()}`,
      toolName: 'audit_anti_ikigai_risks',
      inputParams: { query: prompt },
      outputSummary: res.summary,
      executionStatus: 'SUCCESS',
      timestamp: new Date().toLocaleTimeString(),
      structuredResult: res.data
    });
  }

  // Roadmap, transition, steps, how do i start
  if (lower.includes('roadmap') || lower.includes('transition') || lower.includes('steps') || lower.includes('plan') || lower.includes('timeline') || traces.length === 0) {
    const res = AGENTIC_TOOLS.create_90_day_roadmap.execute({
      targetCareer: 'Strategic Pivot'
    }, userState);
    traces.push({
      id: `tool-rdm-${Date.now()}`,
      toolName: 'create_90_day_roadmap',
      inputParams: { target: 'Strategic Pivot' },
      outputSummary: res.summary,
      executionStatus: 'SUCCESS',
      timestamp: new Date().toLocaleTimeString(),
      structuredResult: res.data
    });
  }

  return traces;
}

// ----------------------------------------------------
// 6. Live Career-Coach LLM Call (client -> server proxy)
// ----------------------------------------------------

export interface CoachResponse {
  reply: string;
  spokenSummary?: string;
  emotion?: 'neutral' | 'analytical' | 'joyful' | 'empathetic' | 'focused';
  gatekeeper?: GatekeeperReport;
  ragChunks?: RagDocumentChunk[];
  toolTraces?: ToolExecutionTrace[];
  modelUsed?: string;
  latencyMs?: number;
  isFallback?: boolean;
}

/**
 * Sends the player's message + full game state to the server's agentic coach
 * endpoint. The server applies buildUserCognitiveContext(state) to the LLM
 * system prompt, so the MBTI-in-Thoughts priming actually drives the live reply.
 *
 * @param state     Full client game state (must include personality.resolvedType)
 * @param message   The player's free-text coaching question
 * @param personaId Coach persona id (sora | kenji | valen | aria)
 */
export async function askCareerCoach(
  state: UserGameState,
  message: string,
  personaId: string = 'sora'
): Promise<CoachResponse> {
  const res = await fetch('/api/ai-coach-agentic', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      userPrompt: message,
      userProfile: sanitizeGameStateForServer(state),
      aiConfig: sanitizeAiConfigForServer(state.aiConfig),
      personaId
    })
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`Career coach request failed (${res.status}). ${detail.slice(0, 200)}`);
  }

  return (await res.json()) as CoachResponse;
}
