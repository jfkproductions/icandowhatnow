import React, { useState, useEffect, useRef } from 'react';
import { UserGameState, PersonalityScores, GameLevel, ScenarioCard, CognitiveReasoningTrace } from '../../types';
import { PERSONALITY_SCENARIOS } from '../../data/personalityScenarios';
import { resolvePersonalityType } from '../../services/scorer';
import { CognitivePrimingCard } from './CognitivePrimingCard';
import { TraitStabilityGauge } from './TraitStabilityGauge';
import { soundEngine } from '../../services/audio';
import { sanitizeAiConfigForServer, sanitizeGameStateForServer } from '../../services/aiConfig';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  ArrowRight,
  Sparkles,
  CheckCircle,
  RotateCcw,
  Compass,
  Zap,
  Shield,
  Award,
  Volume2,
  VolumeX,
  Play,
  Undo2,
  Dices,
  Eye,
  Scroll,
  BookOpen,
  Sword,
  Gem,
  Check,
  Send,
  HelpCircle,
  Brain,
  Bot,
  Loader2,
  ExternalLink,
  ChevronRight,
  Sliders
} from 'lucide-react';
import { HowToPlayModal } from '../common/HowToPlayModal';
import { StoryVideo } from '../common/StoryVideoModal';

interface Level1Props {
  state: UserGameState;
  onUpdateState: (updater: (prev: UserGameState) => UserGameState) => void;
  onSelectLevel: (lvl: GameLevel) => void;
  onOpenStoryVideos?: (videos: StoryVideo[], onComplete?: () => void) => void;
  onOpenHelp?: () => void;
  onOpenCharacterModal?: () => void;
}

interface RelicItem {
  id: string;
  name: string;
  category: string;
  bonus: string;
  description: string;
  encounterNumber: number;
}

interface ChatLogMessage {
  id: string;
  sender: 'dm' | 'player' | 'system' | 'ai';
  text: string;
  roll?: number;
  relic?: RelicItem;
  timestamp: string;
}

const ADVENTURER_CLASSES = [
  {
    id: 'strategist',
    name: 'The Master Strategist',
    role: 'Architect / Tactician',
    baseBonus: 'Bonus to Structured Milestone Execution & Diagnostics',
    initialBias: { J: 2, T: 1 },
    icon: '⚔️'
  },
  {
    id: 'visionary',
    name: 'The Visionary Mage',
    role: 'Innovator / Pathfinder',
    baseBonus: 'Bonus to Intuitive Exploration & Conceptual Synthesis',
    initialBias: { N: 2, P: 1 },
    icon: '🔮'
  },
  {
    id: 'empath',
    name: 'The Empathic Paladin',
    role: 'Consensus / Morale Guardian',
    baseBonus: 'Bonus to Team Alignment & Deep Human Resonance',
    initialBias: { F: 2, E: 1 },
    icon: '🛡️'
  },
  {
    id: 'artificer',
    name: 'The Master Artificer',
    role: 'Pragmatist / System Builder',
    baseBonus: 'Bonus to Empirical Verification & Tangible Output',
    initialBias: { S: 2, T: 1 },
    icon: '⚙️'
  }
];

const REALMS = [
  'The Astral Citadel',
  'The Silicon Highlands',
  'The Nexus of Horizons',
  'The Mythic Labyrinth'
];

export const Level1PersonalityQuest: React.FC<Level1Props> = ({
  state,
  onUpdateState,
  onSelectLevel,
  onOpenStoryVideos,
  onOpenHelp,
  onOpenCharacterModal
}) => {
  const [isLocalHelpOpen, setIsLocalHelpOpen] = useState(false);
  const activeScenarios = PERSONALITY_SCENARIOS;
  const totalScenarios = Math.min(state.questLength || 16, activeScenarios.length);

  const characterProfile = state.characterProfile;
  const playerName = characterProfile?.name || 'Seeker';
  const playerRole = characterProfile?.title || 'Explorer';
  const playerAvatar = characterProfile?.characterAvatar || '⚡';
  const playerArchetype = characterProfile?.characterArchetype || 'Systems Architect & Mastermind';
  const playerBonus = characterProfile?.characterBonus || '+15% Tactical Milestone Clarity';

  // Setup & Character States
  const [hasStartedQuest, setHasStartedQuest] = useState(
    () => Object.keys(state.personality.answers).length > 0 || state.level1Completed || characterProfile?.isConfigured
  );
  const [characterName, setCharacterName] = useState(playerName);
  const [selectedClass, setSelectedClass] = useState(ADVENTURER_CLASSES[0]);
  const [selectedRealm, setSelectedRealm] = useState(REALMS[0]);
  const [questLengthChoice, setQuestLengthChoice] = useState<number>(state.questLength || 16);

  // Dynamic AI Story Scenarios cache
  const [dynamicScenarios, setDynamicScenarios] = useState<Record<number, ScenarioCard>>({});
  const [isGeneratingAiStory, setIsGeneratingAiStory] = useState(false);

  // Active Quest Navigation
  const [currentIndex, setCurrentIndex] = useState(() => {
    const answeredCount = Object.keys(state.personality.answers).length;
    return answeredCount < totalScenarios ? answeredCount : 0;
  });

  // RPG Combat/Encounter Stats
  const [playerHp, setPlayerHp] = useState(100);
  const [playerXp, setPlayerXp] = useState(() => currentIndex * 85);
  const [statPoints, setStatPoints] = useState(0);
  const [relicInventory, setRelicInventory] = useState<RelicItem[]>(() => {
    const unlocked: RelicItem[] = [];
    activeScenarios.forEach((sc, idx) => {
      if (state.personality.answers[sc.id] && sc.relicReward) {
        unlocked.push({
          id: `relic-${sc.id}`,
          name: sc.relicReward.name,
          category: sc.relicReward.category,
          bonus: sc.relicReward.bonus,
          description: sc.relicReward.description,
          encounterNumber: idx + 1
        });
      }
    });
    return unlocked;
  });

  // Dialog & Message Log
  const [chatLog, setChatLog] = useState<ChatLogMessage[]>(() => {
    const initialScenario = activeScenarios[0];
    return [
      {
        id: 'msg-init-1',
        sender: 'dm',
        text: `Welcome, ${playerName} (${playerRole}). Grounded in the ETH Zurich SPCL 'MBTI-in-Thoughts' and 'KnowMe' frameworks, your choices will illuminate your authentic cognitive blueprint.`,
        timestamp: 'T-0'
      },
      {
        id: 'msg-init-2',
        sender: 'dm',
        text: `${initialScenario.dmNarrative || 'The first dilemma awaits your command.'}\n\n"${initialScenario.scenario}"`,
        timestamp: 'T-1'
      }
    ];
  });

  // AI & Reasoning Inspection States
  const [isInspectingCoT, setIsInspectingCoT] = useState(false);
  const [isLoadingAiReasoning, setIsLoadingAiReasoning] = useState(false);
  const [aiAnalysisResult, setAiAnalysisResult] = useState<string | null>(null);

  // Dice Roll Modal & Animations
  const [isRollingDice, setIsRollingDice] = useState(false);
  const [diceResult, setDiceResult] = useState<number | null>(null);
  const [diceTargetOption, setDiceTargetOption] = useState<'A' | 'B' | 'auto'>('auto');
  const [customInputText, setCustomInputText] = useState('');
  const [inspectedRelic, setInspectedRelic] = useState<RelicItem | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Current Scenario: dynamic AI generated if available, otherwise base scenario
  const baseScenario = activeScenarios[currentIndex] || activeScenarios[0];
  const currentScenario: ScenarioCard = dynamicScenarios[currentIndex] || baseScenario;
  const isFinished = currentIndex >= totalScenarios || (state.level1Completed && Object.keys(state.personality.answers).length > 0);

  const currentScores: PersonalityScores = state.personality.scores;
  const { code: currentType, info: typeInfo, percentages } = resolvePersonalityType(currentScores);

  // Synchronize player name when profile updates
  useEffect(() => {
    if (characterProfile?.name) {
      setCharacterName(characterProfile.name);
    }
  }, [characterProfile]);

  // Auto-scroll chat console
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatLog, isRollingDice]);

  // Trigger next encounter dialog when currentIndex moves
  const advanceToScenario = (newIndex: number, customScenario?: ScenarioCard) => {
    if (newIndex >= totalScenarios) return;
    const sc = customScenario || dynamicScenarios[newIndex] || activeScenarios[newIndex];
    setChatLog((prev) => [
      ...prev,
      {
        id: `msg-sc-${sc.id}-${Date.now()}`,
        sender: 'dm',
        text: `⚔️ [${sc.questTitle || `Trial ${newIndex + 1}`}] - Location: ${sc.location || 'Sanctum'}\n\n${sc.dmNarrative || ''}\n\n"${sc.scenario}"`,
        timestamp: `Trial ${newIndex + 1}`
      }
    ]);
  };

  // Generate Dynamic AI Story Scenario (RAG + Agentic Chain-of-Thought)
  const handleGenerateAiDilemma = async (indexToGenerate = currentIndex) => {
    const targetBase = activeScenarios[indexToGenerate] || activeScenarios[0];
    soundEngine.playPop();
    setIsGeneratingAiStory(true);

    try {
      const res = await fetch('/api/generate-story-dilemma', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          characterProfile: state.characterProfile,
          dichotomy: targetBase.reasoningTrace?.dichotomy || 'J_VS_P',
          encounterIndex: indexToGenerate + 1,
          location: targetBase.location || selectedRealm,
          baseScenarioContext: targetBase.scenario,
          aiConfig: sanitizeAiConfigForServer(state.aiConfig)
        })
      });

      const data = await res.json();
      if (data?.success && data?.dilemma) {
        const generatedDilemma: ScenarioCard = {
          ...targetBase,
          ...data.dilemma,
          id: `ai-dilemma-${indexToGenerate}-${Date.now()}`
        };

        setDynamicScenarios((prev) => ({
          ...prev,
          [indexToGenerate]: generatedDilemma
        }));

        soundEngine.playVictory();

        setChatLog((prev) => [
          ...prev,
          {
            id: `ai-story-gen-${Date.now()}`,
            sender: 'ai',
            text: `✨ [AI Dynamic Storyline Generated for ${playerName}]:\n\n"${generatedDilemma.questTitle}"\n\n${generatedDilemma.dmNarrative}\n\n"${generatedDilemma.scenario}"`,
            timestamp: `AI Story #${indexToGenerate + 1}`
          }
        ]);
      }
    } catch (err) {
      console.warn("Failed to generate dynamic AI dilemma:", err);
    } finally {
      setIsGeneratingAiStory(false);
    }
  };

  // Ask AI for Live Cognitive CoT Analysis
  const handleRequestAiReasoning = async (specificChoice?: 'A' | 'B') => {
    if (!currentScenario) return;
    soundEngine.playPop();
    setIsLoadingAiReasoning(true);
    setAiAnalysisResult(null);

    try {
      const res = await fetch('/api/ai-reasoning', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scenario: currentScenario.scenario,
          optionA: currentScenario.optionA.label,
          optionB: currentScenario.optionB.label,
          userChoice: specificChoice || state.personality.answers[currentScenario.id] || null,
          dichotomy: currentScenario.reasoningTrace?.dichotomyLabel,
          userProfile: sanitizeGameStateForServer(state),
          aiConfig: sanitizeAiConfigForServer(state.aiConfig)
        })
      });

      const data = await res.json();
      const reply = data?.reply || "Insight generated successfully.";
      setAiAnalysisResult(reply);
      setIsInspectingCoT(true);

      // Add to DM chronicle as well
      setChatLog((prev) => [
        ...prev,
        {
          id: `ai-insight-${Date.now()}`,
          sender: 'ai',
          text: `🧠 [AI Cognitive Trace - ${state.aiConfig?.provider?.toUpperCase() || 'Gemini'}]:\n${reply}`,
          timestamp: 'AI Diagnosis'
        }
      ]);
    } catch (err: any) {
      setAiAnalysisResult("Unable to connect to AI reasoning service. Please check your API key in Settings.");
      setIsInspectingCoT(true);
    } finally {
      setIsLoadingAiReasoning(false);
    }
  };

  // Selection Handler with D20 or direct Choice
  const handleMakeDecision = (choice: 'A' | 'B', customRoll?: number, roleplayActionText?: string) => {
    if (!currentScenario || isFinished) return;

    soundEngine.playSwipe(choice === 'A' ? 'left' : 'right');
    const selectedOption = choice === 'A' ? currentScenario.optionA : currentScenario.optionB;
    const weights = selectedOption.weights;

    // Award Relic for this encounter
    let newRelic: RelicItem | undefined;
    if (currentScenario.relicReward) {
      newRelic = {
        id: `relic-${currentScenario.id}`,
        name: currentScenario.relicReward.name,
        category: currentScenario.relicReward.category,
        bonus: currentScenario.relicReward.bonus,
        description: currentScenario.relicReward.description,
        encounterNumber: currentIndex + 1
      };
      setRelicInventory((prev) => [...prev.filter((r) => r.id !== newRelic!.id), newRelic!]);
      soundEngine.playLoot();
    }

    // Add player action to dialogue log
    const rollText = customRoll ? ` (Rolled D20: [${customRoll}])` : '';
    const actionDesc = roleplayActionText
      ? `"${roleplayActionText}"${rollText}`
      : `Chose: ${selectedOption.label}${rollText}`;

    setChatLog((prev) => [
      ...prev,
      {
        id: `action-${Date.now()}`,
        sender: 'player',
        text: actionDesc,
        roll: customRoll,
        timestamp: `Turn ${currentIndex + 1}`
      },
      {
        id: `dm-ack-${Date.now()}`,
        sender: 'dm',
        text: `Decision registered. Archetype resonance adapted. ${
          newRelic ? `Unlocked Relic: [${newRelic.name}] (${newRelic.bonus}).` : ''
        }`,
        relic: newRelic,
        timestamp: `Trial ${currentIndex + 1} Cleared`
      }
    ]);

    // Update Player XP and Stat Points
    setPlayerXp((prev) => prev + 85);
    if ((currentIndex + 1) % 3 === 0) {
      setStatPoints((prev) => prev + 1);
    }

    // Update Global User Game State
    onUpdateState((prev) => {
      const nextScores: PersonalityScores = { ...prev.personality.scores };
      Object.entries(weights).forEach(([key, val]) => {
        const k = key as keyof PersonalityScores;
        nextScores[k] = (nextScores[k] || 0) + (val || 0);
      });

      const { code } = resolvePersonalityType(nextScores);
      const nextAnswers = {
        ...prev.personality.answers,
        [currentScenario.id]: choice
      };

      const isLastCard = currentIndex + 1 >= totalScenarios;
      if (isLastCard) {
        soundEngine.playVictory();
        try {
          confetti({
            particleCount: 120,
            spread: 80,
            origin: { y: 0.6 }
          });
        } catch {}
      }

      return {
        ...prev,
        level1Completed: isLastCard ? true : prev.level1Completed,
        level1StoryData: isLastCard
          ? {
              choices: nextAnswers,
              relics: relicInventory,
              classId: selectedClass?.id,
              completedAt: new Date().toISOString()
            }
          : prev.level1StoryData,
        personality: {
          scores: nextScores,
          resolvedType: code,
          answers: nextAnswers
        }
      };
    });

    const nextIndex = currentIndex + 1;
    setCurrentIndex(nextIndex);

    const clearedCount = nextIndex;
    if (clearedCount > 0 && clearedCount % 5 === 0) {
      const signalNumber = Math.ceil(clearedCount / 5);
      onOpenStoryVideos?.([
        {
          title: signalNumber === 3 ? 'Your Rebuild Begins' : `Memory Signal ${signalNumber}`,
          eyebrow: signalNumber === 3 ? 'Memory Lock Opened' : 'Checkpoint Story Signal',
          src: `/video/Level1/Video${signalNumber}.mp4`,
          description:
            signalNumber === 3
              ? 'Your brain has been wiped. The AI machine will rebuild you so you can continue, become better, and start remembering who you are.'
              : 'A short memory signal plays before the next calibration trial.'
        }
      ]);
    }

    if (nextIndex < totalScenarios) {
      setTimeout(() => {
        advanceToScenario(nextIndex);
      }, 400);
    }
  };

  // Roll D20 Dice Action
  const triggerDiceRoll = (targetOption: 'A' | 'B' | 'auto', customText?: string) => {
    soundEngine.playDiceRoll();
    setIsRollingDice(true);
    setDiceTargetOption(targetOption);

    setTimeout(() => {
      const roll = Math.floor(Math.random() * 20) + 1;
      setDiceResult(roll);

      setTimeout(() => {
        setIsRollingDice(false);
        setDiceResult(null);

        let resolvedChoice: 'A' | 'B' = 'A';
        if (targetOption === 'auto') {
          resolvedChoice = roll >= 10 ? 'A' : 'B';
        } else {
          resolvedChoice = targetOption;
        }

        handleMakeDecision(
          resolvedChoice,
          roll,
          customText || `Invoked Destiny Roll (${targetOption === 'auto' ? 'Natural Instinct' : `Favored Option ${targetOption}`})`
        );
      }, 1200);
    }, 1000);
  };

  // Handle Custom Input Prompt Submission
  const handleCustomActionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customInputText.trim() || !currentScenario) return;

    const query = customInputText.toLowerCase();
    const optionAText = currentScenario.optionA.label.toLowerCase();
    const optionBText = currentScenario.optionB.label.toLowerCase();

    const scoreA = optionAText.split(' ').filter((w) => query.includes(w) && w.length > 3).length;
    const scoreB = optionBText.split(' ').filter((w) => query.includes(w) && w.length > 3).length;

    const choice: 'A' | 'B' = scoreB > scoreA ? 'B' : 'A';
    const textToSubmit = customInputText.trim();
    setCustomInputText('');

    triggerDiceRoll(choice, textToSubmit);
  };

  // Undo Last Choice
  const handleUndo = () => {
    if (currentIndex <= 0) return;
    soundEngine.playPop();
    const prevIndex = currentIndex - 1;
    const prevScenario = activeScenarios[prevIndex];
    if (!prevScenario) return;

    const prevChoice = state.personality.answers[prevScenario.id];
    if (!prevChoice) return;

    const weights = prevChoice === 'A' ? prevScenario.optionA.weights : prevScenario.optionB.weights;

    onUpdateState((prev) => {
      const nextScores: PersonalityScores = { ...prev.personality.scores };
      Object.entries(weights).forEach(([key, val]) => {
        const k = key as keyof PersonalityScores;
        nextScores[k] = Math.max(0, (nextScores[k] || 0) - (val || 0));
      });

      const nextAnswers = { ...prev.personality.answers };
      delete nextAnswers[prevScenario.id];

      const { code } = resolvePersonalityType(nextScores);
      return {
        ...prev,
        level1Completed: false,
        personality: {
          scores: nextScores,
          resolvedType: code,
          answers: nextAnswers
        }
      };
    });

    setCurrentIndex(prevIndex);
    setRelicInventory((prev) => prev.filter((r) => r.encounterNumber !== prevIndex + 1));
    setChatLog((prev) => [
      ...prev,
      {
        id: `undo-${Date.now()}`,
        sender: 'system',
        text: `⏳ Time rewound to Encounter ${prevIndex + 1}.`,
        timestamp: 'Rewind'
      }
    ]);
  };

  // Restart / Reset Game State
  const handleRestart = () => {
    soundEngine.playPop();
    setCurrentIndex(0);
    setRelicInventory([]);
    setPlayerXp(0);
    setStatPoints(0);
    setChatLog([
      {
        id: `reset-${Date.now()}`,
        sender: 'dm',
        text: `The Quest resets. The 16 Cognitive Trials of Self await your newborn hero.`,
        timestamp: 'New Quest'
      }
    ]);
    onUpdateState((prev) => ({
      ...prev,
      level1Completed: false,
      personality: {
        scores: { E: 0, I: 0, N: 0, S: 0, T: 0, F: 0, J: 0, P: 0 },
        resolvedType: '',
        answers: {}
      }
    }));
  };

  // Start Quest from Character Setup
  const handleStartAdventure = () => {
    soundEngine.playVictory();
    setHasStartedQuest(true);

    onUpdateState((prev) => {
      const nextScores: PersonalityScores = { ...prev.personality.scores };
      Object.entries(selectedClass.initialBias).forEach(([key, val]) => {
        const k = key as keyof PersonalityScores;
        nextScores[k] = (nextScores[k] || 0) + (Number(val) || 0);
      });
      const { code } = resolvePersonalityType(nextScores);
      return {
        ...prev,
        questLength: questLengthChoice,
        personality: {
          ...prev.personality,
          scores: nextScores,
          resolvedType: code
        }
      };
    });

    advanceToScenario(0);
  };

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isFinished || !hasStartedQuest || isRollingDice) return;
      if (e.key === 'ArrowLeft' || e.key === '1') {
        handleMakeDecision('A');
      } else if (e.key === 'ArrowRight' || e.key === '2') {
        handleMakeDecision('B');
      } else if (e.key.toLowerCase() === 'r') {
        triggerDiceRoll('auto');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, isFinished, hasStartedQuest, isRollingDice]);

  return (
    <div className="w-full max-w-7xl mx-auto px-2 sm:px-4 py-4 space-y-4">
      {/* Top Universal RPG Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#1E293B] border border-slate-800 px-4 py-2.5 rounded-xl shadow-lg">
        <div className="flex items-center gap-2">
          <button
            id="l1-back-to-hub"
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
            <Shield className="w-3.5 h-3.5 text-indigo-400" />
            <span>Level 1: The 16 Cognitive Dilemmas (SPCL & KnowMe)</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Active AI Provider Badge */}
          <div className="hidden md:flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#111827] border border-slate-700 text-[11px] font-mono text-slate-300">
            <Bot className="w-3.5 h-3.5 text-indigo-400" />
            <span>AI:</span>
            <span className="text-amber-400 font-bold uppercase">
              {state.aiConfig?.provider || 'Google'}
            </span>
          </div>

          <button
            id="l1-open-help-btn"
            onClick={() => {
              if (onOpenHelp) {
                onOpenHelp();
              } else {
                setIsLocalHelpOpen(true);
              }
              soundEngine.playPop();
            }}
            title="How to Play & 16Personalities Science Guide"
            className="px-2.5 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-mono flex items-center gap-1 transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden md:inline">Science Guide</span>
          </button>

          <button
            onClick={handleUndo}
            disabled={currentIndex === 0 || isFinished}
            title="Undo last action"
            className="px-2.5 py-1.5 rounded-lg bg-[#111827] border border-slate-700 text-slate-300 hover:text-white disabled:opacity-40 disabled:pointer-events-none text-xs font-mono flex items-center gap-1 transition-colors"
          >
            <Undo2 className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Undo</span>
          </button>

          <button
            onClick={() => triggerDiceRoll('auto')}
            disabled={isFinished || isRollingDice || !hasStartedQuest}
            title="Roll D20 for Destiny Test"
            className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold uppercase flex items-center gap-1.5 shadow-md shadow-indigo-600/30 transition-all active:scale-95 disabled:opacity-50"
          >
            <Dices className="w-4 h-4" />
            <span>Roll D20</span>
          </button>

          <button
            onClick={() => {
              const next = !state.soundEnabled;
              onUpdateState((prev) => ({ ...prev, soundEnabled: next }));
              soundEngine.setEnabled(next);
              if (next) soundEngine.playPop();
            }}
            title="Toggle Sound Effects"
            className={`p-1.5 rounded-lg border text-xs font-mono transition-colors ${
              state.soundEnabled
                ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                : 'bg-[#111827] text-slate-500 border-slate-800'
            }`}
          >
            {state.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <button
            onClick={handleRestart}
            title="Reset RPG Quest"
            className="p-1.5 rounded-lg bg-[#111827] text-slate-400 hover:text-white border border-slate-700 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* VIEW A: Adventurer Creation & Setup Screen */}
      {!hasStartedQuest ? (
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
              Step into an immersive psychological crucible. Through 16 deep cognitive dilemma encounters,
              uncover your four core Myers-Briggs mental vectors, internal monologues, and career superpowers.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left: Class Selection */}
            <div className="space-y-4">
              <label className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Sword className="w-4 h-4 text-indigo-400" />
                <span>Choose Your Starting Archetype Class</span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ADVENTURER_CLASSES.map((cls) => {
                  const isSelected = selectedClass.id === cls.id;
                  return (
                    <button
                      key={cls.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playPop();
                        setSelectedClass(cls);
                      }}
                      className={`p-4 rounded-xl border text-left transition-all flex flex-col justify-between space-y-2 ${
                        isSelected
                          ? 'bg-[#111827] border-amber-500 shadow-md shadow-amber-500/10'
                          : 'bg-[#111827]/60 border-slate-800 hover:border-slate-700 text-slate-400'
                      }`}
                    >
                      <div>
                        <div className="text-2xl mb-1">{cls.icon}</div>
                        <div className="font-bold text-sm text-white font-mono">{cls.name}</div>
                        <div className="text-[11px] text-amber-400 font-mono mt-0.5">{cls.role}</div>
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono pt-2 border-t border-slate-800/80">
                        {cls.baseBonus}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: Character Name & Setting Universe */}
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider">
                  Adventurer Name / Title
                </label>
                <input
                  type="text"
                  value={characterName}
                  onChange={(e) => setCharacterName(e.target.value)}
                  placeholder="e.g. Pathfinder, Alex, Artificer..."
                  className="w-full bg-[#111827] border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Quest Length Selector */}
              <div className="space-y-2">
                <label className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
                  <span>Quest Depth & Dilemma Count</span>
                  <span className="text-amber-400 text-[11px]">Recommended: 16 Dilemmas</span>
                </label>
                <div className="grid grid-cols-2 gap-2 font-mono">
                  <button
                    type="button"
                    onClick={() => setQuestLengthChoice(12)}
                    className={`p-2.5 rounded-lg border text-xs text-left transition-all ${
                      questLengthChoice === 12
                        ? 'bg-[#111827] border-indigo-500 text-white'
                        : 'bg-[#111827]/40 border-slate-800 text-slate-400 hover:text-slate-300'
                    }`}
                  >
                    <div className="font-bold">⚡ Fast (12 Trials)</div>
                    <div className="text-[10px] text-slate-400">3 per cognitive axis</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setQuestLengthChoice(16)}
                    className={`p-2.5 rounded-lg border text-xs text-left transition-all ${
                      questLengthChoice === 16
                        ? 'bg-[#111827] border-amber-500 text-white shadow-md shadow-amber-500/10'
                        : 'bg-[#111827]/40 border-slate-800 text-slate-400 hover:text-slate-300'
                    }`}
                  >
                    <div className="font-bold text-amber-300">🎯 Master SPCL (16 Trials)</div>
                    <div className="text-[10px] text-slate-400">4 per cognitive axis (Complete)</div>
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#111827] border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5" />
                    <span>Cognitive Chain-of-Thought Ready</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (onOpenHelp) onOpenHelp();
                      else setIsLocalHelpOpen(true);
                      soundEngine.playPop();
                    }}
                    className="text-[11px] text-amber-400 hover:text-amber-300 underline font-mono flex items-center gap-1"
                  >
                    <BookOpen className="w-3 h-3" />
                    <span>Methodology Guide</span>
                  </button>
                </div>
                <p className="text-xs text-slate-300 font-mono">
                  Inspect deep psychological internal monologues and invoke live AI analysis at each fork in the road.
                </p>
              </div>

              <button
                id="start-game-button"
                onClick={handleStartAdventure}
                className="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono font-black uppercase text-sm shadow-xl shadow-amber-500/20 transition-all flex items-center justify-center gap-2 active:scale-98"
              >
                <Play className="w-4 h-4 fill-slate-950" />
                <span>Begin Cognitive Pilgrimage</span>
              </button>
            </div>
          </div>
        </div>
      ) : !isFinished ? (
        /* VIEW B: Active RPG Adventure Quest */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* LEFT COLUMN: Dungeon Master Chronicle & Decision Deck (7 Cols) */}
          <div className="lg:col-span-7 space-y-4">
            {/* Encounter Atmosphere Banner */}
            <div className="bg-[#1E293B] border border-slate-800 rounded-xl p-4 shadow-md flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#111827] border border-indigo-500/40 flex items-center justify-center text-indigo-400 font-mono font-black text-sm">
                  {currentIndex + 1}/{totalScenarios}
                </div>
                <div>
                  <div className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-wider">
                    {currentScenario?.questTitle || `Trial ${currentIndex + 1}`}
                  </div>
                  <div className="text-sm font-bold text-white font-mono uppercase tracking-tight flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5 text-indigo-400" />
                    <span>{currentScenario?.location || selectedRealm}</span>
                  </div>
                </div>
              </div>

              {/* Inspect CoT, AI Story, & AI Button */}
              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() => handleGenerateAiDilemma(currentIndex)}
                  disabled={isGeneratingAiStory}
                  title="Generate dynamic, randomized RPG narrative grounded in your persona"
                  className="px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-purple-900/60 to-indigo-900/60 hover:from-purple-800 hover:to-indigo-800 border border-purple-500/50 text-purple-300 text-xs font-mono font-bold flex items-center gap-1 transition-all disabled:opacity-50"
                >
                  {isGeneratingAiStory ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-purple-400" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                  )}
                  <span className="hidden sm:inline">AI Story (RAG)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsInspectingCoT(true)}
                  title="Inspect SPCL MBTI-in-Thoughts Chain-of-Thought"
                  className="px-2.5 py-1.5 rounded-lg bg-indigo-950/60 hover:bg-indigo-900 border border-indigo-500/50 text-indigo-300 text-xs font-mono font-bold flex items-center gap-1 transition-all"
                >
                  <Brain className="w-3.5 h-3.5 text-indigo-400" />
                  <span className="hidden sm:inline">Inspect CoT</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleRequestAiReasoning()}
                  disabled={isLoadingAiReasoning}
                  title="Ask AI for live psychological dissection"
                  className="px-2.5 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-mono font-bold flex items-center gap-1 transition-all disabled:opacity-50"
                >
                  {isLoadingAiReasoning ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  )}
                  <span className="hidden sm:inline">Ask AI</span>
                </button>
              </div>
            </div>

            {/* Dungeon Master Chat / Chronicle */}
            <div className="bg-[#1E293B] border border-slate-800 rounded-xl p-4 sm:p-5 shadow-inner space-y-3 min-h-[240px] max-h-[340px] overflow-y-auto flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="text-xs font-mono font-bold uppercase text-slate-400 flex items-center gap-1.5">
                    <Scroll className="w-3.5 h-3.5 text-amber-400" />
                    <span>Cognitive Chronicle</span>
                  </span>
                  <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase">
                    Stage {currentIndex + 1} of {totalScenarios}
                  </span>
                </div>

                {chatLog.slice(-5).map((msg) => (
                  <div
                    key={msg.id}
                    className={`p-3 rounded-lg text-xs font-mono leading-relaxed space-y-1 animate-fadeIn ${
                      msg.sender === 'dm'
                        ? 'bg-[#111827] border border-slate-800 text-slate-200'
                        : msg.sender === 'player'
                        ? 'bg-indigo-950/60 border border-indigo-500/40 text-indigo-200'
                        : msg.sender === 'ai'
                        ? 'bg-amber-950/40 border border-amber-500/40 text-amber-200'
                        : 'bg-emerald-950/40 border border-emerald-500/30 text-emerald-300'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase">
                      <span>
                        {msg.sender === 'dm'
                          ? '📜 Dungeon Master'
                          : msg.sender === 'player'
                          ? `🗡️ ${characterName}`
                          : msg.sender === 'ai'
                          ? `✨ AI Cognitive Engine (${state.aiConfig?.provider || 'Google'})`
                          : '⚙️ System'}
                      </span>
                      <span>{msg.timestamp}</span>
                    </div>
                    <p className="whitespace-pre-line text-sm">{msg.text}</p>
                    {msg.roll && (
                      <div className="inline-block px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold border border-amber-500/40 text-[10px]">
                        🎲 Natural D20 Roll: {msg.roll}
                      </div>
                    )}
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Decision Action Deck (Option A vs Option B) */}
            <div className="space-y-3">
              <div className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                <span>Select Your Instinctual Course of Action</span>
                <span className="text-slate-500">Keys: [1] or [2]</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Option A */}
                <button
                  id="option-a-button"
                  onClick={() => handleMakeDecision('A')}
                  className="p-4 rounded-xl bg-[#1E293B] border border-slate-800 hover:border-indigo-500 hover:bg-[#111827] text-left transition-all duration-150 active:scale-[0.98] flex flex-col justify-between space-y-3 group shadow-md"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold uppercase text-indigo-400 px-2 py-0.5 rounded bg-[#111827] border border-indigo-500/40">
                        [1] Vector A • Key ←
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm font-mono text-slate-200 group-hover:text-white leading-relaxed">
                      {currentScenario?.optionA.label}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] font-mono font-bold uppercase text-indigo-400 group-hover:translate-x-1 transition-transform">
                    <span>Execute Vector A</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </button>

                {/* Option B */}
                <button
                  id="option-b-button"
                  onClick={() => handleMakeDecision('B')}
                  className="p-4 rounded-xl bg-[#1E293B] border border-slate-800 hover:border-rose-500 hover:bg-[#111827] text-left transition-all duration-150 active:scale-[0.98] flex flex-col justify-between space-y-3 group shadow-md"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold uppercase text-rose-400 px-2 py-0.5 rounded bg-[#111827] border border-rose-500/40">
                        [2] Vector B • Key →
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm font-mono text-slate-200 group-hover:text-white leading-relaxed">
                      {currentScenario?.optionB.label}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] font-mono font-bold uppercase text-rose-400 group-hover:translate-x-1 transition-transform">
                    <span>Execute Vector B</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </button>
              </div>

              {/* Action Suggestions & Free-form Input */}
              <div className="bg-[#1E293B] border border-slate-800 rounded-xl p-3 space-y-2.5">
                {currentScenario?.suggestedActions && (
                  <div className="flex flex-wrap gap-1.5">
                    {currentScenario.suggestedActions.map((sug, idx) => (
                      <button
                        key={idx}
                        onClick={() => triggerDiceRoll(idx % 2 === 0 ? 'A' : 'B', sug)}
                        className="px-2.5 py-1 rounded bg-[#111827] hover:bg-slate-800 border border-slate-700 text-[11px] font-mono text-slate-300 hover:text-white transition-colors"
                      >
                        ⚡ {sug}
                      </button>
                    ))}
                  </div>
                )}

                <form onSubmit={handleCustomActionSubmit} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={customInputText}
                    onChange={(e) => setCustomInputText(e.target.value)}
                    placeholder="What do you do? (Type custom roleplay reaction or nuance)..."
                    className="flex-1 bg-[#111827] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-amber-500"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono font-bold uppercase text-xs transition-all flex items-center gap-1"
                  >
                    <span>Act</span>
                    <Send className="w-3 h-3" />
                  </button>
                </form>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Character Status, Live Cognitive Metrics & Loot Satchel (5 Cols) */}
          <div className="lg:col-span-5 space-y-4">
            {/* Player Character Card */}
            <div className="bg-[#1E293B] border border-slate-800 rounded-xl p-4 sm:p-5 shadow-lg space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/40 flex items-center justify-center text-2xl shadow-inner shrink-0 overflow-hidden">
                    {characterProfile?.characterImagePath ? (
                      <img
                        src={characterProfile.characterImagePath}
                        alt={playerName}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = 'none';
                        }}
                      />
                    ) : (
                      playerAvatar
                    )}
                  </div>
                  <div>
                    <div className="text-[10px] font-mono font-bold text-indigo-400 uppercase tracking-widest flex items-center gap-1.5">
                      <span>{playerRole}</span>
                      {onOpenCharacterModal && (
                        <button
                          type="button"
                          onClick={onOpenCharacterModal}
                          className="text-[9px] text-amber-400 hover:underline"
                        >
                          (Edit)
                        </button>
                      )}
                    </div>
                    <div className="text-lg font-black text-white font-mono uppercase tracking-tight flex items-center gap-2">
                      <span>{characterName}</span>
                      <span className="text-xs px-2 py-0.5 rounded bg-[#111827] border border-slate-700 text-amber-300">
                        Lvl {Math.min(16, currentIndex + 1)}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 font-mono mt-0.5">
                      {playerArchetype}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-[10px] font-mono text-slate-400 uppercase">Cognitive Type</div>
                  <div className="text-sm font-black text-amber-400 font-mono uppercase">
                    {currentType || 'ALIGNING'}
                  </div>
                </div>
              </div>

              {/* Character Passive Superpower */}
              <div className="p-2.5 rounded-lg bg-[#111827] border border-slate-800 flex items-center gap-2 text-xs font-mono">
                <span className="text-amber-400 text-sm">✨</span>
                <div className="truncate text-slate-300">
                  <span className="text-amber-300 font-bold">Passive: </span>
                  <span>{playerBonus}</span>
                </div>
              </div>

              {/* XP & Energy (HP) Bars */}
              <div className="space-y-2 font-mono text-xs">
                <div>
                  <div className="flex justify-between text-slate-400 text-[11px] mb-1">
                    <span>Quest Progression</span>
                    <span className="text-white font-bold">{currentIndex} / {totalScenarios} Trials</span>
                  </div>
                  <div className="w-full h-2 bg-[#111827] rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="h-full bg-amber-500 transition-all duration-300"
                      style={{ width: `${Math.min(100, (currentIndex / totalScenarios) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Cognitive 4-Axis Metrics */}
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <div className="flex justify-between items-center text-xs font-mono font-bold text-slate-400 uppercase">
                  <span>KnowMe 4-Axis Cognitive Balance</span>
                </div>

                <div className="space-y-2 text-xs font-mono">
                  {/* Extraversion vs Introversion */}
                  <div className="bg-[#111827] p-2 rounded-lg border border-slate-800/80">
                    <div className="flex justify-between text-[11px] font-bold">
                      <span className={percentages.E >= percentages.I ? 'text-indigo-400' : 'text-slate-500'}>
                        [E] Extraversion ({percentages.E}%)
                      </span>
                      <span className={percentages.I > percentages.E ? 'text-indigo-400' : 'text-slate-500'}>
                        [I] Introversion ({percentages.I}%)
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-800 rounded-full mt-1.5 overflow-hidden flex">
                      <div className="h-full bg-indigo-500" style={{ width: `${percentages.E}%` }} />
                      <div className="h-full bg-indigo-300" style={{ width: `${percentages.I}%` }} />
                    </div>
                  </div>

                  {/* Intuition vs Sensing */}
                  <div className="bg-[#111827] p-2 rounded-lg border border-slate-800/80">
                    <div className="flex justify-between text-[11px] font-bold">
                      <span className={percentages.N >= percentages.S ? 'text-indigo-400' : 'text-slate-500'}>
                        [N] Intuition ({percentages.N}%)
                      </span>
                      <span className={percentages.S > percentages.N ? 'text-indigo-400' : 'text-slate-500'}>
                        [S] Sensing ({percentages.S}%)
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-800 rounded-full mt-1.5 overflow-hidden flex">
                      <div className="h-full bg-indigo-500" style={{ width: `${percentages.N}%` }} />
                      <div className="h-full bg-indigo-300" style={{ width: `${percentages.S}%` }} />
                    </div>
                  </div>

                  {/* Thinking vs Feeling */}
                  <div className="bg-[#111827] p-2 rounded-lg border border-slate-800/80">
                    <div className="flex justify-between text-[11px] font-bold">
                      <span className={percentages.T >= percentages.F ? 'text-indigo-400' : 'text-slate-500'}>
                        [T] Thinking ({percentages.T}%)
                      </span>
                      <span className={percentages.F > percentages.T ? 'text-indigo-400' : 'text-slate-500'}>
                        [F] Feeling ({percentages.F}%)
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-800 rounded-full mt-1.5 overflow-hidden flex">
                      <div className="h-full bg-indigo-500" style={{ width: `${percentages.T}%` }} />
                      <div className="h-full bg-indigo-300" style={{ width: `${percentages.F}%` }} />
                    </div>
                  </div>

                  {/* Judging vs Perceiving */}
                  <div className="bg-[#111827] p-2 rounded-lg border border-slate-800/80">
                    <div className="flex justify-between text-[11px] font-bold">
                      <span className={percentages.J >= percentages.P ? 'text-indigo-400' : 'text-slate-500'}>
                        [J] Judging ({percentages.J}%)
                      </span>
                      <span className={percentages.P > percentages.J ? 'text-indigo-400' : 'text-slate-500'}>
                        [P] Perceiving ({percentages.P}%)
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-800 rounded-full mt-1.5 overflow-hidden flex">
                      <div className="h-full bg-indigo-500" style={{ width: `${percentages.J}%` }} />
                      <div className="h-full bg-indigo-300" style={{ width: `${percentages.P}%` }} />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Relic Satchel & Unlocked Loot */}
            <div className="bg-[#1E293B] border border-slate-800 rounded-xl p-4 shadow-lg space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold uppercase text-slate-400 flex items-center gap-1.5">
                  <Gem className="w-3.5 h-3.5 text-amber-400" />
                  <span>Forged Relics ({relicInventory.length}/{totalScenarios})</span>
                </span>
                <span className="text-[10px] font-mono text-slate-500">Click to inspect</span>
              </div>

              {relicInventory.length === 0 ? (
                <div className="p-4 rounded-lg bg-[#111827] border border-slate-800 text-center text-xs font-mono text-slate-500">
                  No relics forged yet. Make decisions to unlock artifacts.
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2 max-h-[160px] overflow-y-auto pr-1">
                  {relicInventory.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => setInspectedRelic(r)}
                      className="p-2 rounded-lg bg-[#111827] border border-slate-800 hover:border-amber-500/60 text-left transition-all flex items-start gap-2 group"
                    >
                      <div className="w-6 h-6 rounded bg-[#1E293B] border border-slate-700 flex items-center justify-center text-amber-400 text-xs shrink-0">
                        ✨
                      </div>
                      <div className="truncate">
                        <div className="text-[11px] font-bold text-white font-mono truncate group-hover:text-amber-300">
                          {r.name}
                        </div>
                        <div className="text-[9px] text-indigo-400 font-mono truncate">
                          {r.bonus}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* VIEW C: Quest Completion Ceremony & KnowMe Breakdown */
        <div id="level-1-complete-view" className="bg-[#1E293B] border border-slate-800 rounded-2xl p-6 sm:p-10 shadow-2xl space-y-8 animate-fadeIn">
          {/* Header Trophy Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#111827] border border-emerald-500/40 text-emerald-400 text-xs font-mono uppercase font-bold">
                <CheckCircle className="w-3.5 h-3.5" />
                <span>Cognitive Pilgrimage Conquered</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-black text-white uppercase tracking-tight font-mono">
                {currentType}: {typeInfo.title}
              </h2>
              <p className="text-indigo-300 font-mono text-xs italic">
                "{typeInfo.tagline}"
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={handleRestart}
                className="px-4 py-2 rounded-xl text-xs font-mono font-bold bg-[#111827] border border-slate-700 text-slate-300 hover:text-white transition-all flex items-center gap-1.5 uppercase"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>New Campaign</span>
              </button>
              <button
                id="l1-continue-to-l2"
                onClick={() => {
                  soundEngine.playPop();
                  onSelectLevel('LEVEL2_ASSESSMENT');
                }}
                className="px-5 py-2 rounded-xl text-xs font-mono font-bold bg-cyan-600 hover:bg-cyan-500 text-white shadow-lg shadow-cyan-600/30 transition-all flex items-center gap-1.5 uppercase"
              >
                <span>Continue to Level 2: Official MBTI</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Dimensional KnowMe Resonance Grid */}
          <div className="space-y-4">
            <h3 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest">
              Core Cognitive Axis Resonance (KnowMe Framework)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono">
              <div className="bg-[#111827] border border-slate-800 p-4 rounded-xl space-y-2">
                <div className="flex justify-between text-xs font-bold">
                  <span className={percentages.E >= percentages.I ? 'text-indigo-400' : 'text-slate-500'}>Extraversion ({percentages.E}%)</span>
                  <span className={percentages.I > percentages.E ? 'text-indigo-400' : 'text-slate-500'}>Introversion ({percentages.I}%)</span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden flex">
                  <div className="h-full bg-indigo-500" style={{ width: `${percentages.E}%` }} />
                  <div className="h-full bg-indigo-300" style={{ width: `${percentages.I}%` }} />
                </div>
                <p className="text-[11px] text-slate-400">{typeInfo.traits.energy.label}</p>
              </div>

              <div className="bg-[#111827] border border-slate-800 p-4 rounded-xl space-y-2">
                <div className="flex justify-between text-xs font-bold">
                  <span className={percentages.N >= percentages.S ? 'text-indigo-400' : 'text-slate-500'}>Intuition ({percentages.N}%)</span>
                  <span className={percentages.S > percentages.N ? 'text-indigo-400' : 'text-slate-500'}>Sensing ({percentages.S}%)</span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden flex">
                  <div className="h-full bg-indigo-500" style={{ width: `${percentages.N}%` }} />
                  <div className="h-full bg-indigo-300" style={{ width: `${percentages.S}%` }} />
                </div>
                <p className="text-[11px] text-slate-400">{typeInfo.traits.mind.label}</p>
              </div>

              <div className="bg-[#111827] border border-slate-800 p-4 rounded-xl space-y-2">
                <div className="flex justify-between text-xs font-bold">
                  <span className={percentages.T >= percentages.F ? 'text-indigo-400' : 'text-slate-500'}>Thinking ({percentages.T}%)</span>
                  <span className={percentages.F > percentages.T ? 'text-indigo-400' : 'text-slate-500'}>Feeling ({percentages.F}%)</span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden flex">
                  <div className="h-full bg-indigo-500" style={{ width: `${percentages.T}%` }} />
                  <div className="h-full bg-indigo-300" style={{ width: `${percentages.F}%` }} />
                </div>
                <p className="text-[11px] text-slate-400">{typeInfo.traits.nature.label}</p>
              </div>

              <div className="bg-[#111827] border border-slate-800 p-4 rounded-xl space-y-2">
                <div className="flex justify-between text-xs font-bold">
                  <span className={percentages.J >= percentages.P ? 'text-indigo-400' : 'text-slate-500'}>Judging ({percentages.J}%)</span>
                  <span className={percentages.P > percentages.J ? 'text-indigo-400' : 'text-slate-500'}>Perceiving ({percentages.P}%)</span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden flex">
                  <div className="h-full bg-indigo-500" style={{ width: `${percentages.J}%` }} />
                  <div className="h-full bg-indigo-300" style={{ width: `${percentages.P}%` }} />
                </div>
                <p className="text-[11px] text-slate-400">{typeInfo.traits.tactics.label}</p>
              </div>
            </div>
          </div>

          {/* 5D Trait Stability & Polarity Matrix (ETH Zurich MiT) */}
          <TraitStabilityGauge
            scores={{
              energy: percentages.E,
              mind: percentages.N,
              nature: percentages.T,
              tactics: percentages.J,
              identity: Math.round(50 + (percentages.T > 50 ? 15 : -10))
            }}
            resolvedType={currentType}
          />

          {/* Cognitive Priming (MBTI-in-Thoughts) */}
          <CognitivePrimingCard resolvedType={currentType} allowSwitching={true} />

          {/* Superpower & Blindspots */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-[#111827] border border-slate-800 p-5 rounded-xl space-y-2">
              <div className="flex items-center gap-2 text-amber-400 text-xs font-mono font-bold uppercase tracking-wider">
                <Sparkles className="w-4 h-4" />
                <span>Archetype Superpower</span>
              </div>
              <p className="text-sm text-slate-200 leading-relaxed font-mono font-medium">
                {typeInfo.coreSuperpower}
              </p>
            </div>

            <div className="bg-[#111827] border border-slate-800 p-5 rounded-xl space-y-2">
              <div className="flex items-center gap-2 text-rose-400 text-xs font-mono font-bold uppercase tracking-wider">
                <Zap className="w-4 h-4" />
                <span>Pivot Blindspot</span>
              </div>
              <p className="text-sm text-slate-200 leading-relaxed font-mono font-medium">
                {typeInfo.blindspot}
              </p>
            </div>
          </div>

          {/* Relics Showcase */}
          <div className="bg-[#111827] border border-slate-800 p-5 rounded-xl space-y-3">
            <div className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2">
              <Award className="w-4 h-4" />
              <span>Conquered Relic Treasury ({relicInventory.length}/{totalScenarios})</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2">
              {relicInventory.map((r) => (
                <div
                  key={r.id}
                  onClick={() => setInspectedRelic(r)}
                  className="p-2.5 rounded-lg bg-[#1E293B] border border-slate-700/80 hover:border-amber-500/50 cursor-pointer text-center space-y-1 transition-all hover:scale-105"
                  title="Click to inspect relic details"
                >
                  <div className="text-base">✨</div>
                  <div className="text-[11px] font-bold text-white font-mono truncate">{r.name}</div>
                  <div className="text-[9px] text-indigo-400 font-mono">{r.bonus}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Transition CTA Bar to Level 2 */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl bg-[#111827] border border-cyan-500/30">
            <div className="text-xs text-slate-300 font-mono">
              <strong className="text-cyan-400">Level 1 Complete!</strong> Calibrate your story archetype with the scientific 60-Question Official MBTI Assessment in Level 2.
            </div>
            <button
              id="l1-goto-l2-btn"
              onClick={() => {
                soundEngine.playPop();
                onSelectLevel('LEVEL2_ASSESSMENT');
              }}
              className="w-full sm:w-auto px-6 py-3 rounded-xl text-xs font-mono font-bold bg-cyan-600 hover:bg-cyan-500 text-white shadow-lg shadow-cyan-600/30 transition-all flex items-center justify-center gap-2 uppercase shrink-0"
            >
              <span>Play Level 2: Official MBTI</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* D20 Dice Roll Animated Modal */}
      {isRollingDice && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-[#1E293B] border border-slate-800 rounded-2xl p-8 max-w-sm w-full text-center space-y-6 shadow-2xl">
            <div className="text-xs font-mono font-bold uppercase text-amber-400 tracking-widest">
              Destiny Check in Progress
            </div>

            <div className="relative w-24 h-24 mx-auto flex items-center justify-center">
              <div className="w-20 h-20 rounded-2xl bg-indigo-600 border-2 border-indigo-300 rotate-12 flex items-center justify-center text-white text-3xl font-black font-mono shadow-xl animate-spin">
                {diceResult ? diceResult : '🎲'}
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-lg font-black text-white font-mono uppercase">
                {diceResult ? `Rolled D20: [${diceResult}]` : 'Rolling Fate Die...'}
              </div>
              <p className="text-xs text-slate-400 font-mono">
                {diceResult && diceResult >= 10
                  ? 'High Resonance! Resolving critical insight.'
                  : 'Calculating instinct alignment...'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Relic Inspect Modal */}
      {inspectedRelic && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-[#1E293B] border border-slate-800 rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#111827] border border-amber-500/40 flex items-center justify-center text-amber-400 text-sm">
                  ✨
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white font-mono uppercase">{inspectedRelic.name}</h3>
                  <div className="text-[10px] text-amber-400 font-mono uppercase">{inspectedRelic.category}</div>
                </div>
              </div>
              <button
                onClick={() => setInspectedRelic(null)}
                className="text-xs font-mono text-slate-400 hover:text-white px-2 py-1 bg-[#111827] rounded border border-slate-700"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2 text-xs font-mono">
              <div className="p-2.5 rounded-lg bg-[#111827] border border-slate-800 text-indigo-300 font-bold">
                Attribute Perk: {inspectedRelic.bonus}
              </div>
              <p className="text-slate-300 leading-relaxed">{inspectedRelic.description}</p>
            </div>

            <div className="pt-2">
              <button
                onClick={() => setInspectedRelic(null)}
                className="w-full py-2 rounded-lg bg-[#111827] hover:bg-slate-800 text-slate-200 font-mono text-xs uppercase font-bold border border-slate-700 transition-colors"
              >
                Close Codex
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SPCL MBTI-in-Thoughts & KnowMe Chain-of-Thought Inspector Modal */}
      {isInspectingCoT && currentScenario?.reasoningTrace && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-[#1E293B] border border-slate-800 rounded-2xl p-6 sm:p-8 max-w-2xl w-full space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
                  <Brain className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-widest">
                    ETH Zurich SPCL MBTI-in-Thoughts & KnowMe Analysis
                  </div>
                  <h3 className="text-base font-bold text-white font-mono uppercase">
                    {currentScenario.reasoningTrace.dimensionTitle}
                  </h3>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsInspectingCoT(false);
                  setAiAnalysisResult(null);
                }}
                className="text-xs font-mono text-slate-400 hover:text-white px-2 py-1 bg-[#111827] rounded border border-slate-700"
              >
                ✕
              </button>
            </div>

            {/* Cognitive Dichotomy Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-[#111827] border border-indigo-500/40 text-indigo-300 text-xs font-mono font-bold">
              <span>Axis: {currentScenario.reasoningTrace.dichotomyLabel}</span>
            </div>

            {/* Multi-step CoT Breakdown */}
            <div className="space-y-3 font-mono text-xs">
              {/* Step 1: Situation Assessment */}
              <div className="p-3.5 rounded-xl bg-[#111827] border border-slate-800 space-y-1">
                <div className="text-amber-400 font-bold uppercase tracking-wider flex items-center gap-1.5 text-[11px]">
                  <span>Step 1: Cognitive Tension & Environment</span>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  {currentScenario.reasoningTrace.step1_situation}
                </p>
              </div>

              {/* Step 2: Internal Monologues */}
              <div className="p-3.5 rounded-xl bg-[#111827] border border-slate-800 space-y-1">
                <div className="text-indigo-400 font-bold uppercase tracking-wider flex items-center gap-1.5 text-[11px]">
                  <span>Step 2: Dual Internal Monologue</span>
                </div>
                <p className="text-slate-300 leading-relaxed italic">
                  {currentScenario.reasoningTrace.step2_internalMonologue}
                </p>
              </div>

              {/* Step 3: Options Deep-Dive */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="p-3 rounded-xl bg-[#111827] border border-indigo-500/30 space-y-1">
                  <div className="text-indigo-400 font-bold uppercase text-[10px]">Vector A Reasoning</div>
                  <p className="text-slate-300 text-[11px] leading-relaxed">
                    {currentScenario.reasoningTrace.optionA_reasoning}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[#111827] border border-rose-500/30 space-y-1">
                  <div className="text-rose-400 font-bold uppercase text-[10px]">Vector B Reasoning</div>
                  <p className="text-slate-300 text-[11px] leading-relaxed">
                    {currentScenario.reasoningTrace.optionB_reasoning}
                  </p>
                </div>
              </div>

              {/* Step 4: SPCL Cognitive Trade-off & KnowMe Workplace Insight */}
              <div className="p-3.5 rounded-xl bg-indigo-950/30 border border-indigo-500/40 space-y-1.5">
                <div className="text-amber-300 font-bold uppercase tracking-wider text-[11px]">
                  Cognitive Trade-off & Career Leverage
                </div>
                <p className="text-slate-200 leading-relaxed text-[11px]">
                  {currentScenario.reasoningTrace.cognitiveTradeoff}
                </p>
                <p className="text-emerald-300 font-bold text-[11px] pt-1 border-t border-indigo-500/20">
                  {currentScenario.reasoningTrace.knowMeDimensionInsight}
                </p>
              </div>

              {/* Live AI Reasoning output if available */}
              {aiAnalysisResult && (
                <div className="p-3.5 rounded-xl bg-amber-950/30 border border-amber-500/40 space-y-2 animate-fadeIn">
                  <div className="text-amber-300 font-bold uppercase tracking-wider flex items-center gap-1.5 text-[11px]">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Live AI Dissection ({state.aiConfig?.provider?.toUpperCase() || 'GEMINI'})</span>
                  </div>
                  <div className="text-slate-200 text-[11px] leading-relaxed whitespace-pre-line">
                    {aiAnalysisResult}
                  </div>
                </div>
              )}
            </div>

            <div className="pt-2 flex justify-between items-center">
              <button
                type="button"
                onClick={() => handleRequestAiReasoning()}
                disabled={isLoadingAiReasoning}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-bold uppercase transition-all flex items-center gap-1.5 shadow-md shadow-indigo-600/20"
              >
                {isLoadingAiReasoning ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Generating AI Insight...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Deepen with AI ({state.aiConfig?.provider || 'Google'})</span>
                  </>
                )}
              </button>

              <button
                onClick={() => {
                  setIsInspectingCoT(false);
                  setAiAnalysisResult(null);
                }}
                className="px-4 py-2 rounded-xl bg-[#111827] hover:bg-slate-800 border border-slate-700 text-slate-300 font-mono text-xs font-bold uppercase transition-colors"
              >
                Close Codex
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Local How to Play Modal fallback */}
      <HowToPlayModal
        isOpen={isLocalHelpOpen}
        onClose={() => setIsLocalHelpOpen(false)}
      />
    </div>
  );
};
