import assert from 'assert';
import { advanceClock, isBudgetExhausted, SESSION_BUDGET_SECONDS } from './sessionLogic';

assert.strictEqual(advanceClock(0, 5, true), 5);
assert.strictEqual(advanceClock(10, 5, false), 10);
assert.strictEqual(advanceClock(SESSION_BUDGET_SECONDS - 2, 10, true), SESSION_BUDGET_SECONDS);
assert.strictEqual(isBudgetExhausted(SESSION_BUDGET_SECONDS), true);
assert.strictEqual(isBudgetExhausted(3599), false);
console.log('ALL SESSION LOGIC TESTS PASS');
