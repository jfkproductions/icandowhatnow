import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Flame, Gauge, RotateCcw, Sparkles, Zap } from 'lucide-react';
import { PERSONALITY_SCENARIOS } from '../../data/personalityScenarios';
import { GameLevel, PersonalityScores, ScenarioCard, UserGameState } from '../../types';
import { resolvePersonalityType } from '../../services/scorer';
import { soundEngine } from '../../services/audio';
import {
  ARCADE_ROUND_COUNT,
  ARCADE_ROUND_SECONDS,
  calculateArcadeScore,
  getArcadeRoundLabel
} from './arcadeLogic';

interface Level4ArcadeLightningProps {
  state: UserGameState;
  onUpdateState: (updater: (prev: UserGameState) => UserGameState) => void;
  onSelectLevel: (lvl: GameLevel) => void;
}

interface RoundResult {
  round: number;
  answers: number;
  bestStreak: number;
  score: number;
}

const QUICK_PROMPTS = PERSONALITY_SCENARIOS.map((scenario, index) => ({
  ...scenario,
  id: `arcade-${scenario.id}-${index}`
}));

const emptyScores = (): PersonalityScores => ({
  E: 0,
  I: 0,
  N: 0,
  S: 0,
  T: 0,
  F: 0,
  J: 0,
  P: 0
});

const addWeights = (
  scores: PersonalityScores,
  weights: Partial<Record<keyof PersonalityScores, number>>
): PersonalityScores => {
  const next = { ...scores };
  Object.entries(weights).forEach(([key, value]) => {
    const scoreKey = key as keyof PersonalityScores;
    next[scoreKey] = (next[scoreKey] || 0) + (value || 0);
  });
  return next;
};

export const Level4ArcadeLightning: React.FC<Level4ArcadeLightningProps> = ({
  state,
  onUpdateState,
  onSelectLevel
}) => {
  const [hasStarted, setHasStarted] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [round, setRound] = useState(1);
  const [secondsLeft, setSecondsLeft] = useState(ARCADE_ROUND_SECONDS);
  const [promptIndex, setPromptIndex] = useState(0);
  const [roundAnswers, setRoundAnswers] = useState(0);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [totalAnswers, setTotalAnswers] = useState(0);
  const [totalScore, setTotalScore] = useState(0);
  const [roundResults, setRoundResults] = useState<RoundResult[]>([]);
  const [arcadeScores, setArcadeScores] = useState<PersonalityScores>(() => emptyScores());

  const currentPrompt: ScenarioCard = useMemo(() => {
    const offset = (round - 1) * 5;
    return QUICK_PROMPTS[(promptIndex + offset) % QUICK_PROMPTS.length];
  }, [promptIndex, round]);

  const resolvedArcadeType = resolvePersonalityType(arcadeScores);
  const progressPct = Math.round(((ARCADE_ROUND_SECONDS - secondsLeft) / ARCADE_ROUND_SECONDS) * 100);

  const finishRound = () => {
    const score = calculateArcadeScore({
      answers: roundAnswers,
      streak: bestStreak,
      secondsLeft,
      round
    }).total;
    const roundResult = {
      round,
      answers: roundAnswers,
      bestStreak,
      score
    };
    const nextRoundResults = [...roundResults, roundResult];
    const nextTotalScore = totalScore + score;
    const nextBestStreak = Math.max(...nextRoundResults.map((item) => item.bestStreak), 0);

    setRoundResults(nextRoundResults);
    setTotalScore(nextTotalScore);

    if (round >= ARCADE_ROUND_COUNT) {
      const finalType = resolvePersonalityType(arcadeScores).code;
      onUpdateState((prev) => ({
        ...prev,
        level4Completed: true,
        level4ArcadeData: {
          roundsCompleted: ARCADE_ROUND_COUNT,
          totalAnswers,
          bestStreak: nextBestStreak,
          totalScore: nextTotalScore,
          strongestSignal: finalType,
          completedAt: new Date().toISOString()
        }
      }));
      setIsComplete(true);
      setHasStarted(false);
      soundEngine.playVictory();
      return;
    }

    setRound((prev) => prev + 1);
    setSecondsLeft(ARCADE_ROUND_SECONDS);
    setRoundAnswers(0);
    setCurrentStreak(0);
    setBestStreak(0);
    soundEngine.playChime();
  };

  useEffect(() => {
    if (!hasStarted || isComplete) return;
    if (secondsLeft <= 0) {
      finishRound();
      return;
    }

    const timer = window.setTimeout(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [hasStarted, isComplete, secondsLeft]);

  const startArcade = () => {
    soundEngine.playVictory();
    setHasStarted(true);
    setIsComplete(false);
    setRound(1);
    setSecondsLeft(ARCADE_ROUND_SECONDS);
    setPromptIndex(0);
    setRoundAnswers(0);
    setCurrentStreak(0);
    setBestStreak(0);
    setTotalAnswers(0);
    setTotalScore(0);
    setRoundResults([]);
    setArcadeScores(emptyScores());
  };

  const chooseOption = (choice: 'A' | 'B') => {
    if (!hasStarted || isComplete) return;

    const selected = choice === 'A' ? currentPrompt.optionA : currentPrompt.optionB;
    const nextStreak = currentStreak + 1;

    soundEngine.playSwipe(choice === 'A' ? 'left' : 'right');
    setArcadeScores((prev) => addWeights(prev, selected.weights));
    setCurrentStreak(nextStreak);
    setBestStreak((prev) => Math.max(prev, nextStreak));
    setRoundAnswers((prev) => prev + 1);
    setTotalAnswers((prev) => prev + 1);
    setPromptIndex((prev) => prev + 1);
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 animate-fadeIn">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={() => {
            soundEngine.playPop();
            onSelectLevel('HUB');
          }}
          className="inline-flex w-fit items-center gap-2 rounded-lg border border-slate-700 bg-[#111827] px-3 py-2 font-mono text-xs font-bold uppercase text-slate-300 transition-colors hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Hub</span>
        </button>

        <div className="inline-flex w-fit items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 font-mono text-xs font-bold uppercase text-amber-300">
          <Zap className="h-4 w-4" />
          <span>Level 04 Arcade</span>
        </div>
      </div>

      <section className="overflow-hidden rounded-2xl border border-amber-500/40 bg-[#1E293B] shadow-2xl">
        <div className="relative min-h-[520px] p-5 sm:p-8">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(245,158,11,0.16),transparent_34%),radial-gradient(circle_at_bottom_right,rgba(34,211,238,0.12),transparent_32%)]" />
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-400 via-cyan-400 to-rose-400" />

          <div className="relative z-10 space-y-6">
            <div className="grid gap-4 lg:grid-cols-[1.4fr_0.6fr] lg:items-start">
              <div className="space-y-3">
                <h1 className="font-mono text-3xl font-black uppercase tracking-tight text-white sm:text-5xl">
                  Arcade Lightning Round
                </h1>
                <p className="max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                  Three quick rounds. Thirty seconds each. Answer on instinct and let the machine stress-test your fastest personality signal.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2 rounded-xl border border-slate-700 bg-[#111827]/80 p-3 font-mono text-center">
                <div>
                  <div className="text-[10px] uppercase text-slate-500">Round</div>
                  <div className="text-xl font-black text-amber-300">{round}/3</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-slate-500">Time</div>
                  <div className={`text-xl font-black ${secondsLeft <= 8 ? 'text-rose-300' : 'text-cyan-300'}`}>
                    {secondsLeft}s
                  </div>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-slate-500">Score</div>
                  <div className="text-xl font-black text-white">{totalScore}</div>
                </div>
              </div>
            </div>

            {!hasStarted && !isComplete && (
              <div className="grid gap-5 rounded-2xl border border-slate-700 bg-[#111827]/80 p-5 sm:p-6 lg:grid-cols-[1fr_0.8fr]">
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 rounded bg-amber-500/10 px-3 py-1 font-mono text-[10px] font-bold uppercase text-amber-300">
                    <Flame className="h-3.5 w-3.5" />
                    <span>3 Rounds x 30 Seconds</span>
                  </div>
                  <h2 className="font-mono text-2xl font-black uppercase text-white">
                    Answer fast. Do not overthink.
                  </h2>
                  <p className="text-sm leading-relaxed text-slate-300">
                    This mode is built for quick instinct choices after the deeper story and assessment levels. It gives the AI another signal: how you decide under pressure.
                  </p>
                  <button
                    type="button"
                    onClick={startArcade}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-3 font-mono text-xs font-black uppercase text-slate-950 shadow-lg shadow-amber-500/20 transition-all hover:bg-amber-400 sm:w-auto"
                  >
                    <Zap className="h-4 w-4" />
                    <span>Start Arcade Mode</span>
                  </button>
                </div>

                <div className="grid gap-3">
                  {[1, 2, 3].map((item) => (
                    <div key={item} className="rounded-xl border border-slate-700 bg-[#1E293B] p-4">
                      <div className="font-mono text-xs font-black uppercase text-white">
                        Round {item}: {getArcadeRoundLabel(item)}
                      </div>
                      <div className="mt-1 text-xs text-slate-400">
                        30-second pressure scan
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {hasStarted && !isComplete && (
              <div className="space-y-5">
                <div className="space-y-2">
                  <div className="flex items-center justify-between font-mono text-xs font-bold uppercase">
                    <span className="text-amber-300">{getArcadeRoundLabel(round)}</span>
                    <span className="text-slate-400">{progressPct}% Pressure</span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-slate-900">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-400 via-amber-400 to-rose-500 transition-all duration-500"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>

                <div className="rounded-2xl border border-cyan-500/30 bg-[#111827]/90 p-5 sm:p-7">
                  <div className="mb-4 flex flex-wrap items-center gap-2 font-mono text-[10px] font-bold uppercase">
                    <span className="rounded bg-cyan-500/10 px-2 py-1 text-cyan-300">{currentPrompt.contextTag || 'Instinct Signal'}</span>
                    <span className="rounded bg-slate-800 px-2 py-1 text-slate-400">Answers: {roundAnswers}</span>
                    <span className="rounded bg-amber-500/10 px-2 py-1 text-amber-300">Streak: {currentStreak}</span>
                  </div>

                  <h2 className="font-mono text-xl font-black uppercase leading-tight text-white sm:text-3xl">
                    {currentPrompt.scenario}
                  </h2>

                  <div className="mt-6 grid gap-3 md:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => chooseOption('A')}
                      className="min-h-32 rounded-xl border border-indigo-500/40 bg-indigo-500/10 p-4 text-left transition-all hover:-translate-y-0.5 hover:bg-indigo-500/20"
                    >
                      <div className="mb-2 font-mono text-[10px] font-black uppercase text-indigo-300">Choice A</div>
                      <div className="text-sm font-bold leading-relaxed text-white">{currentPrompt.optionA.label}</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => chooseOption('B')}
                      className="min-h-32 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-left transition-all hover:-translate-y-0.5 hover:bg-rose-500/20"
                    >
                      <div className="mb-2 font-mono text-[10px] font-black uppercase text-rose-300">Choice B</div>
                      <div className="text-sm font-bold leading-relaxed text-white">{currentPrompt.optionB.label}</div>
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={finishRound}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-[#111827] px-4 py-3 font-mono text-xs font-black uppercase text-slate-300 transition-colors hover:text-white sm:w-auto"
                >
                  <Gauge className="h-4 w-4" />
                  <span>End Round Early</span>
                </button>
              </div>
            )}

            {isComplete && (
              <div className="grid gap-5 rounded-2xl border border-emerald-500/30 bg-[#111827]/90 p-5 sm:p-7 lg:grid-cols-[0.8fr_1.2fr]">
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 rounded bg-emerald-500/10 px-3 py-1 font-mono text-[10px] font-bold uppercase text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Arcade Complete</span>
                  </div>
                  <div>
                    <div className="font-mono text-5xl font-black text-white">{totalScore}</div>
                    <div className="mt-1 font-mono text-xs font-bold uppercase text-slate-400">Total Score</div>
                  </div>
                  <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
                    <div className="font-mono text-[10px] font-bold uppercase text-amber-300">Strongest Fast Signal</div>
                    <div className="mt-1 font-mono text-2xl font-black text-white">
                      {resolvedArcadeType.code}: {resolvedArcadeType.info.title}
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-300">
                      Under pressure, your fastest choices leaned toward this pattern. Use it as a speed-read beside your deeper Level 1 and Level 2 results.
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="grid gap-3 sm:grid-cols-3">
                    {roundResults.map((item) => (
                      <div key={item.round} className="rounded-xl border border-slate-700 bg-[#1E293B] p-4">
                        <div className="font-mono text-[10px] font-bold uppercase text-slate-400">
                          Round {item.round}
                        </div>
                        <div className="mt-1 font-mono text-lg font-black text-white">{item.score}</div>
                        <div className="mt-1 text-[11px] text-slate-400">
                          {item.answers} answers · {item.bestStreak} streak
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <button
                      type="button"
                      onClick={startArcade}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-700 bg-[#1E293B] px-4 py-3 font-mono text-xs font-black uppercase text-slate-300 transition-colors hover:text-white"
                    >
                      <RotateCcw className="h-4 w-4" />
                      <span>Replay Arcade</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playPop();
                        onSelectLevel('LEVEL4_SYNTHESIS');
                      }}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-3 font-mono text-xs font-black uppercase text-slate-950 transition-colors hover:bg-amber-400"
                    >
                      <Sparkles className="h-4 w-4" />
                      <span>Open Synthesis</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
