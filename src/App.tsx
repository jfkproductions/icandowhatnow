/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { UserGameState, GameLevel, GameMode } from './types';
import { loadGameState, saveGameState } from './services/storage';
import { Header } from './components/common/Header';
import { GameHub } from './components/hub/GameHub';
import { Level1DualFormat } from './components/level1/Level1DualFormat';
import { Level2IkigaiSorting } from './components/level2/Level2IkigaiSorting';
import { Level3Synthesis } from './components/level3/Level3Synthesis';
import { PurposeCardModal } from './components/common/PurposeCardModal';
import { SettingsModal } from './components/game/SettingsModal';
import { HowToPlayModal } from './components/common/HowToPlayModal';
import { CharacterCreationModal } from './components/common/CharacterCreationModal';
import { soundEngine } from './services/audio';

export default function App() {
  const [gameState, setGameState] = useState<UserGameState>(() => loadGameState());
  const [isPurposeCardOpen, setIsPurposeCardOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isCharacterModalOpen, setIsCharacterModalOpen] = useState(() => !gameState.characterProfile?.isConfigured);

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

  const handleSelectLevel = (lvl: GameLevel) => {
    updateState((prev) => ({ ...prev, currentLevel: lvl }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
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

  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-200 flex flex-col selection:bg-indigo-500 selection:text-white font-sans antialiased relative">
      {/* Universal Header */}
      <Header
        currentLevel={gameState.currentLevel}
        mode={gameState.mode}
        soundEnabled={gameState.soundEnabled}
        characterProfile={gameState.characterProfile}
        onSelectLevel={handleSelectLevel}
        onToggleSound={handleToggleSound}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenHelp={() => setIsHelpOpen(true)}
        onOpenCharacterModal={() => setIsCharacterModalOpen(true)}
        onReset={() => {}}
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
          />
        )}

        {gameState.currentLevel === 'LEVEL1_PERSONALITY' && (
          <Level1DualFormat
            state={gameState}
            onUpdateState={updateState}
            onSelectLevel={handleSelectLevel}
            onOpenHelp={() => setIsHelpOpen(true)}
            onOpenCharacterModal={() => setIsCharacterModalOpen(true)}
          />
        )}

        {gameState.currentLevel === 'LEVEL2_IKIGAI' && (
          <Level2IkigaiSorting
            state={gameState}
            onUpdateState={updateState}
            onSelectLevel={handleSelectLevel}
          />
        )}

        {gameState.currentLevel === 'LEVEL3_SYNTHESIS' && (
          <Level3Synthesis
            state={gameState}
            onSelectLevel={handleSelectLevel}
            onOpenPurposeCard={() => setIsPurposeCardOpen(true)}
          />
        )}
      </main>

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
    </div>
  );
}
