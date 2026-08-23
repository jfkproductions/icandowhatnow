import assert from 'assert';
import {
  validateCareerTrials, validateConflictScenario, validateKioskBrief, validateWorldNeedsCards,
  computeTrialParams, evaluateSimsCompletion, scoreWorldAllocation,
  validateReforgeVerdicts, buildEvidenceSummary,
  FALLBACK_CAREER_TRIALS, FALLBACK_CONFLICTS, FALLBACK_KIOSK, FALLBACK_WORLD_CARDS, HOBBY_ACTIVITIES
} from './simsDirectorContracts';
import { SimsSessionData } from '../types';

const baseSession: SimsSessionData = {
  startedAt: new Date().toISOString(), elapsedSeconds: 3000,
  careersTried: [], hobbyPlaySeconds: {}, conflictStyles: [], newsReactions: []
};

const t1 = () => { assert.strictEqual(FALLBACK_CAREER_TRIALS.length, 5); validateCareerTrials(FALLBACK_CAREER_TRIALS); };
const t2 = () => { assert.throws(() => validateCareerTrials([{ id: 'x' }])); assert.throws(() => validateCareerTrials('nope')); };
const t3 = () => {
  assert.strictEqual(FALLBACK_CONFLICTS.length, 3);
  FALLBACK_CONFLICTS.forEach((c) => validateConflictScenario(c));
  assert.throws(() => validateConflictScenario({}));
};
const t4 = () => {
  validateKioskBrief(FALLBACK_KIOSK);
  assert.strictEqual(FALLBACK_KIOSK.isOffline, true);
  assert.ok(FALLBACK_KIOSK.headlines.length >= 3 && FALLBACK_KIOSK.hotJobs.length >= 3);
  assert.strictEqual(FALLBACK_WORLD_CARDS.length, 6);
  validateWorldNeedsCards(FALLBACK_WORLD_CARDS);
};
const t5 = () => {
  assert.strictEqual(HOBBY_ACTIVITIES.length, 6);
  const params = computeTrialParams({ goodAt: ['Analysis'], pays: ['Tech'] });
  assert.strictEqual(params.length, 5);
  params.forEach((p) => { assert.ok(p.difficulty >= 1 && p.difficulty <= 5); assert.ok(p.salaryHigh > p.salaryLow); });
  assert.deepStrictEqual(params, computeTrialParams({ goodAt: ['Analysis'], pays: ['Tech'] }));
};
const t6 = () => {
  const s: SimsSessionData = { ...baseSession,
    careersTried: Array.from({ length: 5 }, (_, i) => ({ careerId: `c${i}`, title: `T${i}` })),
    hobbyAdopted: 'painting',
    conflictStyles: [{ encounterId: 'e1', styles: ['COLLABORATING' as const] }, { encounterId: 'e2', styles: ['COMPROMISING' as const] }, { encounterId: 'e3', styles: ['COMPETING' as const] }]
  };
  assert.deepStrictEqual(evaluateSimsCompletion(s), { complete: true, careersOk: true, hobbyOk: true, conflictsOk: true });
  assert.strictEqual(evaluateSimsCompletion(baseSession).complete, false);
};
const t7 = () => {
  const card = FALLBACK_WORLD_CARDS[0];
  const res = scoreWorldAllocation([card], { [card.id]: 4 }, [], ['Climate'], []);
  assert.strictEqual(res.alignedHours, 4);
  const res2 = scoreWorldAllocation([card], {}, [card.id], [], ['Micromanagement']);
  assert.ok(res2.rejectedDealbreakers >= 0 && res2.worldNeedsBoost.length <= 5);
};
const t8 = () => {
  const verdicts = (['LOVE', 'GOOD_AT', 'PAID_FOR', 'WORLD_NEEDS', 'HATE_AVOID'] as const).map((pillar) => ({
    pillar, verdict: 'CONFIRMED', confidence: 5, reasoning: 'evidence', suggestedTags: ['a', 'b']
  }));
  const out = validateReforgeVerdicts(verdicts);
  assert.strictEqual(out.length, 5);
  assert.strictEqual(out[0].confidence, 1);
  assert.deepStrictEqual(validateReforgeVerdicts(verdicts), out);
};
const t9 = () => {
  assert.throws(() => validateReforgeVerdicts([{ pillar: 'FOO', verdict: 'CONFIRMED' }, { pillar: 'LOVE', verdict: 'CONFIRMED' }, { pillar: 'GOOD_AT', verdict: 'CONFIRMED' }, { pillar: 'PAID_FOR', verdict: 'CONFIRMED' }, { pillar: 'WORLD_NEEDS', verdict: 'CONFIRMED' }]));
  assert.throws(() => validateReforgeVerdicts([{ pillar: 'LOVE', verdict: 'CONFIRMED' }, { pillar: 'GOOD_AT', verdict: 'CONFIRMED' }, { pillar: 'PAID_FOR', verdict: 'CONFIRMED' }]));
  assert.throws(() => validateReforgeVerdicts('nope'));
  const s: any = {
    level5SimsData: { careersTried: [{ careerId: 'c1', title: 'Nurse', rating: 'LOVED_IT' }], hobbyAdopted: 'guitar', conflictStyles: [{ encounterId: 'e1', styles: ['COLLABORATING'] }], newsReactions: [{ itemId: 'n1', stance: 'WOULD_TAKE', headline: 'x' }] },
    level6WorldData: { allocatedHours: { 'world-clean-current': 6 }, rejectedIds: [] }
  };
  const summary = buildEvidenceSummary(s);
  assert.ok(summary.includes('CAREERS:') && summary.includes('HOBBY: guitar') && summary.includes('COLLABORATINGx1') && summary.includes('would_take=1') && summary.includes('world-clean-current:6h'));
};
[t1, t2, t3, t4, t5, t6, t7, t8, t9].forEach((t, i) => { try { t(); console.log(`t${i + 1} PASS`); } catch (e) { console.error(`t${i + 1} FAIL`, e); process.exit(1); } });
console.log('ALL CONTRACT TESTS PASS');
