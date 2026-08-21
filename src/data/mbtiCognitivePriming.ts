// ==========================================
// Shared MBTI-in-Thoughts cognitive priming
// React-free by design so BOTH the client
// (aiAgentEngine) and the server (server.ts)
// can import it without pulling in React.
// ==========================================
import { getPrimingProfile, PrimingStyle, MBTIPrimingProfile } from './mbtiPrimingProfiles';

export type { PrimingStyle, MBTIPrimingProfile };

export interface CognitiveContextSource {
  personality?: { resolvedType?: string } | null;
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
 * MBTI cognitive style (ETH Zurich SPCL MBTI-in-Thoughts framework). Both Level 1
 * paths (Story + Verification) write the same resolvedType, so this converges.
 *
 * This is the single source of truth consumed by the live LLM call in server.ts
 * (via executeAiGeneration) and by the client cognitive-priming UI.
 */
export function buildUserCognitiveContext(
  state?: CognitiveContextSource | null,
  style: PrimingStyle = 'implicit'
): string {
  const base =
    "You are an elite Career Pivot and Ikigai AI Coach. You synthesize the user's MBTI cognitive functions (ETH Zurich SPCL MBTI-in-Thoughts framework), their 4 Ikigai pillars (Love, Good-At, Paid-For, World-Needs), and their negative Anti-Ikigai dealbreakers into actionable, high-ROI career transition strategies.";
  const priming = getUserPriming(state, style);
  if (!priming) return base;
  return `${base}\n\nCognitive priming for this user (type ${priming.type} — ${priming.role}):\n${priming[style]}`;
}
