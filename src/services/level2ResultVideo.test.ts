import assert from 'node:assert/strict';
import { buildLevel2ResultVideoRequest } from './level2ResultVideo';

const request = buildLevel2ResultVideoRequest({
  characterProfile: {
    name: 'barry the shothead',
    title: 'Career Pathfinder',
    yearsOfExperience: 'Mid Career',
    primaryGoal: 'Find direction',
    selectedCharacterId: 'lyra-starlight',
    characterAvatar: '✨',
    characterImagePath: '/assets/Characters/starlight.png',
    characterArchetype: 'Concept Alchemist & Innovation Catalyst (ENFP / INFP)',
    characterBackstory: 'A visionary.',
    characterBonus: '+15% creative resonance',
    isConfigured: true
  },
  personality: {
    resolvedType: 'INTJ-A',
    scores: { E: 30, I: 70, N: 70, S: 30, T: 65, F: 35, J: 80, P: 20 },
    answers: {}
  },
  level1StoryData: {
    choices: { s1: 'A' },
    relics: [{ name: 'Chronometer of Cadence' }],
    classId: 'strategist'
  },
  level2AssessmentData: {
    likertAnswers: Array(60).fill(0),
    verificationResult: {
      local: { energy: 30, mind: 70, nature: 65, tactics: 80, identity: 55 },
      type: 'INTJ-A',
      role: 'Architect',
      isVerified: false,
      verificationSource: 'local'
    },
    completedAt: '2026-08-21T00:00:00.000Z'
  }
} as any);

assert.equal(request.playerName, 'barry the shothead');
assert.equal(request.avatarLabel, 'Concept Alchemist & Innovation Catalyst (ENFP / INFP)');
assert.equal(request.characterImagePath, '/assets/Characters/starlight.png');
assert.equal(request.personalityType, 'INTJ-A');
assert.equal(request.personalityRole, 'Architect');
assert.match(request.questDetails, /Chronometer of Cadence/);

console.log('level2ResultVideo tests passed');
