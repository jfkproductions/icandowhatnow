import assert from 'assert';
import { canAccessLevel, LEVEL_ORDER } from './progression';
import { DEFAULT_INITIAL_STATE } from './storage';

function stateWith(flags: Partial<Pick<import('../types').UserGameState, 'level4Completed' | 'level5Completed' | 'level6Completed' | 'level7Completed'>>): any {
  return { ...DEFAULT_INITIAL_STATE, ...flags };
}

const t1 = () => {
  const s = stateWith({ level4Completed: false });
  assert.strictEqual(canAccessLevel(s, 'LEVEL5_SIMS'), false);
};
const t2 = () => {
  const s = stateWith({ level4Completed: true });
  assert.strictEqual(canAccessLevel(s, 'LEVEL5_SIMS'), true);
  assert.strictEqual(canAccessLevel(s, 'LEVEL6_WORLD'), false);
};
const t3 = () => {
  const s = stateWith({ level4Completed: true, level5Completed: true });
  assert.strictEqual(canAccessLevel(s, 'LEVEL6_WORLD'), true);
  assert.strictEqual(canAccessLevel(s, 'LEVEL7_REFORGE'), false);
};
const t4 = () => {
  const s = stateWith({ level4Completed: true, level5Completed: true, level6Completed: true });
  assert.strictEqual(canAccessLevel(s, 'LEVEL7_REFORGE'), true);
  assert.strictEqual(canAccessLevel(s, 'LEVEL3_SYNTHESIS'), true); // never newly locked
  assert.strictEqual(canAccessLevel(s, 'HUB'), true);
};
const t5 = () => { assert.strictEqual(LEVEL_ORDER.length, 7); };

[t1, t2, t3, t4, t5].forEach((t, i) => { try { t(); console.log(`t${i + 1} PASS`); } catch (e) { console.error(`t${i + 1} FAIL`, e); process.exit(1); } });
console.log('ALL PROGRESSION TESTS PASS');
