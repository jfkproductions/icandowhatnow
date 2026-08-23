import { MBTIVerificationResult } from '../services/mbtiOfficialScoring';

export type IkigaiPillar = 'LOVE' | 'GOOD_AT' | 'PAID_FOR' | 'WORLD_NEEDS' | 'HATE_AVOID';

export type IkigaiQuadrant = 'PASSION' | 'PROFESSION' | 'VOCATION' | 'MISSION' | 'IKIGAI_NEXUS';

export type GameLevel =
  | 'HUB'
  | 'LEVEL1_STORY'
  | 'LEVEL2_ASSESSMENT'
  | 'LEVEL3_IKIGAI'
  | 'LEVEL4_ARCADE'
  | 'LEVEL4_SYNTHESIS'
  | 'LEVEL1_PERSONALITY'
  | 'LEVEL2_IKIGAI'
  | 'LEVEL3_SYNTHESIS'
  | 'LEVEL5_SIMS'
  | 'LEVEL6_WORLD'
  | 'LEVEL7_REFORGE';

export type ConflictStyle = 'COMPETING' | 'COLLABORATING' | 'COMPROMISING' | 'AVOIDING' | 'ACCOMMODATING';
export type CareerRating = 'LOVED_IT' | 'IT_IS_FINE' | 'HATED_IT';
export interface CareerTaskStep { prompt: string; options: Array<{ label: string; correct: boolean }>; timeLimitSec: number; }
export interface CareerTrialScenario { id: string; careerTitle: string; category: string; briefing: string; tasks: CareerTaskStep[]; salaryRange: string; marketNote?: string; }
export interface ConflictNode { id: string; prompt: string; choices: Array<{ id: string; label: string; style: ConflictStyle; outcome: string }>; }
export interface ConflictScenario { id: string; title: string; severity: 1 | 2 | 3; setup: string; npcName: string; nodes: ConflictNode[]; }
export interface NewsItem { id: string; headline: string; source: string; hotJob?: string; }
export interface KioskBrief { generatedAt: string; headlines: NewsItem[]; hotJobs: NewsItem[]; isOffline: boolean; }
export interface HobbyActivityDef { id: string; label: string; description: string; }
export interface WorldNeedsCard { id: string; causeTitle: string; summary: string; sourceHeadline?: string; alignedTags: string[]; }
export interface ReforgePillarVerdict { pillar: IkigaiPillar; verdict: 'CONFIRMED' | 'ADJUSTED' | 'CHALLENGED'; confidence: number; reasoning: string; suggestedTags: string[]; }
export interface SimsSessionData {
  startedAt: string; endedAt?: string; elapsedSeconds: number;
  careersTried: Array<{ careerId: string; title: string; rating?: CareerRating; timeSpentMs?: number }>;
  hobbyAdopted?: string; hobbyPlaySeconds: Record<string, number>;
  conflictStyles: Array<{ encounterId: string; styles: ConflictStyle[] }>;
  newsReactions: Array<{ itemId: string; stance: 'WOULD_TAKE' | 'NOT_FOR_ME'; headline: string }>;
  quitReason?: 'time-up' | 'user' | 'completed';
}
export interface Level6WorldData { allocatedHours: Record<string, number>; rejectedIds: string[]; completedAt?: string; }
export interface Level7ReforgeData { verdicts: ReforgePillarVerdict[]; loveConfirmed: string[]; dontLove: string[]; hate: string[]; ikigaiNexusScore: number; completedAt?: string; }
export interface GameEvent { ts: string; level: GameLevel | 'GLOBAL'; type: string; payload?: Record<string, unknown>; }

export type GameMode = 'PIVOT_30_40' | 'GENERAL_DISCOVERY';

export type AiProvider = 'google' | 'openai' | 'custom';

export interface AiConfig {
  provider: AiProvider;
  apiKey: string;
  googleApiKey?: string;
  openaiApiKey?: string;
  customApiKey?: string;
  customBaseUrl?: string;
  customModel?: string;
  googleModel?: string;
  status?: 'untested' | 'connected' | 'error';
  lastTestedModel?: string;
}

export interface PersonalityScores {
  E: number;
  I: number;
  N: number;
  S: number;
  T: number;
  F: number;
  J: number;
  P: number;
}

export interface ScenarioOption {
  label: string;
  weights: Partial<Record<keyof PersonalityScores, number>>;
}

export interface CognitiveReasoningTrace {
  dichotomy: 'E_VS_I' | 'S_VS_N' | 'T_VS_F' | 'J_VS_P';
  dichotomyLabel: string;
  dimensionTitle: string;
  step1_situation: string;
  step2_internalMonologue: string;
  optionA_reasoning: string;
  optionB_reasoning: string;
  cognitiveTradeoff: string;
  knowMeDimensionInsight: string;
}

export interface ScenarioCard {
  id: string;
  scenario: string;
  optionA: ScenarioOption;
  optionB: ScenarioOption;
  contextTag?: string;
  questTitle?: string;
  location?: string;
  dmNarrative?: string;
  reasoningTrace?: CognitiveReasoningTrace;
  npc?: {
    name: string;
    title: string;
    avatarIcon?: string;
  };
  relicReward?: {
    name: string;
    category: string;
    bonus: string;
    description: string;
  };
  suggestedActions?: string[];
}

export interface PersonalityTypeInfo {
  code: string;
  name: string;
  title: string;
  archetype: string;
  tagline: string;
  description: string;
  coreSuperpower: string;
  blindspot: string;
  workStyle: string;
  idealEnvironment: string;
  traits: {
    energy: { label: string; percent: number }; // E vs I
    mind: { label: string; percent: number };   // N vs S
    nature: { label: string; percent: number }; // T vs F
    tactics: { label: string; percent: number };// J vs P
  };
}

export interface IkigaiTag {
  id: string;
  label: string;
  pillar: IkigaiPillar;
  category: string;
  quadrantAffinity?: IkigaiQuadrant;
  description?: string;
}

export interface BubbleKeyword {
  id: string;
  label: string;
  pillar: IkigaiPillar;
  category: string;
  speed: number;
  size: 'sm' | 'md' | 'lg';
  xOffset?: number;
}

export interface PivotCareer {
  id: string;
  title: string;
  category?: string;
  pivotFrom: string[];
  mbtiMatch: string[];
  requiredTags: string[]; // GoodAt & PaidFor
  passionTags: string[];  // Love & WorldNeeds
  roadmap: string[];
  salaryRange?: string;
  whyFits?: string;
  matchScore?: number;
  overlapReason?: string;
  quadrantMatches?: {
    passion: string[];
    profession: string[];
    vocation: string[];
    mission: string[];
  };
}

export interface IkigaiOverlapSynergy {
  quadrant: IkigaiQuadrant;
  title: string;
  pillarsCombined: [IkigaiPillar, IkigaiPillar];
  description: string;
  psychologicalState: string;
  overlappingTags: string[];
  synergyScore: number;
  colorClass: string;
  badgeClass: string;
}

export interface IkigaiOverlapReport {
  passion: IkigaiOverlapSynergy;
  profession: IkigaiOverlapSynergy;
  vocation: IkigaiOverlapSynergy;
  mission: IkigaiOverlapSynergy;
  overallIkigaiScore: number;
  totalUniqueSelected: number;
  totalOverlapsCount: number;
  dealbreakersTriggered: string[];
  recommendedCareers: Array<PivotCareer & {
    overlapReason: string;
    quadrantMatches: {
      passion: string[];
      profession: string[];
      vocation: string[];
      mission: string[];
    };
  }>;
}

export interface IdentityResult {
  id: string;
  title: string;
  tagline: string;
  summary: string;
  primaryPillars: IkigaiPillar[];
  requiredKeywords: string[];
  recommendedActions: string[];
  matchScore: number;
  pillarBreakdown: {
    love: string[];
    goodAt: string[];
    paidFor: string[];
    worldNeeds: string[];
  };
}

export interface PlayableCharacter {
  id: string;
  name: string;
  title: string;
  archetype: string;
  avatarIcon: string;
  avatarBg: string;
  borderColor: string;
  tagColor: string;
  backstory: string;
  bonus: string;
  quote: string;
  traits: string[];
  imagePath: string;
  stats: {
    clarity: number;
    adaptability: number;
    empathy: number;
    execution: number;
  };
}

export interface CharacterProfile {
  name: string;
  title: string;
  yearsOfExperience: string;
  primaryGoal: string;
  selectedCharacterId: string;
  characterAvatar: string;
  characterImagePath?: string;
  characterArchetype: string;
  characterBackstory: string;
  characterBonus: string;
  isConfigured: boolean;
}

export interface UserGameState {
  mode: GameMode;
  questLength?: number;
  level1Mode?: 'story' | 'verification';
  level1LikertAnswers?: number[];
  level1VerificationResult?: MBTIVerificationResult;
  characterProfile: CharacterProfile;
  level1Completed: boolean;
  level2Completed: boolean;
  level3Completed?: boolean;
  level4Completed?: boolean;
  level5Completed?: boolean;
  level6Completed?: boolean;
  level7Completed?: boolean;
  level1StoryData?: {
    choices: Record<string, 'A' | 'B'>;
    customActions?: Record<string, string>;
    relics: any[];
    classId?: string;
    completedAt?: string;
  };
  level2AssessmentData?: {
    likertAnswers: number[];
    verificationResult?: MBTIVerificationResult;
    primingStyle?: string;
    completedAt?: string;
  };
  level3IkigaiData?: {
    loveTags: string[];
    goodAtTags: string[];
    paysTags: string[];
    worldNeedsTags: string[];
    hateAvoidTags: string[];
    speedTapped: string[];
    completedAt?: string;
  };
  level4ArcadeData?: {
    roundsCompleted: number;
    totalAnswers: number;
    bestStreak: number;
    totalScore: number;
    strongestSignal: string;
    completedAt?: string;
  };
  level5SimsData?: SimsSessionData;
  level6WorldData?: Level6WorldData;
  level7ReforgeData?: Level7ReforgeData;
  currentLevel: GameLevel;
  aiConfig: AiConfig;
  personality: {
    scores: PersonalityScores;
    resolvedType: string;
    answers: Record<string, 'A' | 'B'>;
  };
  ikigai: {
    loveTags: string[];
    goodAtTags: string[];
    paysTags: string[];
    worldNeedsTags: string[];
    hateAvoidTags: string[];
    speedTapped: string[];
  };
  customInputs: Record<IkigaiPillar, string[]>;
  soundEnabled: boolean;
}

