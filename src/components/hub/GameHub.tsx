// ==========================================
// COMMAND HUB (Linear 4-Level Progression)
// Level 1: The Voyage (Story Quest - 16 Dilemmas)
// Level 2: Official MBTI Assessment (60 Questions 1/60)
// Level 3: The Ikigai Matrix (4 Pillars + Speed Round)
// Level 4: Arcade Lightning Round (3 x 30s)
// Permanent Profile: Synthesis & AI Council Blueprint
// ==========================================

import React from 'react';
import { UserGameState, GameLevel } from '../../types';
import { resolvePersonalityType } from '../../services/scorer';
import {
  Brain,
  Layers,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Compass,
  Zap,
  Target,
  Award,
  ChevronRight,
  BookOpen,
  Lock,
  RotateCcw,
  Check,
  Flame,
  ShieldAlert
} from 'lucide-react';
import { soundEngine } from '../../services/audio';

interface GameHubProps {
  state: UserGameState;
  onSelectLevel: (lvl: GameLevel) => void;
  onOpenPurposeCard: () => void;
  onOpenHelp?: () => void;
  onOpenRestartModal?: () => void;
}

export const GameHub: React.FC<GameHubProps> = ({
  state,
  onSelectLevel,
  onOpenPurposeCard,
  onOpenHelp,
  onOpenRestartModal
}) => {
  const { code: resolvedMbti, info: personalityInfo } = resolvePersonalityType(
    state.personality.scores
  );

  const totalIkigaiTags =
    state.ikigai.loveTags.length +
    state.ikigai.goodAtTags.length +
    state.ikigai.paysTags.length +
    state.ikigai.worldNeedsTags.length;

  const completedCount =
    (state.level1Completed ? 1 : 0) +
    (state.level2Completed ? 1 : 0) +
    (state.level3Completed ? 1 : 0) +
    (state.level4Completed ? 1 : 0) +
    (state.level5Completed ? 1 : 0) +
    (state.level6Completed ? 1 : 0) +
    (state.level7Completed ? 1 : 0);

  const fidelityPct = Math.round((completedCount / 7) * 100);

  const handleLevelNavigation = (lvl: GameLevel, isLocked: boolean, unlockNotice: string) => {
    if (isLocked) {
      soundEngine.playPop();
      alert(unlockNotice);
      return;
    }
    soundEngine.playPop();
    onSelectLevel(lvl);
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-fadeIn">
      {/* Geometric Balance Hero & Profile Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Hero Card (8 cols) */}
        <div className="lg:col-span-8 rounded-2xl bg-[#1E293B] border border-slate-800 p-6 sm:p-8 flex flex-col justify-between shadow-xl relative overflow-hidden">
          {/* Subtle Geometric Background Accent */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full border border-indigo-500/10 -mr-20 -mt-20 pointer-events-none" />
          <div className="absolute bottom-0 right-1/4 w-32 h-32 rotate-45 border border-slate-700/40 pointer-events-none" />

          <div className="space-y-4 relative z-10">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#111827] border border-slate-700 text-xs font-mono uppercase text-indigo-400">
                <div className="w-2 h-2 bg-indigo-500 rotate-45" />
                <span>Geometric Self-Discovery Engine</span>
              </div>

              <div className="flex items-center gap-2">
                {onOpenRestartModal && (
                  <button
                    onClick={() => {
                      soundEngine.playPop();
                      onOpenRestartModal();
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-mono font-bold uppercase transition-all"
                    title="Restart / Reset playthrough"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restart Journey</span>
                  </button>
                )}

                {onOpenHelp && (
                  <button
                    onClick={() => {
                      soundEngine.playPop();
                      onOpenHelp();
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-mono font-bold uppercase transition-all"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Guide & Science</span>
                  </button>
                )}
              </div>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white uppercase font-sans">
              I can do what now?
            </h1>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-2xl">
              Traverse four sequential milestones to forge your authentic cognitive blueprint: conquer the 16 Story Trials, calibrate with the Official 60-Question Assessment, sort your 4-Pillar Ikigai Matrix, then pressure-test your instincts in Arcade Lightning.
            </p>
          </div>

          {/* Stepper Timeline & Progress */}
          <div className="mt-8 pt-6 border-t border-slate-800/90 grid grid-cols-2 sm:grid-cols-8 gap-3">
            {/* 01 Story Quest */}
            <div className="flex items-center gap-2.5">
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center font-mono font-bold text-xs border ${
                  state.level1Completed
                    ? 'bg-indigo-500 text-white border-indigo-400 shadow-md shadow-indigo-500/30'
                    : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}
              >
                {state.level1Completed ? '✓' : '01'}
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-white">Story Quest</p>
                <p className="text-[10px] text-slate-400 font-mono">
                  {state.level1Completed ? 'Complete' : '16 Trials'}
                </p>
              </div>
            </div>

            {/* 02 Official MBTI */}
            <div className="flex items-center gap-2.5">
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center font-mono font-bold text-xs border ${
                  state.level2Completed
                    ? 'bg-cyan-500 text-white border-cyan-400 shadow-md shadow-cyan-500/30'
                    : !state.level1Completed
                    ? 'bg-slate-900 text-slate-600 border-slate-800'
                    : 'bg-slate-800 text-cyan-300 border-slate-700'
                }`}
              >
                {state.level2Completed ? '✓' : !state.level1Completed ? '🔒' : '02'}
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-white">Official MBTI</p>
                <p className="text-[10px] text-slate-400 font-mono">
                  {state.level2Completed ? '60/60 Scored' : !state.level1Completed ? 'Locked' : '60 Questions'}
                </p>
              </div>
            </div>

            {/* 03 Ikigai Matrix */}
            <div className="flex items-center gap-2.5">
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center font-mono font-bold text-xs border ${
                  state.level3Completed
                    ? 'bg-rose-500 text-white border-rose-400 shadow-md shadow-rose-500/30'
                    : !state.level2Completed
                    ? 'bg-slate-900 text-slate-600 border-slate-800'
                    : 'bg-slate-800 text-rose-300 border-slate-700'
                }`}
              >
                {state.level3Completed ? '✓' : !state.level2Completed ? '🔒' : '03'}
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-white">Ikigai Matrix</p>
                <p className="text-[10px] text-slate-400 font-mono">
                  {state.level3Completed ? `${totalIkigaiTags} Tags` : !state.level2Completed ? 'Locked' : '4 Pillars'}
                </p>
              </div>
            </div>

            {/* 04 Arcade Lightning */}
            <div className="flex items-center gap-2.5">
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center font-mono font-bold text-xs border ${
                  state.level4Completed
                    ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md shadow-amber-500/30'
                    : !state.level3Completed
                    ? 'bg-slate-900 text-slate-600 border-slate-800'
                    : 'bg-slate-800 text-amber-300 border-slate-700'
                }`}
              >
                {state.level4Completed ? '✓' : !state.level3Completed ? '🔒' : '04'}
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-white">Arcade</p>
                <p className="text-[10px] text-slate-400 font-mono">
                  {state.level4Completed ? `${state.level4ArcadeData?.totalScore || 0} Score` : !state.level3Completed ? 'Locked' : '3 Rounds'}
                </p>
              </div>
            </div>

            {/* 05 Real World Sims */}
            <div className="flex items-center gap-2.5">
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center font-mono font-bold text-xs border ${
                  state.level5Completed
                    ? 'bg-emerald-500 text-white border-emerald-400 shadow-md shadow-emerald-500/30'
                    : !state.level4Completed
                    ? 'bg-slate-900 text-slate-600 border-slate-800'
                    : 'bg-slate-800 text-emerald-300 border-slate-700'
                }`}
              >
                {state.level5Completed ? '✓' : !state.level4Completed ? '🔒' : '05'}
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-white">Real World</p>
                <p className="text-[10px] text-slate-400 font-mono">
                  {state.level5Completed ? 'Complete' : !state.level4Completed ? 'Locked' : 'Career Sims'}
                </p>
              </div>
            </div>

            {/* 06 World Needs */}
            <div className="flex items-center gap-2.5">
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center font-mono font-bold text-xs border ${
                  state.level6Completed
                    ? 'bg-sky-500 text-white border-sky-400 shadow-md shadow-sky-500/30'
                    : !state.level5Completed
                    ? 'bg-slate-900 text-slate-600 border-slate-800'
                    : 'bg-slate-800 text-sky-300 border-slate-700'
                }`}
              >
                {state.level6Completed ? '✓' : !state.level5Completed ? '🔒' : '06'}
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-white">World Needs</p>
                <p className="text-[10px] text-slate-400 font-mono">
                  {state.level6Completed ? 'Complete' : !state.level5Completed ? 'Locked' : 'Allocate Hours'}
                </p>
              </div>
            </div>

            {/* 07 Re-Forge */}
            <div className="flex items-center gap-2.5">
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center font-mono font-bold text-xs border ${
                  state.level7Completed
                    ? 'bg-violet-500 text-white border-violet-400 shadow-md shadow-violet-500/30'
                    : !state.level6Completed
                    ? 'bg-slate-900 text-slate-600 border-slate-800'
                    : 'bg-slate-800 text-violet-300 border-slate-700'
                }`}
              >
                {state.level7Completed ? '✓' : !state.level6Completed ? '🔒' : '07'}
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-white">Re-Forge</p>
                <p className="text-[10px] text-slate-400 font-mono">
                  {state.level7Completed ? 'Complete' : !state.level6Completed ? 'Locked' : 'Ikigai Nexus'}
                </p>
              </div>
            </div>

            {/* Synthesis Profile */}
            <div className="flex items-center gap-2.5">
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center font-mono font-bold text-xs border ${
                  fidelityPct === 100
                    ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-md shadow-emerald-500/30'
                    : 'bg-slate-800 text-emerald-400 border-slate-700'
                }`}
              >
                ⚡
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-white">Synthesis</p>
                <p className="text-[10px] text-slate-400 font-mono">
                  {fidelityPct}% AI Fidelity
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Player Profile Box (4 cols) */}
        <div className="lg:col-span-4 rounded-2xl bg-[#111827] border border-slate-800 p-6 flex flex-col justify-between shadow-xl space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="text-[10px] uppercase font-mono tracking-widest text-slate-400">
                Player Persona & Archetype
              </span>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[10px] font-mono text-emerald-400 uppercase font-bold">
                  Active Profile
                </span>
              </div>
            </div>

            {/* Character Info Card */}
            <div className="flex items-center gap-3.5 p-3 rounded-xl bg-[#1E293B] border border-slate-800">
              <div className="w-12 h-12 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-2xl shrink-0 overflow-hidden shadow-inner">
                {state.characterProfile?.characterImagePath ? (
                  <img
                    src={state.characterProfile.characterImagePath}
                    alt={state.characterProfile.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  state.characterProfile?.characterAvatar || '⚡'
                )}
              </div>
              <div className="overflow-hidden">
                <div className="text-sm font-bold text-white font-mono truncate">
                  {state.characterProfile?.name || 'Alex Morgan'}
                </div>
                <div className="text-xs text-indigo-300 font-mono truncate">
                  {state.characterProfile?.title || 'Career Explorer'}
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-[10px] font-mono text-slate-400 uppercase">Resolved Archetype:</div>
              <div className="text-sm sm:text-base font-black text-amber-300 font-mono">
                {resolvedMbti} • {personalityInfo.title}
              </div>
            </div>

            {/* AI Data Fidelity Meter */}
            <div className="p-3 rounded-xl bg-[#1E293B]/70 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-300 font-bold">AI Data Fidelity</span>
                <span className={`font-bold ${fidelityPct === 100 ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {fidelityPct}% ({completedCount}/3 Levels)
                </span>
              </div>
              <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${
                    fidelityPct === 100 ? 'bg-emerald-500' : 'bg-gradient-to-r from-indigo-500 to-amber-500'
                  }`}
                  style={{ width: `${fidelityPct}%` }}
                />
              </div>
              <p className="text-[10px] text-slate-400 font-mono leading-tight">
                {fidelityPct === 100
                  ? '✓ Maximum reasoning depth unlocked for AI Council & Career Coach.'
                  : 'Complete all 4 levels for 100% precision in RAG recommendations.'}
              </p>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-800">
            <button
              onClick={() => {
                soundEngine.playPop();
                onSelectLevel('LEVEL4_SYNTHESIS');
              }}
              className="w-full py-2.5 px-3 rounded-xl font-bold text-xs bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors flex items-center justify-center gap-2 font-mono uppercase tracking-wider shadow-md"
            >
              <Sparkles className="w-4 h-4" />
              <span>Open Synthesis Profile</span>
            </button>

            <button
              id="hub-purpose-card-btn"
              onClick={() => {
                soundEngine.playPop();
                onOpenPurposeCard();
              }}
              className="w-full py-2 px-3 rounded-xl font-bold text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors flex items-center justify-center gap-2 font-mono uppercase"
            >
              <Award className="w-4 h-4 text-amber-400" />
              <span>Export Purpose Card</span>
            </button>
          </div>
        </div>
      </div>

      {/* Sequential 4 Levels Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {/* LEVEL 1: Story Quest (The Voyage) */}
        <div
          id="level-1-card"
          className="rounded-2xl bg-[#1E293B] border border-indigo-500/40 p-6 flex flex-col justify-between shadow-lg transition-all duration-200 hover:-translate-y-1"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-lg bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
                <Brain className="w-5 h-5" />
              </div>
              <span className="px-2 py-0.5 rounded bg-indigo-950/80 border border-indigo-500/40 text-[10px] font-mono text-indigo-300 uppercase font-bold">
                Level 01 • Story Quest
              </span>
            </div>

            <div>
              <h2 className="text-lg font-bold text-white uppercase tracking-tight font-sans">
                The Voyage (16 Cognitive Trials)
              </h2>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                Branching narrative dilemmas with D20 dice rolls, companion NPCs, relic rewards, and real-time AI Dungeon Master reasoning.
              </p>
            </div>

            {state.level1Completed ? (
              <div className="bg-[#111827] border border-emerald-500/30 p-3 rounded-xl flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                <div>
                  <div className="text-xs font-bold text-white font-mono">
                    Completed • {resolvedMbti} Archetype
                  </div>
                  <div className="text-[10px] text-emerald-300">
                    Story choices & relics recorded
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-xs text-indigo-300 flex items-center gap-2 font-mono bg-[#111827] p-2.5 rounded-xl border border-slate-800">
                <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
                <span>Unlocked · 16 Narrative Dilemmas</span>
              </div>
            )}
          </div>

          <button
            id="start-level-1-btn"
            onClick={() => {
              soundEngine.playPop();
              onSelectLevel('LEVEL1_STORY');
            }}
            className="mt-6 w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-xs bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20 transition-all uppercase tracking-wider font-mono"
          >
            <span>{state.level1Completed ? 'Replay Story Quest' : 'Start Story Quest (Level 1)'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* LEVEL 2: Official MBTI Assessment (1/60) */}
        <div
          id="level-2-card"
          className={`rounded-2xl bg-[#1E293B] border p-6 flex flex-col justify-between shadow-lg transition-all duration-200 hover:-translate-y-1 ${
            !state.level1Completed
              ? 'border-slate-800 opacity-80'
              : 'border-cyan-500/40 hover:border-cyan-500/60'
          }`}
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                !state.level1Completed
                  ? 'bg-slate-900 border border-slate-800 text-slate-600'
                  : 'bg-cyan-500/20 border border-cyan-500/40 text-cyan-400'
              }`}>
                {!state.level1Completed ? <Lock className="w-5 h-5" /> : <Target className="w-5 h-5" />}
              </div>
              <span className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase font-bold border ${
                !state.level1Completed
                  ? 'bg-slate-900 text-slate-500 border-slate-800'
                  : 'bg-cyan-950/80 text-cyan-300 border-cyan-500/40'
              }`}>
                Level 02 • Official Assessment
              </span>
            </div>

            <div>
              <h2 className="text-lg font-bold text-white uppercase tracking-tight font-sans flex items-center gap-2">
                <span>Official MBTI Assessment (1/60)</span>
              </h2>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                Take the validated 60-Question 7-point Likert assessment with 100% local psychometric scoring, 5D Trait Stability Gauges, and 3-style cognitive priming.
              </p>
            </div>

            {state.level2Completed ? (
              <div className="bg-[#111827] border border-emerald-500/30 p-3 rounded-xl flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                <div>
                  <div className="text-xs font-bold text-white font-mono">
                    Scored & Calibrated (60/60)
                  </div>
                  <div className="text-[10px] text-emerald-300">
                    5D Trait Stability Verified
                  </div>
                </div>
              </div>
            ) : !state.level1Completed ? (
              <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl text-xs text-slate-500 font-mono flex items-center gap-2">
                <Lock className="w-4 h-4 text-slate-500 shrink-0" />
                <span>Complete Level 1: Story Quest to unlock Level 2.</span>
              </div>
            ) : (
              <div className="text-xs text-cyan-300 flex items-center gap-2 font-mono bg-[#111827] p-2.5 rounded-xl border border-slate-800">
                <span className="w-2 h-2 rounded-full bg-cyan-400" />
                <span>Unlocked · 60 Scientific Statements</span>
              </div>
            )}
          </div>

          <button
            id="start-level-2-btn"
            onClick={() =>
              handleLevelNavigation(
                'LEVEL2_ASSESSMENT',
                !state.level1Completed,
                '🔒 Complete Level 1: Story Quest to unlock Level 2: Official MBTI Assessment!'
              )
            }
            className={`mt-6 w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-wider font-mono transition-all ${
              !state.level1Completed
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                : 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-lg shadow-cyan-600/20'
            }`}
          >
            {!state.level1Completed ? (
              <>
                <Lock className="w-4 h-4" />
                <span>Locked (Complete Level 1)</span>
              </>
            ) : (
              <>
                <span>{state.level2Completed ? 'Retake Assessment' : 'Begin Assessment (Level 2)'}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>

        {/* LEVEL 3: Ikigai Matrix (4 Pillars) */}
        <div
          id="level-3-card"
          className={`rounded-2xl bg-[#1E293B] border p-6 flex flex-col justify-between shadow-lg transition-all duration-200 hover:-translate-y-1 ${
            !state.level2Completed
              ? 'border-slate-800 opacity-80'
              : 'border-rose-500/40 hover:border-rose-500/60'
          }`}
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                !state.level2Completed
                  ? 'bg-slate-900 border border-slate-800 text-slate-600'
                  : 'bg-rose-500/20 border border-rose-500/40 text-rose-400'
              }`}>
                {!state.level2Completed ? <Lock className="w-5 h-5" /> : <Layers className="w-5 h-5" />}
              </div>
              <span className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase font-bold border ${
                !state.level2Completed
                  ? 'bg-slate-900 text-slate-500 border-slate-800'
                  : 'bg-rose-950/80 text-rose-300 border-rose-500/40'
              }`}>
                Level 03 • Ikigai Sorting
              </span>
            </div>

            <div>
              <h2 className="text-lg font-bold text-white uppercase tracking-tight font-sans">
                The Ikigai Matrix
              </h2>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                Sort 190+ high-leverage tags across What You Love, Good At, Paid For, and World Needs + 30-second speed instinct round.
              </p>
            </div>

            {state.level3Completed ? (
              <div className="bg-[#111827] border border-emerald-500/30 p-3 rounded-xl flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                <div>
                  <div className="text-xs font-bold text-white font-mono">
                    {totalIkigaiTags} Tags Sorted across 4 Pillars
                  </div>
                  <div className="text-[10px] text-emerald-300">
                    Synergies & Dealbreakers Calibrated
                  </div>
                </div>
              </div>
            ) : !state.level2Completed ? (
              <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl text-xs text-slate-500 font-mono flex items-center gap-2">
                <Lock className="w-4 h-4 text-slate-500 shrink-0" />
                <span>Complete Level 2: Official Assessment to unlock Level 3.</span>
              </div>
            ) : (
              <div className="text-xs text-rose-300 flex items-center gap-2 font-mono bg-[#111827] p-2.5 rounded-xl border border-slate-800">
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                <span>Unlocked · 4 Pillars Deck + 30s Speed Round</span>
              </div>
            )}
          </div>

          <button
            id="start-level-3-btn"
            onClick={() =>
              handleLevelNavigation(
                'LEVEL3_IKIGAI',
                !state.level2Completed,
                '🔒 Complete Level 2: Official MBTI Assessment to unlock Level 3: Ikigai Matrix!'
              )
            }
            className={`mt-6 w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-wider font-mono transition-all ${
              !state.level2Completed
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                : 'bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/20'
            }`}
          >
            {!state.level2Completed ? (
              <>
                <Lock className="w-4 h-4" />
                <span>Locked (Complete Level 2)</span>
              </>
            ) : (
              <>
                <span>{state.level3Completed ? 'Adjust Ikigai Tags' : 'Enter Matrix (Level 3)'}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>

        {/* LEVEL 4: Arcade Lightning Round */}
        <div
          id="level-4-card"
          className={`rounded-2xl bg-[#1E293B] border p-6 flex flex-col justify-between shadow-lg transition-all duration-200 hover:-translate-y-1 ${
            !state.level3Completed
              ? 'border-slate-800 opacity-80'
              : 'border-amber-500/40 hover:border-amber-500/60'
          }`}
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                !state.level3Completed
                  ? 'bg-slate-900 border border-slate-800 text-slate-600'
                  : 'bg-amber-500/20 border border-amber-500/40 text-amber-400'
              }`}>
                {!state.level3Completed ? <Lock className="w-5 h-5" /> : <Zap className="w-5 h-5" />}
              </div>
              <span className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase font-bold border ${
                !state.level3Completed
                  ? 'bg-slate-900 text-slate-500 border-slate-800'
                  : 'bg-amber-950/80 text-amber-300 border-amber-500/40'
              }`}>
                Level 04 • Arcade
              </span>
            </div>

            <div>
              <h2 className="text-lg font-bold text-white uppercase tracking-tight font-sans">
                Arcade Lightning Round
              </h2>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                Three 30-second rounds of rapid-fire personality choices. Score instinct speed, answer volume, streaks, and your strongest pressure signal.
              </p>
            </div>

            {state.level4Completed ? (
              <div className="bg-[#111827] border border-emerald-500/30 p-3 rounded-xl flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                <div>
                  <div className="text-xs font-bold text-white font-mono">
                    {state.level4ArcadeData?.totalScore || 0} Arcade Score
                  </div>
                  <div className="text-[10px] text-emerald-300">
                    {state.level4ArcadeData?.strongestSignal || resolvedMbti} pressure signal recorded
                  </div>
                </div>
              </div>
            ) : !state.level3Completed ? (
              <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl text-xs text-slate-500 font-mono flex items-center gap-2">
                <Lock className="w-4 h-4 text-slate-500 shrink-0" />
                <span>Complete Level 3: Ikigai Matrix to unlock Level 4.</span>
              </div>
            ) : (
              <div className="text-xs text-amber-300 flex items-center gap-2 font-mono bg-[#111827] p-2.5 rounded-xl border border-slate-800">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                <span>Unlocked · 3 Fast 30s Rounds</span>
              </div>
            )}
          </div>

          <button
            id="start-level-4-btn"
            onClick={() =>
              handleLevelNavigation(
                'LEVEL4_ARCADE',
                !state.level3Completed,
                '🔒 Complete Level 3: Ikigai Matrix to unlock Level 4: Arcade Lightning Round!'
              )
            }
            className={`mt-6 w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-wider font-mono transition-all ${
              !state.level3Completed
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/20'
            }`}
          >
            {!state.level3Completed ? (
              <>
                <Lock className="w-4 h-4" />
                <span>Locked (Complete Level 3)</span>
              </>
            ) : (
              <>
                <span>{state.level4Completed ? 'Replay Arcade' : 'Start Arcade (Level 4)'}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default GameHub;
