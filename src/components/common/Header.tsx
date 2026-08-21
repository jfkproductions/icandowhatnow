import React from 'react';
import { GameLevel, GameMode, CharacterProfile } from '../../types';
import { Volume2, VolumeX, Settings, Sparkles, Layers, Compass, Brain, HelpCircle, BookOpen, User } from 'lucide-react';
import { soundEngine } from '../../services/audio';

interface HeaderProps {
  currentLevel: GameLevel;
  mode: GameMode;
  soundEnabled: boolean;
  characterProfile?: CharacterProfile;
  onSelectLevel: (lvl: GameLevel) => void;
  onToggleSound: () => void;
  onOpenSettings: () => void;
  onOpenHelp?: () => void;
  onOpenCharacterModal?: () => void;
  onReset: () => void;
  onSetMode: (mode: GameMode) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentLevel,
  mode,
  soundEnabled,
  characterProfile,
  onSelectLevel,
  onToggleSound,
  onOpenSettings,
  onOpenHelp,
  onOpenCharacterModal,
  onSetMode
}) => {
  const getLevelMeta = () => {
    switch (currentLevel) {
      case 'LEVEL1_PERSONALITY':
        return { num: '01', title: 'The Voyage (MBTI Trials)', pct: 33, accent: 'bg-indigo-500 text-indigo-400' };
      case 'LEVEL2_IKIGAI':
        return { num: '02', title: 'The Ikigai Matrix', pct: 66, accent: 'bg-rose-500 text-rose-400' };
      case 'LEVEL3_SYNTHESIS':
        return { num: '03', title: 'The Synthesis & Pivot', pct: 100, accent: 'bg-amber-500 text-amber-400' };
      case 'HUB':
      default:
        return { num: '00', title: 'Command Hub', pct: 15, accent: 'bg-indigo-500 text-indigo-400' };
    }
  };

  const levelMeta = getLevelMeta();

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
                  16Personalities & Ikigai Matrix
                </span>
              </div>
              <p className="text-[10px] text-slate-400 tracking-wider uppercase font-mono hidden md:block">
                Cognitive Dilemmas & 4-Pillar Pivot Odyssey
              </p>
            </div>
          </button>
        </div>

        {/* Center Quick Nav with Geometric Step Trackers */}
        <nav className="hidden lg:flex items-center gap-1 bg-[#111827] p-1 rounded-xl border border-slate-800">
          <button
            id="nav-hub-btn"
            onClick={() => onSelectLevel('HUB')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
              currentLevel === 'HUB'
                ? 'bg-slate-800 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Hub
          </button>
          <button
            id="nav-level1-btn"
            onClick={() => onSelectLevel('LEVEL1_PERSONALITY')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
              currentLevel === 'LEVEL1_PERSONALITY'
                ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span className="w-4 h-4 rounded-sm bg-indigo-500/30 border border-indigo-500/40 text-[9px] flex items-center justify-center font-mono font-bold">
              01
            </span>
            <span>01: Personality Quest</span>
          </button>
          <button
            id="nav-level2-btn"
            onClick={() => onSelectLevel('LEVEL2_IKIGAI')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
              currentLevel === 'LEVEL2_IKIGAI'
                ? 'bg-rose-600/30 text-rose-300 border border-rose-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span className="w-4 h-4 rounded-sm bg-rose-500/30 border border-rose-500/40 text-[9px] flex items-center justify-center font-mono font-bold">
              02
            </span>
            <span>02: Ikigai Sorting</span>
          </button>
          <button
            id="nav-level3-btn"
            onClick={() => onSelectLevel('LEVEL3_SYNTHESIS')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
              currentLevel === 'LEVEL3_SYNTHESIS'
                ? 'bg-amber-600/30 text-amber-300 border border-amber-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span className="w-4 h-4 rounded-sm bg-amber-500/30 border border-amber-500/40 text-[9px] flex items-center justify-center font-mono font-bold">
              03
            </span>
            <span>03: Synthesis</span>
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

