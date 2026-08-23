import assert from 'node:assert/strict';
import { clearClientAiSecrets, sanitizeAiConfigForServer, sanitizeGameStateForServer } from './aiConfig';

const sanitized = sanitizeAiConfigForServer({
  provider: 'openai',
  apiKey: 'legacy-key',
  googleApiKey: 'legacy-google-key',
  openaiApiKey: 'legacy-openai-key',
  customApiKey: 'legacy-custom-key',
  customBaseUrl: 'https://api.example.com/v1',
  customModel: 'gpt-4o-mini',
  googleModel: 'gemini-3.6-flash',
  status: 'connected',
  lastTestedModel: 'gpt-4o-mini'
});

assert.equal(sanitized.provider, 'openai');
assert.equal(sanitized.customBaseUrl, 'https://api.example.com/v1');
assert.equal(sanitized.customModel, 'gpt-4o-mini');
assert.equal(sanitized.googleModel, 'gemini-3.6-flash');
assert.equal('apiKey' in sanitized, false);
assert.equal('googleApiKey' in sanitized, false);
assert.equal('openaiApiKey' in sanitized, false);
assert.equal('customApiKey' in sanitized, false);

const sanitizedState = sanitizeGameStateForServer({
  characterProfile: { name: 'Test Player' },
  aiConfig: {
    provider: 'google',
    apiKey: 'state-key',
    googleApiKey: 'state-google-key',
    openaiApiKey: 'state-openai-key',
    customApiKey: 'state-custom-key',
    googleModel: 'gemini-3.6-flash'
  }
});

assert.equal(sanitizedState.characterProfile.name, 'Test Player');
assert.equal(sanitizedState.aiConfig.provider, 'google');
assert.equal('apiKey' in sanitizedState.aiConfig, false);
assert.equal('googleApiKey' in sanitizedState.aiConfig, false);
assert.equal('openaiApiKey' in sanitizedState.aiConfig, false);
assert.equal('customApiKey' in sanitizedState.aiConfig, false);

const cleared = clearClientAiSecrets({
  provider: 'custom',
  apiKey: 'old',
  googleApiKey: 'old-google',
  openaiApiKey: 'old-openai',
  customApiKey: 'old-custom',
  customBaseUrl: 'https://api.example.com/v1',
  customModel: 'model-a',
  googleModel: 'gemini-3.6-flash',
  status: 'connected'
});

assert.equal(cleared.apiKey, '');
assert.equal(cleared.googleApiKey, '');
assert.equal(cleared.openaiApiKey, '');
assert.equal(cleared.customApiKey, '');
assert.equal(cleared.customBaseUrl, 'https://api.example.com/v1');
assert.equal(cleared.customModel, 'model-a');

console.log('aiConfig tests passed');
