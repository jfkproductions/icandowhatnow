import React, { useState, useEffect } from 'react';
import { UserGameState, GameLevel, PivotCareer, IdentityResult } from '../../types';
import {
  resolvePersonalityType,
  calculateTopIdentities,
  calculateIkigaiSynergies
} from '../../services/scorer';
import { soundEngine } from '../../services/audio';
import { sanitizeAiConfigForServer } from '../../services/aiConfig';
import {
  TalkingHeadAvatar
} from '../common/TalkingHeadAvatar';
import {
  AiPipelineInspectorModal
} from '../common/AiPipelineInspectorModal';
import {
  AvatarPersonaId,
  TALKING_HEAD_PERSONAS,
  talkingHeadVoiceEngine
} from '../../services/talkingHeadEngine';
import {
  GatekeeperReport,
  RagDocumentChunk,
  ToolExecutionTrace
} from '../../services/aiAgentEngine';
import { MultiAgentCouncilModal } from './MultiAgentCouncilModal';
import {
  Users,
  ArrowLeft,
  ArrowRight,
  Check,
  Sparkles,
  Award,
  Compass,
  CheckCircle2,
  Send,
  Loader2,
  ChevronRight,
  TrendingUp,
  Briefcase,
  Layers,
  Heart,
  Globe,
  DollarSign,
  Cpu,
  Share2,
  Bot,
  Ban,
  ShieldAlert,
  Flame,
  Target,
  Sun,
  AlertTriangle,
  Volume2,
  VolumeX,
  Wrench,
  ShieldCheck
} from 'lucide-react';

interface Level3Props {
  state: UserGameState;
  onSelectLevel: (lvl: GameLevel) => void;
  onOpenPurposeCard: () => void;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'coach';
  text: string;
  isFallback?: boolean;
  toolTraces?: ToolExecutionTrace[];
  ragChunks?: RagDocumentChunk[];
  gatekeeper?: GatekeeperReport;
  timestamp?: string;
}

export const Level3Synthesis: React.FC<Level3Props> = ({
  state,
  onSelectLevel,
  onOpenPurposeCard
}) => {
  const [selectedVennRegion, setSelectedVennRegion] = useState<string>('IKIGAI');

  // Talking Head & Agentic State
  const [selectedPersonaId, setSelectedPersonaId] = useState<AvatarPersonaId>('sora');
  const [voiceAudioEnabled, setVoiceAudioEnabled] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPipelineInspectorOpen, setIsPipelineInspectorOpen] = useState(false);
  const [isCouncilModalOpen, setIsCouncilModalOpen] = useState(false);

  // Inspector telemetry state
  const [activeGatekeeper, setActiveGatekeeper] = useState<GatekeeperReport | null>(null);
  const [activeRagChunks, setActiveRagChunks] = useState<RagDocumentChunk[]>([]);
  const [activeToolTraces, setActiveToolTraces] = useState<ToolExecutionTrace[]>([]);
  const [lastLatencyMs, setLastLatencyMs] = useState(380);

  // Persona
  const persona = TALKING_HEAD_PERSONAS[selectedPersonaId] || TALKING_HEAD_PERSONAS.sora;

  // AI Chat state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'init-msg-1',
      sender: 'coach',
      text: `👋 Welcome to your Ikigai Career Synthesis! I am ${persona.name}, your ${persona.title}. I have synthesized your cognitive blueprint, pillar tags, 4-pillar quadrant synergies, and top career matches. Talk to me with your voice or ask anything below!`,
      timestamp: 'Active'
    }
  ]);
  const [userInput, setUserInput] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);

  const { code: resolvedMbti, info: personalityInfo } = resolvePersonalityType(
    state.personality.scores
  );

  const topIdentities: IdentityResult[] = calculateTopIdentities(state);
  const synergyReport = calculateIkigaiSynergies(state);
  const topCareers: PivotCareer[] = synergyReport.recommendedCareers;

  // Track talking head speaking state
  useEffect(() => {
    talkingHeadVoiceEngine.setSpeakingCallback((speaking) => {
      setIsSpeaking(speaking);
    });

    return () => {
      talkingHeadVoiceEngine.stop();
    };
  }, []);

  // Send message through Agentic Pipeline
  const executeSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isAiLoading) return;

    const userText = textToSend.trim();
    setUserInput('');
    soundEngine.playPop();

    const userMsgId = `user-${Date.now()}`;
    setChatMessages((prev) => [
      ...prev,
      {
        id: userMsgId,
        sender: 'user',
        text: userText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
    setIsAiLoading(true);

    try {
      const res = await fetch('/api/ai-coach-agentic', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userPrompt: userText,
          userProfile: {
            characterProfile: state.characterProfile,
            personality: {
              resolvedType: resolvedMbti,
              scores: state.personality.scores
            },
            ikigai: state.ikigai,
            topCareers: topCareers.map((c) => ({
              title: c.title,
              matchScore: c.matchScore,
              overlapReason: c.overlapReason
            }))
          },
          aiConfig: sanitizeAiConfigForServer(state.aiConfig),
          personaId: selectedPersonaId
        })
      });

      const data = await res.json();
      const replyText = data.reply || "Strategic pivot vector generated.";

      // Update Inspector data
      if (data.gatekeeper) setActiveGatekeeper(data.gatekeeper);
      if (data.ragChunks) setActiveRagChunks(data.ragChunks);
      if (data.toolTraces) setActiveToolTraces(data.toolTraces);
      if (data.latencyMs) setLastLatencyMs(data.latencyMs);

      setChatMessages((prev) => [
        ...prev,
        {
          id: `coach-${Date.now()}`,
          sender: 'coach',
          text: replyText,
          isFallback: data.isFallback,
          toolTraces: data.toolTraces,
          ragChunks: data.ragChunks,
          gatekeeper: data.gatekeeper,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);

      soundEngine.playChime();

      // Trigger Talking Head Speech Synthesis
      if (voiceAudioEnabled && data.spokenSummary) {
        talkingHeadVoiceEngine.speak(data.spokenSummary, persona);
      }
    } catch (err) {
      const fallbackReply = `✨ **${persona.name} Strategy Guidance**:\n\nFocus on building a proof-of-work project that highlights your Good-At and Passion intersection. For example, publish an interactive case study documenting your method.\n\n*(Server is operating in offline mode)*`;
      setChatMessages((prev) => [
        ...prev,
        {
          id: `coach-${Date.now()}`,
          sender: 'coach',
          text: fallbackReply,
          isFallback: true,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);

      if (voiceAudioEnabled) {
        talkingHeadVoiceEngine.speak(`Focus on building a proof-of-work project that highlights your core skills and passion intersection.`, persona);
      }
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    executeSendMessage(userInput);
  };

  const lastCoachMessage = chatMessages
    .filter((m) => m.sender === 'coach')
    .slice(-1)[0]?.text;

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-8 space-y-8 animate-fadeIn">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          id="l3-back-to-hub"
          onClick={() => {
            soundEngine.playPop();
            onSelectLevel('HUB');
          }}
          className="flex items-center gap-2 text-xs font-mono font-bold uppercase text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Mission Hub</span>
        </button>

        <div className="flex items-center gap-3">
          <button
            id="l3-export-purpose-card-btn"
            onClick={() => {
              soundEngine.playPop();
              onOpenPurposeCard();
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono font-bold uppercase bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/20 transition-all"
          >
            <Award className="w-4 h-4" />
            <span>Export Purpose Card</span>
          </button>
        </div>
      </div>

      {/* Real-World Evidence Panel (Levels 5-7) — renders only when data exists */}
      {(state.level5SimsData || state.level6WorldData || state.level7ReforgeData) && (
        <div className="rounded-2xl bg-[#1E293B] border border-violet-900/50 p-5 space-y-4 shadow-xl">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Target className="w-5 h-5 text-violet-400" />
            <h2 className="text-sm font-bold font-mono text-white uppercase tracking-wider">
              Real-World Evidence (Levels 5–7)
            </h2>
          </div>

          {state.level5SimsData && (() => {
            const l5 = state.level5SimsData!;
            const loved = l5.careersTried.filter((c) => c.rating === 'LOVED_IT').map((c) => c.title);
            const hated = l5.careersTried.filter((c) => c.rating === 'HATED_IT').map((c) => c.title);
            const styleTally: Record<string, number> = {};
            for (const enc of l5.conflictStyles) for (const s of enc.styles) styleTally[s] = (styleTally[s] || 0) + 1;
            const dominant = Object.entries(styleTally).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '—';
            return (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
                <div className="rounded-xl bg-[#111827] border border-slate-700 p-3">
                  <p className="text-slate-500 uppercase text-[10px]">Careers Tried</p>
                  <p className="text-white text-lg font-black">{l5.careersTried.length}/5</p>
                </div>
                <div className="rounded-xl bg-[#111827] border border-slate-700 p-3">
                  <p className="text-slate-500 uppercase text-[10px]">Loved / Hated</p>
                  <p className="text-emerald-300 truncate">{loved.join(', ') || '—'}</p>
                  <p className="text-rose-300 truncate">{hated.join(', ') || '—'}</p>
                </div>
                <div className="rounded-xl bg-[#111827] border border-slate-700 p-3">
                  <p className="text-slate-500 uppercase text-[10px]">Hobby Adopted</p>
                  <p className="text-white text-lg font-black">{l5.hobbyAdopted ?? '—'}</p>
                </div>
                <div className="rounded-xl bg-[#111827] border border-slate-700 p-3">
                  <p className="text-slate-500 uppercase text-[10px]">Conflict Style</p>
                  <p className="text-white text-sm font-black">{dominant.replace(/_/g, ' ').toLowerCase()}</p>
                </div>
              </div>
            );
          })()}

          {state.level6WorldData && Object.keys(state.level6WorldData.allocatedHours).length > 0 && (
            <div className="text-xs font-mono text-slate-300">
              <span className="text-cyan-300 uppercase text-[10px] font-bold">World Needs causes funded: </span>
              {Object.entries(state.level6WorldData.allocatedHours)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 3)
                .map(([id, h]) => `${id} (${h}h)`)
                .join(' · ')}
            </div>
          )}

          {state.level7ReforgeData && (
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono text-slate-400 uppercase">Ikigai Nexus Score</span>
                <div className="flex-1 h-2 rounded-full bg-slate-800 overflow-hidden max-w-xs">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-violet-500"
                    style={{ width: `${Math.min(100, Math.max(0, state.level7ReforgeData.ikigaiNexusScore))}%` }}
                  />
                </div>
                <span className="text-white font-mono font-black text-sm">{state.level7ReforgeData.ikigaiNexusScore}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {state.level7ReforgeData.verdicts.map((v) => (
                  <div key={v.pillar} className="flex items-center justify-between gap-2 rounded-lg bg-[#111827] border border-slate-700 px-3 py-2">
                    <span className="text-[11px] font-mono font-bold text-white">{v.pillar.replace(/_/g, ' ')}</span>
                    <span className={`text-[10px] font-mono font-black uppercase px-2 py-0.5 rounded border ${
                      v.verdict === 'CONFIRMED'
                        ? 'border-emerald-500/40 text-emerald-300'
                        : v.verdict === 'ADJUSTED'
                          ? 'border-amber-500/40 text-amber-300'
                          : 'border-rose-500/40 text-rose-300'
                    }`}>
                      {v.verdict} · {Math.round(v.confidence * 100)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* AI Data Fidelity & Completeness Banner */}
      <div className="rounded-2xl bg-[#111827] border border-slate-800 p-5 space-y-4 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="text-sm sm:text-base font-bold font-mono text-white uppercase tracking-wider">
                Profile Status & AI Data Fidelity
              </h2>
              <p className="text-xs font-mono text-slate-400">
                Synthesis is always accessible. Completing all 3 levels unlocks 100% precision in RAG embeddings and Council debates.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className={`text-xs font-mono font-bold px-3 py-1 rounded-full border ${
              (state.level1Completed && state.level2Completed && state.level3Completed)
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
            }`}>
              {Math.round(
                (((state.level1Completed ? 1 : 0) +
                  (state.level2Completed ? 1 : 0) +
                  (state.level3Completed ? 1 : 0)) /
                  3) *
                  100
              )}% Data Completeness
            </span>
          </div>
        </div>

        {/* 3 Level Status Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Level 1 Status */}
          <div className={`p-3.5 rounded-xl border flex flex-col justify-between space-y-2 ${
            state.level1Completed
              ? 'bg-[#1E293B] border-emerald-500/30 text-slate-200'
              : 'bg-[#1E293B]/60 border-slate-800 text-slate-400'
          }`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold font-mono text-white">01. Story Quest</span>
              {state.level1Completed ? (
                <span className="text-[10px] font-mono font-bold text-emerald-400 flex items-center gap-1 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">
                  <Check className="w-3 h-3" /> Complete
                </span>
              ) : (
                <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30">
                  Pending
                </span>
              )}
            </div>
            <p className="text-[11px] font-mono text-slate-400">
              {state.level1Completed ? '16 narrative trials recorded with companion relics.' : '16 Cognitive dilemmas to establish your story archetype.'}
            </p>
            {!state.level1Completed && (
              <button
                onClick={() => {
                  soundEngine.playPop();
                  onSelectLevel('LEVEL1_STORY');
                }}
                className="mt-1 w-full py-1.5 px-2 rounded-lg bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 border border-indigo-500/40 text-[11px] font-mono font-bold transition-all flex items-center justify-center gap-1"
              >
                <span>Play Level 1</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Level 2 Status */}
          <div className={`p-3.5 rounded-xl border flex flex-col justify-between space-y-2 ${
            state.level2Completed
              ? 'bg-[#1E293B] border-emerald-500/30 text-slate-200'
              : 'bg-[#1E293B]/60 border-slate-800 text-slate-400'
          }`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold font-mono text-white">02. Official MBTI</span>
              {state.level2Completed ? (
                <span className="text-[10px] font-mono font-bold text-emerald-400 flex items-center gap-1 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">
                  <Check className="w-3 h-3" /> Complete
                </span>
              ) : (
                <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30">
                  Pending
                </span>
              )}
            </div>
            <p className="text-[11px] font-mono text-slate-400">
              {state.level2Completed ? '60/60 Official scientific Likert answers scored.' : '60 scientific questions to calibrate exact 5D polarities.'}
            </p>
            {!state.level2Completed && (
              <button
                onClick={() => {
                  soundEngine.playPop();
                  onSelectLevel('LEVEL2_ASSESSMENT');
                }}
                className="mt-1 w-full py-1.5 px-2 rounded-lg bg-cyan-600/30 hover:bg-cyan-600/50 text-cyan-300 border border-cyan-500/40 text-[11px] font-mono font-bold transition-all flex items-center justify-center gap-1"
              >
                <span>Play Level 2</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Level 3 Status */}
          <div className={`p-3.5 rounded-xl border flex flex-col justify-between space-y-2 ${
            state.level3Completed
              ? 'bg-[#1E293B] border-emerald-500/30 text-slate-200'
              : 'bg-[#1E293B]/60 border-slate-800 text-slate-400'
          }`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold font-mono text-white">03. Ikigai Matrix</span>
              {state.level3Completed ? (
                <span className="text-[10px] font-mono font-bold text-emerald-400 flex items-center gap-1 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">
                  <Check className="w-3 h-3" /> Complete
                </span>
              ) : (
                <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30">
                  Pending
                </span>
              )}
            </div>
            <p className="text-[11px] font-mono text-slate-400">
              {state.level3Completed ? '4 Ikigai pillars & anti-burnout dealbreakers sorted.' : 'Sort Love, Good At, Paid For & World Needs.'}
            </p>
            {!state.level3Completed && (
              <button
                onClick={() => {
                  soundEngine.playPop();
                  onSelectLevel('LEVEL3_IKIGAI');
                }}
                className="mt-1 w-full py-1.5 px-2 rounded-lg bg-rose-600/30 hover:bg-rose-600/50 text-rose-300 border border-rose-500/40 text-[11px] font-mono font-bold transition-all flex items-center justify-center gap-1"
              >
                <span>Play Level 3</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Hero Summary Card (Geometric Balance Theme) */}
      <div className="rounded-2xl bg-[#1E293B] border border-slate-800 p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-[#111827] border border-slate-700 text-amber-300 text-xs font-mono font-bold uppercase">
              <div className="w-2.5 h-2.5 bg-amber-400 rotate-45" />
              <span>Full Synthesis Engine Active</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight">
              Your Ikigai & Pivot Blueprint
            </h1>
            <p className="text-slate-300 text-sm leading-relaxed font-sans">
              Synthesizing your <strong className="text-indigo-300 font-mono">[{resolvedMbti}] ({personalityInfo.title})</strong> cognitive archetype with your <strong className="text-rose-300">4-Pillar Ikigai Selections</strong> and mathematical overlap matrices.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="px-4 py-3 rounded-xl bg-[#111827] border border-slate-800 text-center min-w-[110px]">
              <div className="text-[10px] uppercase font-mono font-bold text-slate-500">Personality</div>
              <div className="text-lg font-mono font-black text-indigo-400">{resolvedMbti}</div>
            </div>
            <div className="px-4 py-3 rounded-xl bg-[#111827] border border-slate-800 text-center min-w-[110px]">
              <div className="text-[10px] uppercase font-mono font-bold text-slate-500">Total Tags</div>
              <div className="text-lg font-mono font-black text-rose-400">
                {(state.ikigai.loveTags?.length || 0) +
                  (state.ikigai.goodAtTags?.length || 0) +
                  (state.ikigai.paysTags?.length || 0) +
                  (state.ikigai.worldNeedsTags?.length || 0) +
                  (state.ikigai.hateAvoidTags?.length || 0)}
              </div>
            </div>
            <div className="px-4 py-3 rounded-xl bg-[#111827] border border-slate-800 text-center min-w-[110px]">
              <div className="text-[10px] uppercase font-mono font-bold text-slate-500">Ikigai Score</div>
              <div className="text-lg font-mono font-black text-emerald-400">
                {synergyReport.overallIkigaiScore}%
              </div>
            </div>
            <div className="px-4 py-3 rounded-xl bg-[#111827] border border-slate-800 text-center min-w-[110px]">
              <div className="text-[10px] uppercase font-mono font-bold text-slate-500">Top Matches</div>
              <div className="text-lg font-mono font-black text-amber-400">{topCareers.length} Careers</div>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION: 4 Quadrant Overlap Synergy Badges (ikigAI Intersections) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Passion Synergy */}
        <div className="p-4 rounded-xl bg-[#1E293B] border border-amber-500/30 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-amber-400">
              <Flame className="w-4 h-4" />
              <span className="text-xs font-mono font-bold uppercase">Passion (Love ∩ Skill)</span>
            </div>
            <span className="text-xs font-mono font-bold text-amber-400">{synergyReport.passion.synergyScore}%</span>
          </div>
          <p className="text-[11px] text-slate-300 leading-snug">{synergyReport.passion.psychologicalState}</p>
          {synergyReport.passion.overlappingTags.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-1">
              {synergyReport.passion.overlappingTags.slice(0, 3).map((t, idx) => (
                <span key={idx} className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20">
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Profession Synergy */}
        <div className="p-4 rounded-xl bg-[#1E293B] border border-emerald-500/30 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-emerald-400">
              <Briefcase className="w-4 h-4" />
              <span className="text-xs font-mono font-bold uppercase">Profession (Skill ∩ Market)</span>
            </div>
            <span className="text-xs font-mono font-bold text-emerald-400">{synergyReport.profession.synergyScore}%</span>
          </div>
          <p className="text-[11px] text-slate-300 leading-snug">{synergyReport.profession.psychologicalState}</p>
          {synergyReport.profession.overlappingTags.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-1">
              {synergyReport.profession.overlappingTags.slice(0, 3).map((t, idx) => (
                <span key={idx} className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Vocation Synergy */}
        <div className="p-4 rounded-xl bg-[#1E293B] border border-cyan-500/30 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-cyan-400">
              <Target className="w-4 h-4" />
              <span className="text-xs font-mono font-bold uppercase">Vocation (Market ∩ Need)</span>
            </div>
            <span className="text-xs font-mono font-bold text-cyan-400">{synergyReport.vocation.synergyScore}%</span>
          </div>
          <p className="text-[11px] text-slate-300 leading-snug">{synergyReport.vocation.psychologicalState}</p>
          {synergyReport.vocation.overlappingTags.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-1">
              {synergyReport.vocation.overlappingTags.slice(0, 3).map((t, idx) => (
                <span key={idx} className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Mission Synergy */}
        <div className="p-4 rounded-xl bg-[#1E293B] border border-rose-500/30 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-rose-400">
              <Sun className="w-4 h-4" />
              <span className="text-xs font-mono font-bold uppercase">Mission (Love ∩ Need)</span>
            </div>
            <span className="text-xs font-mono font-bold text-rose-400">{synergyReport.mission.synergyScore}%</span>
          </div>
          <p className="text-[11px] text-slate-300 leading-snug">{synergyReport.mission.psychologicalState}</p>
          {synergyReport.mission.overlappingTags.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-1">
              {synergyReport.mission.overlappingTags.slice(0, 3).map((t, idx) => (
                <span key={idx} className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-300 border border-rose-500/20">
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Grid: Interactive Venn Diagram & Quadrant Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Dynamic SVG Venn Diagram (6 cols) */}
        <div className="lg:col-span-6 rounded-2xl bg-[#1E293B] border border-slate-800 p-6 flex flex-col justify-between shadow-xl">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold text-white uppercase tracking-tight flex items-center gap-2">
                  <div className="w-3.5 h-3.5 border border-amber-400 rotate-45" />
                  <span>Interactive Ikigai Venn Matrix</span>
                </h2>
                <p className="text-xs font-mono text-slate-400 mt-0.5">
                  Click any circle or quadrant intersection to inspect active tags
                </p>
              </div>
            </div>

            {/* SVG Venn Diagram */}
            <div className="relative w-full max-w-sm mx-auto aspect-square flex items-center justify-center p-2">
              <svg viewBox="0 0 400 400" className="w-full h-full drop-shadow-2xl select-none">
                {/* Circle 1: LOVE (Top) */}
                <circle
                  cx="200"
                  cy="140"
                  r="95"
                  fill="#f43f5e"
                  fillOpacity={selectedVennRegion === 'LOVE' ? '0.6' : '0.35'}
                  stroke="#f43f5e"
                  strokeWidth="3"
                  className="cursor-pointer transition-all hover:opacity-80"
                  onClick={() => {
                    soundEngine.playPop();
                    setSelectedVennRegion('LOVE');
                  }}
                />

                {/* Circle 2: GOOD AT (Left) */}
                <circle
                  cx="140"
                  cy="200"
                  r="95"
                  fill="#10b981"
                  fillOpacity={selectedVennRegion === 'GOOD_AT' ? '0.6' : '0.35'}
                  stroke="#10b981"
                  strokeWidth="3"
                  className="cursor-pointer transition-all hover:opacity-80"
                  onClick={() => {
                    soundEngine.playPop();
                    setSelectedVennRegion('GOOD_AT');
                  }}
                />

                {/* Circle 3: PAID FOR (Bottom) */}
                <circle
                  cx="200"
                  cy="260"
                  r="95"
                  fill="#f59e0b"
                  fillOpacity={selectedVennRegion === 'PAID_FOR' ? '0.6' : '0.35'}
                  stroke="#f59e0b"
                  strokeWidth="3"
                  className="cursor-pointer transition-all hover:opacity-80"
                  onClick={() => {
                    soundEngine.playPop();
                    setSelectedVennRegion('PAID_FOR');
                  }}
                />

                {/* Circle 4: WORLD NEEDS (Right) */}
                <circle
                  cx="260"
                  cy="200"
                  r="95"
                  fill="#6366f1"
                  fillOpacity={selectedVennRegion === 'WORLD_NEEDS' ? '0.6' : '0.35'}
                  stroke="#6366f1"
                  strokeWidth="3"
                  className="cursor-pointer transition-all hover:opacity-80"
                  onClick={() => {
                    soundEngine.playPop();
                    setSelectedVennRegion('WORLD_NEEDS');
                  }}
                />

                {/* Outer Labels */}
                <text x="200" y="60" textAnchor="middle" fill="#f43f5e" className="font-mono font-bold text-[11px] uppercase">WHAT YOU LOVE</text>
                <text x="50" y="205" textAnchor="middle" fill="#10b981" className="font-mono font-bold text-[11px] uppercase">GOOD AT</text>
                <text x="200" y="385" textAnchor="middle" fill="#f59e0b" className="font-mono font-bold text-[11px] uppercase">CAN BE PAID FOR</text>
                <text x="350" y="205" textAnchor="middle" fill="#6366f1" className="font-mono font-bold text-[11px] uppercase">WORLD NEEDS</text>

                {/* Interactive Intersection Buttons */}
                {/* Passion (Top-Left) */}
                <g
                  onClick={() => {
                    soundEngine.playPop();
                    setSelectedVennRegion('PASSION');
                  }}
                  className="cursor-pointer"
                >
                  <circle cx="145" cy="140" r="22" fill="#0f172a" fillOpacity="0.9" stroke="#f43f5e" strokeWidth="1.5" />
                  <text x="145" y="143" textAnchor="middle" fill="#ffffff" className="font-mono font-bold text-[9px]">PASSION</text>
                </g>

                {/* Mission (Top-Right) */}
                <g
                  onClick={() => {
                    soundEngine.playPop();
                    setSelectedVennRegion('MISSION');
                  }}
                  className="cursor-pointer"
                >
                  <circle cx="255" cy="140" r="22" fill="#0f172a" fillOpacity="0.9" stroke="#6366f1" strokeWidth="1.5" />
                  <text x="255" y="143" textAnchor="middle" fill="#ffffff" className="font-mono font-bold text-[9px]">MISSION</text>
                </g>

                {/* Profession (Bottom-Left) */}
                <g
                  onClick={() => {
                    soundEngine.playPop();
                    setSelectedVennRegion('PROFESSION');
                  }}
                  className="cursor-pointer"
                >
                  <circle cx="145" cy="260" r="22" fill="#0f172a" fillOpacity="0.9" stroke="#10b981" strokeWidth="1.5" />
                  <text x="145" y="263" textAnchor="middle" fill="#ffffff" className="font-mono font-bold text-[9px]">PROFESSION</text>
                </g>

                {/* Vocation (Bottom-Right) */}
                <g
                  onClick={() => {
                    soundEngine.playPop();
                    setSelectedVennRegion('VOCATION');
                  }}
                  className="cursor-pointer"
                >
                  <circle cx="255" cy="260" r="22" fill="#0f172a" fillOpacity="0.9" stroke="#f59e0b" strokeWidth="1.5" />
                  <text x="255" y="263" textAnchor="middle" fill="#ffffff" className="font-mono font-bold text-[9px]">VOCATION</text>
                </g>

                {/* Center Core: IKIGAI Sweet Spot */}
                <g
                  onClick={() => {
                    soundEngine.playVictory();
                    setSelectedVennRegion('IKIGAI');
                  }}
                  className="cursor-pointer"
                >
                  <circle
                    cx="200"
                    cy="200"
                    r="34"
                    fill="#eab308"
                    className="animate-pulse shadow-2xl"
                  />
                  <text x="200" y="204" textAnchor="middle" fill="#020617" className="font-mono font-black text-[11px] tracking-wider uppercase">
                    IKIGAI
                  </text>
                </g>
              </svg>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs font-mono text-slate-400 border-t border-slate-800 pt-3">
            <span>Selected: <strong className="text-amber-400 uppercase">{selectedVennRegion}</strong></span>
            <button
              onClick={() => setSelectedVennRegion('IKIGAI')}
              className="text-amber-400 font-bold uppercase hover:underline"
            >
              Reset to Center
            </button>
          </div>
        </div>

        {/* Right: Quadrant Detail & Live Tag Synergy Inspector (6 cols) */}
        <div className="lg:col-span-6 rounded-2xl bg-[#1E293B] border border-slate-800 p-6 flex flex-col justify-between shadow-xl">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold uppercase px-3 py-1 rounded bg-[#111827] text-amber-300 border border-slate-700">
                Quadrant Drill-Down
              </span>
              <span className="text-xs font-mono text-slate-500 uppercase">
                Intersection View
              </span>
            </div>

            {selectedVennRegion === 'IKIGAI' && (
              <div className="space-y-3">
                <h3 className="text-lg font-bold text-white flex items-center gap-2 uppercase tracking-tight">
                  <div className="w-3 h-3 bg-amber-400 rotate-45" />
                  <span>The Central Ikigai Intersection</span>
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  Your Ikigai represents the convergence of all four quadrants: where what you love, what you are good at, what can be paid for, and what the world needs come into harmonious balance.
                </p>
                <div className="grid grid-cols-2 gap-2 pt-2">
                  <div className="p-3 rounded-xl bg-[#111827] border border-rose-500/30">
                    <div className="text-[10px] font-mono font-bold text-rose-400 uppercase">Passion (Love + Skill)</div>
                    <div className="text-xs text-slate-200 mt-1 font-mono">{state.ikigai.loveTags.slice(0, 2).join(', ') || 'No tags'}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#111827] border border-indigo-500/30">
                    <div className="text-[10px] font-mono font-bold text-indigo-400 uppercase">Mission (Love + Needs)</div>
                    <div className="text-xs text-slate-200 mt-1 font-mono">{state.ikigai.worldNeedsTags.slice(0, 2).join(', ') || 'No tags'}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#111827] border border-emerald-500/30">
                    <div className="text-[10px] font-mono font-bold text-emerald-400 uppercase">Profession (Skill + Pay)</div>
                    <div className="text-xs text-slate-200 mt-1 font-mono">{state.ikigai.goodAtTags.slice(0, 2).join(', ') || 'No tags'}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#111827] border border-amber-500/30">
                    <div className="text-[10px] font-mono font-bold text-amber-400 uppercase">Vocation (Pay + Needs)</div>
                    <div className="text-xs text-slate-200 mt-1 font-mono">{state.ikigai.paysTags.slice(0, 2).join(', ') || 'No tags'}</div>
                  </div>
                </div>
              </div>
            )}

            {selectedVennRegion === 'PASSION' && (
              <div className="space-y-3">
                <h3 className="text-base font-bold text-rose-400 uppercase font-mono">Passion (Love ∩ Good At)</h3>
                <p className="text-xs text-slate-300 font-sans">
                  Activities you deeply enjoy and excel at naturally. Gives you immense personal fulfillment.
                </p>
                <div className="space-y-1.5 pt-2">
                  <div className="text-xs font-mono font-bold text-slate-400 uppercase">Your Passion Tags:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {[...state.ikigai.loveTags, ...state.ikigai.goodAtTags].slice(0, 8).map((t, idx) => (
                      <span key={idx} className="px-2.5 py-1 rounded text-xs font-mono bg-[#111827] text-rose-300 border border-rose-500/40">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {selectedVennRegion === 'MISSION' && (
              <div className="space-y-3">
                <h3 className="text-base font-bold text-indigo-400 uppercase font-mono">Mission (Love ∩ World Needs)</h3>
                <p className="text-xs text-slate-300 font-sans">
                  Where your authentic heart aligns with societal challenges and planetary impact.
                </p>
                <div className="space-y-1.5 pt-2">
                  <div className="text-xs font-mono font-bold text-slate-400 uppercase">Your Mission Tags:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {[...state.ikigai.loveTags, ...state.ikigai.worldNeedsTags].slice(0, 8).map((t, idx) => (
                      <span key={idx} className="px-2.5 py-1 rounded text-xs font-mono bg-[#111827] text-indigo-300 border border-indigo-500/40">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {selectedVennRegion === 'PROFESSION' && (
              <div className="space-y-3">
                <h3 className="text-base font-bold text-emerald-400 uppercase font-mono">Profession (Good At ∩ Paid For)</h3>
                <p className="text-xs text-slate-300 font-sans">
                  High-leverage market capabilities where you can command premium compensation.
                </p>
                <div className="space-y-1.5 pt-2">
                  <div className="text-xs font-mono font-bold text-slate-400 uppercase">Your Profession Tags:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {[...state.ikigai.goodAtTags, ...state.ikigai.paysTags].slice(0, 8).map((t, idx) => (
                      <span key={idx} className="px-2.5 py-1 rounded text-xs font-mono bg-[#111827] text-emerald-300 border border-emerald-500/40">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {selectedVennRegion === 'VOCATION' && (
              <div className="space-y-3">
                <h3 className="text-base font-bold text-amber-400 uppercase font-mono">Vocation (Paid For ∩ World Needs)</h3>
                <p className="text-xs text-slate-300 font-sans">
                  Sustainable business models that solve real-world problems and sustain livelihoods.
                </p>
                <div className="space-y-1.5 pt-2">
                  <div className="text-xs font-mono font-bold text-slate-400 uppercase">Your Vocation Tags:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {[...state.ikigai.paysTags, ...state.ikigai.worldNeedsTags].slice(0, 8).map((t, idx) => (
                      <span key={idx} className="px-2.5 py-1 rounded text-xs font-mono bg-[#111827] text-amber-300 border border-amber-500/40">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-800 flex justify-between items-center">
            <span className="text-xs font-mono text-slate-400">Want to refine your tags?</span>
            <button
              onClick={() => onSelectLevel('LEVEL2_IKIGAI')}
              className="text-xs font-mono font-bold uppercase text-rose-400 hover:text-rose-300 flex items-center gap-1"
            >
              <span>Edit Tags</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Anti-Ikigai Repulsion Shield & Dealbreakers Guardrail Panel */}
      <div className="rounded-2xl bg-[#1E293B] border border-red-500/30 p-6 space-y-3 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-red-950/60 border border-red-500/40 text-red-400">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white uppercase tracking-tight flex items-center gap-2">
                <span>Anti-Ikigai Guardrails (What You Avoid / Dealbreakers)</span>
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-red-950/60 text-red-300 border border-red-500/40">
                  {state.ikigai.hateAvoidTags?.length || 0} Identified
                </span>
              </h2>
              <p className="text-xs font-mono text-slate-400 mt-0.5">
                Red lines and workplace dealbreakers to proactively filter out during job search and contract negotiation.
              </p>
            </div>
          </div>
          <button
            onClick={() => onSelectLevel('LEVEL2_IKIGAI')}
            className="text-xs font-mono font-bold uppercase text-red-400 hover:text-red-300 flex items-center gap-1 shrink-0"
          >
            <span>Manage Dealbreakers</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          {(state.ikigai.hateAvoidTags || []).length > 0 ? (
            state.ikigai.hateAvoidTags.map((tag, idx) => (
              <span
                key={idx}
                className="px-3 py-1.5 rounded-xl text-xs font-mono bg-red-950/40 text-red-300 border border-red-500/30 flex items-center gap-1.5 shadow-sm"
              >
                <Ban className="w-3.5 h-3.5 text-red-400" />
                <span>Avoid: {tag}</span>
              </span>
            ))
          ) : (
            <div className="p-3 w-full rounded-xl bg-[#111827] border border-slate-800 text-xs font-mono text-slate-400 flex items-center justify-between">
              <span>No negative dealbreakers tagged yet. Add what you hate in Level 2 to protect against burnout.</span>
              <button
                onClick={() => onSelectLevel('LEVEL2_IKIGAI')}
                className="text-red-400 hover:text-red-300 font-bold underline ml-2"
              >
                + Add Dealbreakers
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Top Matched Career Pivot Pathways */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-white uppercase tracking-tight flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-indigo-400" />
              <span>Emergent Career Pivot Pathways (ikigAI Overlap Engine)</span>
            </h2>
            <p className="text-xs font-mono text-slate-400">
              Ranked by 4-pillar quadrant synergies + [{resolvedMbti}] cognitive alignment
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                soundEngine.playPop();
                setIsCouncilModalOpen(true);
              }}
              className="px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold uppercase bg-gradient-to-r from-indigo-600 via-purple-600 to-rose-600 hover:from-indigo-500 hover:to-rose-500 text-white shadow-md shadow-indigo-600/30 transition-all flex items-center gap-1.5"
            >
              <Users className="w-3.5 h-3.5" />
              <span>Summon AI Council (ETH Zurich MiT)</span>
            </button>
            <span className="text-xs font-mono font-bold text-slate-400 bg-[#1E293B] px-3 py-1.5 rounded-xl border border-slate-800 uppercase hidden md:inline">
              50+ Role Database
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {topCareers.map((career, idx) => (
            <div
              key={career.id}
              className="p-5 rounded-2xl bg-[#1E293B] border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between space-y-4 shadow-lg"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="w-6 h-6 rounded bg-[#111827] text-xs font-mono font-black text-amber-400 flex items-center justify-center border border-slate-700">
                    0{idx + 1}
                  </span>
                  <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase">
                    {career.matchScore}% Match
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-white uppercase tracking-tight">
                    {career.title}
                  </h3>
                  <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                    {career.category || 'Modern Career Track'} • {career.salaryRange}
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed font-sans line-clamp-2">
                  {career.whyFits}
                </p>

                {career.overlapReason && (
                  <div className="p-2.5 rounded-lg bg-[#111827] border border-slate-800 text-[11px] font-mono text-slate-400">
                    <span className="text-indigo-400 font-bold uppercase text-[9px] block">Synergy Trigger:</span>
                    {career.overlapReason}
                  </div>
                )}

                {/* 3-Step Action Roadmap */}
                <div className="bg-[#111827] p-3 rounded-xl border border-slate-800 space-y-1.5">
                  <div className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                    <TrendingUp className="w-3 h-3 text-amber-400" />
                    <span>3-Step Transition Roadmap:</span>
                  </div>
                  <ol className="text-[11px] font-sans text-slate-300 space-y-1 list-decimal list-inside">
                    {career.roadmap.map((step, sIdx) => (
                      <li key={sIdx} className="line-clamp-1">{step}</li>
                    ))}
                  </ol>
                </div>
              </div>

              <button
                onClick={() => {
                  soundEngine.playPop();
                  setUserInput(`How can I transition into becoming a "${career.title}" step-by-step given my personality and skills?`);
                  const chatBox = document.getElementById('ai-coach-section');
                  chatBox?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full py-2 px-3 rounded-xl text-xs font-mono font-bold uppercase bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors flex items-center justify-center gap-1.5 border border-slate-700"
              >
                <Bot className="w-3.5 h-3.5 text-indigo-400" />
                <span>Ask AI Coach About This Role</span>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Top 5 Archetype Identities */}
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-white uppercase tracking-tight flex items-center gap-2">
            <Cpu className="w-5 h-5 text-rose-400" />
            <span>Top 5 Personal Archetype Identities</span>
          </h2>
          <p className="text-xs font-mono text-slate-400">
            Synthesized personas describing how you naturally create leverage
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {topIdentities.map((identity, iIdx) => (
            <div
              key={identity.id}
              className="p-5 rounded-2xl bg-[#1E293B] border border-slate-800 space-y-3 shadow-lg"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-indigo-400 uppercase">
                  Identity 0{iIdx + 1}
                </span>
                <span className="text-xs font-mono font-bold text-amber-400">
                  {identity.matchScore}% Resonance
                </span>
              </div>

              <div>
                <h3 className="text-base font-bold text-white uppercase tracking-tight">{identity.title}</h3>
                <div className="text-xs font-mono text-rose-300 mt-0.5">
                  "{identity.tagline}"
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed font-sans">
                {identity.summary}
              </p>

              <div className="bg-[#111827] p-3 rounded-xl border border-slate-800 space-y-1">
                <div className="text-[10px] font-mono font-bold text-slate-400 uppercase">Immediate Next Steps:</div>
                <ul className="text-[11px] font-sans text-slate-300 space-y-1 list-disc list-inside">
                  {identity.recommendedActions.slice(0, 2).map((act, aIdx) => (
                    <li key={aIdx} className="line-clamp-1">{act}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION: Agentic AI Career Coach & Talking Head System */}
      <div id="ai-coach-section" className="rounded-2xl bg-[#1E293B] border border-slate-800 p-6 sm:p-8 space-y-6 shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500/20 via-indigo-500/20 to-purple-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white uppercase tracking-tight flex items-center gap-2">
                <span>Agentic AI Career Coach & Talking Head System</span>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 uppercase">
                  Voice & RAG Active
                </span>
              </h3>
              <p className="text-xs font-mono text-slate-400">
                Talking avatar with real-time lip-sync, RAG embeddings, tool chaining & safety gatekeeping
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                soundEngine.playPop();
                setIsPipelineInspectorOpen(true);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-bold uppercase bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 transition-all shadow-sm"
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>Inspect AI Pipeline</span>
            </button>

            <button
              onClick={() => {
                soundEngine.playPop();
                setVoiceAudioEnabled(!voiceAudioEnabled);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-bold uppercase border transition-all ${
                voiceAudioEnabled
                  ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300'
                  : 'bg-slate-800 border-slate-700 text-slate-400'
              }`}
            >
              {voiceAudioEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>{voiceAudioEnabled ? 'Voice ON' : 'Muted'}</span>
            </button>
          </div>
        </div>

        {/* 2-Column Grid: Talking Head Canvas (Left) & Agentic Chat Engine (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Talking Head Avatar (4 cols) */}
          <div className="lg:col-span-4 w-full">
            <TalkingHeadAvatar
              currentPersonaId={selectedPersonaId}
              onSelectPersona={(id) => setSelectedPersonaId(id)}
              isSpeaking={isSpeaking}
              isAiLoading={isAiLoading}
              lastMessageText={lastCoachMessage}
              voiceAudioEnabled={voiceAudioEnabled}
              onToggleVoiceAudio={() => setVoiceAudioEnabled(!voiceAudioEnabled)}
              onOpenPipelineInspector={() => setIsPipelineInspectorOpen(true)}
              onVoiceTranscript={(transcript) => {
                executeSendMessage(transcript);
              }}
            />
          </div>

          {/* Right Column: Agentic Chat & Tool Execution Window (8 cols) */}
          <div className="lg:col-span-8 flex flex-col justify-between space-y-4">
            {/* Quick Prompt Starters */}
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => {
                  soundEngine.playPop();
                  executeSendMessage("What 3 transferable skills from my previous career should I highlight in my portfolio?");
                }}
                className="px-2.5 py-1 rounded-lg text-xs font-mono uppercase bg-[#111827] border border-slate-700 text-slate-300 hover:text-white transition-all"
              >
                Transferable Skills
              </button>
              <button
                onClick={() => {
                  soundEngine.playPop();
                  executeSendMessage("Calculate my Salary ROI and break-even timeline for transitioning to a senior role.");
                }}
                className="px-2.5 py-1 rounded-lg text-xs font-mono uppercase bg-[#111827] border border-slate-700 text-slate-300 hover:text-white transition-all"
              >
                💰 Salary ROI Tool
              </button>
              <button
                onClick={() => {
                  soundEngine.playPop();
                  executeSendMessage("Generate a 3-part proof-of-work project case study to showcase on LinkedIn or GitHub.");
                }}
                className="px-2.5 py-1 rounded-lg text-xs font-mono uppercase bg-[#111827] border border-slate-700 text-slate-300 hover:text-white transition-all"
              >
                📂 Portfolio Blueprint
              </button>
              <button
                onClick={() => {
                  soundEngine.playPop();
                  executeSendMessage("Audit my top career matches against my negative dealbreakers and burnout traps.");
                }}
                className="px-2.5 py-1 rounded-lg text-xs font-mono uppercase bg-[#111827] border border-slate-700 text-slate-300 hover:text-white transition-all"
              >
                🛡️ Dealbreaker Audit
              </button>
            </div>

            {/* Chat History Box */}
            <div className="h-80 sm:h-96 overflow-y-auto space-y-3.5 p-4 bg-[#111827] rounded-xl border border-slate-800 scrollbar-thin">
              {chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'} space-y-1.5`}
                >
                  <div
                    className={`max-w-[90%] p-4 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-indigo-600 text-white rounded-tr-none font-sans shadow-lg'
                        : 'bg-[#1E293B] border border-slate-800 text-slate-200 rounded-tl-none whitespace-pre-line font-sans shadow-lg'
                    }`}
                  >
                    {/* Header info for Coach Messages */}
                    {msg.sender === 'coach' && (
                      <div className="flex items-center justify-between gap-2 border-b border-slate-700/60 pb-2 mb-2">
                        <div className="flex items-center gap-1.5 text-xs font-mono font-bold" style={{ color: persona.accentColor }}>
                          <span>{persona.avatarIcon}</span>
                          <span>{persona.name} ({persona.title})</span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400">{msg.timestamp}</span>
                      </div>
                    )}

                    {msg.text}

                    {/* Agentic Tool Traces Chip Display */}
                    {msg.toolTraces && msg.toolTraces.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-slate-700/60 space-y-1.5">
                        <div className="text-[10px] font-mono font-bold text-amber-400 uppercase flex items-center gap-1">
                          <Wrench className="w-3 h-3" />
                          <span>Agentic Tools Dispatched:</span>
                        </div>
                        <div className="space-y-1">
                          {msg.toolTraces.map((trace, tIdx) => (
                            <div
                              key={tIdx}
                              className="text-[11px] font-mono p-2 rounded-lg bg-[#0F172A] border border-amber-500/30 text-amber-300 flex items-start gap-1.5"
                            >
                              <span className="text-amber-400">⚡</span>
                              <span>{trace.outputSummary}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* RAG Knowledge Grounding Badges */}
                    {msg.ragChunks && msg.ragChunks.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5 pt-1 text-[10px] font-mono text-indigo-300">
                        <span className="text-slate-400">RAG Grounded:</span>
                        {msg.ragChunks.slice(0, 2).map((chunk, cIdx) => (
                          <span
                            key={cIdx}
                            className="px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/30 text-indigo-300"
                          >
                            #{chunk.category} ({Math.round(chunk.relevanceScore * 100)}%)
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {isAiLoading && (
                <div className="flex justify-start">
                  <div className="p-3.5 rounded-2xl bg-[#1E293B] border border-slate-800 text-xs font-mono text-slate-400 flex items-center gap-2.5">
                    <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
                    <span>{persona.name} is executing RAG embeddings & tool chains...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Chat Input Bar */}
            <form onSubmit={handleSendMessage} className="flex items-center gap-2">
              <input
                type="text"
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                placeholder={`Ask ${persona.name} anything (e.g. 'Calculate ROI for UX Strategy' or 'How do I build a portfolio?')...`}
                className="flex-1 bg-[#111827] border border-slate-800 rounded-xl px-4 py-3 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 font-sans"
              />
              <button
                type="submit"
                disabled={isAiLoading || !userInput.trim()}
                className="px-5 py-3 rounded-xl font-mono font-bold uppercase text-xs bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white shadow-lg shadow-indigo-600/20 transition-all flex items-center gap-1.5 shrink-0"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* AI Pipeline & Telemetry Inspector Modal */}
      <AiPipelineInspectorModal
        isOpen={isPipelineInspectorOpen}
        onClose={() => setIsPipelineInspectorOpen(false)}
        gatekeeperReport={activeGatekeeper}
        ragChunks={activeRagChunks}
        toolTraces={activeToolTraces}
        latencyMs={lastLatencyMs}
        lastUserPrompt={userInput || "Career pivot query"}
        state={state}
      />

      {/* Multi-Agent AI Advisory Council Modal (ETH Zurich MiT Protocols) */}
      <MultiAgentCouncilModal
        isOpen={isCouncilModalOpen}
        onClose={() => setIsCouncilModalOpen(false)}
        state={state}
        targetPivots={topCareers.map(c => ({
          title: c.title,
          matchScore: c.matchScore,
          rationale: c.whyFits
        }))}
        onAdoptPivot={(pivotTitle) => {
          setUserInput(`The AI Council recommended "${pivotTitle}" as my top trajectory. How should I execute Phase 1?`);
          const chatBox = document.getElementById('ai-coach-section');
          chatBox?.scrollIntoView({ behavior: 'smooth' });
        }}
      />
    </div>
  );
};
