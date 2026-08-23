import React, { useEffect, useState } from 'react';
import { recordEvent } from '../../services/eventRecorder';
import { HOBBY_ACTIVITIES } from '../../services/simsDirectorContracts';
import { useSimsSession } from './useSimsSession';

type Phase = 'LIST' | 'PLAY' | 'PROMPT';

interface Props {
  session: ReturnType<typeof useSimsSession>;
  onClose: () => void;
}

const SESSION_SECONDS = 60;

const TAP_CTA: Record<string, string> = {
  painting: '🎨 Dab the canvas',
  guitar: '🎸 Strum',
  gardening: '🌱 Tend a plot',
  chess: '♟ Make a move',
  cooking: '🍲 Stir the pot',
  'creative-writing': '✍️ Write a word'
};

const CHORDS = ['G', 'C', 'D', 'Em', 'Am', 'F'];
const MOVES = ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Ba4', 'Nf6', 'O-O', 'Be7'];
const STEPS = ['chop', 'sizzle', 'stir', 'season', 'simmer', 'taste', 'plate'];
const WORDS = ['the', 'morning', 'smelled', 'like', 'rain', 'and', 'old', 'coffee', 'so', 'I', 'kept', 'walking'];

// Cosmetic tap-loop visuals, one per hobby id — flow points are the only score.
function TapScene({ id, taps }: { id: string; taps: number }) {
  switch (id) {
    case 'painting': {
      const blobs = Array.from({ length: Math.min(taps, 24) }, (_, i) => {
        const k = Math.max(0, taps - 24) + i;
        return (
          <span key={k} className="absolute h-5 w-5 rounded-full opacity-80"
            style={{ left: `${(k * 37 + 13) % 84}%`, top: `${(k * 53 + 9) % 68}%`, background: `hsl(${(k * 47) % 360} 72% 55%)` }} />
        );
      });
      return (
        <div className="relative h-32 rounded-xl bg-slate-100 border border-slate-400 overflow-hidden">
          {blobs.length === 0 ? <span className="absolute inset-0 flex items-center justify-center text-[11px] font-mono text-slate-400">A blank canvas — start dabbing</span> : blobs}
        </div>
      );
    }
    case 'guitar':
      return (
        <div className="flex h-32 flex-col items-center justify-center gap-2 rounded-xl bg-[#0b1220] border border-slate-700 overflow-hidden">
          <span className="font-mono text-4xl font-black text-amber-300">{taps === 0 ? '—' : CHORDS[(taps - 1) % CHORDS.length]}</span>
          <span className="flex gap-1">
            {[0, 1, 2, 3, 4, 5].map((s) => (
              <span key={s} className={`h-1 w-14 rounded ${taps > 0 ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600'}`} style={{ animationDelay: `${s * 70}ms` }} />
            ))}
          </span>
        </div>
      );
    case 'gardening':
      return (
        <div className="grid h-32 grid-cols-3 gap-1 rounded-xl bg-[#12241a] border border-emerald-900 p-2 overflow-hidden">
          {Array.from({ length: 9 }, (_, i) => (
            <span key={i} className="flex items-center justify-center rounded bg-black/30 font-mono text-lg">
              {i < taps ? (taps >= 9 ? '🌻' : '🌱') : '·'}
            </span>
          ))}
        </div>
      );
    case 'chess': {
      const recent = Array.from({ length: Math.min(taps, 5) }, (_, i) => MOVES[(taps - 1 - i) % MOVES.length]);
      return (
        <div className="flex h-32 flex-col justify-center gap-2 rounded-xl bg-[#0b1220] border border-slate-700 p-3 overflow-hidden">
          <span className="font-mono text-[10px] uppercase tracking-widest text-slate-500">Move log</span>
          <span className="flex flex-wrap gap-1">
            {recent.length === 0
              ? <span className="font-mono text-[11px] text-slate-600">No moves yet</span>
              : recent.map((m, i) => <span key={i} className="rounded bg-slate-800 border border-slate-600 px-2 py-0.5 font-mono text-[11px] text-white">{m}</span>)}
          </span>
        </div>
      );
    }
    case 'cooking': {
      const step = taps === 0 ? 'prep' : STEPS[(taps - 1) % STEPS.length];
      const heat = Math.min(3, Math.ceil(taps / 15));
      return (
        <div className="flex h-32 flex-col items-center justify-center gap-1 rounded-xl bg-[#1d1408] border border-amber-900 overflow-hidden">
          <span className="text-3xl tracking-widest">{'♨'.repeat(Math.max(1, heat))} 🍲</span>
          <span className="font-mono text-xs uppercase tracking-widest text-amber-300">{step}…</span>
        </div>
      );
    }
    case 'creative-writing': {
      const sentence = Array.from({ length: Math.min(taps, 10) }, (_, i) => WORDS[(taps - 1 - i) % WORDS.length]).reverse().join(' ');
      return (
        <div className="flex h-32 items-start rounded-xl bg-slate-100 border border-slate-400 p-3 overflow-hidden">
          <p className="font-mono text-sm leading-relaxed text-slate-800">
            {sentence || <span className="text-slate-400">A blank page stares back…</span>}
          </p>
          <span className="ml-auto self-end font-mono text-slate-500 animate-pulse">▌</span>
        </div>
      );
    }
    default:
      return (
        <div className="flex h-32 items-center justify-center rounded-xl bg-[#0b1220] border border-slate-700 overflow-hidden">
          <span className="font-mono text-sm text-slate-400">Taps: {taps}</span>
        </div>
      );
  }
}

export const HobbyActivityModal: React.FC<Props> = ({ session, onClose }) => {
  const [phase, setPhase] = useState<Phase>('LIST');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(SESSION_SECONDS);
  const [elapsed, setElapsed] = useState(0);
  const [flow, setFlow] = useState(0);
  const active = HOBBY_ACTIVITIES.find((h) => h.id === activeId) ?? null;
  const adoptedId = session.sessionData.hobbyAdopted;

  const endPlay = () => {
    if (!active) return;
    recordEvent('LEVEL5_SIMS', 'hobby_microsession_ended', { hobbyId: active.id, secondsThisSession: elapsed, flowPoints: flow });
    if (elapsed >= 30) setPhase('PROMPT');
    else { setActiveId(null); setPhase('LIST'); }
  };

  // Micro-session clock. The world's master timer is already paused for any open
  // zone modal (Level5SimsWorld: setPaused(pausedUi || zone !== 'HOME')), so no
  // extra pause wiring is needed here.
  useEffect(() => {
    if (phase !== 'PLAY') return;
    if (secondsLeft <= 0) { endPlay(); return; }
    const t = window.setTimeout(() => {
      setSecondsLeft((s) => s - 1);
      setElapsed((e) => e + 1);
    }, 1000);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, secondsLeft]);

  // Bank 10s of hobby time at every full 10s of play.
  useEffect(() => {
    if (active && elapsed > 0 && elapsed % 10 === 0) session.recordHobbyPlay(active.id, 10);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elapsed]);

  const startPlay = (id: string) => {
    setActiveId(id);
    setSecondsLeft(SESSION_SECONDS);
    setElapsed(0);
    setFlow(0);
    setPhase('PLAY');
  };

  let body: React.ReactNode = null;
  if (phase === 'LIST') {
    body = (
      <>
        <h3 className="font-mono text-lg font-black uppercase text-white">🎨 Hobby Garden</h3>
        <p className="mt-1 text-xs font-mono text-slate-400">Six ways to lose track of time. Try a few — one can become your hobby.</p>
        <ul className="mt-4 space-y-2">
          {HOBBY_ACTIVITIES.map((a) => {
            const secs = session.sessionData.hobbyPlaySeconds[a.id] ?? 0;
            const pct = Math.min(100, secs / 3);
            const mine = adoptedId === a.id;
            return (
              <li key={a.id}>
                <button
                  className={`w-full text-left rounded-xl border p-4 transition ${mine ? 'border-emerald-700/70 bg-emerald-950/30' : 'border-slate-700 bg-[#0b1220] hover:border-violet-500'}`}
                  onClick={() => startPlay(a.id)}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-white">{a.label}</span>
                    {mine ? (
                      <span className="shrink-0 px-2 py-0.5 rounded bg-emerald-900/60 border border-emerald-700 text-[10px] font-mono font-bold uppercase text-emerald-300">★ Your hobby</span>
                    ) : secs > 0 ? (
                      <span className="shrink-0 px-2 py-0.5 rounded bg-slate-800 border border-slate-600 text-[10px] font-mono uppercase text-slate-300">{secs}s logged</span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-[11px] font-mono text-slate-400">{a.description}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-violet-300">Passion</span>
                    <span className="h-1.5 flex-1 rounded bg-slate-800 overflow-hidden">
                      <span className="block h-full rounded bg-gradient-to-r from-violet-500 to-emerald-400" style={{ width: `${pct}%` }} />
                    </span>
                    <span className="w-10 text-right text-[10px] font-mono text-slate-400">{Math.round(pct)}%</span>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </>
    );
  } else if (phase === 'PLAY' && active) {
    const low = secondsLeft <= 10;
    body = (
      <>
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-base font-bold text-white">{active.label}</span>
          <span className={`px-2 py-0.5 rounded border text-[11px] font-mono font-bold ${low ? 'bg-rose-950/60 border-rose-700 text-rose-300 animate-pulse' : 'bg-[#0b1220] border-slate-700 text-slate-300'}`}>
            ⏱ {secondsLeft}s
          </span>
        </div>
        <div className="mt-2 h-1 w-full rounded bg-slate-800 overflow-hidden">
          <div className={`h-full ${low ? 'bg-rose-500' : 'bg-emerald-500'}`} style={{ width: `${(secondsLeft / SESSION_SECONDS) * 100}%` }} />
        </div>
        <p className="mt-2 text-[11px] font-mono text-slate-500">{active.description} Every 10s banks hobby time.</p>
        <div className="mt-3"><TapScene id={active.id} taps={flow} /></div>
        <button
          className="mt-3 w-full py-3 rounded-xl font-mono font-black uppercase bg-violet-600 text-white hover:bg-violet-500 active:bg-violet-400 transition"
          onClick={() => setFlow((f) => f + 1)}
        >
          {TAP_CTA[active.id] ?? '✨ Engage'} · Flow {flow}
        </button>
        <button
          className="mt-2 w-full py-2 rounded-xl font-mono font-bold uppercase text-xs bg-slate-800 border border-slate-600 text-slate-200 hover:bg-slate-700"
          onClick={endPlay}
        >
          ■ End early
        </button>
      </>
    );
  } else if (phase === 'PROMPT' && active) {
    body = (
      <>
        <span className="inline-block px-2 py-0.5 rounded bg-slate-800 border border-slate-600 text-[10px] font-mono uppercase text-violet-300">{active.label}</span>
        <h3 className="mt-2 font-mono text-lg font-black uppercase text-white">Make this your hobby?</h3>
        <p className="mt-2 text-sm text-slate-200 leading-relaxed">
          You spent <span className="font-mono font-bold text-emerald-300">{elapsed}s</span> here and earned <span className="font-mono font-bold text-emerald-300">{flow}</span> flow points.
        </p>
        <p className="mt-1 text-xs font-mono text-slate-500">
          One active hobby at a time{adoptedId ? ` — adopting replaces “${HOBBY_ACTIVITIES.find((h) => h.id === adoptedId)?.label ?? adoptedId}”` : ''}.
        </p>
        <div className="mt-4 flex gap-2">
          <button
            className="flex-1 py-2.5 rounded-xl font-mono font-bold uppercase bg-slate-800 border border-slate-600 text-white hover:bg-slate-700"
            onClick={() => { setActiveId(null); setPhase('LIST'); }}
          >
            Not yet
          </button>
          <button
            className="flex-1 py-2.5 rounded-xl font-mono font-bold uppercase bg-emerald-600 text-white hover:bg-emerald-500"
            onClick={() => { session.adoptHobby(active.id); setActiveId(null); setPhase('LIST'); }}
          >
            ★ Adopt it
          </button>
        </div>
      </>
    );
  }

  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/70 p-4">
      <div className="w-full max-w-2xl max-h-[88%] overflow-y-auto rounded-2xl border border-slate-700 bg-[#111827] p-6 shadow-2xl animate-fadeIn relative">
        <button
          className="absolute top-4 right-4 z-10 px-2 py-1 rounded-lg text-[10px] font-mono font-bold uppercase bg-slate-800 border border-slate-600 text-slate-200 hover:bg-slate-700"
          onClick={phase === 'PLAY' && active ? endPlay : onClose}
        >
          ✕ Close
        </button>
        <div className="pr-14">{body}</div>
      </div>
    </div>
  );
};
