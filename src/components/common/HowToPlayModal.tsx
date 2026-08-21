import React, { useState } from 'react';
import {
  HelpCircle,
  X,
  Compass,
  Sparkles,
  BookOpen,
  Sword,
  Shield,
  Dices,
  CheckCircle,
  Flame,
  Briefcase,
  Layers,
  Award,
  ExternalLink,
  ChevronRight,
  Zap,
  Target
} from 'lucide-react';
import { soundEngine } from '../../services/audio';

interface HowToPlayModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: 'guide' | 'science' | 'controls' | 'levels';
}

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({
  isOpen,
  onClose,
  defaultTab = 'guide'
}) => {
  const [activeTab, setActiveTab] = useState<'guide' | 'science' | 'controls' | 'levels'>(defaultTab);

  if (!isOpen) return null;

  const handleTabChange = (tab: 'guide' | 'science' | 'controls' | 'levels') => {
    soundEngine.playPop();
    setActiveTab(tab);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div
        id="how-to-play-modal"
        className="bg-[#1E293B] border border-slate-700 w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] text-slate-200 font-mono animate-scaleUp"
      >
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 bg-[#111827] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black text-white uppercase tracking-tight font-mono">
                  Game Manual & 16Personalities Codex
                </h2>
                <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 uppercase font-bold">
                  Official Guide
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono">
                Master the 15 Trials of Self, discover your true MBTI archetype, and chart your Ikigai career pivot.
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              soundEngine.playPop();
              onClose();
            }}
            className="p-2 rounded-lg bg-[#1E293B] hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 border-b border-slate-800 bg-[#111827]/80 px-4 pt-2 overflow-x-auto">
          <button
            onClick={() => handleTabChange('guide')}
            className={`px-3.5 py-2 text-xs font-bold uppercase rounded-t-lg transition-all flex items-center gap-1.5 whitespace-nowrap border-t border-x ${
              activeTab === 'guide'
                ? 'bg-[#1E293B] text-amber-400 border-slate-700'
                : 'text-slate-400 hover:text-slate-200 border-transparent'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>How to Play</span>
          </button>

          <button
            onClick={() => handleTabChange('science')}
            className={`px-3.5 py-2 text-xs font-bold uppercase rounded-t-lg transition-all flex items-center gap-1.5 whitespace-nowrap border-t border-x ${
              activeTab === 'science'
                ? 'bg-[#1E293B] text-indigo-400 border-slate-700'
                : 'text-slate-400 hover:text-slate-200 border-transparent'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>16Personalities Science</span>
          </button>

          <button
            onClick={() => handleTabChange('controls')}
            className={`px-3.5 py-2 text-xs font-bold uppercase rounded-t-lg transition-all flex items-center gap-1.5 whitespace-nowrap border-t border-x ${
              activeTab === 'controls'
                ? 'bg-[#1E293B] text-emerald-400 border-slate-700'
                : 'text-slate-400 hover:text-slate-200 border-transparent'
            }`}
          >
            <Dices className="w-3.5 h-3.5" />
            <span>Controls & D20 Rolls</span>
          </button>

          <button
            onClick={() => handleTabChange('levels')}
            className={`px-3.5 py-2 text-xs font-bold uppercase rounded-t-lg transition-all flex items-center gap-1.5 whitespace-nowrap border-t border-x ${
              activeTab === 'levels'
                ? 'bg-[#1E293B] text-rose-400 border-slate-700'
                : 'text-slate-400 hover:text-slate-200 border-transparent'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>3-Level Campaign Roadmap</span>
          </button>
        </div>

        {/* Modal Scrollable Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1 text-xs sm:text-sm leading-relaxed">
          {/* TAB 1: HOW TO PLAY */}
          {activeTab === 'guide' && (
            <div className="space-y-5 animate-fadeIn">
              <div className="p-4 rounded-xl bg-[#111827] border border-amber-500/30 space-y-2">
                <div className="flex items-center gap-2 text-amber-400 font-bold uppercase text-xs">
                  <Flame className="w-4 h-4" />
                  <span>The Core Objective</span>
                </div>
                <p className="text-slate-300">
                  You are an Adventurer embarking on a 15-trial pilgrimage through workplace & life dilemmas. By making authentic, instinctual choices, the game measures your cognitive tendencies in real time to reveal your accurate <strong>16Personalities (MBTI) Archetype</strong>, unlock <strong>15 Legendary Relics</strong>, and map your ideal <strong>Ikigai career trajectory</strong>.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-[#111827] border border-slate-800 space-y-2">
                  <div className="w-7 h-7 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold">
                    1
                  </div>
                  <div className="font-bold text-white text-xs uppercase">1. Read Dungeon Master Lore</div>
                  <p className="text-slate-400 text-[11px]">
                    Each of the 15 trials frames a realistic professional dilemma within an epic fantasy narrative context.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-[#111827] border border-slate-800 space-y-2">
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                    2
                  </div>
                  <div className="font-bold text-white text-xs uppercase">2. Choose or Roll D20</div>
                  <p className="text-slate-400 text-[11px]">
                    Select <strong>Course A</strong> or <strong>Course B</strong>, roll the destiny D20 die, or submit a custom action.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-[#111827] border border-slate-800 space-y-2">
                  <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
                    3
                  </div>
                  <div className="font-bold text-white text-xs uppercase">3. Forge Relics & Ascend</div>
                  <p className="text-slate-400 text-[11px]">
                    Collect artifacts, gain XP, and unlock your comprehensive personality dossier & next career levels!
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#111827] border border-slate-800 space-y-3">
                <h3 className="font-bold text-white uppercase text-xs tracking-wider flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-emerald-400" />
                  <span>Pro-Gamer Tips & Best Practices</span>
                </h3>
                <ul className="space-y-2 text-slate-300 text-xs">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span><strong>Answer instinctively:</strong> Pick what you naturally do in real life, not what you think sounds "most heroic" or ideal.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span><strong>Use Undo anytime:</strong> If you misclicked or had a change of heart, hit the <strong>Undo</strong> button at the top.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span><strong>Inspect Relics:</strong> Click any relic in your inventory to review its psychological lore and tactical bonus.</span>
                  </li>
                </ul>
              </div>
            </div>
          )}

          {/* TAB 2: 16PERSONALITIES SCIENCE & MBTI VALIDATION */}
          {activeTab === 'science' && (
            <div className="space-y-5 animate-fadeIn">
              <div className="p-4 rounded-xl bg-[#111827] border border-indigo-500/30 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-indigo-400 font-bold uppercase text-xs">
                    <Sparkles className="w-4 h-4" />
                    <span>Is this really a valid way to find your personality type?</span>
                  </div>
                  <a
                    href="https://www.16personalities.com/free-personality-test"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[10px] text-indigo-400 hover:text-indigo-300 underline flex items-center gap-1"
                  >
                    <span>16Personalities Benchmark</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <p className="text-slate-300">
                  <strong>Yes!</strong> This 15-Card Scenario engine is mathematically mapped to the standard <strong>4-Axis Jungian / Myers-Briggs Type Indicator (MBTI)</strong> framework used by 16Personalities. Instead of generic Likert-scale questions ("I like parties"), each card presents a high-stakes, realistic dilemma with weighted vectors along the 4 fundamental cognitive dimensions:
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-[#111827] border border-slate-800 space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-indigo-400">[E] Extraversion</span>
                    <span className="text-indigo-300">[I] Introversion</span>
                  </div>
                  <div className="text-[11px] text-amber-400 font-bold uppercase">Energy & Interaction</div>
                  <p className="text-slate-400 text-[11px]">
                    How you direct your mental energy and recharge. Outward action, social collaboration vs inward focus, deep solitary reflection.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-[#111827] border border-slate-800 space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-indigo-400">[S] Sensing</span>
                    <span className="text-indigo-300">[N] Intuition</span>
                  </div>
                  <div className="text-[11px] text-amber-400 font-bold uppercase">Information Processing</div>
                  <p className="text-slate-400 text-[11px]">
                    How you observe and absorb information. Tangible facts, proven data, historical case studies vs abstract concepts, future possibilities, novel innovations.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-[#111827] border border-slate-800 space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-indigo-400">[T] Thinking</span>
                    <span className="text-indigo-300">[F] Feeling</span>
                  </div>
                  <div className="text-[11px] text-amber-400 font-bold uppercase">Decision-Making & Principles</div>
                  <p className="text-slate-400 text-[11px]">
                    How you make decisions and solve conflict. Objective logic, consistency, critical metrics vs empathy, human harmony, personal values.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-[#111827] border border-slate-800 space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-indigo-400">[J] Judging</span>
                    <span className="text-indigo-300">[P] Perceiving</span>
                  </div>
                  <div className="text-[11px] text-amber-400 font-bold uppercase">Tactics & Execution</div>
                  <p className="text-slate-400 text-[11px]">
                    How you structure your work and life. Step-by-step plans, closure, organized schedules vs flexibility, open-ended iteration, adapting on the fly.
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#111827] border border-slate-800 space-y-2">
                <div className="text-xs font-bold text-white uppercase flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-amber-400" />
                  <span>The 16 Resulting Archetypes</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-slate-300">
                  <div className="p-1.5 rounded bg-slate-900 border border-slate-800">
                    <span className="font-bold text-indigo-400">INTJ:</span> Architect
                  </div>
                  <div className="p-1.5 rounded bg-slate-900 border border-slate-800">
                    <span className="font-bold text-indigo-400">INTP:</span> Logician
                  </div>
                  <div className="p-1.5 rounded bg-slate-900 border border-slate-800">
                    <span className="font-bold text-indigo-400">ENTJ:</span> Commander
                  </div>
                  <div className="p-1.5 rounded bg-slate-900 border border-slate-800">
                    <span className="font-bold text-indigo-400">ENTP:</span> Debater
                  </div>
                  <div className="p-1.5 rounded bg-slate-900 border border-slate-800">
                    <span className="font-bold text-emerald-400">INFJ:</span> Advocate
                  </div>
                  <div className="p-1.5 rounded bg-slate-900 border border-slate-800">
                    <span className="font-bold text-emerald-400">INFP:</span> Mediator
                  </div>
                  <div className="p-1.5 rounded bg-slate-900 border border-slate-800">
                    <span className="font-bold text-emerald-400">ENFJ:</span> Protagonist
                  </div>
                  <div className="p-1.5 rounded bg-slate-900 border border-slate-800">
                    <span className="font-bold text-emerald-400">ENFP:</span> Campaigner
                  </div>
                  <div className="p-1.5 rounded bg-slate-900 border border-slate-800">
                    <span className="font-bold text-amber-400">ISTJ:</span> Logistician
                  </div>
                  <div className="p-1.5 rounded bg-slate-900 border border-slate-800">
                    <span className="font-bold text-amber-400">ISFJ:</span> Defender
                  </div>
                  <div className="p-1.5 rounded bg-slate-900 border border-slate-800">
                    <span className="font-bold text-amber-400">ESTJ:</span> Executive
                  </div>
                  <div className="p-1.5 rounded bg-slate-900 border border-slate-800">
                    <span className="font-bold text-amber-400">ESFJ:</span> Consul
                  </div>
                  <div className="p-1.5 rounded bg-slate-900 border border-slate-800">
                    <span className="font-bold text-rose-400">ISTP:</span> Virtuoso
                  </div>
                  <div className="p-1.5 rounded bg-slate-900 border border-slate-800">
                    <span className="font-bold text-rose-400">ISFP:</span> Adventurer
                  </div>
                  <div className="p-1.5 rounded bg-slate-900 border border-slate-800">
                    <span className="font-bold text-rose-400">ESTP:</span> Entrepreneur
                  </div>
                  <div className="p-1.5 rounded bg-slate-900 border border-slate-800">
                    <span className="font-bold text-rose-400">ESFP:</span> Entertainer
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: CONTROLS & D20 SYSTEM */}
          {activeTab === 'controls' && (
            <div className="space-y-5 animate-fadeIn">
              <div className="p-4 rounded-xl bg-[#111827] border border-emerald-500/30 space-y-2">
                <div className="flex items-center gap-2 text-emerald-400 font-bold uppercase text-xs">
                  <Dices className="w-4 h-4" />
                  <span>How to Interact & Make Decisions</span>
                </div>
                <p className="text-slate-300">
                  You have full tactile control over how your character tackles each encounter. Use keyboard shortcuts or on-screen RPG controls.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-4 rounded-xl bg-[#111827] border border-slate-800 space-y-2">
                  <div className="text-xs font-bold text-indigo-400 uppercase flex items-center gap-1.5">
                    <Sword className="w-4 h-4" />
                    <span>Direct Action Selection</span>
                  </div>
                  <p className="text-slate-300 text-xs">
                    Click either <strong>[1] Course A</strong> or <strong>[2] Course B</strong> to apply weighted personality scores directly.
                  </p>
                  <div className="flex items-center gap-2 pt-1 text-[11px] text-slate-400">
                    <span className="px-2 py-0.5 bg-slate-800 rounded border border-slate-700 font-mono text-white">1</span>
                    <span>or</span>
                    <span className="px-2 py-0.5 bg-slate-800 rounded border border-slate-700 font-mono text-white">← Left</span>
                    <span>= Course A</span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-slate-400">
                    <span className="px-2 py-0.5 bg-slate-800 rounded border border-slate-700 font-mono text-white">2</span>
                    <span>or</span>
                    <span className="px-2 py-0.5 bg-slate-800 rounded border border-slate-700 font-mono text-white">→ Right</span>
                    <span>= Course B</span>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#111827] border border-slate-800 space-y-2">
                  <div className="text-xs font-bold text-amber-400 uppercase flex items-center gap-1.5">
                    <Dices className="w-4 h-4" />
                    <span>D20 Destiny Roll</span>
                  </div>
                  <p className="text-slate-300 text-xs">
                    Click the <strong>Roll D20</strong> button (or press <code className="text-amber-300">R</code>) to roll a fate die. High rolls (10+) favor Course A; rolls under 10 lean into Course B instincts.
                  </p>
                  <div className="pt-1 text-[11px] text-slate-400">
                    Keyboard Shortcut: <span className="px-2 py-0.5 bg-slate-800 rounded border border-slate-700 font-mono text-white">R</span>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#111827] border border-slate-800 space-y-2">
                  <div className="text-xs font-bold text-rose-400 uppercase flex items-center gap-1.5">
                    <Zap className="w-4 h-4" />
                    <span>Action Suggestions</span>
                  </div>
                  <p className="text-slate-300 text-xs">
                    Quickly tap any of the suggested action badges (e.g. <em>"⚡ Draft structured blueprints"</em>) to execute an instant roleplay maneuver.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#111827] border border-slate-800 space-y-2">
                  <div className="text-xs font-bold text-emerald-400 uppercase flex items-center gap-1.5">
                    <Target className="w-4 h-4" />
                    <span>Custom "What do you do?" Prompt</span>
                  </div>
                  <p className="text-slate-300 text-xs">
                    Type your own custom reaction in the command box (e.g. <em>"I call an emergency meeting to review error logs"</em>). The parser maps your statement to the closest archetype vector!
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: 3-LEVEL CAMPAIGN ROADMAP */}
          {activeTab === 'levels' && (
            <div className="space-y-5 animate-fadeIn">
              <div className="p-4 rounded-xl bg-[#111827] border border-rose-500/30 space-y-2">
                <div className="flex items-center gap-2 text-rose-400 font-bold uppercase text-xs">
                  <Layers className="w-4 h-4" />
                  <span>The Complete 3-Level Self-Actualization Campaign</span>
                </div>
                <p className="text-slate-300">
                  This platform combines psychological MBTI profiling, the Japanese Ikigai philosophy, and modern AI career matching into a single epic journey:
                </p>
              </div>

              <div className="space-y-3">
                <div className="p-4 rounded-xl bg-[#111827] border border-indigo-500/40 flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold shrink-0">
                    L1
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white uppercase text-xs">Level 1: 15 Trials of Self (Personality)</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300">MBTI Quest</span>
                    </div>
                    <p className="text-slate-300 text-xs">
                      15 interactive dilemma scenarios establishing your cognitive wiring, communication style, energy recharge, and decision framework.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#111827] border border-emerald-500/40 flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold shrink-0">
                    L2
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white uppercase text-xs">Level 2: The Ikigai Matrix</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400">4 Pillars</span>
                    </div>
                    <p className="text-slate-300 text-xs">
                      Engage the 4 sacred pillars: <strong>What you Love</strong> (Passion), <strong>What you're Good At</strong> (Profession), <strong>What you can get Paid For</strong> (Vocation), and <strong>What the World Needs</strong> (Mission). Includes a 30s Speed Tap minigame!
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#111827] border border-amber-500/40 flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold shrink-0">
                    L3
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white uppercase text-xs">Level 3: Career Pivot & Synthesis Dossier</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300">Strategy</span>
                    </div>
                    <p className="text-slate-300 text-xs">
                      Synthesizes your 16Personalities archetype with your Ikigai tags to compute top career matches, 30-60-90 day pivot roadmaps, and instant PDF/Dossier export.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-800 bg-[#111827] flex items-center justify-between">
          <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>15 Scenario Cards • MBTI + Ikigai Engine</span>
          </div>

          <button
            onClick={() => {
              soundEngine.playPop();
              onClose();
            }}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold uppercase text-xs transition-all flex items-center gap-1.5 shadow-lg shadow-amber-500/20"
          >
            <span>Got it, Let's Play</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
