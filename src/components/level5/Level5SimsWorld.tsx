import React, { useEffect, useState } from 'react';
import { useAtom, useSetAtom } from 'jotai';
import { GameLevel, UserGameState } from '../../types';
import { recordEvent } from '../../services/eventRecorder';
import { evaluateSimsCompletion, HOBBY_ACTIVITIES } from '../../services/simsDirectorContracts';
import { activeZoneAtom, playerPosAtom, SimsZone } from './simsAtoms';
import { CareerTrialModal } from './CareerTrialModal';
import { HobbyActivityModal } from './HobbyActivityModal';
import { SimsExperience } from './SimsExperience';
import { useSimsSession } from './useSimsSession';

// Zone modals land as tasks arrive: ConflictModal, KioskModal
const ZONE_PLACEHOLDER: Record<Exclude<SimsZone, 'HOME' | 'CAREER' | 'HOBBY'>, { title: string; blurb: string }> = {
  COMMUNITY: { title: '🏛 Community Hall', blurb: 'Conflict encounters arrive in the next build.' },
  KIOSK: { title: '📰 News Kiosk', blurb: 'Daily news briefs arrive in the next build.' }
};

interface Level5SimsWorldProps {
  state: UserGameState;
  onUpdateState: (updater: (prev: UserGameState) => UserGameState) => void;
  onSelectLevel: (lvl: GameLevel) => void;
}

function hobbyLabel(id?: string): string {
  if (!id) return '—';
  return HOBBY_ACTIVITIES.find((h) => h.id === id)?.label ?? id;
}

export const Level5SimsWorld: React.FC<Level5SimsWorldProps> = ({ state, onUpdateState, onSelectLevel }) => {
  const [zone, setZone] = useAtom(activeZoneAtom);
  const setPos = useSetAtom(playerPosAtom);
  const s = useSimsSession({ state, onUpdateState });
  const [pausedUi, setPausedUi] = useState(false);
  const completion = evaluateSimsCompletion(s.sessionData);

  useEffect(() => {
    setZone('HOME');
    recordEvent('LEVEL5_SIMS', 'zone_entered', { zone: 'HOME' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Timer pauses whenever any zone modal is open or the player pauses manually
  useEffect(() => {
    s.setPaused(pausedUi || zone !== 'HOME');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pausedUi, zone]);

  const enterZone = (z: SimsZone) => {
    setZone(z);
    recordEvent('LEVEL5_SIMS', 'zone_entered', { zone: z });
  };

  const closeModal = () => {
    setZone('HOME');
    recordEvent('LEVEL5_SIMS', 'zone_entered', { zone: 'HOME' });
  };

  const mm = String(Math.floor(s.remainingSeconds / 60)).padStart(2, '0');
  const ss = String(s.remainingSeconds % 60).padStart(2, '0');

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-6 space-y-4 animate-fadeIn">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-mono font-bold px-3 py-1 rounded bg-[#111827] text-emerald-300 border border-slate-700 uppercase">Level 05: Entering the Real World Again</span>
        <div className="flex items-center gap-2">
          <button
            className="px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase bg-slate-800 border border-slate-700 text-white"
            onClick={() => setPausedUi((p) => !p)}
          >
            {s.paused ? '▶ Resume' : '⏸ Pause'}
          </button>
          <button
            className="px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase bg-rose-600 text-white"
            onClick={() => {
              if (window.confirm('Save & quit? Progress is kept.')) {
                s.endSession('user');
                onSelectLevel('HUB');
              }
            }}
          >
            Quit & Save
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 text-[11px] font-mono">
        <span className="px-3 py-1 rounded bg-[#111827] border border-slate-700 text-white">⏱ {mm}:{ss}</span>
        <span className={`px-3 py-1 rounded border ${completion.careersOk ? 'border-emerald-500 text-emerald-300' : 'border-slate-700 text-slate-400'}`}>
          Careers {s.sessionData.careersTried.length}/5
        </span>
        <span className={`px-3 py-1 rounded border ${completion.hobbyOk ? 'border-emerald-500 text-emerald-300' : 'border-slate-700 text-slate-400'}`}>
          Hobby {hobbyLabel(s.sessionData.hobbyAdopted)}
        </span>
        <span className={`px-3 py-1 rounded border ${completion.conflictsOk ? 'border-emerald-500 text-emerald-300' : 'border-slate-700 text-slate-400'}`}>
          Conflicts {s.sessionData.conflictStyles.filter((c) => c.styles.length > 0).length}/3
        </span>
      </div>

      <div className="relative h-[68vh] rounded-2xl overflow-hidden border border-slate-800">
        <SimsExperience
          onZoneClick={enterZone}
          onWalkTo={(g) => setPos(g)}
        />

        {/* Home goal board */}
        {zone === 'HOME' && (
          <div className="absolute bottom-4 left-4 z-10 w-64 rounded-xl border border-slate-700 bg-[#111827]/90 p-4 shadow-xl pointer-events-none">
            <p className="text-[10px] font-mono font-black uppercase tracking-widest text-violet-300 mb-2">Goals</p>
            <ul className="space-y-1.5 text-[11px] font-mono">
              <li className={completion.careersOk ? 'text-emerald-300' : 'text-slate-300'}>
                {completion.careersOk ? '✔' : '○'} Try 5 careers ({s.sessionData.careersTried.length}/5)
              </li>
              <li className={completion.hobbyOk ? 'text-emerald-300' : 'text-slate-300'}>
                {completion.hobbyOk ? '✔' : '○'} Adopt a hobby ({hobbyLabel(s.sessionData.hobbyAdopted)})
              </li>
              <li className={completion.conflictsOk ? 'text-emerald-300' : 'text-slate-300'}>
                {completion.conflictsOk ? '✔' : '○'} Resolve 3 conflicts ({s.sessionData.conflictStyles.filter((c) => c.styles.length > 0).length}/3)
              </li>
            </ul>
            <p className="mt-2 text-[10px] font-mono text-slate-500">Click the grass to walk · click a station to interact</p>
          </div>
        )}

        {/* Zone modal host — real modals land per task; placeholders cover the rest */}
        {zone === 'CAREER' && <CareerTrialModal state={state} session={s} onClose={closeModal} />}
        {zone === 'HOBBY' && <HobbyActivityModal session={s} onClose={closeModal} />}
        {zone !== 'HOME' && zone !== 'CAREER' && zone !== 'HOBBY' && (() => {
          const ph = ZONE_PLACEHOLDER[zone];
          return (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/70 p-4">
              <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-[#111827] p-6 shadow-2xl">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-mono text-lg font-black uppercase text-white">{ph.title}</h3>
                  <button
                    className="px-2 py-1 rounded-lg text-[10px] font-mono font-bold uppercase bg-slate-800 border border-slate-600 text-slate-200 hover:bg-slate-700"
                    onClick={closeModal}
                  >
                    ✕ Close
                  </button>
                </div>
                <p className="mt-3 text-sm font-mono text-slate-400">{ph.blurb}</p>
              </div>
            </div>
          );
        })()}
      </div>

      {completion.complete && !state.level5Completed && (
        <button
          className="w-full py-3 rounded-xl font-mono font-black uppercase bg-amber-500 text-slate-950"
          onClick={() => {
            s.endSession('completed');
            onSelectLevel('HUB');
          }}
        >
          Finish Level 5 — Real World Survived ✔
        </button>
      )}
    </div>
  );
};
