// ==========================================
// MULTI-AGENT AI COUNCIL (ETH Zurich MBTI-in-Thoughts)
// Implements 3 Collaboration Protocols:
// 1. Majority Voting (Isolated Reasoning)
// 2. Shared Blackboard (Decentralized Dialogue)
// 3. Self-Reflective Scratchpad (Private Thoughts -> Public Consensus)
// ==========================================

import React, { useState } from 'react';
import { UserGameState } from '../../types';
import { soundEngine } from '../../services/audio';
import { sanitizeAiConfigForServer, sanitizeGameStateForServer } from '../../services/aiConfig';
import {
  Users,
  Brain,
  Sparkles,
  Vote,
  MessageSquare,
  BookOpen,
  CheckCircle,
  Play,
  RotateCcw,
  X,
  ArrowRight,
  Shield,
  Zap,
  Award,
  Loader2,
  TrendingUp,
  Cpu
} from 'lucide-react';

interface CouncilMember {
  id: string;
  name: string;
  role: string;
  mbti: string;
  avatar: string;
  perspective: string;
}

interface Deliberation {
  agentId: string;
  agentName: string;
  agentRole: string;
  mbti: string;
  avatar: string;
  stage: string;
  scratchpad?: string;
  thoughtContent: string;
  recommendedPivot?: string;
  confidenceScore: number;
}

interface ConsensusSummary {
  winningPivot: string;
  consensusStrength: number;
  synthesisNarrative: string;
  actionableRoadmap: string[];
  riskMitigation: string[];
}

interface MultiAgentCouncilModalProps {
  isOpen: boolean;
  onClose: () => void;
  state: UserGameState;
  targetPivots?: Array<{ title: string; matchScore?: number; rationale?: string }>;
  onAdoptPivot?: (pivotTitle: string) => void;
}

export const MultiAgentCouncilModal: React.FC<MultiAgentCouncilModalProps> = ({
  isOpen,
  onClose,
  state,
  targetPivots = [],
  onAdoptPivot
}) => {
  const [selectedProtocol, setSelectedProtocol] = useState<'scratchpad' | 'blackboard' | 'majority_voting'>('scratchpad');
  const [isLoading, setIsLoading] = useState(false);
  const [hasRun, setHasRun] = useState(false);
  const [deliberations, setDeliberations] = useState<Deliberation[]>([]);
  const [consensus, setConsensus] = useState<ConsensusSummary | null>(null);
  const [isAiGenerated, setIsAiGenerated] = useState(false);

  if (!isOpen) return null;

  const characterName = state.characterProfile?.name || 'Seeker';
  const resolvedType = state.personality?.resolvedType || 'INTJ';

  const defaultMembers: CouncilMember[] = [
    {
      id: 'agent-strategist',
      name: 'Valen',
      role: 'Chief Strategy Officer',
      mbti: 'ENTJ',
      avatar: '👑',
      perspective: 'Market scale, executive leverage, ROI, and aggressive execution.'
    },
    {
      id: 'agent-analyst',
      name: 'Dr. Kaelen',
      role: 'Principal Systems Architect',
      mbti: 'INTP',
      avatar: '🔬',
      perspective: 'Technical feasibility, cognitive depth, and system mechanics.'
    },
    {
      id: 'agent-advocate',
      name: 'Lyra',
      role: 'Ikigai & Harmony Catalyst',
      mbti: 'ENFP',
      avatar: '✨',
      perspective: 'Personal fulfillment, passion alignment, and anti-burnout safety.'
    }
  ];

  const handleRunCouncil = async () => {
    soundEngine.playPop();
    setIsLoading(true);
    setHasRun(true);

    try {
      const response = await fetch('/api/multi-agent-council', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          protocol: selectedProtocol,
          userProfile: sanitizeGameStateForServer(state),
          targetPivots,
          aiConfig: sanitizeAiConfigForServer(state.aiConfig)
        })
      });

      const data = await response.json();
      if (data.success) {
        setDeliberations(data.deliberations || []);
        setConsensus(data.consensusSummary || null);
        setIsAiGenerated(Boolean(data.isAiGenerated));
        soundEngine.playSuccess();
      } else {
        throw new Error(data.error || 'Failed to convene council');
      }
    } catch (err) {
      console.warn('Council error fallback triggered:', err);
      // Local fallback
      const topTitle = targetPivots[0]?.title || 'AI Solutions Architect';
      setDeliberations([
        {
          agentId: 'agent-strategist',
          agentName: 'Valen',
          agentRole: 'Chief Strategy Officer',
          mbti: 'ENTJ',
          avatar: '👑',
          stage: selectedProtocol === 'scratchpad' ? 'scratchpad_reflection' : 'deliberation',
          scratchpad: `User archetype is ${resolvedType}. Target must support high leverage without bureaucratic drag.`,
          thoughtContent: `From a strategic perspective, "${topTitle}" provides the highest defensibility and executive trajectory for ${characterName}.`,
          recommendedPivot: topTitle,
          confidenceScore: 94
        },
        {
          agentId: 'agent-analyst',
          agentName: 'Dr. Kaelen',
          agentRole: 'Principal Systems Architect',
          mbti: 'INTP',
          avatar: '🔬',
          stage: selectedProtocol === 'scratchpad' ? 'scratchpad_reflection' : 'deliberation',
          scratchpad: `Analyzed cognitive complexity. ${resolvedType} analytical synthesis directly matches requirements.`,
          thoughtContent: `I checked the core skill requirements. "${topTitle}" has a steep but rewarding learning curve that directly utilizes ${resolvedType} pattern recognition.`,
          recommendedPivot: topTitle,
          confidenceScore: 90
        },
        {
          agentId: 'agent-advocate',
          agentName: 'Lyra',
          agentRole: 'Ikigai & Harmony Catalyst',
          mbti: 'ENFP',
          avatar: '✨',
          stage: selectedProtocol === 'scratchpad' ? 'scratchpad_reflection' : 'deliberation',
          scratchpad: `Ikigai verification: High intrinsic motivation and strong alignment with personal meaning.`,
          thoughtContent: `This pivot honors ${characterName}'s Ikigai pillars, balancing intellectual autonomy with tangible human impact.`,
          recommendedPivot: topTitle,
          confidenceScore: 96
        }
      ]);
      setConsensus({
        winningPivot: topTitle,
        consensusStrength: 93,
        synthesisNarrative: `The Council unanimously ratified "${topTitle}" as ${characterName}'s premier career pivot vector.`,
        actionableRoadmap: [
          `Phase 1: Build deep competence in foundational frameworks tailored to ${resolvedType} strengths.`,
          `Phase 2: Create a high-visibility portfolio showcase demonstrating tangible business ROI.`,
          `Phase 3: Position yourself in high-leverage advisory and leadership roles.`
        ],
        riskMitigation: [
          'Maintain balanced weekly focus blocks to avoid hyperfocus burnout.',
          'Form peer accountability pods to ensure continuous feedback.'
        ]
      });
      setIsAiGenerated(false);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-fadeIn">
      <div className="bg-[#1E293B] border border-slate-700/80 rounded-2xl max-w-4xl w-full p-5 sm:p-8 shadow-2xl space-y-6 my-auto max-h-[92vh] overflow-y-auto">
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-lg">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-xl font-bold font-mono text-white">
                  Multi-Agent AI Advisory Council
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
                  ETH Zurich MiT
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono">
                Decentralized cognitive deliberation & consensus on your career pivots for <strong className="text-white">{characterName}</strong> ({resolvedType})
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              soundEngine.playPop();
              onClose();
            }}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Protocol Selector */}
        <div className="space-y-2">
          <label className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-indigo-400" />
            <span>Select Multi-Agent Collaboration Protocol:</span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              onClick={() => setSelectedProtocol('scratchpad')}
              className={`p-3 rounded-xl border text-left font-mono transition-all ${
                selectedProtocol === 'scratchpad'
                  ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-md'
                  : 'bg-[#111827] border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-300">
                <Brain className="w-4 h-4" />
                <span>3. Self-Reflective Scratchpad</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-1 leading-snug">
                Agents deliberate in private memory buffers before contributing to shared consensus.
              </p>
            </button>

            <button
              onClick={() => setSelectedProtocol('blackboard')}
              className={`p-3 rounded-xl border text-left font-mono transition-all ${
                selectedProtocol === 'blackboard'
                  ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-md'
                  : 'bg-[#111827] border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-300">
                <MessageSquare className="w-4 h-4" />
                <span>2. Shared Blackboard</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-1 leading-snug">
                Decentralized multi-turn dialogue with continuous peer refinement on a public board.
              </p>
            </button>

            <button
              onClick={() => setSelectedProtocol('majority_voting')}
              className={`p-3 rounded-xl border text-left font-mono transition-all ${
                selectedProtocol === 'majority_voting'
                  ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-md'
                  : 'bg-[#111827] border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-300">
                <Vote className="w-4 h-4" />
                <span>1. Majority Voting</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-1 leading-snug">
                Parallel isolated reasoning where agents independently cast weighted votes.
              </p>
            </button>
          </div>
        </div>

        {/* Council Members Preview */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {defaultMembers.map((agent) => (
            <div key={agent.id} className="p-3 rounded-xl bg-[#111827] border border-slate-800 space-y-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-base">{agent.avatar}</span>
                  <div>
                    <div className="text-xs font-bold text-white font-mono">{agent.name}</div>
                    <div className="text-[10px] text-indigo-300 font-mono">{agent.role}</div>
                  </div>
                </div>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#1E293B] border border-slate-700 text-amber-300 font-bold">
                  {agent.mbti}
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-mono">{agent.perspective}</p>
            </div>
          ))}
        </div>

        {/* Run Button */}
        {!hasRun && (
          <button
            onClick={handleRunCouncil}
            disabled={isLoading}
            className="w-full py-3.5 rounded-xl font-mono text-sm font-bold bg-gradient-to-r from-indigo-600 to-rose-600 hover:from-indigo-500 hover:to-rose-500 text-white shadow-xl shadow-indigo-600/25 transition-all flex items-center justify-center gap-2 uppercase tracking-wider"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Convening Council Chamber...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                <span>Convene Council & Begin Deliberation</span>
              </>
            )}
          </button>
        )}

        {/* Deliberations & Consensus Results */}
        {hasRun && (
          <div className="space-y-6 animate-fadeIn">
            {/* Live Deliberation Stream */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-300 uppercase tracking-wider">
                <span className="flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4 text-indigo-400" />
                  <span>Council Debate Transcript:</span>
                </span>
                <span className="text-[10px] text-slate-400 font-normal">
                  {isAiGenerated ? '✨ Live Multi-Persona LLM' : '⚙️ Procedural Multi-Agent Synthesis'}
                </span>
              </div>

              <div className="space-y-3">
                {deliberations.map((d, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-[#111827] border border-slate-800 space-y-2.5 hover:border-slate-700 transition-colors"
                  >
                    <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{d.avatar}</span>
                        <div>
                          <div className="text-xs font-bold text-white font-mono flex items-center gap-1.5">
                            <span>{d.agentName}</span>
                            <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#1E293B] text-amber-300 border border-slate-700">
                              {d.mbti} · {d.agentRole}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono text-emerald-400 font-bold px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30">
                          {d.confidenceScore}% Confidence
                        </span>
                      </div>
                    </div>

                    {/* Scratchpad Private Reflection (if present) */}
                    {d.scratchpad && (
                      <div className="p-2.5 rounded-lg bg-[#1E293B]/90 border border-indigo-500/20 text-[11px] font-mono text-indigo-300 italic">
                        🔒 <strong className="text-indigo-200">Private Scratchpad:</strong> {d.scratchpad}
                      </div>
                    )}

                    {/* Speech / Argument */}
                    <p className="text-xs text-slate-200 font-mono leading-relaxed">
                      "{d.thoughtContent}"
                    </p>

                    {d.recommendedPivot && (
                      <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400 pt-1">
                        <span>Recommended Direction:</span>
                        <strong className="text-white bg-[#1E293B] px-2 py-0.5 rounded border border-slate-700">
                          {d.recommendedPivot}
                        </strong>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Unanimous Consensus Block */}
            {consensus && (
              <div className="p-5 rounded-2xl bg-gradient-to-br from-indigo-950/60 to-slate-900 border border-indigo-500/40 space-y-4 shadow-xl">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-500/30 pb-3">
                  <div className="flex items-center gap-2">
                    <Award className="w-5 h-5 text-amber-400" />
                    <h3 className="text-sm sm:text-base font-bold font-mono text-white uppercase tracking-wider">
                      Council Consensus Ratification
                    </h3>
                  </div>
                  <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                    {consensus.consensusStrength}% Consensus Strength
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="text-xs font-mono text-slate-400 uppercase">Selected Optimal Career Pivot:</div>
                  <div className="text-xl sm:text-2xl font-black font-mono text-amber-300">
                    {consensus.winningPivot}
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-200 font-mono leading-relaxed">
                  {consensus.synthesisNarrative}
                </p>

                {/* 3-Phase Actionable Roadmap */}
                {consensus.actionableRoadmap && consensus.actionableRoadmap.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-slate-800">
                    <div className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                      <TrendingUp className="w-3.5 h-3.5 text-indigo-400" />
                      <span>Executive Action Roadmap:</span>
                    </div>
                    <div className="space-y-1.5">
                      {consensus.actionableRoadmap.map((step, sIdx) => (
                        <div key={sIdx} className="flex items-start gap-2 text-xs font-mono text-slate-300">
                          <span className="text-indigo-400 font-bold">0{sIdx + 1}.</span>
                          <span>{step}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Risk Mitigation */}
                {consensus.riskMitigation && consensus.riskMitigation.length > 0 && (
                  <div className="space-y-1.5 pt-2 border-t border-slate-800">
                    <div className="text-xs font-mono font-bold text-rose-300 uppercase tracking-wider flex items-center gap-1.5">
                      <Shield className="w-3.5 h-3.5 text-rose-400" />
                      <span>Psychological & Operational Guardrails:</span>
                    </div>
                    <ul className="list-disc list-inside text-xs font-mono text-slate-300 space-y-1">
                      {consensus.riskMitigation.map((risk, rIdx) => (
                        <li key={rIdx}>{risk}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
                  <button
                    onClick={handleRunCouncil}
                    disabled={isLoading}
                    className="px-4 py-2 rounded-xl text-xs font-mono font-bold bg-[#111827] border border-slate-700 text-slate-300 hover:text-white hover:border-slate-600 transition-colors flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Re-Convene with Different Protocol</span>
                  </button>

                  <button
                    onClick={() => {
                      soundEngine.playSuccess();
                      if (onAdoptPivot && consensus.winningPivot) {
                        onAdoptPivot(consensus.winningPivot);
                      }
                      onClose();
                    }}
                    className="px-5 py-2.5 rounded-xl text-xs font-mono font-bold bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/30 transition-all flex items-center gap-1.5 uppercase"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>Adopt Council Consensus & Return</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MultiAgentCouncilModal;
