import assert from 'node:assert/strict';
import {
  buildPersonalityDossier,
  buildPersonalityDossierRequest,
  getFallbackDossierCareers,
  getPersonalitySourceUrl
} from './personalityDossier';
import { UserGameState } from '../types';

const state = {
  characterProfile: {
    name: 'barry the shothead',
    title: 'Career Pathfinder',
    selectedCharacterId: 'lyra',
    characterAvatar: 'brain',
    characterImagePath: '/avatars/lyra.png',
    characterArchetype: 'Concept Alchemist',
    characterBackstory: 'A lab-born strategist looking for the missing file.',
    characterBonus: '+15% Pattern Detection',
    yearsOfExperience: '5-10',
    primaryGoal: 'Career clarity',
    isConfigured: true
  },
  personality: {
    resolvedType: 'INTJ-A',
    scores: { E: 10, I: 90, N: 84, S: 16, T: 75, F: 25, J: 70, P: 30 },
    answers: { q1: 'A', q2: 'B' }
  },
  level1StoryData: {
    choices: { s1: 'A', s2: 'B', s3: 'A' },
    relics: [{ name: 'Memory Shard' }],
    completedAt: '2026-08-21T10:00:00.000Z'
  },
  level2AssessmentData: {
    likertAnswers: new Array(60).fill(1),
    verificationResult: {
      type: 'INTJ-A',
      role: 'Architect'
    }
  }
} as unknown as UserGameState;

assert.equal(getPersonalitySourceUrl('INTJ-A'), 'https://www.16personalities.com/intj-personality');

const request = buildPersonalityDossierRequest(state);
assert.equal(request.playerName, 'barry the shothead');
assert.equal(request.personalityType, 'INTJ-A');
assert.equal(request.baseType, 'INTJ');
assert.equal(request.personalityRole, 'Architect');
assert.equal(request.characterImagePath, '/avatars/lyra.png');
assert.match(request.questDetails, /60 calibration answers/);

const dossier = buildPersonalityDossier(request);
assert.equal(dossier.sourceUrl, 'https://www.16personalities.com/intj-personality');
assert.equal(dossier.personalityRole, 'Architect');
assert.equal(dossier.pages.length, 7);
assert.deepEqual(
  dossier.pages.map((page) => page.title),
  ['Summary', 'Strengths', 'Weaknesses', 'Romantic Relationships', 'Friendships', 'Career Paths', 'Careers']
);
assert.ok(dossier.pages.every((page) => page.body.length > 0));

const careers = getFallbackDossierCareers('INTJ-A');
assert.equal(careers.length, 2);
assert.ok(careers.every((career) => career.title && career.description.length > 20));

console.log('personalityDossier tests passed');
