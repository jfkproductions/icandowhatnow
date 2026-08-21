import assert from 'node:assert/strict';
import {
  ARCADE_ROUND_COUNT,
  ARCADE_ROUND_SECONDS,
  calculateArcadeScore,
  getArcadeRoundLabel
} from './arcadeLogic';

assert.equal(ARCADE_ROUND_COUNT, 3);
assert.equal(ARCADE_ROUND_SECONDS, 30);

assert.deepEqual(
  calculateArcadeScore({
    answers: 7,
    streak: 4,
    secondsLeft: 12,
    round: 2
  }),
  {
    base: 700,
    streakBonus: 120,
    speedBonus: 60,
    roundBonus: 50,
    total: 930
  }
);

assert.equal(getArcadeRoundLabel(1), 'Signal Rush');
assert.equal(getArcadeRoundLabel(2), 'Instinct Sprint');
assert.equal(getArcadeRoundLabel(3), 'Identity Surge');
assert.equal(getArcadeRoundLabel(4), 'Lightning Round');

console.log('arcadeLogic tests passed');
