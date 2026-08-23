import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { GameLevel, IkigaiPillar, Level7ReforgeData, ReforgePillarVerdict, UserGameState } from '../../types';
import { recordEvent } from '../../services/eventRecorder';
import { fetchReforgeAudit } from '../../services/simsDirector';

interface Level7ReforgeProps {
  state: UserGameState;
  onUpdateState: (updater: (prev: UserGameState) => UserGameState) => void;
  onSelectLevel: (lvl: GameLevel) => void;
}

const VERDICT_STYLES: Record<ReforgePillarVerdict['verdict'], { label: string; badge: string; bar: string }> = {
  CONFIRMED: { label: 'Confirmed', badge: 'border-emerald-500/50 bg-emerald-500/10 text-emerald-300', bar: 'bg-emerald-500' },
  ADJUSTED: { label: 'Adjust', badge: 'border-amber-500/50 bg-amber-500/10 text-amber-300', bar: 'bg-amber-500' },
  CHALLENGED: { label: 'Challenge', badge: 'border-rose-500/50 bg-rose-500/10 text-rose-300', bar: 'bg-rose-500' }
};

const PILLAR_LABELS: Record<IkigaiPillar, string> = {
  LOVE: 'What You Love',
  GOOD_AT: 'What You\'re Good At',
  PAID_FOR: 'What Pays',
  WORLD_NEEDS: 'What the World Needs',
  HATE_AVOID: 'Dealbreakers'
};

export const Level7Reforge: React.FC<Level7ReforgeProps> = ({ state, onUpdateState, onSelectLevel }) => {
  const [verdicts, setVerdicts] = useState<ReforgePillarVerdict[] | null>(null);
  const [accepted, setAccepted] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let alive = true;
    recordEvent('LEVEL7_REFORGE', 'zone_entered');
    fetchReforgeAudit(state).then((result) => {
      if (!alive) return;
      setVerdicts(result);
    });
    return () => {
      alive = false;
    };
  }, []);

  const l5 = state.level5SimsData;
  const loveConfirmed = (l5?.careersTried ?? []).filter((c) => c.rating === 'LOVED_IT').map((c) => c.title);
  const dontLove = (l5?.careersTried ?? []).filter((c) => c.rating === 'IT_IS_FINE').map((c) => c.title);
  const hate = (l5?.careersTried ?? []).filter((c) => c.rating === 'HATED_IT').map((c) => c.title);

  const acceptCount = Object.values(accepted).filter(Boolean).length;

  const toggleAccept = (pillar: string) => {
    setAccepted((prev) => ({ ...prev, [pillar]: !prev[pillar] }));
    recordEvent('LEVEL7_REFORGE', accepted[pillar] ? 'verdict_unaccepted' : 'verdict_accepted', { pillar });
  };

  const finish = () => {
    if (!verdicts) return;
    const confirmedCount = verdicts.filter((v) => v.verdict === 'CONFIRMED').length;
    const adjustedCount = verdicts.filter((v) => v.verdict === 'ADJUSTED').length;
    const ikigaiNexusScore = Math.round(100 * (confirmedCount * 1 + adjustedCount * 0.5) / verdicts.length);

    onUpdateState((prev) => {
      const nextIkigai = { ...prev.ikigai };
      for (const v of verdicts) {
        if (!accepted[v.pillar]) continue;
        const additions = v.suggestedTags.filter((t) => !nextIkigai[pillarKey(v.pillar)].includes(t));
        if (additions.length > 0) nextIkigai[pillarKey(v.pillar)] = [...nextIkigai[pillarKey(v.pillar)], ...additions];
      }
      const reforgeData: Level7ReforgeData = {
        verdicts,
        loveConfirmed,
        dontLove,
        hate,
        ikigaiNexusScore,
        completedAt: new Date().toISOString()
      };
      return {
        ...prev,
        ikigai: nextIkigai,
        level7ReforgeData: reforgeData,
        level7Completed: true
      };
    });

    recordEvent('LEVEL7_REFORGE', 'reforge_finished', { ikigaiNexusScore, accepts: acceptCount });
    try {
      confetti({ particleCount: 120, spread: 90, origin: { y: 0.6 } });
    } catch { /* noop */ }
    onSelectLevel('HUB');
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-8 space-y-6 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          onClick={() => onSelectLevel('HUB')}
          className="flex items-center gap-2 text-xs font-mono font-bold uppercase text-slate-400 hover:text-white transition-colors"
        >
          ← Back to Hub
        </button>
        <span className="text-xs font-mono font-bold px-3 py-1 rounded bg-[#111827] text-violet-300 border border-slate-700 uppercase">
          Level 07: Ikigai Re-Forge
        </span>
      </div>

      <div className="rounded-2xl bg-[#1E293B] border border-slate-800 p-6 shadow-xl">
        <h2 className="text-lg font-black uppercase font-mono text-white">The Council Re-Examines Your Evidence</h2>
        <p className="mt-2 text-xs text-slate-400 max-w-2xl">
          Every career you tried, hobby you played, conflict you resolved and cause you funded is now evidence.
          The AI council re-tests each ikigai pillar against it. Accept adjustments you agree with — your profile updates.
        </p>
        {loveConfirmed.length > 0 && (
          <p className="mt-3 text-[11px] font-mono text-emerald-300">
            Evidence highlights — Loved: {loveConfirmed.join(', ') || '—'} · Hated: {hate.join(', ') || '—'} · Hobby: {state.level5SimsData?.hobbyAdopted ?? '—'}
          </p>
        )}
      </div>

      {!verdicts ? (
        <div className="rounded-2xl bg-[#1E293B] border border-slate-800 p-12 text-center" role="status" aria-label="Auditing">
          <p className="font-mono text-sm text-slate-400 animate-pulse">⚖️ The council is weighing your evidence…</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {verdicts.map((v) => (
              <div key={v.pillar} className="rounded-2xl bg-[#1E293B] border border-slate-800 p-5 flex flex-col gap-3 shadow-lg">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-black uppercase font-mono text-white">{PILLAR_LABELS[v.pillar]}</h3>
                  <span className={`px-2 py-0.5 rounded border text-[10px] font-mono font-black uppercase ${VERDICT_STYLES[v.verdict].badge}`}>
                    {VERDICT_STYLES[v.verdict].label}
                  </span>
                </div>

                <div>
                  <div className="flex justify-between text-[10px] font-mono uppercase text-slate-400 mb-1">
                    <span>Confidence</span>
                    <span className="text-white">{Math.round(v.confidence * 100)}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div className={`h-full ${VERDICT_STYLES[v.verdict].bar}`} style={{ width: `${Math.round(v.confidence * 100)}%` }} />
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">{v.reasoning || 'No reasoning provided.'}</p>

                {v.suggestedTags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {v.suggestedTags.map((t) => (
                      <span key={t} className="px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-[10px] font-mono font-bold">
                        + {t}
                      </span>
                    ))}
                  </div>
                )}

                <button
                  onClick={() => toggleAccept(v.pillar)}
                  className={`mt-auto w-full py-2 rounded-xl text-xs font-mono font-black uppercase transition-all active:scale-95 ${
                    accepted[v.pillar]
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-slate-800 border border-slate-600 text-slate-200 hover:border-emerald-500 hover:text-emerald-300'
                  }`}
                >
                  {accepted[v.pillar] ? '✔ Accepted' : 'Accept Verdict'}
                </button>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-[#1E293B] border border-slate-800 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs font-mono text-slate-400">
              {acceptCount} of {verdicts.length} verdicts accepted{acceptCount === 0 ? ' — accepting is optional but recommended' : ''}
            </p>
            <button
              onClick={finish}
              className="w-full sm:w-auto px-6 py-3 rounded-xl text-xs font-mono font-black uppercase bg-violet-600 hover:bg-violet-500 text-white shadow-lg transition-all active:scale-95"
            >
              Complete the Re-Forge → Synthesis Data Ready
            </button>
          </div>
        </>
      )}
    </div>
  );
};

function pillarKey(pillar: IkigaiPillar): 'loveTags' | 'goodAtTags' | 'paysTags' | 'worldNeedsTags' | 'hateAvoidTags' {
  switch (pillar) {
    case 'LOVE': return 'loveTags';
    case 'GOOD_AT': return 'goodAtTags';
    case 'PAID_FOR': return 'paysTags';
    case 'WORLD_NEEDS': return 'worldNeedsTags';
    case 'HATE_AVOID': return 'hateAvoidTags';
  }
}
