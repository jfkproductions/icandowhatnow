import assert from 'node:assert/strict';
import { getPrimingProfile } from './mbtiPrimingProfiles';

assert.equal(getPrimingProfile('ENTP-T').type, 'ENTP');
assert.equal(getPrimingProfile('ENTP-A').role, 'The Debater');
assert.equal(getPrimingProfile(' entp-t ').type, 'ENTP');

console.log('mbtiPrimingProfiles tests passed');
