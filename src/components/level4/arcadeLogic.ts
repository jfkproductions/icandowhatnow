export const ARCADE_ROUND_COUNT = 3;
export const ARCADE_ROUND_SECONDS = 30;

export interface ArcadeScoreInput {
  answers: number;
  streak: number;
  secondsLeft: number;
  round: number;
}

export interface ArcadeScoreBreakdown {
  base: number;
  streakBonus: number;
  speedBonus: number;
  roundBonus: number;
  total: number;
}

export const calculateArcadeScore = ({
  answers,
  streak,
  secondsLeft,
  round
}: ArcadeScoreInput): ArcadeScoreBreakdown => {
  const base = answers * 100;
  const streakBonus = Math.max(0, streak) * 30;
  const speedBonus = Math.max(0, secondsLeft) * 5;
  const roundBonus = Math.max(0, round - 1) * 50;

  return {
    base,
    streakBonus,
    speedBonus,
    roundBonus,
    total: base + streakBonus + speedBonus + roundBonus
  };
};

export const getArcadeRoundLabel = (round: number): string => {
  if (round === 1) return 'Signal Rush';
  if (round === 2) return 'Instinct Sprint';
  if (round === 3) return 'Identity Surge';
  return 'Lightning Round';
};
