// Standalone verification for the official MBTI scoring + question data.
// Run with: npx tsx src/services/mbtiOfficialScoring.test.ts
import { OFFICIAL_MBTI_QUESTIONS } from '../data/mbtiOfficialQuestions';
import {
  scoreOfficialMBTI,
  determineMBTIType,
  QUESTION_INDEX_TO_AXIS
} from './mbtiOfficialScoring';

let failures = 0;
function assert(cond: boolean, msg: string) {
  if (!cond) {
    console.error(`  ✗ FAIL: ${msg}`);
    failures++;
  } else {
    console.log(`  ✓ ${msg}`);
  }
}

console.log('1) Question data integrity');
assert(OFFICIAL_MBTI_QUESTIONS.length === 60, 'exactly 60 questions');

const ids = OFFICIAL_MBTI_QUESTIONS.map((q) => q.id);
const uniqueIds = new Set(ids);
assert(uniqueIds.size === 60, 'all question ids are unique');
assert(ids.every((id, i) => id === i), 'id equals array index (0-59)');

const perAxis = { EI: 0, NS: 0, TF: 0, JP: 0 } as Record<string, number>;
for (const q of OFFICIAL_MBTI_QUESTIONS) {
  perAxis[q.axis]++;
  assert(q.direction === 'positive' || q.direction === 'negative', `${q.id}: valid direction`);
}
assert(perAxis.EI === 15 && perAxis.NS === 15 && perAxis.TF === 15 && perAxis.JP === 15,
  `15 questions per axis (EI=${perAxis.EI} NS=${perAxis.NS} TF=${perAxis.TF} JP=${perAxis.JP})`);

assert(Object.keys(QUESTION_INDEX_TO_AXIS).length === 60, 'axis map covers all 60 indices');

console.log('2) Scoring invariants');
const allAgree = Array(60).fill(-3);
const allDisagree = Array(60).fill(3);
const codeAgree = determineMBTIType(scoreOfficialMBTI(allAgree)).code.slice(0, 4);
const codeDisagree = determineMBTIType(scoreOfficialMBTI(allDisagree)).code.slice(0, 4);
const opposites: Record<string, string> = { E: 'I', I: 'E', N: 'S', S: 'N', T: 'F', F: 'T', J: 'P', P: 'J' };
let flipped = true;
for (let i = 0; i < 4; i++) {
  if (opposites[codeAgree[i]] !== codeDisagree[i]) flipped = false;
}
assert(flipped, `all-agree (${codeAgree}) is opposite of all-disagree (${codeDisagree})`);

let threw = false;
try { scoreOfficialMBTI(Array(59).fill(0)); } catch { threw = true; }
assert(threw, 'throws when answer count !== 60');

console.log(failures === 0 ? '\nALL CHECKS PASSED' : `\n${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
