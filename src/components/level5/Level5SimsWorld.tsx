import React, { useEffect, useState } from 'react';
import { useAtom, useSetAtom } from 'jotai';
import { ConflictStyle, GameLevel, UserGameState } from '../../types';
import { recordEvent } from '../../services/eventRecorder';
import { evaluateSimsCompletion, HOBBY_ACTIVITIES } from '../../services/simsDirectorContracts';
import { activeZoneAtom, playerPosAtom, SimsZone } from './simsAtoms';
import { CareerTrialModal } from './CareerTrialModal';
import { ConflictDialogueModal, dominantStyle } from './ConflictDialogueModal';
import { HobbyActivityModal } from './HobbyActivityModal';
import { NewsKioskFeed } from './NewsKioskFeed';
import { SimsExperience } from './SimsExperience';
import { useSimsSession } from './useSimsSession';

interface EncounterSlot {
  severity: 1 | 2 | 3;
  encounterId: string;
  label: string;
}

const ENCOUNTER_SLOTS: EncounterSlot[] = [
  { severity: 1, encounterId: 'community-conflict-1', label: 'A small friction' },
  { severity: 2, encounterId: 'community-conflict-2', label: 'A real grievance' },
  { severity: 3, encounterId: 'community-conflict-3', label: 'A heavy ask' }
];

function slotStyles(sessionData: ReturnType<typeof useSimsSession>['sessionData'], encounterId: string): ConflictStyle[] {
  return sessionData.conflictStyles.find((c) => c.encounterId === encounterId)?.styles ?? [];
}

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
  const [activeEncounter, setActiveEncounter] = useState<EncounterSlot | null>(null);
  const completion = evaluateSimsCompletion(s.sessionData);
  const timeUp = s.remainingSeconds === 0;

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
        {zone === 'COMMUNITY' && !activeEncounter && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/70 p-4">
            <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-[#111827] p-6 shadow-2xl animate-fadeIn relative">
              <button
                className="absolute top-4 right-4 z-10 px-2 py-1 rounded-lg text-[10px] font-mono font-bold uppercase bg-slate-800 border border-slate-600 text-slate-200 hover:bg-slate-700"
                onClick={closeModal}
              >
                ✕ Close
              </button>
              <div className="pr-14">
                <h3 className="font-mono text-lg font-black uppercase text-white">🏛 Community Hall</h3>
                <p className="mt-1 text-xs font-mono text-slate-400">Three conversations are waiting, each thornier than the last. There is no winning style — just how you show up.</p>
                <ul className="mt-4 space-y-2">
                  {ENCOUNTER_SLOTS.map((slot) => {
                    const done = slotStyles(s.sessionData, slot.encounterId).length > 0;
                    const dom = dominantStyle(slotStyles(s.sessionData, slot.encounterId));
                    return (
                      <li key={slot.encounterId}>
                        <button
                          disabled={done}
                          className={`w-full text-left rounded-xl border p-4 transition ${done ? 'border-emerald-800/60 bg-emerald-950/20 opacity-80' : 'border-slate-700 bg-[#0b1220] hover:border-violet-500'}`}
                          onClick={() => setActiveEncounter(slot)}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono font-bold text-white">{slot.label}</span>
                            {done && dom ? (
                              <span className="shrink-0 px-2 py-0.5 rounded bg-emerald-900/60 border border-emerald-700 text-[10px] font-mono font-bold uppercase text-emerald-300">{dom}</span>
                            ) : (
                              <span className="shrink-0 text-[10px] font-mono tracking-widest text-violet-300">{'●'.repeat(slot.severity)}{'○'.repeat(3 - slot.severity)}</span>
                            )}
                          </div>
                          <p className="mt-1 text-[11px] font-mono text-slate-500">
                            {done ? 'Already handled — your approach was logged.' : `Severity ${slot.severity}/3 · one conversation`}
                          </p>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </div>
        )}
        {zone === 'COMMUNITY' && activeEncounter && (
          <ConflictDialogueModal
            state={state}
            severity={activeEncounter.severity}
            encounterId={activeEncounter.encounterId}
            recordConflict={s.recordConflict}
            onDone={() => setActiveEncounter(null)}
          />
        )}
        {zone === 'KIOSK' && <NewsKioskFeed state={state} session={s} onClose={closeModal} />}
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

      {timeUp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-[#111827] p-6 shadow-2xl animate-fadeIn text-center">
            <h2 className="font-mono text-2xl font-black uppercase text-white">⏰ Time&apos;s up!</h2>
            <ul className="mt-4 space-y-1.5 text-[11px] font-mono text-left">
              <li className="text-slate-300">Careers tried: {s.sessionData.careersTried.length}/5</li>
              <li className="text-slate-300">Hobby adopted: {s.sessionData.hobbyAdopted ?? 'none'}</li>
              <li className="text-slate-300">Conflicts resolved: {s.sessionData.conflictStyles.length}/3</li>
              <li className="text-slate-300">Time in world: {Math.floor(s.elapsedSeconds / 60)} min</li>
            </ul>
            <button
              className="mt-6 w-full py-3 rounded-xl font-mono font-black uppercase bg-amber-500 text-slate-950"
              onClick={() => onSelectLevel('HUB')}
            >
              Save &amp; Return to Hub
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
