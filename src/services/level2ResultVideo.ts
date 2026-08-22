import { UserGameState } from '../types';

export interface Level2ResultVideoRequest {
  playerName: string;
  playerTitle: string;
  avatarLabel: string;
  characterImagePath?: string;
  personalityType: string;
  personalityRole: string;
  questDetails: string;
}

const FALLBACK_SUMMARIES: Record<string, string> = {
  INTJ: 'You read systems quickly, protect your focus, and rebuild unclear paths into precise long-range strategy.',
  INTP: 'You deconstruct problems deeply, search for elegant logic, and improve ideas until the structure finally clicks.',
  ENTJ: 'You turn pressure into command, organize people around outcomes, and push toward decisive measurable progress.',
  ENTP: 'You test assumptions fast, challenge stale rules, and generate new angles when everyone else sees a dead end.',
  INFJ: 'You notice hidden motives, connect purpose with action, and guide people through complexity with quiet conviction.',
  INFP: 'You protect meaning, read emotional nuance, and build choices around values that still feel true later.',
  ENFJ: 'You rally people through trust, translate vision into shared momentum, and notice who needs belief restored.',
  ENFP: 'You spark possibilities, connect distant ideas, and bring energy to paths that others had not imagined yet.',
  ISTJ: 'You stabilize chaos through duty, reliable process, and careful execution that people can actually depend on.',
  ISFJ: 'You remember what matters to people, preserve trust, and turn support into steady practical protection.',
  ESTJ: 'You bring order, standards, and operational force when a group needs clarity more than more discussion.',
  ESFJ: 'You coordinate people with warmth, keep shared standards visible, and make teams feel supported enough to move.',
  ISTP: 'You solve by handling the real mechanism, testing what works, and staying calm while systems are under strain.',
  ISFP: 'You move by instinct, craft, and personal alignment, choosing what feels honest in the immediate moment.',
  ESTP: 'You react fast, read the room, and exploit live opportunities while others are still building theories.',
  ESFP: 'You bring presence, energy, and human immediacy, making action feel possible right now.'
};

export const normalizePersonalityType = (type?: string): string => {
  const clean = (type || 'INTJ-A').trim().toUpperCase();
  const match = clean.match(/^([EI][NS][TF][JP])(?:-[AT])?$/);
  return match ? clean : 'INTJ-A';
};

export const getBasePersonalityType = (type?: string): string => {
  return normalizePersonalityType(type).slice(0, 4);
};

export const getOfflineLevel2Summary = (type?: string): string => {
  return FALLBACK_SUMMARIES[getBasePersonalityType(type)] || FALLBACK_SUMMARIES.INTJ;
};

export const buildLevel2ResultVideoRequest = (state: UserGameState): Level2ResultVideoRequest => {
  const profile = state.characterProfile;
  const result = state.level2AssessmentData?.verificationResult || state.level1VerificationResult;
  const personalityType = normalizePersonalityType(result?.type || state.personality?.resolvedType);
  const relicNames = (state.level1StoryData?.relics || [])
    .map((relic: any) => relic?.name)
    .filter(Boolean)
    .slice(0, 3);

  const questDetails = [
    `${Object.keys(state.personality?.answers || {}).length} story choices archived`,
    `${state.level2AssessmentData?.likertAnswers?.length || 0} calibration answers received`,
    relicNames.length ? `Relics recovered: ${relicNames.join(', ')}` : 'No relic archive attached'
  ].join(' | ');

  return {
    playerName: profile?.name?.trim() || 'Seeker',
    playerTitle: profile?.title?.trim() || 'Explorer',
    avatarLabel: profile?.characterArchetype || profile?.selectedCharacterId || 'Unknown avatar',
    characterImagePath: profile?.characterImagePath,
    personalityType,
    personalityRole: result?.role || 'Explorer',
    questDetails
  };
};
