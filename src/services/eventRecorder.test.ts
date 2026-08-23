import assert from 'assert';

const store: Record<string, string> = {};
(globalThis as any).localStorage = {
  getItem: (k: string) => store[k] ?? null,
  setItem: (k: string, v: string) => { store[k] = v; },
  removeItem: (k: string) => { delete store[k]; }
};

import { recordEvent, getEventLog, getEventsByType, clearEventLog, EVENT_LOG_KEY } from './eventRecorder';

const t1 = () => {
  clearEventLog();
  recordEvent('LEVEL5_SIMS', 'career_trial_completed', { careerId: 'c1', rating: 'LOVED_IT' });
  const log = getEventLog();
  assert.strictEqual(log.length, 1);
  assert.strictEqual(log[0].type, 'career_trial_completed');
  assert.ok(log[0].ts);
};
const t2 = () => {
  recordEvent('LEVEL6_WORLD', 'zone_entered');
  assert.strictEqual(getEventsByType('zone_entered').length, 1);
};
const t3 = () => {
  clearEventLog();
  assert.strictEqual(getEventLog().length, 0);
  assert.strictEqual(JSON.parse(store[EVENT_LOG_KEY]).length, 0);
};
const t4 = () => {
  store[EVENT_LOG_KEY] = 'null';
  recordEvent('LEVEL5_SIMS', 'x');
  assert.strictEqual(getEventLog().length, 1);
};
const t5 = () => {
  store[EVENT_LOG_KEY] = '{"a":1}';
  assert.deepStrictEqual(getEventLog(), []);
  assert.deepStrictEqual(getEventsByType('x'), []);
};
[t1, t2, t3, t4, t5].forEach((t, i) => { try { t(); console.log(`t${i + 1} PASS`); } catch (e) { console.error(`t${i + 1} FAIL`, e); process.exit(1); } });
console.log('ALL EVENT RECORDER TESTS PASS');
