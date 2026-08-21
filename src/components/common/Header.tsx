import React from 'react';
import { GameLevel, GameMode, CharacterProfile } from '../../types';
import { Volume2, VolumeX, Settings, BookOpen, Lock, RotateCcw } from 'lucide-react';
import { soundEngine } from '../../services/audio';

interface HeaderProps {
  currentLevel: GameLevel;
  mode: GameMode;
  soundEnabled: boolean;
  characterProfile?: CharacterProfile;
  level1Completed?: boolean;
  level2Completed?: boolean;
  level3Completed?: boolean;
  level4Completed?: boolean;
  onSelectLevel: (lvl: GameLevel) => void;
  onToggleSound: () => void;
  onOpenSettings: () => void;
  onOpenHelp?: () => void;
  onOpenCharacterModal?: () => void;
  onOpenRestartModal?: () => void;
  onReset?: () => void;
  onSetMode?: (mode: GameMode) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentLevel,
  mode,
  soundEnabled,
  characterProfile,
  level1Completed = false,
  level2Completed = false,
  level3Completed = false,
  level4Completed = false,
  onSelectLevel,
  onToggleSound,
  onOpenSettings,
  onOpenHelp,
  onOpenCharacterModal,
  onOpenRestartModal
}) => {
  const isLevel1Active = currentLevel === 'LEVEL1_STORY' || currentLevel === 'LEVEL1_PERSONALITY';
  const isLevel2Active = currentLevel === 'LEVEL2_ASSESSMENT';
  const isLevel3Active = currentLevel === 'LEVEL3_IKIGAI' || currentLevel === 'LEVEL2_IKIGAI';
  const isLevel4Active = currentLevel === 'LEVEL4_ARCADE';
  const isSynthesisActive = currentLevel === 'LEVEL4_SYNTHESIS' || currentLevel === 'LEVEL3_SYNTHESIS';

  // Calculate AI Data Fidelity
  const completedCount = (level1Completed ? 1 : 0) + (level2Completed ? 1 : 0) + (level3Completed ? 1 : 0) + (level4Completed ? 1 : 0);
  const fidelityPct = Math.round((completedCount / 4) * 100);

  const handleLevelClick = (targetLvl: GameLevel, isLocked: boolean, unlockMessage: string) => {
    if (isLocked) {
      soundEngine.playPop();
      alert(unlockMessage);
      return;
    }
    soundEngine.playPop();
    onSelectLevel(targetLvl);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#1E293B] border-b border-slate-800 px-4 sm:px-8 py-3 shadow-md">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Geometric Balance Logo & App Name */}
        <div className="flex items-center gap-3.5">
          <button
            id="nav-logo-button"
            onClick={() => {
              soundEngine.playPop();
              onSelectLevel('HUB');
            }}
            className="flex items-center gap-3 text-left group"
          >
            {/* Signature Geometric Balance Emblem */}
            <div className="w-10 h-10 bg-indigo-500 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/25 group-hover:scale-105 transition-transform shrink-0">
              <div className="w-5 h-5 border-2 border-white rotate-45 transition-transform group-hover:rotate-90 duration-300" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold tracking-tight text-white uppercase font-sans">
                  I can do what now?
                </h1>
                <span className="hidden sm:inline-block px-2 py-0.5 bg-slate-900 border border-slate-700 rounded text-[9px] font-mono text-indigo-300 uppercase tracking-wider">
                  16Personalities & Ikigai
                </span>
              </div>
              <p className="text-[10px] text-slate-400 tracking-wider uppercase font-mono hidden md:block">
                Cognitive Dilemmas & 4-Pillar Pivot Odyssey
              </p>
            </div>
          </button>
        </div>

        {/* Center Quick Nav with Linear Level Progression & Lock Badges */}
        <nav className="hidden lg:flex items-center gap-1 bg-[#111827] p-1 rounded-xl border border-slate-800">
          {/* Hub */}
          <button
            id="nav-hub-btn"
            onClick={() => {
              soundEngine.playPop();
              onSelectLevel('HUB');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
              currentLevel === 'HUB'
                ? 'bg-slate-800 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Hub
          </button>

          {/* Level 1: Story Quest (Always Unlocked) */}
          <button
            id="nav-level1-btn"
            onClick={() => {
              soundEngine.playPop();
              onSelectLevel('LEVEL1_STORY');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 ${
              isLevel1Active
                ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span className="w-4 h-4 rounded-sm bg-indigo-500/30 border border-indigo-500/40 text-[9px] flex items-center justify-center font-mono font-bold">
              01
            </span>
            <span>01: Story Quest</span>
            {level1Completed && <span className="text-[10px] text-emerald-400">✓</span>}
          </button>

          {/* Level 2: Official MBTI Assessment (Locked until L1 complete) */}
          <button
            id="nav-level2-btn"
            onClick={() =>
              handleLevelClick(
                'LEVEL2_ASSESSMENT',
                !level1Completed,
                '🔒 Complete Level 1: Story Quest to unlock Level 2: Official MBTI Assessment!'
              )
            }
            className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 ${
              isLevel2Active
                ? 'bg-cyan-600/30 text-cyan-300 border border-cyan-500/40 shadow-sm'
                : !level1Completed
                ? 'text-slate-600 cursor-not-allowed opacity-75'
                : 'text-slate-400 hover:text-slate-200'
            }`}
            title={!level1Completed ? 'Locked — Complete Level 1: Story Quest first' : 'Level 2: Official MBTI Assessment'}
          >
            <span className="w-4 h-4 rounded-sm bg-cyan-500/20 border border-cyan-500/40 text-[9px] flex items-center justify-center font-mono font-bold">
              02
            </span>
            <span>02: Official MBTI</span>
            {!level1Completed ? (
              <Lock className="w-3 h-3 text-slate-500" />
            ) : level2Completed ? (
              <span className="text-[10px] text-emerald-400">✓</span>
            ) : null}
          </button>

          {/* Level 3: Ikigai Sorting (Locked until L2 complete) */}
          <button
            id="nav-level3-btn"
            onClick={() =>
              handleLevelClick(
                'LEVEL3_IKIGAI',
                !level2Completed,
                '🔒 Complete Level 2: Official MBTI Assessment to unlock Level 3: Ikigai Matrix!'
              )
            }
            className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 ${
              isLevel3Active
                ? 'bg-rose-600/30 text-rose-300 border border-rose-500/40 shadow-sm'
                : !level2Completed
                ? 'text-slate-600 cursor-not-allowed opacity-75'
                : 'text-slate-400 hover:text-slate-200'
            }`}
            title={!level2Completed ? 'Locked — Complete Level 2: Official MBTI Assessment first' : 'Level 3: Ikigai Matrix'}
          >
            <span className="w-4 h-4 rounded-sm bg-rose-500/20 border border-rose-500/40 text-[9px] flex items-center justify-center font-mono font-bold">
              03
            </span>
            <span>03: Ikigai Matrix</span>
            {!level2Completed ? (
              <Lock className="w-3 h-3 text-slate-500" />
            ) : level3Completed ? (
              <span className="text-[10px] text-emerald-400">✓</span>
            ) : null}
          </button>

          {/* Level 4: Arcade Lightning (Locked until L3 complete) */}
          <button
            id="nav-level4-btn"
            onClick={() =>
              handleLevelClick(
                'LEVEL4_ARCADE',
                !level3Completed,
                '🔒 Complete Level 3: Ikigai Matrix to unlock Level 4: Arcade Lightning Round!'
              )
            }
            className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 ${
              isLevel4Active
                ? 'bg-amber-600/30 text-amber-300 border border-amber-500/40 shadow-sm'
                : !level3Completed
                ? 'text-slate-600 cursor-not-allowed opacity-75'
                : 'text-slate-400 hover:text-slate-200'
            }`}
            title={!level3Completed ? 'Locked — Complete Level 3: Ikigai Matrix first' : 'Level 4: Arcade Lightning Round'}
          >
            <span className="w-4 h-4 rounded-sm bg-amber-500/20 border border-amber-500/40 text-[9px] flex items-center justify-center font-mono font-bold">
              04
            </span>
            <span>04: Arcade</span>
            {!level3Completed ? (
              <Lock className="w-3 h-3 text-slate-500" />
            ) : level4Completed ? (
              <span className="text-[10px] text-emerald-400">✓</span>
            ) : null}
          </button>

          {/* Synthesis Profile Status (Always Accessible) */}
          <button
            id="nav-synthesis-btn"
            onClick={() => {
              soundEngine.playPop();
              onSelectLevel('LEVEL4_SYNTHESIS');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 ${
              isSynthesisActive
                ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
            title="Synthesis Profile & AI Council Blueprint"
          >
            <span className="w-4 h-4 rounded-sm bg-emerald-500/20 border border-emerald-500/40 text-[9px] flex items-center justify-center font-mono font-bold text-emerald-300">
              ⚡
            </span>
            <span>Synthesis</span>
            <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded ${
              fidelityPct === 100 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
            }`}>
              {fidelityPct}%
            </span>
          </button>
        </nav>

        {/* Right Controls & Character Badge */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Player Character Avatar Chip */}
          {characterProfile && onOpenCharacterModal && (
            <button
              id="header-player-character-chip"
              onClick={() => {
                soundEngine.playPop();
                onOpenCharacterModal();
              }}
              title="Edit Player Persona & Details"
              className="flex items-center gap-2 px-2.5 py-1 rounded-xl bg-[#111827] border border-indigo-500/30 hover:border-indigo-400 text-left transition-all group"
            >
              <div className="w-8 h-8 rounded-lg bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-base shrink-0 group-hover:scale-105 transition-transform overflow-hidden">
                {characterProfile.characterImagePath ? (
                  <img
                    src={characterProfile.characterImagePath}
                    alt={characterProfile.name || 'Character'}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                    }}
                  />
                ) : (
                  characterProfile.characterAvatar || '⚡'
                )}
              </div>
              <div className="hidden sm:block pr-1">
                <div className="text-xs font-bold text-white leading-none flex items-center gap-1">
                  <span>{characterProfile.name || 'Alex Morgan'}</span>
                  <span className="text-[9px] font-mono text-indigo-400 bg-indigo-950/60 px-1 rounded border border-indigo-500/30">
                    EDIT
                  </span>
                </div>
                <div className="text-[10px] font-mono text-slate-400 truncate max-w-[110px] mt-0.5">
                  {characterProfile.title || 'Explorer'}
                </div>
              </div>
            </button>
          )}

          {/* How to Play Guide Button */}
          {onOpenHelp && (
            <button
              id="open-how-to-play-btn"
              onClick={() => {
                soundEngine.playPop();
                onOpenHelp();
              }}
              title="How to Play & 16Personalities Science Guide"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/40 transition-all active:scale-95 shadow-sm"
            >
              <BookOpen className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden md:inline">Guide</span>
            </button>
          )}

          {/* Action buttons */}
          <div className="flex items-center gap-1.5">
            {/* Sound Toggle */}
            <button
              id="toggle-sound-btn"
              onClick={() => {
                onToggleSound();
                soundEngine.playPop();
              }}
              aria-label="Toggle Sound Effects"
              className="p-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:text-white hover:border-slate-600 transition-colors"
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-emerald-400" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-500" />
              )}
            </button>

            {/* Restart Game */}
            {onOpenRestartModal && (
              <button
                id="header-restart-game-btn"
                onClick={() => {
                  soundEngine.playPop();
                  onOpenRestartModal();
                }}
                aria-label="Restart Game"
                title="Restart / Reset Game Progress"
                className="p-2 rounded-lg bg-slate-900 border border-slate-700 text-rose-400 hover:text-rose-300 hover:border-rose-500/50 hover:bg-rose-950/30 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}

            {/* Settings */}
            <button
              id="open-settings-btn"
              onClick={() => {
                soundEngine.playPop();
                onOpenSettings();
              }}
              aria-label="Open Settings"
              className="p-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:text-white hover:border-slate-600 transition-colors"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
