import { UserGameState, CareerTrialScenario, ConflictScenario, KioskBrief, ReforgePillarVerdict, WorldNeedsCard } from '../types';
import { sanitizeGameStateForServer, sanitizeAiConfigForServer } from './aiConfig';
import { FALLBACK_CAREER_TRIALS, FALLBACK_CONFLICTS, FALLBACK_KIOSK, FALLBACK_WORLD_CARDS, buildEvidenceSummary } from './simsDirectorContracts';
import { validateCareerTrials, validateConflictScenario, validateKioskBrief, validateReforgeVerdicts, validateWorldNeedsCards } from './simsDirectorContracts';

async function postDirector<T>(state: UserGameState, body: Record<string, unknown>, fallback: T, validate?: (v: unknown) => T, timeoutMs = 20000): Promise<T> {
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
    return validate ? validate(json.data) : json.data as T;
  } catch {
    return fallback;
  } finally {
    clearTimeout(timer);
  }
}

export function fetchCareerTrials(state: UserGameState) {
  return postDirector<CareerTrialScenario[]>(state, { action: 'career_trials' }, FALLBACK_CAREER_TRIALS, validateCareerTrials);
}
export function fetchConflict(state: UserGameState, severity: 1 | 2 | 3) {
  const fb = FALLBACK_CONFLICTS[severity - 1];
  return postDirector<ConflictScenario>(state, { action: 'conflict', conflictSeverity: severity }, fb, validateConflictScenario);
}
export function fetchKioskBrief(state: UserGameState) {
  return postDirector<KioskBrief>(state, { action: 'kiosk' }, FALLBACK_KIOSK, validateKioskBrief);
}
export function fetchWorldNeedsCards(state: UserGameState) {
  return postDirector<WorldNeedsCard[]>(state, { action: 'world_cards' }, FALLBACK_WORLD_CARDS, validateWorldNeedsCards);
}

const REFORGE_PILLARS = ['LOVE', 'GOOD_AT', 'PAID_FOR', 'WORLD_NEEDS', 'HATE_AVOID'] as const;

function localReforgeFallback(state: UserGameState): ReforgePillarVerdict[] {
  const l5 = state.level5SimsData;
  const l6 = state.level6WorldData;
  const loved = l5?.careersTried.some((c) => c.rating === 'LOVED_IT') || !!l5?.hobbyAdopted;
  const triedAny = (l5?.careersTried.length ?? 0) > 0;
  const paidSignal = triedAny;
  const worldSignal = (l5?.newsReactions.some((r) => r.stance === 'WOULD_TAKE') || Object.keys(l6?.allocatedHours ?? {}).length > 0) ?? false;
  const hateSignal = l5?.careersTried.some((c) => c.rating === 'HATED_IT') || (l6?.rejectedIds.length ?? 0) > 0;
  const signal: Record<string, { ok: boolean; why: string }> = {
    LOVE: { ok: !!loved, why: loved ? 'Loved-it ratings or an adopted hobby show genuine pull' : 'No strong pull recorded yet' },
    GOOD_AT: { ok: triedAny, why: triedAny ? 'Completed trials demonstrate capability signals' : 'No trial completions to assess skill' },
    PAID_FOR: { ok: paidSignal, why: paidSignal ? 'Trial exposure grounds the market-value pillar' : 'No market exposure recorded' },
    WORLD_NEEDS: { ok: worldSignal, why: worldSignal ? 'News reactions and impact hours reveal causes you champion' : 'No cause engagement recorded' },
    HATE_AVOID: { ok: !!hateSignal, why: hateSignal ? 'Hated-it ratings and rejections map your boundaries' : 'No aversion signals recorded' }
  };
  return REFORGE_PILLARS.map((pillar) => ({
    pillar,
    verdict: signal[pillar].ok ? 'CONFIRMED' : 'ADJUSTED',
    confidence: 0.5,
    reasoning: signal[pillar].why,
    suggestedTags: []
  }));
}

export function fetchReforgeAudit(state: UserGameState) {
  return postDirector<ReforgePillarVerdict[]>(state, { action: 'reforge_audit', evidenceSummary: buildEvidenceSummary(state) }, localReforgeFallback(state), validateReforgeVerdicts);
}
