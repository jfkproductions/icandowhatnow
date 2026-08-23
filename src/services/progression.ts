import { GameLevel, UserGameState } from '../types';

export const LEVEL_ORDER: GameLevel[] = [
  'LEVEL1_STORY', 'LEVEL2_ASSESSMENT', 'LEVEL3_IKIGAI',
  'LEVEL4_ARCADE', 'LEVEL5_SIMS', 'LEVEL6_WORLD', 'LEVEL7_REFORGE'
];

export function canAccessLevel(state: UserGameState, lvl: GameLevel): boolean {
  switch (lvl) {
    case 'LEVEL5_SIMS': return !!state.level4Completed;
    case 'LEVEL6_WORLD': return !!state.level5Completed;
    case 'LEVEL7_REFORGE': return !!state.level6Completed;
    default: return true; // additive gates only; legacy rules unchanged
  }
}
