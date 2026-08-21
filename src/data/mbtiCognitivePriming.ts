// ==========================================
// Shared MBTI-in-Thoughts cognitive priming
// React-free by design so BOTH the client
// (aiAgentEngine) and the server (server.ts)
// can import it without pulling in React.
// ==========================================
import { getPrimingProfile, PrimingStyle, MBTIPrimingProfile } from './mbtiPrimingProfiles';

export type { PrimingStyle, MBTIPrimingProfile };

export interface CognitiveContextSource {
  personality?: {
    resolvedType?: string;
    scores?: { E?: number; I?: number; N?: number; S?: number; T?: number; F?: number; J?: number; P?: number };
  } | null;
  characterProfile?: { name?: string; title?: string } | null;
  level1StoryData?: { choices?: Record<string, 'A' | 'B'>; relics?: Array<{ name: string; bonus?: string }> };
  level2AssessmentData?: { likertAnswers?: number[]; primingStyle?: string };
  level3IkigaiData?: { loveTags?: string[]; goodAtTags?: string[]; paysTags?: string[]; worldNeedsTags?: string[]; hateAvoidTags?: string[] };
  ikigai?: { loveTags?: string[]; goodAtTags?: string[]; paysTags?: string[]; worldNeedsTags?: string[]; hateAvoidTags?: string[] };
}

/** Resolve the user's MBTI-in-Thoughts priming profile from their resolved type. */
export function getUserPriming(
  state?: CognitiveContextSource | null,
  style: PrimingStyle = 'implicit'
): MBTIPrimingProfile | null {
  const type = state?.personality?.resolvedType;
  if (!type) return null;
  return getPrimingProfile(type, style);
}

/**
 * Build the AI coach's system-prompt framing, grounded in the user's resolved
 * MBTI cognitive style (ETH Zurich SPCL MBTI-in-Thoughts framework).
 * Aggregates vectors from Level 1 (Story), Level 2 (Official Assessment), and Level 3 (Ikigai Matrix).
 */
export function buildUserCognitiveContext(
  state?: CognitiveContextSource | null,
  style: PrimingStyle = 'implicit'
): string {
  let ctx =
    "You are an elite Career Pivot and Ikigai AI Coach. You synthesize the user's MBTI cognitive functions (ETH Zurich SPCL MBTI-in-Thoughts framework), their 4 Ikigai pillars (Love, Good-At, Paid-For, World-Needs), and their negative Anti-Ikigai dealbreakers into actionable, high-ROI career transition strategies.";

  const priming = getUserPriming(state, style);
  if (priming) {
    ctx += `\n\nCognitive priming for this user (type ${priming.type} — ${priming.role}):\n${priming[style]}`;
  }

  // Level 1 Story relics & decisions
  if (state?.level1StoryData?.relics && state.level1StoryData.relics.length > 0) {
    const relicNames = state.level1StoryData.relics.map(r => r.name).join(', ');
    ctx += `\n\nLevel 1 Story Milestones: The user conquered story trials and collected relics: [${relicNames}].`;
  }

  // Level 2 5D Psychometric calibration
  if (state?.personality?.scores) {
    const s = state.personality.scores;
    ctx += `\n\nLevel 2 Psychometrics (5D Continuum): Extraversion ${s.E ?? 50}%, Intuition ${s.N ?? 50}%, Thinking ${s.T ?? 50}%, Judging ${s.J ?? 50}%.`;
  }

  // Level 3 Ikigai Pillars & Dealbreakers
  const love = state?.level3IkigaiData?.loveTags || state?.ikigai?.loveTags || [];
  const goodAt = state?.level3IkigaiData?.goodAtTags || state?.ikigai?.goodAtTags || [];
  const pays = state?.level3IkigaiData?.paysTags || state?.ikigai?.paysTags || [];
  const needs = state?.level3IkigaiData?.worldNeedsTags || state?.ikigai?.worldNeedsTags || [];
  const avoid = state?.level3IkigaiData?.hateAvoidTags || state?.ikigai?.hateAvoidTags || [];

  if (love.length > 0 || goodAt.length > 0 || pays.length > 0) {
    ctx += `\n\nLevel 3 Ikigai Map:
- Loves: ${love.join(', ') || 'N/A'}
- Mastered Strengths: ${goodAt.join(', ') || 'N/A'}
- Monetizable Assets: ${pays.join(', ') || 'N/A'}
- World Impact Needs: ${needs.join(', ') || 'N/A'}
- Toxic Dealbreakers to Avoid: ${avoid.join(', ') || 'N/A'}`;
  }

  return ctx;
}
