import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { GameLevel, UserGameState, WorldNeedsCard } from '../../types';
import { recordEvent } from '../../services/eventRecorder';
import { fetchWorldNeedsCards } from '../../services/simsDirector';
import { scoreWorldAllocation } from '../../services/simsDirectorContracts';

const TOTAL_HOURS = 20;
const MAX_PER_CARD = 8;
const MIN_HOURS_TO_FINISH = 12;

interface Level6WorldNeedsProps {
  state: UserGameState;
  onUpdateState: (updater: (prev: UserGameState) => UserGameState) => void;
  onSelectLevel: (lvl: GameLevel) => void;
}

const norm = (s: string) => s.toLowerCase().trim();

function dealbreakerClash(card: WorldNeedsCard, hateTags: string[]): string[] {
  return card.alignedTags.filter((t) => hateTags.map(norm).includes(norm(t)));
}

export const Level6WorldNeeds: React.FC<Level6WorldNeedsProps> = ({ state, onUpdateState, onSelectLevel }) => {
  const [cards, setCards] = useState<WorldNeedsCard[] | null>(null);
  const [hours, setHours] = useState<Record<string, number>>({});
  const [rejectedIds, setRejectedIds] = useState<string[]>([]);

  useEffect(() => {
    let alive = true;
    recordEvent('LEVEL6_WORLD', 'zone_entered');
    fetchWorldNeedsCards(state).then((fetched) => {
      if (alive) setCards(fetched);
    });
    return () => {
      alive = false;
    };
  }, []);

  const worldNeedsTags = state.ikigai.worldNeedsTags || [];
  const hateAvoidTags = state.ikigai.hateAvoidTags || [];

  const totalAllocated = Object.values(hours).reduce((a, b) => a + b, 0);
  const remainingHours = TOTAL_HOURS - totalAllocated;
  const allocation = cards
    ? scoreWorldAllocation(cards, hours, rejectedIds, worldNeedsTags, hateAvoidTags)
    : { alignedHours: 0, rejectedDealbreakers: 0, worldNeedsBoost: [] as string[] };
  const canFinish = totalAllocated >= MIN_HOURS_TO_FINISH;

  const adjustHours = (card: WorldNeedsCard, delta: number) => {
    const current = hours[card.id] || 0;
    const next = Math.max(0, Math.min(MAX_PER_CARD, current + delta));
    if (delta > 0 && remainingHours <= 0) return;
    if (next === current) return;
    setHours((prev) => ({ ...prev, [card.id]: next }));
    recordEvent('LEVEL6_WORLD', 'hour_allocated', { cardId: card.id, cause: card.causeTitle, hours: next });
  };

  const toggleReject = (card: WorldNeedsCard) => {
    const isRejected = rejectedIds.includes(card.id);
    if (isRejected) {
      setRejectedIds((prev) => prev.filter((id) => id !== card.id));
      recordEvent('LEVEL6_WORLD', 'card_unrejected', { cardId: card.id, cause: card.causeTitle });
      return;
    }
    setRejectedIds((prev) => [...prev, card.id]);
    if ((hours[card.id] || 0) > 0) {
      setHours((prev) => ({ ...prev, [card.id]: 0 }));
    }
    const clash = dealbreakerClash(card, hateAvoidTags);
    recordEvent('LEVEL6_WORLD', 'card_rejected', { cardId: card.id, cause: card.causeTitle, clashedTags: clash });
  };

  const finish = () => {
    if (!cards || !canFinish) return;
    const worldData = {
      allocatedHours: hours,
      rejectedIds,
      completedAt: new Date().toISOString()
    };
    recordEvent('LEVEL6_WORLD', 'allocation_summary', {
      allocatedTotal: totalAllocated,
      budget: TOTAL_HOURS,
      alignedHours: allocation.alignedHours,
      rejectedDealbreakers: allocation.rejectedDealbreakers,
      worldNeedsBoost: allocation.worldNeedsBoost,
      rejectedIds
    });
    recordEvent('LEVEL6_WORLD', 'level_completed');
    onUpdateState((prev) => ({
      ...prev,
      level6WorldData: worldData,
      level6Completed: true
    }));
    confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
    onSelectLevel('HUB');
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-6 space-y-4 animate-fadeIn">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-mono font-bold px-3 py-1 rounded bg-[#111827] text-sky-300 border border-slate-700 uppercase">Level 06: The World Needs You</span>
        <button
          className="px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase bg-slate-800 border border-slate-700 text-white"
          onClick={() => onSelectLevel('HUB')}
        >
          Back to Hub
        </button>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#111827] p-4">
        <p className="font-mono text-sm font-black uppercase tracking-wide text-white">Allocate 20 Impact Hours</p>
        <p className="mt-1 text-xs font-mono text-slate-400">
          Six causes need hands. Give each between 0 and 8 hours — commit at least 12 hours total. If a cause is simply not your fight, reject it; the machine will tell you when it collides with your dealbreakers.
        </p>
      </div>

      {!cards ? (
        <div className="flex h-64 items-center justify-center gap-3 rounded-xl border border-slate-800 bg-[#111827]" role="status" aria-live="polite">
          <span className="h-6 w-6 animate-spin rounded-full border-2 border-sky-400 border-t-transparent" aria-hidden="true"></span>
          <span className="font-mono text-sm text-slate-300">Scanning the world for causes that need you…</span>
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {cards.map((card) => {
              const isRejected = rejectedIds.includes(card.id);
              const clash = dealbreakerClash(card, hateAvoidTags);
              const h = hours[card.id] || 0;
              return (
                <div
                  key={card.id}
                  className={`flex flex-col rounded-xl border p-4 transition ${
                    isRejected ? 'border-rose-900/60 bg-rose-950/20 opacity-80' : 'border-slate-700 bg-[#0b1220]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className={`font-mono text-base font-black uppercase leading-tight ${isRejected ? 'text-rose-200 line-through' : 'text-white'}`}>
                      {card.causeTitle}
                    </h3>
                    <button
                      className={`shrink-0 px-2 py-1 rounded-lg border text-[10px] font-mono font-bold uppercase transition ${
                        isRejected
                          ? 'border-emerald-600 bg-emerald-900/40 text-emerald-300'
                          : 'border-slate-600 bg-slate-800 text-slate-300 hover:border-rose-500 hover:text-rose-300'
                      }`}
                      onClick={() => toggleReject(card)}
                    >
                      {isRejected ? 'Un-reject' : 'Not my fight'}
                    </button>
                  </div>

                  <p className="mt-2 flex-1 text-xs font-mono leading-relaxed text-slate-400">{card.summary}</p>
                  {card.sourceHeadline && (
                    <p className="mt-2 text-[10px] font-mono italic text-slate-500">📰 {card.sourceHeadline}</p>
                  )}

                  {isRejected && clash.length > 0 && (
                    <p className="mt-2 rounded-lg border border-rose-800/70 bg-rose-950/40 px-3 py-2 text-[11px] font-mono text-rose-200">
                      ⚠ Clashes with your dealbreakers ({clash.join(', ')}). Walking away here says something real about you.
                    </p>
                  )}
                  {isRejected && clash.length === 0 && (
                    <p className="mt-2 rounded-lg border border-slate-700 bg-[#111827] px-3 py-2 text-[11px] font-mono text-slate-400">
                      Marked as not your fight. No judgment logged.
                    </p>
                  )}
                  {!isRejected && clash.length > 0 && (
                    <p className="mt-2 text-[10px] font-mono text-amber-300/90">
                      Heads-up: this touches your dealbreakers ({clash.join(', ')}).
                    </p>
                  )}

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        aria-label={`Remove hour from ${card.causeTitle}`}
                        disabled={h <= 0}
                        className="h-8 w-8 rounded-lg border border-slate-600 bg-slate-800 font-mono text-lg font-black text-white disabled:opacity-30"
                        onClick={() => adjustHours(card, -1)}
                      >
                        −
                      </button>
                      <span className={`w-16 text-center font-mono text-lg font-black ${h > 0 ? 'text-sky-300' : 'text-slate-500'}`}>
                        {h}h
                      </span>
                      <button
                        aria-label={`Add hour to ${card.causeTitle}`}
                        disabled={h >= MAX_PER_CARD || remainingHours <= 0}
                        className="h-8 w-8 rounded-lg border border-sky-600 bg-sky-900/40 font-mono text-lg font-black text-sky-200 disabled:opacity-30"
                        onClick={() => adjustHours(card, 1)}
                      >
                        +
                      </button>
                    </div>
                    <div className="flex flex-wrap justify-end gap-1">
                      {card.alignedTags.slice(0, 4).map((tag) => (
                        <span key={tag} className="rounded bg-[#111827] border border-slate-700 px-1.5 py-0.5 text-[9px] font-mono uppercase text-slate-300">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="sticky bottom-4 z-10 rounded-xl border border-sky-900/70 bg-[#111827]/95 p-4 shadow-2xl backdrop-blur">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-xs">
              <span className={remainingHours === 0 ? 'text-emerald-300' : 'text-white'}>
                ⏱ Remaining: <strong>{remainingHours}</strong>/{TOTAL_HOURS}h
              </span>
              <span className="text-white">
                Allocated: <strong className={canFinish ? 'text-emerald-300' : 'text-amber-300'}>{totalAllocated}</strong>h (min {MIN_HOURS_TO_FINISH})
              </span>
              <span className="text-sky-300">
                Aligned impact: <strong>{allocation.alignedHours}</strong>h
              </span>
              <span className="text-slate-400">
                Dealbreaker rejections: <strong className={allocation.rejectedDealbreakers > 0 ? 'text-rose-300' : ''}>{allocation.rejectedDealbreakers}</strong>
              </span>
            </div>
            <div className="mt-2 truncate font-mono text-[11px] text-slate-400">
              Boosting: {allocation.worldNeedsBoost.length > 0 ? allocation.worldNeedsBoost.join(' · ') : '— nothing yet'}
            </div>
            <button
              className={`mt-3 w-full py-3 rounded-xl font-mono font-black uppercase transition ${
                canFinish ? 'bg-sky-400 text-slate-950 hover:bg-sky-300' : 'cursor-not-allowed bg-slate-800 text-slate-500'
              }`}
              disabled={!canFinish}
              onClick={finish}
            >
              {canFinish ? `Commit ${totalAllocated} Hours — Make It Real ✔` : `Allocate ${MIN_HOURS_TO_FINISH - totalAllocated} more hour${MIN_HOURS_TO_FINISH - totalAllocated === 1 ? '' : 's'} to commit`}
            </button>
          </div>
        </>
      )}
    </div>
  );
};
