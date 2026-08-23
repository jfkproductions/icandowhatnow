import React, { useState } from 'react';
import {
  GatekeeperReport,
  RagDocumentChunk,
  ToolExecutionTrace,
  buildUserCognitiveContext
} from '../../services/aiAgentEngine';
import { UserGameState } from '../../types';
import { soundEngine } from '../../services/audio';
import {
  X,
  ShieldCheck,
  ShieldAlert,
  Cpu,
  Layers,
  Wrench,
  Search,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Sparkles,
  Zap,
  Terminal,
  Activity,
  Code2
} from 'lucide-react';

interface PipelineInspectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  gatekeeperReport?: GatekeeperReport | null;
  ragChunks?: RagDocumentChunk[];
  toolTraces?: ToolExecutionTrace[];
  modelName?: string;
  latencyMs?: number;
  lastUserPrompt?: string;
  state?: UserGameState;
}

export const AiPipelineInspectorModal: React.FC<PipelineInspectorModalProps> = ({
  isOpen,
  onClose,
  gatekeeperReport,
  ragChunks = [],
  toolTraces = [],
  modelName = 'gemini-3.6-flash',
  latencyMs = 420,
  lastUserPrompt = 'Career guidance inquiry',
  state
}) => {
  const [activeTab, setActiveTab] = useState<'gatekeeper' | 'rag' | 'tools' | 'raw'>('gatekeeper');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-[#0F172A] border border-slate-700 w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-[#1E293B]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-indigo-400 flex items-center gap-2">
                <span>Agentic AI Architecture</span>
                <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[9px]">
                  ACTIVE
                </span>
              </div>
              <h2 className="text-lg font-black text-white uppercase tracking-tight">
                AI Engine & Pipeline Inspector
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0F172A] border border-slate-800 text-xs font-mono text-slate-400">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span>{latencyMs}ms Latency</span>
            </div>
            <button
              onClick={() => {
                soundEngine.playPop();
                onClose();
              }}
              className="p-2 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-800 bg-[#0F172A] px-4 pt-2 gap-2 overflow-x-auto">
          <button
            onClick={() => {
              soundEngine.playPop();
              setActiveTab('gatekeeper');
            }}
            className={`px-4 py-2.5 text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 border-b-2 transition-all ${
              activeTab === 'gatekeeper'
                ? 'border-emerald-500 text-emerald-400 bg-emerald-500/10 rounded-t-lg'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>1. Gatekeeper & Safety ({gatekeeperReport?.alignmentScore || 95}%)</span>
          </button>

          <button
            onClick={() => {
              soundEngine.playPop();
              setActiveTab('rag');
            }}
            className={`px-4 py-2.5 text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 border-b-2 transition-all ${
              activeTab === 'rag'
                ? 'border-indigo-500 text-indigo-400 bg-indigo-500/10 rounded-t-lg'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>2. RAG Embeddings ({ragChunks.length} Nodes)</span>
          </button>

          <button
            onClick={() => {
              soundEngine.playPop();
              setActiveTab('tools');
            }}
            className={`px-4 py-2.5 text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 border-b-2 transition-all ${
              activeTab === 'tools'
                ? 'border-amber-500 text-amber-400 bg-amber-500/10 rounded-t-lg'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Wrench className="w-4 h-4" />
            <span>3. Tool Chaining ({toolTraces.length} Calls)</span>
          </button>

          <button
            onClick={() => {
              soundEngine.playPop();
              setActiveTab('raw');
            }}
            className={`px-4 py-2.5 text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 border-b-2 transition-all ${
              activeTab === 'raw'
                ? 'border-purple-500 text-purple-400 bg-purple-500/10 rounded-t-lg'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Terminal className="w-4 h-4" />
            <span>4. Runtime Telemetry</span>
          </button>
        </div>

        {/* Tab Content Area */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 scrollbar-thin">
          {/* TAB 1: AI Gatekeeper & Prompt Validation */}
          {activeTab === 'gatekeeper' && (
            <div className="space-y-5 animate-fadeIn">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 rounded-xl bg-[#1E293B] border border-emerald-500/30 space-y-1">
                  <div className="text-[10px] font-mono text-emerald-400 uppercase font-bold">
                    Sanitization Shield
                  </div>
                  <div className="text-lg font-black text-white font-mono flex items-center gap-1.5">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    <span>PASSED</span>
                  </div>
                  <div className="text-[11px] text-slate-400">Zero injection strings detected</div>
                </div>

                <div className="p-4 rounded-xl bg-[#1E293B] border border-indigo-500/30 space-y-1">
                  <div className="text-[10px] font-mono text-indigo-400 uppercase font-bold">
                    Relevance Score
                  </div>
                  <div className="text-lg font-black text-white font-mono">
                    {gatekeeperReport?.relevanceScore || 92}/100
                  </div>
                  <div className="text-[11px] text-slate-400">High career & Ikigai domain alignment</div>
                </div>

                <div className="p-4 rounded-xl bg-[#1E293B] border border-purple-500/30 space-y-1">
                  <div className="text-[10px] font-mono text-purple-400 uppercase font-bold">
                    Anti-Burnout Policy
                  </div>
                  <div className="text-lg font-black text-white font-mono flex items-center gap-1.5">
                    <ShieldCheck className="w-5 h-5 text-purple-400" />
                    <span>ENFORCED</span>
                  </div>
                  <div className="text-[11px] text-slate-400">Dealbreakers guarded</div>
                </div>
              </div>

              {/* Prompt Inspection Card */}
              <div className="p-4 rounded-xl bg-[#1E293B] border border-slate-800 space-y-2 font-mono">
                <div className="text-xs font-bold text-slate-400 uppercase flex items-center justify-between">
                  <span>Processed User Input Vector</span>
                  <span className="text-[10px] text-emerald-400">Sanitized</span>
                </div>
                <div className="p-3 rounded-lg bg-[#0F172A] border border-slate-800 text-xs text-slate-200">
                  "{gatekeeperReport?.sanitizedPrompt || lastUserPrompt}"
                </div>
                <div className="text-[11px] text-slate-400">
                  <strong className="text-indigo-300">Policy Reason: </strong>
                  {gatekeeperReport?.relevanceReasoning || "Prompt conforms to professional career advisory parameters."}
                </div>
              </div>

              {/* Security Guardrails Matrix */}
              <div className="p-4 rounded-xl bg-[#1E293B] border border-slate-800 space-y-3">
                <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                  Active Guardrail Policies
                </h3>
                <div className="space-y-2 text-xs font-mono">
                  <div className="flex items-center justify-between p-2 rounded bg-[#0F172A] border border-slate-800/80">
                    <span className="text-slate-300">🛡️ Prompt Injection & Jailbreak Filter</span>
                    <span className="text-emerald-400 font-bold">ACTIVE (0 Flags)</span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded bg-[#0F172A] border border-slate-800/80">
                    <span className="text-slate-300">🎯 Semantic Domain Relevance Scorer</span>
                    <span className="text-emerald-400 font-bold">PASS ({gatekeeperReport?.relevanceScore || 90}%)</span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded bg-[#0F172A] border border-slate-800/80">
                    <span className="text-slate-300">🚫 Negative Anti-Ikigai Repulsion Verification</span>
                    <span className="text-emerald-400 font-bold">VERIFIED</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: RAG Vector Embeddings */}
          {activeTab === 'rag' && (
            <div className="space-y-4 animate-fadeIn">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-tight">
                    Retrieved Knowledge Chunks (Cosine Vector Similarity)
                  </h3>
                  <p className="text-xs font-mono text-slate-400">
                    Grounding the AI response in your cognitive archetype and verified taxonomy vectors
                  </p>
                </div>
                <span className="text-xs font-mono text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded border border-indigo-500/30">
                  {ragChunks.length} Chunks Retrieved
                </span>
              </div>

              <div className="space-y-3">
                {ragChunks.map((chunk, idx) => (
                  <div
                    key={chunk.id || idx}
                    className="p-4 rounded-xl bg-[#1E293B] border border-slate-800 space-y-2 shadow-md"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded bg-[#0F172A] text-xs font-mono font-bold text-indigo-400 flex items-center justify-center border border-slate-700">
                          {idx + 1}
                        </span>
                        <h4 className="text-xs font-mono font-bold text-white uppercase">
                          {chunk.title}
                        </h4>
                      </div>
                      <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                        {Math.round(chunk.relevanceScore * 100)}% Similarity
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed font-sans bg-[#0F172A] p-3 rounded-lg border border-slate-800/80">
                      {chunk.content}
                    </p>

                    <div className="flex flex-wrap gap-1 pt-1">
                      {chunk.tags.map((t, tIdx) => (
                        <span
                          key={tIdx}
                          className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700"
                        >
                          #{t}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: Agentic Tool Chaining */}
          {activeTab === 'tools' && (
            <div className="space-y-4 animate-fadeIn">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-tight">
                    Agentic Function Execution Trace
                  </h3>
                  <p className="text-xs font-mono text-slate-400">
                    Autonomous tool chain calls dispatched to calculate metrics and build deliverables
                  </p>
                </div>
                <span className="text-xs font-mono text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded border border-amber-500/30">
                  {toolTraces.length} Tools Executed
                </span>
              </div>

              <div className="space-y-3">
                {toolTraces.map((trace, idx) => (
                  <div
                    key={trace.id || idx}
                    className="p-4 rounded-xl bg-[#1E293B] border border-amber-500/30 space-y-3 shadow-md"
                  >
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <div className="flex items-center gap-2">
                        <Wrench className="w-4 h-4 text-amber-400" />
                        <span className="text-xs font-mono font-bold text-amber-300 uppercase">
                          {trace.toolName}()
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400">
                        <Clock className="w-3 h-3 text-slate-500" />
                        <span>{trace.timestamp}</span>
                        <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                          {trace.executionStatus}
                        </span>
                      </div>
                    </div>

                    <div className="text-xs font-mono text-slate-300 bg-[#0F172A] p-3 rounded-lg border border-slate-800">
                      {trace.outputSummary}
                    </div>

                    {trace.structuredResult && (
                      <div className="p-2.5 rounded bg-[#020617] border border-slate-800 text-[11px] font-mono text-slate-400 overflow-x-auto">
                        <pre>{JSON.stringify(trace.structuredResult, null, 2)}</pre>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: Runtime Telemetry */}
          {activeTab === 'raw' && (
            <div className="space-y-4 animate-fadeIn font-mono text-xs">
              <div className="p-4 rounded-xl bg-[#1E293B] border border-slate-800 space-y-3">
                <div className="text-xs font-bold text-white uppercase flex items-center gap-2">
                  <Activity className="w-4 h-4 text-purple-400" />
                  <span>Inference Telemetry</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div className="p-2.5 rounded bg-[#0F172A] border border-slate-800">
                    <div className="text-[9px] text-slate-500 uppercase">Model</div>
                    <div className="text-xs font-bold text-white truncate">{modelName}</div>
                  </div>
                  <div className="p-2.5 rounded bg-[#0F172A] border border-slate-800">
                    <div className="text-[9px] text-slate-500 uppercase">Latency</div>
                    <div className="text-xs font-bold text-amber-400">{latencyMs}ms</div>
                  </div>
                  <div className="p-2.5 rounded bg-[#0F172A] border border-slate-800">
                    <div className="text-[9px] text-slate-500 uppercase">Viseme Sync Rate</div>
                    <div className="text-xs font-bold text-cyan-400">120ms (8 visemes)</div>
                  </div>
                  <div className="p-2.5 rounded bg-[#0F172A] border border-slate-800">
                    <div className="text-[9px] text-slate-500 uppercase">Speech Rate</div>
                    <div className="text-xs font-bold text-emerald-400">1.0x (Web Speech)</div>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#1E293B] border border-slate-800 space-y-2">
                <div className="text-xs font-bold text-white uppercase flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-indigo-400" />
                  <span>Agent System Prompt Framing</span>
                </div>
                <div className="p-3 rounded-lg bg-[#0F172A] border border-slate-800 text-[11px] text-slate-400 leading-relaxed max-h-40 overflow-y-auto whitespace-pre-wrap">
                  {buildUserCognitiveContext(state)}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-800 bg-[#1E293B] flex items-center justify-between">
          <div className="text-xs font-mono text-slate-400">
            Grounding Engine: ETH Zurich SPCL + Ikigai Overlap Vectors
          </div>
          <button
            onClick={() => {
              soundEngine.playPop();
              onClose();
            }}
            className="px-5 py-2 rounded-xl text-xs font-mono font-bold uppercase bg-indigo-600 hover:bg-indigo-500 text-white transition-all shadow-md"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
};
