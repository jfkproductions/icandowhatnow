import React, { useState, useEffect } from 'react';
import { UserGameState, GameLevel, GameMode } from './types';
import { loadGameState, saveGameState, resetGameState } from './services/storage';
import { Header } from './components/common/Header';
import { GameHub } from './components/hub/GameHub';
import { Level1PersonalityQuest } from './components/level1/Level1PersonalityQuest';
import { Level1VerificationMode } from './components/level1/Level1VerificationMode';
import { Level2IkigaiSorting } from './components/level2/Level2IkigaiSorting';
import { Level3Synthesis } from './components/level3/Level3Synthesis';
import { Level4ArcadeLightning } from './components/level4/Level4ArcadeLightning';
import { Level6WorldNeeds } from './components/level6/Level6WorldNeeds';
import { Level7Reforge } from './components/level7/Level7Reforge';
import { PurposeCardModal } from './components/common/PurposeCardModal';
import { SettingsModal } from './components/game/SettingsModal';
import { HowToPlayModal } from './components/common/HowToPlayModal';
import { CharacterCreationModal } from './components/common/CharacterCreationModal';
import { RestartGameModal } from './components/common/RestartGameModal';
import { StoryVideo, StoryVideoModal } from './components/common/StoryVideoModal';
import { soundEngine } from './services/audio';
import { canAccessLevel } from './services/progression';
import { IntroPosterModal } from './components/common/IntroPosterModal';
import {
  GAME_INTRO_VIDEO,
  LEVEL_2_UNLOCK_MESSAGE,
  getLevel2CompletionVideo
} from './services/storyVideoFlow';

// Lazy so three.js/R3F never enters the main bundle until first L5 entry
const Level5SimsWorld = React.lazy(() =>
  import('./components/level5/Level5SimsWorld').then((m) => ({ default: m.Level5SimsWorld }))
);

const LEVEL_1_START_VIDEOS: StoryVideo[] = [
  {
    title: 'Your Journey Begins',
    eyebrow: 'Level 1 Intro',
    src: '/video/Level1/VideoIntro.mp4',
    description:
      'You wake inside a quiet recovery chamber with no clear memory of who you are. The AI machine begins guiding you through the first rebuild sequence.'
  },
  {
    title: 'How To Play',
    eyebrow: 'Training Guide',
    src: '/video/Level1/VideoHowToPlay.mp4',
    description:
      'Read each memory prompt and make the choice that feels true. Every five answers, a short story signal plays before the quest continues.'
  }
];

const LEVEL_2_START_VIDEOS: StoryVideo[] = [
  {
    title: 'Calibration Chamber Online',
    eyebrow: 'Level 2 Intro',
    src: '/video/Level2/VideoIntro.mp4',
    description:
      'The AI machine has rebuilt enough of your memory map to begin the official personality calibration. Level 2 checks your cognitive pattern with a deeper question set.'
  },
  {
    title: 'How Level 2 Works',
    eyebrow: 'Assessment Guide',
    src: '/video/Level2/VideoHowToPlay.mp4',
    description:
      'Answer each statement honestly. The machine compares your Level 1 story pattern against the official MBTI-style assessment before opening the next stage.'
  }
];

const INTRO_SEEN_KEY = 'ICAN_DO_WHAT_NOW_INTRO_SEEN_V1';

interface StoryVideoQueue {
  videos: StoryVideo[];
  index: number;
  onComplete?: () => void;
}

export default function App() {
  const [gameState, setGameState] = useState<UserGameState>(() => loadGameState());
  const [isPurposeCardOpen, setIsPurposeCardOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isRestartModalOpen, setIsRestartModalOpen] = useState(false);
  const [isIntroPosterOpen, setIsIntroPosterOpen] = useState(() => {
    return typeof window !== 'undefined' && !localStorage.getItem(INTRO_SEEN_KEY);
  });
  const [isCharacterModalOpen, setIsCharacterModalOpen] = useState(() => {
    return !gameState.characterProfile?.isConfigured && typeof window !== 'undefined' && !!localStorage.getItem(INTRO_SEEN_KEY);
  });
  const [storyVideoQueue, setStoryVideoQueue] = useState<StoryVideoQueue | null>(null);
  const [level2CompletionMessageOpen, setLevel2CompletionMessageOpen] = useState(false);

  // Sync sound setting on load
  useEffect(() => {
    soundEngine.setEnabled(gameState.soundEnabled);
  }, [gameState.soundEnabled]);

  // Persist state changes
  useEffect(() => {
    saveGameState(gameState);
  }, [gameState]);

  const updateState = (updater: (prev: UserGameState) => UserGameState) => {
    setGameState((prev) => {
      const next = updater(prev);
      return next;
    });
  };

  const navigateToLevel = (lvl: GameLevel) => {
    // Enforce strict level progression
    if (lvl === 'LEVEL2_ASSESSMENT' && !gameState.level1Completed) {
      soundEngine.playPop();
      alert('🔒 Complete Level 1: Story Quest to unlock Level 2: Official MBTI Assessment!');
      return;
    }
    if ((lvl === 'LEVEL3_IKIGAI' || lvl === 'LEVEL2_IKIGAI') && !gameState.level2Completed) {
      soundEngine.playPop();
      alert('🔒 Complete Level 2: Official MBTI Assessment to unlock Level 3: Ikigai Matrix!');
      return;
    }
    if (lvl === 'LEVEL4_ARCADE' && !gameState.level3Completed) {
      soundEngine.playPop();
      alert('🔒 Complete Level 3: Ikigai Matrix to unlock Level 4: Arcade Lightning Round!');
      return;
    }
    if ((lvl === 'LEVEL5_SIMS' || lvl === 'LEVEL6_WORLD' || lvl === 'LEVEL7_REFORGE') && !canAccessLevel(gameState, lvl)) {
      soundEngine.playPop();
      alert(lvl === 'LEVEL5_SIMS'
        ? '🔒 Complete Level 4: Arcade Lightning to enter the Real World!'
        : lvl === 'LEVEL6_WORLD'
          ? '🔒 Complete Level 5 to unlock The World Needs You!'
          : '🔒 Complete Level 6 to unlock the Ikigai Re-Forge!');
      return;
    }

    updateState((prev) => ({ ...prev, currentLevel: lvl }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openStoryVideos = (videos: StoryVideo[], onComplete?: () => void) => {
    setStoryVideoQueue({
      videos,
      index: 0,
      onComplete
    });
  };

  const handleSelectLevel = (lvl: GameLevel) => {
    if (lvl === 'LEVEL1_STORY' || lvl === 'LEVEL1_PERSONALITY') {
      openStoryVideos(LEVEL_1_START_VIDEOS, () => navigateToLevel('LEVEL1_STORY'));
      return;
    }

    if (lvl === 'LEVEL2_ASSESSMENT') {
      if (!gameState.level1Completed) {
        navigateToLevel(lvl);
        return;
      }

      openStoryVideos(LEVEL_2_START_VIDEOS, () => navigateToLevel('LEVEL2_ASSESSMENT'));
      return;
    }

    navigateToLevel(lvl);
  };

  const advanceStoryVideo = () => {
    setStoryVideoQueue((current) => {
      if (!current) return null;
      const nextIndex = current.index + 1;

      if (nextIndex < current.videos.length) {
        return {
          ...current,
          index: nextIndex
        };
      }

      current.onComplete?.();
      return null;
    });
  };

  const closeStoryVideo = () => {
    setStoryVideoQueue((current) => {
      current?.onComplete?.();
      return null;
    });
  };

  const handleSetMode = (mode: GameMode) => {
    updateState((prev) => ({ ...prev, mode }));
  };

  const handleToggleSound = () => {
    updateState((prev) => {
      const nextVal = !prev.soundEnabled;
      soundEngine.setEnabled(nextVal);
      return { ...prev, soundEnabled: nextVal };
    });
  };

  const handleConfirmRestart = (keepCharacter: boolean) => {
    const fresh = resetGameState(keepCharacter);
    setGameState(fresh);
    setIsIntroPosterOpen(true);
    setIsCharacterModalOpen(false);
    setLevel2CompletionMessageOpen(false);
    soundEngine.playVictory();
  };

  const handleStartFromIntro = () => {
    localStorage.setItem(INTRO_SEEN_KEY, 'true');
    setIsIntroPosterOpen(false);
    openStoryVideos([GAME_INTRO_VIDEO], () => {
      if (!gameState.characterProfile?.isConfigured) setIsCharacterModalOpen(true);
    });
  };

  const handleLevel2CompletionContinue = () => {
    soundEngine.playVictory();
    setLevel2CompletionMessageOpen(true);
    window.setTimeout(() => {
      setLevel2CompletionMessageOpen(false);
      openStoryVideos([getLevel2CompletionVideo()], () => navigateToLevel('LEVEL3_IKIGAI'));
    }, 1800);
  };

  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-200 flex flex-col selection:bg-indigo-500 selection:text-white font-sans antialiased relative">
      {/* Universal Header */}
      <Header
        currentLevel={gameState.currentLevel}
        mode={gameState.mode}
        soundEnabled={gameState.soundEnabled}
        characterProfile={gameState.characterProfile}
        level1Completed={gameState.level1Completed}
        level2Completed={gameState.level2Completed}
        level3Completed={gameState.level3Completed}
        level4Completed={gameState.level4Completed}
        onSelectLevel={handleSelectLevel}
        onToggleSound={handleToggleSound}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenHelp={() => setIsHelpOpen(true)}
        onOpenCharacterModal={() => setIsCharacterModalOpen(true)}
        onOpenRestartModal={() => setIsRestartModalOpen(true)}
        onReset={() => setIsRestartModalOpen(true)}
        onSetMode={handleSetMode}
      />

      {/* Main Level Body */}
      <main className="flex-1 pb-16">
        {gameState.currentLevel === 'HUB' && (
          <GameHub
            state={gameState}
            onSelectLevel={handleSelectLevel}
            onOpenPurposeCard={() => setIsPurposeCardOpen(true)}
            onOpenHelp={() => setIsHelpOpen(true)}
            onOpenRestartModal={() => setIsRestartModalOpen(true)}
          />
        )}

        {/* Level 1: Story Quest (16 Dilemmas) */}
        {(gameState.currentLevel === 'LEVEL1_STORY' || gameState.currentLevel === 'LEVEL1_PERSONALITY') && (
          <Level1PersonalityQuest
            state={gameState}
            onUpdateState={updateState}
            onSelectLevel={handleSelectLevel}
            onOpenStoryVideos={openStoryVideos}
            onOpenHelp={() => setIsHelpOpen(true)}
            onOpenCharacterModal={() => setIsCharacterModalOpen(true)}
          />
        )}

        {/* Level 2: Official MBTI Assessment (60 Questions 1/60) */}
        {gameState.currentLevel === 'LEVEL2_ASSESSMENT' && (
          <Level1VerificationMode
            state={gameState}
            onUpdateState={updateState}
            onSelectLevel={handleSelectLevel}
            onBeforeContinueToLevel3={handleLevel2CompletionContinue}
            onBackToModeSelect={() => handleSelectLevel('HUB')}
            onOpenHelp={() => setIsHelpOpen(true)}
            onOpenCharacterModal={() => setIsCharacterModalOpen(true)}
          />
        )}

        {/* Level 3: Ikigai Matrix (4 Pillars + Speed Round) */}
        {(gameState.currentLevel === 'LEVEL3_IKIGAI' || gameState.currentLevel === 'LEVEL2_IKIGAI') && (
          <Level2IkigaiSorting
            state={gameState}
            onUpdateState={updateState}
            onSelectLevel={handleSelectLevel}
          />
        )}

        {/* Level 4: Arcade Lightning Round */}
        {gameState.currentLevel === 'LEVEL4_ARCADE' && (
          <Level4ArcadeLightning
            state={gameState}
            onUpdateState={updateState}
            onSelectLevel={handleSelectLevel}
          />
        )}

        {/* Level 5: Sims World */}
        {gameState.currentLevel === 'LEVEL5_SIMS' && (
          <React.Suspense fallback={<div className="p-10 text-center font-mono text-slate-400">Loading the Real World…</div>}>
            <Level5SimsWorld state={gameState} onUpdateState={updateState} onSelectLevel={handleSelectLevel} />
          </React.Suspense>
        )}

        {/* Level 6: The World Needs You */}
        {gameState.currentLevel === 'LEVEL6_WORLD' && (
          <Level6WorldNeeds
            state={gameState}
            onUpdateState={updateState}
            onSelectLevel={handleSelectLevel}
          />
        )}

        {/* Level 7: Ikigai Re-Forge */}
        {gameState.currentLevel === 'LEVEL7_REFORGE' && (
          <Level7Reforge
            state={gameState}
            onUpdateState={updateState}
            onSelectLevel={handleSelectLevel}
          />
        )}

        {/* Level 4 / Synthesis: Profile Status, AI Council & Pivot Blueprint */}
        {(gameState.currentLevel === 'LEVEL4_SYNTHESIS' || gameState.currentLevel === 'LEVEL3_SYNTHESIS') && (
          <Level3Synthesis
            state={gameState}
            onSelectLevel={handleSelectLevel}
            onOpenPurposeCard={() => setIsPurposeCardOpen(true)}
          />
        )}
      </main>

      {/* Restart Game Confirmation Modal */}
      <RestartGameModal
        isOpen={isRestartModalOpen}
        onClose={() => setIsRestartModalOpen(false)}
        onConfirmRestart={handleConfirmRestart}
      />

      <IntroPosterModal
        isOpen={isIntroPosterOpen}
        onStart={handleStartFromIntro}
        onQuit={() => setIsIntroPosterOpen(false)}
      />

      {/* Onboarding & Character Creation Modal */}
      <CharacterCreationModal
        isOpen={isCharacterModalOpen}
        onClose={() => setIsCharacterModalOpen(false)}
        state={gameState}
        onSaveProfile={(profile) => {
          updateState((prev) => ({
            ...prev,
            characterProfile: profile,
            currentLevel: 'HUB'
          }));
          setIsCharacterModalOpen(false);
        }}
        onNavigateToHub={() => {
          handleSelectLevel('HUB');
          setIsCharacterModalOpen(false);
        }}
        onUpdateState={updateState}
      />

      {/* Purpose Card Certificate Modal */}
      <PurposeCardModal
        isOpen={isPurposeCardOpen}
        onClose={() => setIsPurposeCardOpen(false)}
        state={gameState}
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        state={gameState}
        onUpdateState={updateState}
      />

      {/* How to Play & 16Personalities Science Guide Modal */}
      <HowToPlayModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
      />

      {level2CompletionMessageOpen && (
        <div className="fixed inset-0 z-[75] flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-md animate-fadeIn">
          <div
            role="status"
            aria-live="polite"
            className="w-full max-w-xl rounded-2xl border border-amber-400/50 bg-[#111827] p-6 text-center shadow-2xl shadow-amber-950/40 sm:p-8"
          >
            <p className="font-mono text-[10px] font-black uppercase tracking-[0.35em] text-amber-300">
              Level 2 Complete
            </p>
            <h2 className="mt-3 font-mono text-2xl font-black uppercase tracking-tight text-white sm:text-4xl">
              {LEVEL_2_UNLOCK_MESSAGE}
            </h2>
          </div>
        </div>
      )}

      <StoryVideoModal
        video={storyVideoQueue ? storyVideoQueue.videos[storyVideoQueue.index] : null}
        isLastVideo={
          storyVideoQueue
            ? storyVideoQueue.index >= storyVideoQueue.videos.length - 1
            : true
        }
        onNext={advanceStoryVideo}
        onClose={closeStoryVideo}
      />
    </div>
  );
}
