import { AiConfig } from '../types';

export type ServerAiConfig = Omit<AiConfig, 'apiKey' | 'googleApiKey' | 'openaiApiKey' | 'customApiKey'>;

export const sanitizeAiConfigForServer = (config?: Partial<AiConfig> | null): ServerAiConfig => ({
  provider: config?.provider || 'google',
  customBaseUrl: config?.customBaseUrl,
  customModel: config?.customModel,
  googleModel: config?.googleModel,
  status: config?.status,
  lastTestedModel: config?.lastTestedModel
});

export const sanitizeGameStateForServer = <T extends { aiConfig?: Partial<AiConfig> | null }>(state: T) => ({
  ...state,
  aiConfig: sanitizeAiConfigForServer(state.aiConfig)
});

export const clearClientAiSecrets = (config: AiConfig): AiConfig => ({
  ...config,
  apiKey: '',
  googleApiKey: '',
  openaiApiKey: '',
  customApiKey: ''
});
