import { UserGameState, CareerTrialScenario, ConflictScenario, KioskBrief, WorldNeedsCard } from '../types';
import { sanitizeGameStateForServer, sanitizeAiConfigForServer } from './aiConfig';
import { FALLBACK_CAREER_TRIALS, FALLBACK_CONFLICTS, FALLBACK_KIOSK, FALLBACK_WORLD_CARDS } from './simsDirectorContracts';

async function postDirector<T>(state: UserGameState, body: Record<string, unknown>, fallback: T, timeoutMs = 20000): Promise<T> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch('/api/sims-director', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: ctrl.signal,
      body: JSON.stringify({ ...body, userProfile: sanitizeGameStateForServer(state), aiConfig: sanitizeAiConfigForServer(state.aiConfig) })
    });
    if (!res.ok) throw new Error(`director ${res.status}`);
    const json = await res.json();
    if (!json?.ok) throw new Error('director not ok');
    return json.data as T;
  } catch {
    return fallback;
  } finally {
    clearTimeout(timer);
  }
}

export function fetchCareerTrials(state: UserGameState) {
  return postDirector<CareerTrialScenario[]>(state, { action: 'career_trials' }, FALLBACK_CAREER_TRIALS);
}
export function fetchConflict(state: UserGameState, severity: 1 | 2 | 3) {
  const fb = FALLBACK_CONFLICTS[severity - 1];
  return postDirector<ConflictScenario>(state, { action: 'conflict', conflictSeverity: severity }, fb);
}
export function fetchKioskBrief(state: UserGameState) {
  return postDirector<KioskBrief>(state, { action: 'kiosk' }, FALLBACK_KIOSK);
}
export function fetchWorldNeedsCards(state: UserGameState) {
  return postDirector<WorldNeedsCard[]>(state, { action: 'world_cards' }, FALLBACK_WORLD_CARDS);
}
