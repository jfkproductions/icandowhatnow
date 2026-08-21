import React, { useState, useEffect } from 'react';
import { UserGameState, IkigaiPillar, IkigaiTag } from '../../types';
import { IKIGAI_TAGS } from '../../data/ikigaiTags';
import { soundEngine } from '../../services/audio';
import confetti from 'canvas-confetti';
import {
  Heart,
  Award,
  DollarSign,
  Globe,
  Ban,
  RotateCcw,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  Info,
  Layers,
  Shuffle,
  Check,
  Zap,
  ArrowRight
} from 'lucide-react';

interface CardDeckSorterProps {
  state: UserGameState;
  onUpdateState: (updater: (prev: UserGameState) => UserGameState) => void;
  onSwitchToMatrix: () => void;
}

export const Level2CardDeckSorter: React.FC<CardDeckSorterProps> = ({
  state,
  onUpdateState,
  onSwitchToMatrix
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [filterCategory, setFilterCategory] = useState<string>('ALL');
  const [showCardDetails, setShowCardDetails] = useState(false);
  const [history, setHistory] = useState<{ tagId: string; previousPillars: IkigaiPillar[] }[]>([]);
  const [multiAssignOpen, setMultiAssignOpen] = useState(false);

  // Available unique categories
  const allCategories = ['ALL', ...Array.from(new Set(IKIGAI_TAGS.map((t) => t.category)))];

  const deckTags = filterCategory === 'ALL'
    ? IKIGAI_TAGS
    : IKIGAI_TAGS.filter((t) => t.category === filterCategory);

  const currentTag: IkigaiTag | undefined = deckTags[currentIndex] || deckTags[0];

  // Helper to check where this tag is currently assigned
  const getAssignedPillars = (tagLabel: string): IkigaiPillar[] => {
    const assigned: IkigaiPillar[] = [];
    if (state.ikigai.loveTags?.includes(tagLabel)) assigned.push('LOVE');
    if (state.ikigai.goodAtTags?.includes(tagLabel)) assigned.push('GOOD_AT');
    if (state.ikigai.paysTags?.includes(tagLabel)) assigned.push('PAID_FOR');
    if (state.ikigai.worldNeedsTags?.includes(tagLabel)) assigned.push('WORLD_NEEDS');
    if (state.ikigai.hateAvoidTags?.includes(tagLabel)) assigned.push('HATE_AVOID');
    return assigned;
  };

  const assignedPillars = currentTag ? getAssignedPillars(currentTag.label) : [];

  const handleAssignToPillar = (pillar: IkigaiPillar) => {
    if (!currentTag) return;
    soundEngine.playPop();

    const previousPillars = getAssignedPillars(currentTag.label);
    setHistory((prev) => [...prev, { tagId: currentTag.id, previousPillars }]);

    onUpdateState((prev) => {
      const keyMap: Record<IkigaiPillar, keyof UserGameState['ikigai']> = {
        LOVE: 'loveTags',
        GOOD_AT: 'goodAtTags',
        PAID_FOR: 'paysTags',
        WORLD_NEEDS: 'worldNeedsTags',
        HATE_AVOID: 'hateAvoidTags'
      };

      const targetKey = keyMap[pillar];
      const currentList = (prev.ikigai[targetKey] as string[]) || [];
      const updatedList = currentList.includes(currentTag.label)
        ? currentList
        : [...currentList, currentTag.label];

      const nextIkigai = {
        ...prev.ikigai,
        [targetKey]: updatedList
      };

      const hasMinTags =
        (nextIkigai.loveTags?.length || 0) > 0 &&
        (nextIkigai.goodAtTags?.length || 0) > 0 &&
        (nextIkigai.paysTags?.length || 0) > 0 &&
        (nextIkigai.worldNeedsTags?.length || 0) > 0;

      return {
        ...prev,
        level2Completed: hasMinTags ? true : prev.level2Completed,
        ikigai: nextIkigai
      };
    });

    // Advance to next card
    if (currentIndex < deckTags.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      try {
        confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
      } catch {}
    }
  };

  const handleToggleMultiPillar = (pillar: IkigaiPillar) => {
    if (!currentTag) return;
    soundEngine.playPop();

    onUpdateState((prev) => {
      const keyMap: Record<IkigaiPillar, keyof UserGameState['ikigai']> = {
        LOVE: 'loveTags',
        GOOD_AT: 'goodAtTags',
        PAID_FOR: 'paysTags',
        WORLD_NEEDS: 'worldNeedsTags',
        HATE_AVOID: 'hateAvoidTags'
      };

      const targetKey = keyMap[pillar];
      const currentList = (prev.ikigai[targetKey] as string[]) || [];
      const exists = currentList.includes(currentTag.label);
      const updatedList = exists
        ? currentList.filter((t) => t !== currentTag.label)
        : [...currentList, currentTag.label];

      return {
        ...prev,
        ikigai: {
          ...prev.ikigai,
          [targetKey]: updatedList
        }
      };
    });
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    soundEngine.playPop();
    const lastAction = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));

    const restoredTag = IKIGAI_TAGS.find((t) => t.id === lastAction.tagId);
    if (!restoredTag) return;

    onUpdateState((prev) => {
      const nextLove = (prev.ikigai.loveTags || []).filter((t) => t !== restoredTag.label);
      const nextGoodAt = (prev.ikigai.goodAtTags || []).filter((t) => t !== restoredTag.label);
      const nextPays = (prev.ikigai.paysTags || []).filter((t) => t !== restoredTag.label);
      const nextWorldNeeds = (prev.ikigai.worldNeedsTags || []).filter((t) => t !== restoredTag.label);
      const nextHate = (prev.ikigai.hateAvoidTags || []).filter((t) => t !== restoredTag.label);

      lastAction.previousPillars.forEach((p) => {
        if (p === 'LOVE') nextLove.push(restoredTag.label);
        if (p === 'GOOD_AT') nextGoodAt.push(restoredTag.label);
        if (p === 'PAID_FOR') nextPays.push(restoredTag.label);
        if (p === 'WORLD_NEEDS') nextWorldNeeds.push(restoredTag.label);
        if (p === 'HATE_AVOID') nextHate.push(restoredTag.label);
      });

      return {
        ...prev,
        ikigai: {
          ...prev.ikigai,
          loveTags: nextLove,
          goodAtTags: nextGoodAt,
          paysTags: nextPays,
          worldNeedsTags: nextWorldNeeds,
          hateAvoidTags: nextHate
        }
      };
    });

    const targetDeckIdx = deckTags.findIndex((t) => t.id === lastAction.tagId);
    if (targetDeckIdx !== -1) {
      setCurrentIndex(targetDeckIdx);
    }
  };

  const handleSkip = () => {
    soundEngine.playPop();
    if (currentIndex < deckTags.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      setCurrentIndex(0);
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['input', 'textarea'].includes((e.target as HTMLElement)?.tagName?.toLowerCase())) return;
      if (e.key === '1') handleAssignToPillar('LOVE');
      if (e.key === '2') handleAssignToPillar('GOOD_AT');
      if (e.key === '3') handleAssignToPillar('PAID_FOR');
      if (e.key === '4') handleAssignToPillar('WORLD_NEEDS');
      if (e.key === '5') handleAssignToPillar('HATE_AVOID');
      if (e.key === ' ' || e.key === 'ArrowRight') {
        e.preventDefault();
        handleSkip();
      }
      if (e.key === 'ArrowLeft' && currentIndex > 0) {
        e.preventDefault();
        setCurrentIndex((i) => i - 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, currentTag, deckTags]);

  if (!currentTag) {
    return (
      <div className="p-8 text-center text-slate-400 font-mono text-xs">
        No cards available for this filter.
      </div>
    );
  }

  const progressPercent = Math.round(((currentIndex + 1) / deckTags.length) * 100);

  return (
    <div className="space-y-6">
      {/* Sorter Controls Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-400" />
            <h3 className="text-sm font-mono font-bold uppercase text-white tracking-wider">
              Interactive Card-Deck Sorting Inventory (190+ Cards)
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Rapidly sort skills, interests, market value & dealbreakers into your Ikigai matrix.
          </p>
        </div>

        {/* Categories & Actions */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1 overflow-x-auto max-w-xs scrollbar-none">
            {allCategories.slice(0, 6).map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  soundEngine.playPop();
                  setFilterCategory(cat);
                  setCurrentIndex(0);
                }}
                className={`px-2.5 py-1 rounded text-[11px] font-mono uppercase transition-all ${
                  filterCategory === cat
                    ? 'bg-indigo-600 text-white font-bold'
                    : 'bg-[#111827] text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <button
            onClick={() => {
              soundEngine.playPop();
              const rand = Math.floor(Math.random() * deckTags.length);
              setCurrentIndex(rand);
            }}
            title="Random Card"
            className="p-1.5 rounded-lg bg-[#111827] border border-slate-800 text-slate-400 hover:text-white"
          >
            <Shuffle className="w-4 h-4" />
          </button>

          {history.length > 0 && (
            <button
              onClick={handleUndo}
              className="flex items-center gap-1 px-2.5 py-1 rounded text-xs font-mono bg-slate-800 text-slate-300 hover:text-white border border-slate-700 uppercase"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Undo</span>
            </button>
          )}
        </div>
      </div>

      {/* Progress Bar & Counter */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs font-mono text-slate-400">
          <span>
            Card <strong className="text-white">{currentIndex + 1}</strong> of{' '}
            <strong className="text-slate-300">{deckTags.length}</strong>
          </span>
          <span className="text-indigo-400">{progressPercent}% complete</span>
        </div>
        <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 via-amber-400 to-rose-500 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* THE INTERACTIVE ACTIVE CARD */}
      <div className="relative w-full max-w-2xl mx-auto">
        <div className="relative rounded-2xl bg-gradient-to-b from-[#1E293B] to-[#0F172A] border-2 border-indigo-500/40 p-6 sm:p-8 shadow-2xl space-y-6 transition-all">
          {/* Card Top Category & Assigned Badges */}
          <div className="flex items-center justify-between">
            <span className="px-3 py-1 rounded-full text-xs font-mono font-bold uppercase bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              {currentTag.category} Domain
            </span>

            {/* Live Pillar Affiliation Badges */}
            <div className="flex items-center gap-1.5 flex-wrap">
              {assignedPillars.map((p) => (
                <span
                  key={p}
                  className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                    p === 'LOVE'
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                      : p === 'GOOD_AT'
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                      : p === 'PAID_FOR'
                      ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                      : p === 'WORLD_NEEDS'
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                      : 'bg-red-500/20 text-red-300 border-red-500/40'
                  }`}
                >
                  ✓ {p.replace('_', ' ')}
                </span>
              ))}
            </div>
          </div>

          {/* Card Keyword Content */}
          <div className="text-center py-6 sm:py-8 space-y-3">
            <span className="text-[11px] font-mono text-slate-500 uppercase tracking-widest block">
              Ikigai Inventory Item
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight font-sans">
              {currentTag.label}
            </h2>
            <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
              How does this capability, interest, or workplace dynamic resonate with your authentic self?
            </p>
          </div>

          {/* Fast Keyboard Shortcut Prompt */}
          <div className="hidden sm:flex items-center justify-center gap-3 text-[11px] font-mono text-slate-500 border-t border-slate-800/80 pt-3">
            <span>Press Keys:</span>
            <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-amber-300">1: Love</span>
            <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-emerald-300">2: Good At</span>
            <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-cyan-300">3: Paid For</span>
            <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-rose-300">4: World Needs</span>
            <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-red-300">5: Avoid</span>
            <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-300">Space: Skip</span>
          </div>

          {/* 5 Primary Sorting Actions */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-2">
            <button
              id="card-assign-love"
              onClick={() => handleAssignToPillar('LOVE')}
              className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all text-center group active:scale-95 ${
                assignedPillars.includes('LOVE')
                  ? 'bg-amber-500/30 border-amber-400 text-amber-300 ring-1 ring-amber-400'
                  : 'bg-[#111827] border-slate-800 hover:border-amber-500/50 text-slate-300 hover:text-white'
              }`}
            >
              <Heart className="w-5 h-5 text-amber-400 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-bold uppercase font-mono">I Love It</span>
              <span className="text-[10px] text-slate-500">[Key 1]</span>
            </button>

            <button
              id="card-assign-goodat"
              onClick={() => handleAssignToPillar('GOOD_AT')}
              className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all text-center group active:scale-95 ${
                assignedPillars.includes('GOOD_AT')
                  ? 'bg-emerald-500/30 border-emerald-400 text-emerald-300 ring-1 ring-emerald-400'
                  : 'bg-[#111827] border-slate-800 hover:border-emerald-500/50 text-slate-300 hover:text-white'
              }`}
            >
              <Award className="w-5 h-5 text-emerald-400 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-bold uppercase font-mono">I Master It</span>
              <span className="text-[10px] text-slate-500">[Key 2]</span>
            </button>

            <button
              id="card-assign-paidfor"
              onClick={() => handleAssignToPillar('PAID_FOR')}
              className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all text-center group active:scale-95 ${
                assignedPillars.includes('PAID_FOR')
                  ? 'bg-cyan-500/30 border-cyan-400 text-cyan-300 ring-1 ring-cyan-400'
                  : 'bg-[#111827] border-slate-800 hover:border-cyan-500/50 text-slate-300 hover:text-white'
              }`}
            >
              <DollarSign className="w-5 h-5 text-cyan-400 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-bold uppercase font-mono">Get Paid</span>
              <span className="text-[10px] text-slate-500">[Key 3]</span>
            </button>

            <button
              id="card-assign-worldneeds"
              onClick={() => handleAssignToPillar('WORLD_NEEDS')}
              className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all text-center group active:scale-95 ${
                assignedPillars.includes('WORLD_NEEDS')
                  ? 'bg-rose-500/30 border-rose-400 text-rose-300 ring-1 ring-rose-400'
                  : 'bg-[#111827] border-slate-800 hover:border-rose-500/50 text-slate-300 hover:text-white'
              }`}
            >
              <Globe className="w-5 h-5 text-rose-400 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-bold uppercase font-mono">World Needs</span>
              <span className="text-[10px] text-slate-500">[Key 4]</span>
            </button>

            <button
              id="card-assign-avoid"
              onClick={() => handleAssignToPillar('HATE_AVOID')}
              className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all text-center group active:scale-95 col-span-2 sm:col-span-1 ${
                assignedPillars.includes('HATE_AVOID')
                  ? 'bg-red-500/30 border-red-400 text-red-300 ring-1 ring-red-400'
                  : 'bg-[#111827] border-slate-800 hover:border-red-500/50 text-slate-300 hover:text-white'
              }`}
            >
              <Ban className="w-5 h-5 text-red-400 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-bold uppercase font-mono">Avoid/Hate</span>
              <span className="text-[10px] text-slate-500">[Key 5]</span>
            </button>
          </div>

          {/* Secondary Options: Multi-Assign & Card Nav */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-800/80">
            <button
              onClick={() => setMultiAssignOpen(!multiAssignOpen)}
              className="text-xs font-mono font-bold uppercase text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{multiAssignOpen ? 'Hide Multi-Assign' : 'Multi-Pillar Assign (Passion / Vocation)'}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  soundEngine.playPop();
                  if (currentIndex > 0) setCurrentIndex((i) => i - 1);
                }}
                disabled={currentIndex === 0}
                className="px-3 py-1.5 rounded-lg bg-[#111827] border border-slate-800 text-slate-400 hover:text-white text-xs font-mono disabled:opacity-30"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={handleSkip}
                className="px-4 py-1.5 rounded-lg bg-[#111827] border border-slate-800 text-slate-300 hover:text-white text-xs font-mono font-bold uppercase flex items-center gap-1.5"
              >
                <span>Skip</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Multi-Assign Checkbox Drawer */}
          {multiAssignOpen && (
            <div className="p-4 rounded-xl bg-[#111827] border border-indigo-500/30 space-y-3 animate-fadeIn">
              <div className="text-xs font-mono font-bold text-slate-300 uppercase">
                Assign to Multiple Pillars Simultaneously
              </div>
              <p className="text-[11px] text-slate-400">
                Some items bridge multiple realms (e.g. your Passion is both Love & Good At; your Vocation is Paid & World Needs).
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                {(['LOVE', 'GOOD_AT', 'PAID_FOR', 'WORLD_NEEDS'] as IkigaiPillar[]).map((p) => {
                  const isChecked = assignedPillars.includes(p);
                  return (
                    <button
                      key={p}
                      onClick={() => handleToggleMultiPillar(p)}
                      className={`p-2 rounded-lg border text-xs font-mono font-bold flex items-center justify-between ${
                        isChecked
                          ? 'bg-indigo-600 text-white border-indigo-400'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      <span>{p.replace('_', ' ')}</span>
                      {isChecked && <Check className="w-3.5 h-3.5" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Switch to Matrix view button */}
      <div className="text-center pt-2">
        <button
          onClick={onSwitchToMatrix}
          className="text-xs font-mono text-slate-400 hover:text-indigo-300 underline underline-offset-4 uppercase"
        >
          Prefer full-matrix grid? Switch to Compass Matrix Explorer →
        </button>
      </div>
    </div>
  );
};
