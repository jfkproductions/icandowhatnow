import React, { useState, useEffect } from 'react';
import { UserGameState, IkigaiPillar, GameLevel, BubbleKeyword } from '../../types';
import { BUBBLE_KEYWORDS_POOL } from '../../data/ikigaiTags';
import { soundEngine } from '../../services/audio';
import { Ikigai3DDiagram } from './Ikigai3DDiagram';
import { Level2CardDeckSorter } from './Level2CardDeckSorter';
import { IkigaiCompassMatrix } from './IkigaiCompassMatrix';
import { IkigAiCareerRecommendations } from './IkigAiCareerRecommendations';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  ArrowRight,
  Heart,
  Award,
  DollarSign,
  Globe,
  Ban,
  Sparkles,
  Play,
  Clock,
  Layers,
  Compass,
  Grid,
  TrendingUp,
  RotateCcw
} from 'lucide-react';

interface Level2Props {
  state: UserGameState;
  onUpdateState: (updater: (prev: UserGameState) => UserGameState) => void;
  onSelectLevel: (lvl: GameLevel) => void;
}

type L2ViewMode = 'CARD_DECK' | 'COMPASS_MATRIX' | 'IKIGAI_RECOMMENDER';

export const Level2IkigaiSorting: React.FC<Level2Props> = ({
  state,
  onUpdateState,
  onSelectLevel
}) => {
  const [viewMode, setViewMode] = useState<L2ViewMode>('CARD_DECK');
  const [activePillar, setActivePillar] = useState<IkigaiPillar>('LOVE');

  // Speed Round state
  const [speedRoundActive, setSpeedRoundActive] = useState(false);
  const [speedTimeLeft, setSpeedTimeLeft] = useState(30);
  const [speedBubbles, setSpeedBubbles] = useState<BubbleKeyword[]>([]);
  const [speedTappedCount, setSpeedTappedCount] = useState(0);

  // Speed Round Spawner & Timer
  useEffect(() => {
    if (!speedRoundActive) return;

    // Timer
    const timer = setInterval(() => {
      setSpeedTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timer);
          setSpeedRoundActive(false);
          soundEngine.playVictory();
          try {
            confetti({ particleCount: 90, spread: 80, origin: { y: 0.6 } });
          } catch {}
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    // Spawner
    const spawner = setInterval(() => {
      setSpeedBubbles((prev) => {
        if (prev.length >= 10) return prev;
        const randomItem = BUBBLE_KEYWORDS_POOL[Math.floor(Math.random() * BUBBLE_KEYWORDS_POOL.length)];
        const newBubble: BubbleKeyword = {
          ...randomItem,
          id: `${randomItem.id}-${Date.now()}-${Math.random()}`,
          speed: 4.5 + Math.random() * 2.5,
          size: Math.random() > 0.7 ? 'lg' : Math.random() > 0.3 ? 'md' : 'sm',
          xOffset: Math.floor(Math.random() * 75) + 5
        };
        return [...prev, newBubble];
      });
    }, 550);

    return () => {
      clearInterval(timer);
      clearInterval(spawner);
    };
  }, [speedRoundActive]);

  const handleStartSpeedRound = () => {
    soundEngine.playChime();
    setSpeedTimeLeft(30);
    setSpeedTappedCount(0);
    setSpeedBubbles([]);
    setSpeedRoundActive(true);
  };

  const handleTapSpeedBubble = (bubble: BubbleKeyword) => {
    soundEngine.playPop();
    setSpeedTappedCount((c) => c + 1);
    setSpeedBubbles((prev) => prev.filter((b) => b.id !== bubble.id));

    onUpdateState((prev) => {
      const currentSpeed = prev.ikigai.speedTapped || [];
      const keyMap: Record<IkigaiPillar, keyof UserGameState['ikigai']> = {
        LOVE: 'loveTags',
        GOOD_AT: 'goodAtTags',
        PAID_FOR: 'paysTags',
        WORLD_NEEDS: 'worldNeedsTags',
        HATE_AVOID: 'hateAvoidTags'
      };
      const pillarKey = keyMap[bubble.pillar];
      const currentPillarTags = (prev.ikigai[pillarKey] as string[]) || [];

      return {
        ...prev,
        ikigai: {
          ...prev.ikigai,
          speedTapped: [...new Set([...currentSpeed, bubble.label])],
          [pillarKey]: [...new Set([...currentPillarTags, bubble.label])]
        }
      };
    });
  };

  const totalSelectedCount =
    (state.ikigai.loveTags?.length || 0) +
    (state.ikigai.goodAtTags?.length || 0) +
    (state.ikigai.paysTags?.length || 0) +
    (state.ikigai.worldNeedsTags?.length || 0) +
    (state.ikigai.hateAvoidTags?.length || 0);

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-8 space-y-6 animate-fadeIn">
      {/* Top Navigation & Synthesis Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          id="l2-back-to-hub"
          onClick={() => {
            soundEngine.playPop();
            onSelectLevel('HUB');
          }}
          className="flex items-center gap-2 text-xs font-mono font-bold uppercase text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Hub</span>
        </button>

        <div className="flex items-center gap-3">
          <span className="text-xs font-mono font-bold px-3 py-1 rounded bg-[#111827] text-rose-300 border border-slate-700 uppercase">
            Level 02: Ikigai Compass & Overlap Engine
          </span>
          <button
            onClick={() => {
              soundEngine.playPop();
              onSelectLevel('LEVEL3_SYNTHESIS');
            }}
            className="flex items-center gap-1.5 px-3 py-1 rounded text-xs font-mono font-bold bg-amber-500/20 border border-amber-500/40 text-amber-300 hover:bg-amber-500/30 transition-all uppercase"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Synthesis ({totalSelectedCount} Tags)</span>
          </button>
        </div>
      </div>

      {/* Interactive 3D Three.js & 2D Classical Ikigai Diagram */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-400" />
            <h2 className="text-sm font-mono font-bold uppercase text-white tracking-wider">
              Interactive 3D / 2D Ikigai Diagram
            </h2>
          </div>
          <span className="text-[11px] font-mono text-slate-400">
            Click any 3D quadrant or ring to inspect live vector resonance
          </span>
        </div>

        <Ikigai3DDiagram
          state={state}
          activePillar={activePillar}
          onSelectPillar={(pillar) => {
            setActivePillar(pillar);
          }}
        />
      </div>

      {/* Speed Round Instinct Banner */}
      <div className="rounded-2xl bg-[#1E293B] border border-slate-800 p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
            <div className="w-4 h-4 border-2 border-amber-400 rotate-45 animate-diamond-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-white uppercase font-sans">
                30-Second Instinct Arcade
              </h3>
              <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-[#111827] text-amber-300 border border-amber-500/30 uppercase">
                Rapid Fire
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Bypass analytical friction — tap floating keywords that immediately spark joy or trigger dealbreaker alarms.
            </p>
          </div>
        </div>

        <button
          id="trigger-speed-round-btn"
          onClick={handleStartSpeedRound}
          className="w-full sm:w-auto px-4 py-2 rounded-xl text-xs font-mono font-bold uppercase bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2 active:scale-95 shrink-0"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>Launch Arcade (30s)</span>
        </button>
      </div>

      {/* Speed Round Modal */}
      {speedRoundActive && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
          <div className="relative w-full max-w-2xl h-[560px] bg-[#1E293B] border border-amber-500/40 rounded-2xl overflow-hidden p-6 flex flex-col justify-between shadow-2xl">
            <div className="flex items-center justify-between z-20 relative border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-amber-400 rotate-45" />
                <span className="font-mono font-bold text-sm text-white uppercase">Instinctive Tap Arena</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-xs font-mono text-slate-400 uppercase">
                  Tapped: <span className="font-bold text-amber-400 text-sm">{speedTappedCount}</span>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1 rounded bg-[#111827] border border-amber-500/40 text-amber-400 font-mono font-bold text-sm">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{speedTimeLeft}s</span>
                </div>
                <button
                  onClick={() => setSpeedRoundActive(false)}
                  className="text-xs font-mono uppercase text-slate-400 hover:text-white"
                >
                  Exit
                </button>
              </div>
            </div>

            <div className="relative flex-1 w-full overflow-hidden my-2 border border-slate-800/80 rounded-xl bg-[#111827]/80">
              {speedBubbles.map((bubble) => (
                <button
                  key={bubble.id}
                  onClick={() => handleTapSpeedBubble(bubble)}
                  style={{
                    left: `${bubble.xOffset || 50}%`,
                    animationDuration: `${bubble.speed || 5}s`
                  }}
                  className={`absolute animate-floatUp px-4 py-2.5 rounded-xl font-mono font-bold text-xs shadow-xl border backdrop-blur-md transition-all active:scale-90 hover:scale-105 cursor-pointer select-none ${
                    bubble.pillar === 'LOVE'
                      ? 'bg-amber-600/90 text-white border-amber-400 shadow-amber-600/30'
                      : bubble.pillar === 'GOOD_AT'
                      ? 'bg-emerald-600/90 text-white border-emerald-400 shadow-emerald-600/30'
                      : bubble.pillar === 'PAID_FOR'
                      ? 'bg-cyan-600/90 text-white border-cyan-400 shadow-cyan-600/30'
                      : bubble.pillar === 'WORLD_NEEDS'
                      ? 'bg-rose-600/90 text-white border-rose-400 shadow-rose-600/30'
                      : 'bg-red-600/95 text-white border-red-400 shadow-red-600/40 ring-1 ring-red-400'
                  }`}
                >
                  {bubble.pillar === 'HATE_AVOID' && '⛔ Avoid: '}
                  {bubble.label}
                </button>
              ))}
            </div>

            <div className="text-center text-[11px] font-mono text-slate-400 border-t border-slate-800 pt-2 uppercase">
              Tap any keyword that sparks genuine energy or represents a critical dealbreaker.
            </div>
          </div>
        </div>
      )}

      {/* Main Sub-Mode Navigation Toolbar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-2 bg-[#1E293B] border border-slate-800 rounded-2xl">
        <div className="flex items-center gap-1.5 w-full sm:w-auto">
          {/* Sub-Mode 1: Card-Deck Sorter */}
          <button
            id="tab-view-cards"
            onClick={() => {
              soundEngine.playPop();
              setViewMode('CARD_DECK');
            }}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-mono font-bold uppercase transition-all ${
              viewMode === 'CARD_DECK'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Card-Sorting Sorter (190+ Cards)</span>
          </button>

          {/* Sub-Mode 2: Compass Matrix Explorer */}
          <button
            id="tab-view-matrix"
            onClick={() => {
              soundEngine.playPop();
              setViewMode('COMPASS_MATRIX');
            }}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-mono font-bold uppercase transition-all ${
              viewMode === 'COMPASS_MATRIX'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Grid className="w-4 h-4" />
            <span>Compass Matrix</span>
          </button>

          {/* Sub-Mode 3: ikigAI Career Recommendations */}
          <button
            id="tab-view-recommender"
            onClick={() => {
              soundEngine.playPop();
              setViewMode('IKIGAI_RECOMMENDER');
            }}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-mono font-bold uppercase transition-all ${
              viewMode === 'IKIGAI_RECOMMENDER'
                ? 'bg-gradient-to-r from-indigo-600 to-amber-600 text-white shadow-lg'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>ikigAI Recommendations</span>
          </button>
        </div>

        <div className="text-xs font-mono text-slate-400 pr-2 hidden lg:block">
          Total Selected: <strong className="text-white">{totalSelectedCount} items</strong>
        </div>
      </div>

      {/* Render Active Level 2 Sub-Module */}
      <div className="bg-[#1E293B] border border-slate-800 rounded-2xl p-6 shadow-xl">
        {viewMode === 'CARD_DECK' && (
          <Level2CardDeckSorter
            state={state}
            onUpdateState={onUpdateState}
            onSwitchToMatrix={() => setViewMode('COMPASS_MATRIX')}
          />
        )}

        {viewMode === 'COMPASS_MATRIX' && (
          <IkigaiCompassMatrix
            state={state}
            onUpdateState={onUpdateState}
            activePillar={activePillar}
            onSelectPillar={(pillar) => setActivePillar(pillar)}
          />
        )}

        {viewMode === 'IKIGAI_RECOMMENDER' && (
          <IkigAiCareerRecommendations
            state={state}
            onSelectLevel={onSelectLevel}
          />
        )}

        {/* Global Bottom Synthesis Trigger */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 mt-6 border-t border-slate-800">
          <div className="text-xs font-mono text-slate-400">
            Selected tags now unlock Level 4 Arcade before the final synthesis profile.
          </div>

          <button
            id="l2-synthesis-cta-main"
            onClick={() => {
              soundEngine.playPop();
              onUpdateState((prev) => ({
                ...prev,
                level3Completed: true,
                level3IkigaiData: {
                  loveTags: prev.ikigai.loveTags,
                  goodAtTags: prev.ikigai.goodAtTags,
                  paysTags: prev.ikigai.paysTags,
                  worldNeedsTags: prev.ikigai.worldNeedsTags,
                  hateAvoidTags: prev.ikigai.hateAvoidTags,
                  speedTapped: prev.ikigai.speedTapped,
                  completedAt: new Date().toISOString()
                }
              }));
              onSelectLevel('LEVEL4_ARCADE');
            }}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl text-xs font-mono font-bold uppercase bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2"
          >
            <span>Proceed to Arcade Lightning</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
