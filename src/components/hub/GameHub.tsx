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
  BookOpen
} from 'lucide-react';
import { soundEngine } from '../../services/audio';

interface GameHubProps {
  state: UserGameState;
  onSelectLevel: (lvl: GameLevel) => void;
  onOpenPurposeCard: () => void;
  onOpenHelp?: () => void;
}

export const GameHub: React.FC<GameHubProps> = ({
  state,
  onSelectLevel,
  onOpenPurposeCard,
  onOpenHelp
}) => {
  const { code: resolvedMbti, info: personalityInfo } = resolvePersonalityType(
    state.personality.scores
  );

  const totalIkigaiTags =
    state.ikigai.loveTags.length +
    state.ikigai.goodAtTags.length +
    state.ikigai.paysTags.length +
    state.ikigai.worldNeedsTags.length;

  const canViewSynthesis = state.level1Completed || state.level2Completed || totalIkigaiTags > 0;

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

              {onOpenHelp && (
                <button
                  onClick={() => {
                    soundEngine.playPop();
                    onOpenHelp();
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-mono font-bold uppercase transition-all"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>How to Play / Codex</span>
                </button>
              )}
            </div>

            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white uppercase font-sans">
              I can do what now?
            </h1>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-2xl">
              Traverse three structured milestones: conquer the 15 Trials of Self to establish your true 16Personalities (MBTI) archetype, categorize your core strengths across the 4 Ikigai quadrants, and synthesize your bespoke modern career pivot blueprint.
            </p>
          </div>

          {/* Stepper Timeline & Progress */}
          <div className="mt-8 pt-6 border-t border-slate-800/90 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="flex items-center gap-3">
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center font-mono font-bold text-xs border ${
                  state.level1Completed
                    ? 'bg-indigo-500 text-white border-indigo-400 shadow-md shadow-indigo-500/30'
                    : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}
              >
                01
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-white">The Voyage</p>
                <p className="text-[10px] text-slate-400 font-mono">
                  {state.level1Completed ? `Complete (${resolvedMbti})` : 'MBTI Quest'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center font-mono font-bold text-xs border ${
                  state.level2Completed
                    ? 'bg-rose-500 text-white border-rose-400 shadow-md shadow-rose-500/30'
                    : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}
              >
                02
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-white">The Matrix</p>
                <p className="text-[10px] text-slate-400 font-mono">
                  {totalIkigaiTags > 0 ? `${totalIkigaiTags} Tags Sorted` : '4 Pillars Deck'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center font-mono font-bold text-xs border ${
                  canViewSynthesis
                    ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md shadow-amber-500/30'
                    : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}
              >
                03
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-white">The Synthesis</p>
                <p className="text-[10px] text-slate-400 font-mono">
                  {canViewSynthesis ? 'Ready to View' : 'Pivot Vectors'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Player Profile Box (4 cols - Design Pattern) */}
        <div className="lg:col-span-4 rounded-2xl bg-[#111827] border border-slate-800 p-6 flex flex-col justify-between shadow-xl space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="text-[10px] uppercase font-mono tracking-widest text-slate-400">
                Player Profile
              </span>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[10px] font-mono uppercase text-emerald-400 font-bold">
                  Active
                </span>
              </div>
            </div>

            {/* Chosen Player Character Banner */}
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-900/90 border border-slate-800">
              <div className="w-11 h-11 rounded-xl bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-xl shrink-0 overflow-hidden">
                {state.characterProfile?.characterImagePath ? (
                  <img
                    src={state.characterProfile.characterImagePath}
                    alt={state.characterProfile.name || 'Character'}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                    }}
                  />
                ) : (
                  state.characterProfile?.characterAvatar || '⚡'
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-white leading-tight truncate">
                  {state.characterProfile?.name || 'Alex Morgan'}
                </p>
                <p className="text-[11px] font-mono text-slate-400 truncate">
                  {state.characterProfile?.title || 'Career Pathfinder'}
                </p>
              </div>
            </div>

            <div>
              <p className="text-xs font-mono uppercase text-indigo-400">
                Cognitive Archetype
              </p>
              <p className="text-lg font-black text-white mt-0.5">
                {resolvedMbti ? `${resolvedMbti} • ${personalityInfo.title}` : 'Unmapped Explorer'}
              </p>
              <p className="text-xs text-slate-400 italic mt-1 line-clamp-2">
                "{personalityInfo.tagline}"
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              <span className="px-2 py-1 bg-slate-900 border border-slate-800 rounded text-[10px] font-mono text-indigo-300">
                {resolvedMbti || 'MBTI-INIT'}
              </span>
              <span className="px-2 py-1 bg-slate-900 border border-slate-800 rounded text-[10px] font-mono text-rose-300">
                {totalIkigaiTags} IKIGAI TAGS
              </span>
              <span className="px-2 py-1 bg-indigo-950 border border-indigo-800/80 text-indigo-200 rounded text-[10px] font-mono">
                {state.mode === 'PIVOT_30_40' ? 'PIVOT 30-40' : 'GENERAL'}
              </span>
            </div>
          </div>

          <div className="space-y-2 pt-4 border-t border-slate-800">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <span>Overall Progress</span>
              <span className="text-indigo-400 font-bold">
                {state.level1Completed && state.level2Completed
                  ? '100%'
                  : state.level1Completed || state.level2Completed
                  ? '66%'
                  : '33%'}
              </span>
            </div>
            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-500 transition-all duration-500"
                style={{
                  width: `${
                    state.level1Completed && state.level2Completed
                      ? 100
                      : state.level1Completed || state.level2Completed
                      ? 66
                      : 33
                  }%`
                }}
              />
            </div>

            {canViewSynthesis && (
              <button
                id="hub-purpose-card-btn"
                onClick={() => {
                  soundEngine.playPop();
                  onOpenPurposeCard();
                }}
                className="w-full mt-3 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl font-bold text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
              >
                <Award className="w-4 h-4 text-amber-400" />
                <span>Export Purpose Card</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* The 3 Game Levels Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* LEVEL 1: Personality Quest */}
        <div
          id="level-1-card"
          className="rounded-2xl bg-[#1E293B] border border-slate-800 hover:border-indigo-500/60 p-6 flex flex-col justify-between shadow-lg transition-all duration-200 hover:-translate-y-1"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-lg bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
                <div className="w-4 h-4 border-2 border-indigo-400 rotate-45" />
              </div>
              <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[10px] font-mono text-indigo-300 uppercase">
                Level 01 • 4 Mins
              </span>
            </div>

            <div>
              <h2 className="text-lg font-bold text-white uppercase tracking-tight font-sans">
                The Voyage (15 MBTI Trials)
              </h2>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                15 practical work dilemma scenarios mapping your 4 core dimensions (E/I, N/S, T/F, J/P) with interactive choices, D20 dice rolls, and 15 relic rewards.
              </p>
            </div>

            {state.level1Completed ? (
              <div className="bg-[#111827] border border-indigo-500/30 p-3 rounded-xl flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                <div>
                  <div className="text-xs font-bold text-white font-mono">
                    Archetype: {resolvedMbti}
                  </div>
                  <div className="text-[10px] text-indigo-300 truncate">
                    {personalityInfo.title}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-xs text-slate-400 flex items-center gap-2 font-mono">
                <span className="w-2 h-2 rounded-full bg-indigo-500" />
                <span>15 Scenario Cards • Instant Scoring</span>
              </div>
            )}
          </div>

          <button
            id="start-level-1-btn"
            onClick={() => {
              soundEngine.playPop();
              onSelectLevel('LEVEL1_PERSONALITY');
            }}
            className="mt-6 w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-xs bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20 transition-all uppercase tracking-wider font-mono"
          >
            <span>{state.level1Completed ? 'Replay Quest' : 'Start Voyage (Level 1)'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* LEVEL 2: Ikigai Sorting & Speed Round */}
        <div
          id="level-2-card"
          className="rounded-2xl bg-[#1E293B] border border-slate-800 hover:border-rose-500/60 p-6 flex flex-col justify-between shadow-lg transition-all duration-200 hover:-translate-y-1"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-lg bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400">
                <Layers className="w-5 h-5" />
              </div>
              <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[10px] font-mono text-rose-300 uppercase">
                Level 02 • 4 Mins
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

            {state.level2Completed ? (
              <div className="bg-[#111827] border border-rose-500/30 p-3 rounded-xl flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                <div>
                  <div className="text-xs font-bold text-white font-mono">
                    {totalIkigaiTags} Tags Sorted
                  </div>
                  <div className="text-[10px] text-rose-300">
                    +{state.ikigai.speedTapped.length} Instinctive speed taps
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-xs text-slate-400 flex items-center gap-2 font-mono">
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                <span>Deck Sorting + 30s Speed Round</span>
              </div>
            )}
          </div>

          <button
            id="start-level-2-btn"
            onClick={() => {
              soundEngine.playPop();
              onSelectLevel('LEVEL2_IKIGAI');
            }}
            className="mt-6 w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-xs bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/20 transition-all uppercase tracking-wider font-mono"
          >
            <span>{state.level2Completed ? 'Adjust Ikigai Tags' : 'Enter Matrix (Level 2)'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* LEVEL 3: Synthesis & Pivot Blueprint */}
        <div
          id="level-3-card"
          className="rounded-2xl bg-[#1E293B] border border-slate-800 hover:border-amber-500/60 p-6 flex flex-col justify-between shadow-lg transition-all duration-200 hover:-translate-y-1"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                <Sparkles className="w-5 h-5" />
              </div>
              <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[10px] font-mono text-amber-300 uppercase">
                Level 03 • Blueprint
              </span>
            </div>

            <div>
              <h2 className="text-lg font-bold text-white uppercase tracking-tight font-sans">
                The Synthesis & Pivot
              </h2>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                Interactive SVG Ikigai Venn Matrix, Top 5 Matched Pivot Pathways with 3-step roadmaps, and AI Transition Coach.
              </p>
            </div>

            <div className="bg-[#111827] border border-amber-500/20 p-3 rounded-xl flex items-center gap-3">
              <Compass className="w-5 h-5 text-amber-400 shrink-0" />
              <div className="text-[11px] text-amber-200 font-mono">
                {canViewSynthesis
                  ? 'Matrix ready! Click below to inspect.'
                  : 'Complete Level 1 or 2 to unlock synthesis.'}
              </div>
            </div>
          </div>

          <button
            id="start-level-3-btn"
            onClick={() => {
              soundEngine.playPop();
              onSelectLevel('LEVEL3_SYNTHESIS');
            }}
            className="mt-6 w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-xs bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/20 transition-all uppercase tracking-wider font-mono"
          >
            <span>Launch Synthesis (Level 3)</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
