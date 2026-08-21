// ==========================================
// LEVEL 1: DUAL-FORMAT WRAPPER
// Mode selector → Story Mode (RPG) OR Verification Mode (Official Test)
// Both converge to same 5D MBTI result
// ==========================================

import React, { useState } from 'react';
import { UserGameState, GameLevel } from '../../types';
import { soundEngine } from '../../services/audio';
import {
  BookOpen,
  Crosshair,
  Sparkles,
  Compass,
  Layers,
  ListChecks,
  Star,
  ArrowLeft,
  CheckCircle,
  Brain
} from 'lucide-react';
import { Level1PersonalityQuest } from './Level1PersonalityQuest';
import { Level1VerificationMode } from './Level1VerificationMode';

interface Level1DualFormatProps {
  state: UserGameState;
  onUpdateState: (updater: (prev: UserGameState) => UserGameState) => void;
  onSelectLevel: (lvl: GameLevel) => void;
  onOpenHelp?: () => void;
  onOpenCharacterModal?: () => void;
}

export const Level1DualFormat: React.FC<Level1DualFormatProps> = ({
  state,
  onUpdateState,
  onSelectLevel,
  onOpenHelp,
  onOpenCharacterModal
}) => {
  const [showModeSelector, setShowModeSelector] = useState(() => !state.level1Mode);

  // If mode not selected yet, show selector
  if (showModeSelector) {
    return (
      <div className="w-full max-w-5xl mx-auto px-2 sm:px-4 py-4 space-y-4">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-[#1E293B] border border-slate-800 px-4 py-2.5 rounded-xl shadow-lg">
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                soundEngine.playPop();
                onSelectLevel('HUB');
              }}
              className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase text-slate-300 hover:text-white bg-[#111827] px-3 py-1.5 rounded-lg border border-slate-700 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Hub</span>
            </button>
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#111827] border border-indigo-500/40 text-indigo-300 text-xs font-mono font-bold uppercase">
              <Layers className="w-3.5 h-3.5 text-indigo-400" />
              <span>Level 1: Choose Your Journey</span>
            </div>
          </div>

          <button
            onClick={() => {
              if (onOpenHelp) onOpenHelp();
              soundEngine.playPop();
            }}
            className="px-2.5 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-mono flex items-center gap-1 transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden md:inline">Science Guide</span>
          </button>
        </div>

        {/* Mode Selector */}
        <div className="bg-[#1E293B] border border-slate-800 rounded-2xl p-6 sm:p-10 shadow-2xl space-y-8 animate-fadeIn">
          <div className="space-y-2 border-b border-slate-800 pb-6 text-center sm:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-[#111827] border border-amber-500/40 text-amber-300 text-xs font-mono font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>ETH Zürich SPCL 'MBTI-in-Thoughts' & KnowMe Methodology</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-white uppercase tracking-tight font-mono">
              The Pilgrimage of Cognition
            </h1>
            <p className="text-slate-300 text-sm max-w-2xl font-mono leading-relaxed">
              Two paths lead to the same truth. Choose your adventure style — both reveal your authentic
              5-dimensional Myers-Briggs cognitive blueprint.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Story Mode Card */}
            <button
              type="button"
              onClick={() => {
                soundEngine.playVictory();
                onUpdateState((prev) => ({ ...prev, level1Mode: 'story' }));
                setShowModeSelector(false);
              }}
              className="p-6 rounded-2xl bg-[#111827] border border-indigo-500/40 hover:border-indigo-500 text-left transition-all space-y-4 group shadow-lg hover:shadow-indigo-500/20"
            >
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/40 flex items-center justify-center">
                  <Compass className="w-6 h-6 text-indigo-400" />
                </div>
                <span className="text-[10px] font-mono font-bold text-indigo-400 uppercase px-2 py-1 rounded bg-[#1E293B] border border-indigo-500/30">
                  RPG Adventure
                </span>
              </div>

              <div>
                <h2 className="text-xl font-black text-white font-mono uppercase tracking-tight group-hover:text-indigo-300 transition-colors">
                  Story Mode
                </h2>
                <p className="text-xs text-amber-400 font-mono mt-0.5">The 16 Cognitive Dilemmas</p>
              </div>

              <p className="text-sm text-slate-300 font-mono leading-relaxed">
                Embark on an immersive psychological quest. Through 16 deep narrative dilemmas,
                uncover your four core mental vectors via branching story choices.
              </p>

              <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
                <ListChecks className="w-3.5 h-3.5 text-indigo-400" />
                <span>16 Scenarios • Binary Choices • Relics & Lore</span>
              </div>

              <div className="pt-2 flex items-center gap-1.5 text-indigo-400 text-xs font-mono font-bold uppercase group-hover:translate-x-1 transition-transform">
                <span>Begin Story</span>
                <ArrowLeft className="w-3.5 h-3.5 rotate-180" />
              </div>
            </button>

            {/* Verification Mode Card */}
            <button
              type="button"
              onClick={() => {
                soundEngine.playVictory();
                onUpdateState((prev) => ({ ...prev, level1Mode: 'verification' }));
                setShowModeSelector(false);
              }}
              className="p-6 rounded-2xl bg-[#111827] border border-amber-500/40 hover:border-amber-500 text-left transition-all space-y-4 group shadow-lg hover:shadow-amber-500/20"
            >
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/40 flex items-center justify-center">
                  <Crosshair className="w-6 h-6 text-amber-400" />
                </div>
                <span className="text-[10px] font-mono font-bold text-amber-400 uppercase px-2 py-1 rounded bg-[#1E293B] border border-amber-500/30">
                  Official Test
                </span>
              </div>

              <div>
                <h2 className="text-xl font-black text-white font-mono uppercase tracking-tight group-hover:text-amber-300 transition-colors">
                  Verification Mode
                </h2>
                <p className="text-xs text-amber-400 font-mono mt-0.5">60-Question Likert Assessment</p>
              </div>

              <p className="text-sm text-slate-300 font-mono leading-relaxed">
                Take the scientifically-validated 16Personalities assessment. 60 statements on a
                7-point scale reveal your exact cognitive percentages — then cross-verify with the real test.
              </p>

              <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
                <Star className="w-3.5 h-3.5 text-amber-400" />
                <span>60 Questions • 7-Point Scale • Official Verification</span>
              </div>

              <div className="pt-2 flex items-center gap-1.5 text-amber-400 text-xs font-mono font-bold uppercase group-hover:translate-x-1 transition-transform">
                <span>Begin Assessment</span>
                <ArrowLeft className="w-3.5 h-3.5 rotate-180" />
              </div>
            </button>
          </div>

          {/* Science Note */}
          <div className="p-4 rounded-xl bg-[#111827] border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <div className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle className="w-3.5 h-3.5" />
                <span>Both Paths Converge</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (onOpenHelp) onOpenHelp();
                  soundEngine.playPop();
                }}
                className="text-[11px] text-amber-400 hover:text-amber-300 underline font-mono flex items-center gap-1"
              >
                <Brain className="w-3 h-3" />
                <span>Methodology</span>
              </button>
            </div>
            <p className="text-xs text-slate-300 font-mono">
              Story Mode uses binary dilemmas mapped to MBTI axes. Verification Mode uses the official
              Likert scoring algorithm. Both output the same 5D model: Energy, Mind, Nature, Tactics, Identity.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Render selected mode
  if (state.level1Mode === 'verification') {
    return (
      <Level1VerificationMode
        state={state}
        onUpdateState={onUpdateState}
        onSelectLevel={onSelectLevel}
        onBackToModeSelect={() => {
          soundEngine.playPop();
          setShowModeSelector(true);
          onUpdateState((prev) => ({ ...prev, level1Mode: undefined }));
        }}
        onOpenHelp={onOpenHelp}
        onOpenCharacterModal={onOpenCharacterModal}
      />
    );
  }

  // Default: Story Mode
  return (
    <Level1PersonalityQuest
      state={state}
      onUpdateState={onUpdateState}
      onSelectLevel={onSelectLevel}
      onOpenHelp={onOpenHelp}
      onOpenCharacterModal={onOpenCharacterModal}
    />
  );
};
