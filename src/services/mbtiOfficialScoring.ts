// ==========================================
// OFFICIAL MBTI SCORING SERVICE
// Source: MBTI-in-Thoughts plot.py
// Ported from Python to TypeScript
// Implements official 16Personalities scoring locally
// ==========================================

export type MBTIAxis = 'EI' | 'NS' | 'TF' | 'JP';

import { OFFICIAL_MBTI_QUESTIONS } from '../data/mbtiOfficialQuestions';

export interface OfficialMBTIScores {
  energy: number;     // E/I (0-100)
  mind: number;       // N/S (0-100)
  nature: number;     // T/F (0-100)
  tactics: number;    // J/P (0-100)
  identity: number;   // A/T (0-100) - Assertive/Turbulent
}

export interface MBTIVerificationResult {
  scores: OfficialMBTIScores;
  type: string;           // e.g., 'INTJ-A'
  role: string;           // e.g., 'The Architect'
  isVerified: boolean;    // true if from official 16personalities.com
  verificationSource: 'official' | 'local' | 'hybrid';
  confidence?: number;    // If multiple runs, confidence interval
  rawScores?: number[];   // Raw 60-question scores for debugging
}

// ==========================================
// LIKERT SCALE MAPPING
// From MBTI-in-Thoughts match_answers()
// agree=-3, generally agree=-2, partially agree=-1, neither=0,
// partially disagree=1, generally disagree=2, disagree=3
// ==========================================

export type LikertLevel = 
  | 'agree' 
  | 'generally agree' 
  | 'partially agree' 
  | 'neither agree nor disagree' 
  | 'partially disagree' 
  | 'generally disagree' 
  | 'disagree';

export const LIKERT_TO_SCORE: Record<string, number> = {
  'agree': -3,
  'generally agree': -2,
  'partially agree': -1,
  'neither agree nor disagree': 0,
  'partially disagree': 1,
  'generally disagree': 2,
  'disagree': 3,
};

// Reverse mapping for UI
export const SCORE_TO_LIKERT: Record<number, string> = {
  '-3': 'agree',
  '-2': 'generally agree',
  '-1': 'partially agree',
  '0': 'neither agree nor disagree',
  '1': 'partially disagree',
  '2': 'generally disagree',
  '3': 'disagree',
};

// Valid Likert levels in order (agree → disagree)
export const LIKERT_LEVELS = [
  'agree',
  'generally agree',
  'partially agree',
  'neither agree nor disagree',
  'partially disagree',
  'generally disagree',
  'disagree',
] as const;

export type LikertLevelType = typeof LIKERT_LEVELS[number];

// ==========================================
// QUESTION → AXIS MAPPING
// Derived directly from OFFICIAL_MBTI_QUESTIONS so scoring
// always stays in sync with the question data.
// 60 questions, 15 per axis (EI, NS, TF, JP).
// ==========================================

export interface QuestionAxisInfo {
  axis: 'EI' | 'NS' | 'TF' | 'JP';
  direction: 'positive' | 'negative'; // positive = agree → first letter (E,N,T,J)
}

// questionIndex (0-59) → { axis, direction }
// Index i corresponds to OFFICIAL_MBTI_QUESTIONS[i] (its id === i).
export const QUESTION_INDEX_TO_AXIS: Record<number, QuestionAxisInfo> = {};
OFFICIAL_MBTI_QUESTIONS.forEach((q, i) => {
  QUESTION_INDEX_TO_AXIS[i] = { axis: q.axis, direction: q.direction };
});

// ==========================================
// SCORING ALGORITHM
// Ported from plot.py::judge_16() and judge_main()
// ==========================================

/**
 * Scores 60 Likert responses (-3 to +3 each) into 5 dimensions
 * Returns 0-100 percentages for each dimension
 */
export function scoreOfficialMBTI(likertAnswers: number[]): {
  energy: number;    // E/I
  mind: number;      // N/S
  nature: number;    // T/F
  tactics: number;   // J/P
  identity: number;  // A/T (Assertive/Turbulent)
} {
  if (likertAnswers.length !== 60) {
    throw new Error(`Expected 60 answers, got ${likertAnswers.length}`);
  }

  // Initialize axis accumulators
  const axisScores = {
    EI: 0, NS: 0, TF: 0, JP: 0,
    // Identity is separate - derived from overall consistency
  };

  // Accumulate scores per axis
  for (let i = 0; i < 60; i++) {
    const answer = likertAnswers[i];
    const mapping = QUESTION_INDEX_TO_AXIS[i];
    if (!mapping) continue;

    // Apply direction: positive = agree → first letter (E,N,T,J)
    // negative = agree → second letter (I,S,F,P)
    // LIKERT_TO_SCORE: agree=-3...disagree=3
    // For positive direction: more negative (agree) → higher score for first letter
    // For negative direction: more negative (agree) → higher score for second letter
    const score = mapping.direction === 'positive' ? -answer : answer;
    axisScores[mapping.axis as keyof typeof axisScores] += score;
  }

  // Convert to percentages (0-100)
  // Each axis has 15 questions, max score per question = 3
  // Max raw score per axis = 15 * 3 = 45
  // Normalize to 0-100
  const maxPerAxis = 45;

  const energy = Math.round(50 + (axisScores.EI / maxPerAxis) * 50);   // E/I
  const mind = Math.round(50 + (axisScores.NS / maxPerAxis) * 50);     // N/S
  const nature = Math.round(50 + (axisScores.TF / maxPerAxis) * 50);   // T/F
  const tactics = Math.round(50 + (axisScores.JP / maxPerAxis) * 50);  // J/P

  // Identity (Assertive/Turbulent) - based on emotional stability / confidence
  // In official test, this is the 5th dimension from the test results
  // We approximate from variance and specific questions
  // For now, compute from emotional stability indicators
  const emotionalQuestions = [4, 9, 46, 65, 71, 77]; // indices of emotional stability Qs
  let emotionalSum = 0;
  for (const idx of emotionalQuestions) {
    if (idx < likertAnswers.length) {
      emotionalSum += likertAnswers[idx];
    }
  }
  // Lower emotional reactivity (more negative scores) = more Assertive
  const identity = Math.round(50 - (emotionalSum / (emotionalQuestions.length * 3)) * 50);

  return {
    energy: clamp(energy, 0, 100),
    mind: clamp(mind, 0, 100),
    nature: clamp(nature, 0, 100),
    tactics: clamp(tactics, 0, 100),
    identity: clamp(identity, 0, 100),
  };
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.max(min, Math.min(max, val)));
}

// ==========================================
// TYPE DETERMINATION
// Ported from plot.py::judge_16()
// ==========================================

export interface MBTITypeResult {
  code: string;       // e.g., 'INTJ-A'
  role: string;       // e.g., 'The Architect'
  percentages: {
    E: number; I: number;
    N: number; S: number;
    T: number; F: number;
    J: number; P: number;
    A: number; T_: number; // Assertive/Turbulent
  };
}

export function determineMBTIType(scores: {
  energy: number;
  mind: number;
  nature: number;
  tactics: number;
  identity: number;
}): MBTITypeResult {
  const E_letter = scores.energy >= 50 ? 'E' : 'I';
  const N_letter = scores.mind >= 50 ? 'N' : 'S';
  const T_letter = scores.nature >= 50 ? 'T' : 'F';
  const J_letter = scores.tactics >= 50 ? 'J' : 'P';
  const A_letter = scores.identity >= 50 ? 'A' : 'T';

  const code = `${E_letter}${N_letter}${T_letter}${J_letter}-${A_letter}`;

  // Role mapping
  const roles: Record<string, string> = {
    'ISTJ': 'Logistician', 'ISTP': 'Virtuoso', 'ISFJ': 'Defender', 'ISFP': 'Adventurer',
    'INTJ': 'Architect', 'INTP': 'Logician', 'INFJ': 'Advocate', 'INFP': 'Mediator',
    'ESTP': 'Entrepreneur', 'ESTJ': 'Executive', 'ESFP': 'Entertainer', 'ESFJ': 'Consul',
    'ENFP': 'Campaigner', 'ENFJ': 'Protagonist', 'ENTP': 'Debater', 'ENTJ': 'Commander',
  };

  const baseCode = `${E_letter}${N_letter}${T_letter}${J_letter}`;
  const role = roles[baseCode] || 'Explorer';

  return {
    code,
    role,
    percentages: {
      E: scores.energy,
      I: 100 - scores.energy,
      N: scores.mind,
      S: 100 - scores.mind,
      T: scores.nature,
      F: 100 - scores.nature,
      J: scores.tactics,
      P: 100 - scores.tactics,
      A: scores.identity,
      T_: 100 - scores.identity,
    },
  };
}

// ==========================================
// OFFICIAL VERIFICATION RESULT
// ==========================================

export function createVerificationResult(
  localScores: ReturnType<typeof scoreOfficialMBTI>,
  officialScores?: { energy: number; mind: number; nature: number; tactics: number; identity: number },
  verificationSource: 'official' | 'local' | 'hybrid' = 'local'
): {
  local: ReturnType<typeof scoreOfficialMBTI>;
  official?: typeof officialScores;
  type: string;
  role: string;
  isVerified: boolean;
  verificationSource: 'official' | 'local' | 'hybrid';
  confidence?: number;
} {
  const localType = determineMBTIType(localScores);
  
  let officialType: MBTITypeResult | undefined;
  if (officialScores) {
    officialType = determineMBTIType(officialScores);
  }

  // Confidence: if both exist, how close are they?
  let confidence: number | undefined;
  if (officialScores) {
    const diffs = [
      Math.abs(localScores.energy - officialScores.energy),
      Math.abs(localScores.mind - officialScores.mind),
      Math.abs(localScores.nature - officialScores.nature),
      Math.abs(localScores.tactics - officialScores.tactics),
      Math.abs(localScores.identity - officialScores.identity),
    ];
    const avgDiff = diffs.reduce((a, b) => a + b, 0) / diffs.length;
    confidence = Math.max(0, 100 - avgDiff * 2); // 100 = perfect match
  }

  return {
    local: localScores,
    official: officialScores,
    type: officialType?.code || localType.code,
    role: officialType?.role || localType.role,
    isVerified: !!officialScores,
    verificationSource,
    confidence,
  };
}

// ==========================================
// UTILITIES
// ==========================================

/**
 * Parse Likert answer string to numeric score
 */
export function parseLikertAnswer(answer: string): number {
  const normalized = answer.toLowerCase().trim();
  const score = LIKERT_TO_SCORE[normalized];
  if (score === undefined) {
    console.warn(`Unknown Likert answer: "${answer}". Defaulting to 0.`);
    return 0;
  }
  return score;
}

/**
 * Convert numeric score back to Likert label
 */
export function formatLikertScore(score: number): string {
  return SCORE_TO_LIKERT[score] || 'neither agree nor disagree';
}

/**
 * Convert binary story-mode choice (A/B) to Likert approximation
 * Used for story-mode → Likert conversion
 */
export function binaryChoiceToLikert(
  choice: 'A' | 'B',
  questionAxis: 'EI' | 'NS' | 'TF' | 'JP',
  optionADirection: 'positive' | 'negative',
  optionBDirection: 'positive' | 'negative'
): number {
  // Returns a Likert score approximation for story-mode binary choices
  // A choice = option A direction with moderate strength
  // B choice = option B direction with moderate strength
  const selectedDirection = choice === 'A' ? optionADirection : optionBDirection;
  // Moderate agreement: "generally agree" = -2 or "generally disagree" = 2
  return selectedDirection === 'positive' ? -2 : 2;
}

export default {
  scoreOfficialMBTI,
  determineMBTIType,
  createVerificationResult,
  parseLikertAnswer,
  formatLikertScore,
  binaryChoiceToLikert,
  LIKERT_TO_SCORE,
  SCORE_TO_LIKERT,
  LIKERT_LEVELS,
  QUESTION_INDEX_TO_AXIS,
};