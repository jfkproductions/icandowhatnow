import { UserGameState } from '../types';
import { DEFAULT_CHARACTER_PROFILE } from '../data/characters';
import { clearClientAiSecrets } from './aiConfig';

const STORAGE_KEY = 'IKIGAI_GAME_STATE_V3';

export const DEFAULT_INITIAL_STATE: UserGameState = {
  mode: 'PIVOT_30_40',
  questLength: 16,
  characterProfile: DEFAULT_CHARACTER_PROFILE,
  level1Completed: false,
  level2Completed: false,
  level3Completed: false,
  level4Completed: false,
  level5Completed: false,
  level6Completed: false,
  level7Completed: false,
  currentLevel: 'HUB',
  aiConfig: {
    provider: 'google',
    apiKey: '',
    googleApiKey: '',
    openaiApiKey: '',
    customApiKey: '',
    customBaseUrl: 'https://api.openai.com/v1',
    customModel: 'gpt-4o-mini',
    googleModel: 'gemini-3.6-flash',
    status: 'untested'
  },
  personality: {
    scores: { E: 0, I: 0, N: 0, S: 0, T: 0, F: 0, J: 0, P: 0 },
    resolvedType: '',
    answers: {}
  },
  ikigai: {
    loveTags: [],
    goodAtTags: [],
    paysTags: [],
    worldNeedsTags: [],
    hateAvoidTags: [],
    speedTapped: []
  },
  customInputs: {
    LOVE: [],
    GOOD_AT: [],
    PAID_FOR: [],
    WORLD_NEEDS: [],
    HATE_AVOID: []
  },
  soundEnabled: true
};

export function loadGameState(): UserGameState {
  if (typeof window === 'undefined') return DEFAULT_INITIAL_STATE;
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('IKIGAI_GAME_STATE_V2');
    if (!raw) return DEFAULT_INITIAL_STATE;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_INITIAL_STATE,
      ...parsed,
      characterProfile: {
        ...DEFAULT_INITIAL_STATE.characterProfile,
        ...(parsed.characterProfile || {})
      },
      aiConfig: clearClientAiSecrets({
        ...DEFAULT_INITIAL_STATE.aiConfig,
        ...(parsed.aiConfig || {})
      }),
      personality: {
        ...DEFAULT_INITIAL_STATE.personality,
        ...(parsed.personality || {})
      },
      ikigai: {
        ...DEFAULT_INITIAL_STATE.ikigai,
        ...(parsed.ikigai || {})
      }
    };
  } catch (e) {
    console.error('Failed to load local state:', e);
    return DEFAULT_INITIAL_STATE;
  }
}

export function saveGameState(state: UserGameState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('Failed to persist local state:', e);
  }
}

export function clearGameState(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    console.error('Failed to clear state:', e);
  }
}

export function resetGameState(preserveCharacterProfile: boolean = true): UserGameState {
  const current = loadGameState();
  const fresh: UserGameState = {
    ...DEFAULT_INITIAL_STATE,
    characterProfile: preserveCharacterProfile ? current.characterProfile : DEFAULT_CHARACTER_PROFILE,
    aiConfig: current.aiConfig,
    soundEnabled: current.soundEnabled
  };
  saveGameState(fresh);
  return fresh;
}
