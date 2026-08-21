import React, { useState } from 'react';
import { UserGameState, GameMode, AiProvider, AiConfig } from '../../types';
import { clearGameState } from '../../services/storage';
import { soundEngine } from '../../services/audio';
import {
  X,
  RotateCcw,
  Volume2,
  VolumeX,
  Download,
  Bot,
  Sparkles,
  Check,
  Key,
  Globe,
  Sliders,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Eye,
  EyeOff,
  Cpu
} from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  state: UserGameState;
  onUpdateState: (updater: (prev: UserGameState) => UserGameState) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  state,
  onUpdateState
}) => {
  const [activeTab, setActiveTab] = useState<'AI' | 'GAME'>('AI');
  const [showKey, setShowKey] = useState(false);
  const [testingAi, setTestingAi] = useState(false);
  const [testResult, setTestResult] = useState<{
    success: boolean;
    message: string;
    latencyMs?: number;
    model?: string;
  } | null>(null);

  if (!isOpen) return null;

  const currentAiConfig = state.aiConfig || {
    provider: 'google',
    apiKey: '',
    googleApiKey: '',
    openaiApiKey: '',
    customApiKey: '',
    customBaseUrl: 'https://api.openai.com/v1',
    customModel: 'gpt-4o-mini',
    googleModel: 'gemini-3.7-flash',
    status: 'untested'
  };

  // Resolve the API key for the currently active provider
  const getActiveKey = () => {
    switch (currentAiConfig.provider) {
      case 'openai': return currentAiConfig.openaiApiKey || currentAiConfig.apiKey || '';
      case 'custom': return currentAiConfig.customApiKey || currentAiConfig.apiKey || '';
      case 'google':
      default: return currentAiConfig.googleApiKey || currentAiConfig.apiKey || '';
    }
  };

  // Update the API key only for the currently active provider
  const handleKeyChange = (val: string) => {
    if (currentAiConfig.provider === 'openai') {
      handleUpdateAi({ openaiApiKey: val });
    } else if (currentAiConfig.provider === 'custom') {
      handleUpdateAi({ customApiKey: val });
    } else {
      handleUpdateAi({ googleApiKey: val });
    }
  };

  const handleUpdateAi = (updates: Partial<AiConfig>) => {
    setTestResult(null);
    onUpdateState((prev) => ({
      ...prev,
      aiConfig: {
        ...prev.aiConfig,
        ...updates
      }
    }));
  };

  const handleTestConnection = async () => {
    soundEngine.playPop();
    setTestingAi(true);
    setTestResult(null);

    try {
      const res = await fetch('/api/test-ai-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: currentAiConfig.provider,
          apiKey: getActiveKey(),
          customBaseUrl: currentAiConfig.customBaseUrl,
          customModel: currentAiConfig.customModel,
          googleModel: currentAiConfig.googleModel
        })
      });

      const data = await res.json();

      if (res.ok && data.success) {
        soundEngine.playVictory();
        setTestResult({
          success: true,
          message: `Connected successfully to ${data.provider.toUpperCase()}! Latency: ${data.latencyMs}ms`,
          latencyMs: data.latencyMs,
          model: data.model
        });
        handleUpdateAi({ status: 'connected', lastTestedModel: data.model });
      } else {
        setTestResult({
          success: false,
          message: data.error || 'Connection failed. Please check your key or URL.'
        });
        handleUpdateAi({ status: 'error' });
      }
    } catch (err: any) {
      setTestResult({
        success: false,
        message: err.message || 'Network error while testing connection.'
      });
      handleUpdateAi({ status: 'error' });
    } finally {
      setTestingAi(false);
    }
  };

  const handleResetGame = () => {
    if (confirm('Are you sure you want to reset all quiz progress, relics, and Ikigai tags?')) {
      soundEngine.playPop();
      clearGameState();
      window.location.reload();
    }
  };

  const handleExportJson = () => {
    soundEngine.playPop();
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(state, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', 'ikigai_game_profile.json');
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <div className="relative w-full max-w-xl bg-[#1E293B] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg bg-[#111827] text-slate-400 hover:text-white transition-colors border border-slate-800"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="space-y-1">
          <div className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5" />
            <span>Master Control & Intelligence Configuration</span>
          </div>
          <h2 className="text-xl font-black text-white uppercase tracking-tight">Settings & AI Keys</h2>
          <p className="text-xs text-slate-400 font-mono">
            Configure your AI reasoning provider (Google Gemini, OpenAI, Custom), quest length, and sound.
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-800 gap-2">
          <button
            onClick={() => setActiveTab('AI')}
            className={`pb-2.5 px-3 text-xs font-mono font-bold uppercase tracking-wider border-b-2 flex items-center gap-1.5 transition-colors ${
              activeTab === 'AI'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Bot className="w-4 h-4" />
            <span>AI Reasoning & Keys</span>
          </button>
          <button
            onClick={() => setActiveTab('GAME')}
            className={`pb-2.5 px-3 text-xs font-mono font-bold uppercase tracking-wider border-b-2 flex items-center gap-1.5 transition-colors ${
              activeTab === 'GAME'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>Game & Audio</span>
          </button>
        </div>

        {/* TAB 1: AI Provider & API Key Setup */}
        {activeTab === 'AI' && (
          <div className="space-y-5 animate-fadeIn">
            {/* Provider Selection */}
            <div className="space-y-2">
              <label className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-indigo-400" />
                <span>Select AI Provider</span>
              </label>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleUpdateAi({ provider: 'google' })}
                  className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center gap-1 font-mono ${
                    currentAiConfig.provider === 'google'
                      ? 'bg-[#111827] border-indigo-500 text-white shadow-md shadow-indigo-500/10'
                      : 'bg-[#111827]/50 border-slate-800 text-slate-400 hover:text-slate-300'
                  }`}
                >
                  <span className="text-lg">✨</span>
                  <span className="text-xs font-bold">Google Gemini</span>
                  <span className="text-[9px] text-indigo-400">Default / Fast</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleUpdateAi({ provider: 'openai', customModel: 'gpt-4o-mini' })}
                  className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center gap-1 font-mono ${
                    currentAiConfig.provider === 'openai'
                      ? 'bg-[#111827] border-emerald-500 text-white shadow-md shadow-emerald-500/10'
                      : 'bg-[#111827]/50 border-slate-800 text-slate-400 hover:text-slate-300'
                  }`}
                >
                  <span className="text-lg">🟢</span>
                  <span className="text-xs font-bold">OpenAI</span>
                  <span className="text-[9px] text-emerald-400">GPT-4o / Mini</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleUpdateAi({ provider: 'custom' })}
                  className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center gap-1 font-mono ${
                    currentAiConfig.provider === 'custom'
                      ? 'bg-[#111827] border-amber-500 text-white shadow-md shadow-amber-500/10'
                      : 'bg-[#111827]/50 border-slate-800 text-slate-400 hover:text-slate-300'
                  }`}
                >
                  <span className="text-lg">⚙️</span>
                  <span className="text-xs font-bold">Custom / Other</span>
                  <span className="text-[9px] text-amber-400">Ollama / Router</span>
                </button>
              </div>
            </div>

            {/* Provider-Specific Form Fields */}
            <div className="p-4 rounded-xl bg-[#111827] border border-slate-800 space-y-4 font-mono">
              {/* API Key Input */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold text-slate-300 uppercase">
                  <span className="flex items-center gap-1.5">
                    <Key className="w-3.5 h-3.5 text-amber-400" />
                    <span>
                      {currentAiConfig.provider === 'google'
                        ? 'Gemini API Key (Optional if server secret set)'
                        : currentAiConfig.provider === 'openai'
                        ? 'OpenAI API Key'
                        : 'Custom API Key / Bearer Token'}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowKey(!showKey)}
                    className="text-slate-400 hover:text-white text-[11px] flex items-center gap-1"
                  >
                    {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{showKey ? 'Hide' : 'Show'}</span>
                  </button>
                </div>

                <input
                  type={showKey ? 'text' : 'password'}
                  value={getActiveKey()}
                  onChange={(e) => handleKeyChange(e.target.value)}
                  placeholder={
                    currentAiConfig.provider === 'google'
                      ? 'AIzaSy...'
                      : currentAiConfig.provider === 'openai'
                      ? 'sk-proj-...'
                      : 'Enter custom API key or leave blank for local'
                  }
                  className="w-full bg-[#1E293B] border border-slate-700 rounded-lg px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Google Gemini Model Selection */}
              {currentAiConfig.provider === 'google' && (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300 uppercase">Gemini Model</label>
                  <select
                    value={currentAiConfig.googleModel || 'gemini-3.7-flash'}
                    onChange={(e) => handleUpdateAi({ googleModel: e.target.value })}
                    className="w-full bg-[#1E293B] border border-slate-700 rounded-lg px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="gemini-3.7-flash">gemini-3.7-flash (Recommended • Fast)</option>
                    <option value="gemini-2.5-flash">gemini-2.5-flash</option>
                    <option value="gemini-2.0-flash">gemini-2.0-flash</option>
                    <option value="gemini-1.5-flash">gemini-1.5-flash</option>
                    <option value="gemini-1.5-pro">gemini-1.5-pro (Deep Reasoning)</option>
                  </select>
                </div>
              )}

              {/* OpenAI Model Selection */}
              {currentAiConfig.provider === 'openai' && (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300 uppercase">OpenAI Model</label>
                  <select
                    value={currentAiConfig.customModel || 'gpt-4o-mini'}
                    onChange={(e) => handleUpdateAi({ customModel: e.target.value })}
                    className="w-full bg-[#1E293B] border border-slate-700 rounded-lg px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="gpt-4o-mini">gpt-4o-mini (Recommended • Fast & Crisp)</option>
                    <option value="gpt-4o">gpt-4o (High Reasoning)</option>
                    <option value="o3-mini">o3-mini (Deep Thought Chain)</option>
                  </select>
                </div>
              )}

              {/* Custom Endpoint Fields */}
              {currentAiConfig.provider === 'custom' && (
                <>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-300 uppercase flex items-center gap-1">
                      <Globe className="w-3.5 h-3.5 text-amber-400" />
                      <span>Custom Base URL (OpenAI-compatible)</span>
                    </label>
                    <input
                      type="text"
                      value={currentAiConfig.customBaseUrl || ''}
                      onChange={(e) => handleUpdateAi({ customBaseUrl: e.target.value })}
                      placeholder="e.g. https://openrouter.ai/api/v1 or http://localhost:11434/v1"
                      className="w-full bg-[#1E293B] border border-slate-700 rounded-lg px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-300 uppercase">Model Identifier</label>
                    <input
                      type="text"
                      value={currentAiConfig.customModel || ''}
                      onChange={(e) => handleUpdateAi({ customModel: e.target.value })}
                      placeholder="e.g. mistralai/mistral-large, llama3.3:70b, deepseek-chat"
                      className="w-full bg-[#1E293B] border border-slate-700 rounded-lg px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </>
              )}

              {/* Connection Tester Button */}
              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleTestConnection}
                  disabled={testingAi}
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold uppercase transition-all flex items-center justify-center gap-2 shadow-md shadow-indigo-600/20"
                >
                  {testingAi ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Testing API Connection...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Test AI Connection</span>
                    </>
                  )}
                </button>

                {currentAiConfig.status === 'connected' && !testResult && (
                  <div className="inline-flex items-center gap-1.5 text-xs text-emerald-400 font-bold">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Active: {currentAiConfig.lastTestedModel || currentAiConfig.provider}</span>
                  </div>
                )}
              </div>

              {/* Diagnostic Test Feedback Box */}
              {testResult && (
                <div
                  className={`p-3 rounded-lg border text-xs leading-relaxed flex items-start gap-2 animate-fadeIn ${
                    testResult.success
                      ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                      : 'bg-rose-950/40 border-rose-500/40 text-rose-300'
                  }`}
                >
                  {testResult.success ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="font-bold uppercase tracking-wider">
                      {testResult.success ? 'Connection Verified' : 'Connection Error'}
                    </div>
                    <div>{testResult.message}</div>
                  </div>
                </div>
              )}
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-[11px] font-mono text-slate-400 space-y-1">
              <div className="text-white font-bold flex items-center gap-1">
                <span>🔒 Privacy & Zero Leakage</span>
              </div>
              <p>
                API keys entered in this browser tab are retained only in your local browser state and dispatched securely through the server proxy.
              </p>
            </div>
          </div>
        )}

        {/* TAB 2: Game Settings & Audio */}
        {activeTab === 'GAME' && (
          <div className="space-y-4 animate-fadeIn">
            {/* Focus Mode */}
            <div className="p-4 rounded-xl bg-[#111827] border border-slate-800 space-y-2 font-mono">
              <div className="text-xs font-bold text-slate-300 uppercase tracking-wider">Audience & Focus Mode</div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    soundEngine.playPop();
                    onUpdateState((prev) => ({ ...prev, mode: 'PIVOT_30_40' }));
                  }}
                  className={`py-2 px-3 rounded-lg text-xs font-bold uppercase border transition-all ${
                    state.mode === 'PIVOT_30_40'
                      ? 'bg-[#1E293B] border-amber-500/50 text-amber-300'
                      : 'bg-[#1E293B]/40 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  30-40 Pivot
                </button>
                <button
                  onClick={() => {
                    soundEngine.playPop();
                    onUpdateState((prev) => ({ ...prev, mode: 'GENERAL_DISCOVERY' }));
                  }}
                  className={`py-2 px-3 rounded-lg text-xs font-bold uppercase border transition-all ${
                    state.mode === 'GENERAL_DISCOVERY'
                      ? 'bg-[#1E293B] border-rose-500/50 text-rose-300'
                      : 'bg-[#1E293B]/40 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Discovery
                </button>
              </div>
            </div>

            {/* Audio Toggle */}
            <div className="p-4 rounded-xl bg-[#111827] border border-slate-800 flex items-center justify-between font-mono">
              <div>
                <div className="text-xs font-bold text-slate-300 uppercase tracking-wider">Audio Feedback (Synthesized)</div>
                <p className="text-[11px] text-slate-400 mt-0.5">Card swipes, pops, loot fanfare & chimes</p>
              </div>
              <button
                onClick={() => {
                  const next = !state.soundEnabled;
                  soundEngine.setEnabled(next);
                  onUpdateState((prev) => ({ ...prev, soundEnabled: next }));
                  if (next) soundEngine.playPop();
                }}
                className={`p-2 rounded-lg border transition-colors ${
                  state.soundEnabled
                    ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                    : 'bg-[#1E293B] text-slate-500 border-slate-800'
                }`}
              >
                {state.soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
              </button>
            </div>

            {/* Export JSON Profile */}
            <div className="p-4 rounded-xl bg-[#111827] border border-slate-800 flex items-center justify-between font-mono">
              <div>
                <div className="text-xs font-bold text-slate-300 uppercase tracking-wider">Backup / Export Profile</div>
                <p className="text-[11px] text-slate-400 mt-0.5">Save your MBTI answers and Ikigai state as JSON</p>
              </div>
              <button
                onClick={handleExportJson}
                className="px-3 py-2 rounded-lg bg-[#1E293B] hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-bold uppercase flex items-center gap-1.5 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export</span>
              </button>
            </div>

            {/* Reset All Progress */}
            <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-500/30 flex items-center justify-between font-mono">
              <div>
                <div className="text-xs font-bold text-rose-400 uppercase tracking-wider">Reset Game Progress</div>
                <p className="text-[11px] text-slate-400 mt-0.5">Clear local storage and start a fresh campaign</p>
              </div>
              <button
                onClick={handleResetGame}
                className="px-3 py-2 rounded-lg bg-rose-900/40 hover:bg-rose-900/60 border border-rose-500/40 text-rose-300 text-xs font-bold uppercase flex items-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        )}

        <div className="pt-2 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-[#111827] hover:bg-slate-800 border border-slate-700 text-white font-mono text-xs font-bold uppercase transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

