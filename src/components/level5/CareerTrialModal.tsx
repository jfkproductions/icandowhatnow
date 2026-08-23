import React, { useEffect, useRef, useState } from 'react';
import { CareerRating, CareerTrialScenario, UserGameState } from '../../types';
import { fetchCareerTrials } from '../../services/simsDirector';
import { useSimsSession } from './useSimsSession';

type Phase = 'LIST' | 'BRIEFING' | 'TASK' | 'RATING' | 'DONE';

interface Props {
  state: UserGameState;
  session: ReturnType<typeof useSimsSession>;
  onClose: () => void;
}

interface Opt { label: string; correct: boolean }

// Fisher-Yates over a COPY — scenario objects are never mutated, so a replayed
// trial reshuffles from pristine data and the fallback pack stays intact.
function shuffledCopy(arr: Opt[]): Opt[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const RATING_META: Array<{ value: CareerRating; emoji: string; label: string }> = [
  { value: 'LOVED_IT', emoji: '❤️', label: 'Loved it' },
  { value: 'IT_IS_FINE', emoji: '🙂', label: "It's fine" },
  { value: 'HATED_IT', emoji: '👎', label: 'Hated it' }
];

const ratingMeta = (r: CareerRating) => RATING_META.find((m) => m.value === r)!;

export const CareerTrialModal: React.FC<Props> = ({ state, session, onClose }) => {
  const [phase, setPhase] = useState<Phase>('LIST');
  const [trials, setTrials] = useState<CareerTrialScenario[] | null>(null);
  const [trial, setTrial] = useState<CareerTrialScenario | null>(null);
  const [taskIdx, setTaskIdx] = useState(0);
  const [opts, setOpts] = useState<Opt[]>([]);
  const [picked, setPicked] = useState<number | null>(null); // -1 = timed out
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [correctCount, setCorrectCount] = useState(0);
  const [ratedAs, setRatedAs] = useState<CareerRating | null>(null);
  const startedAtRef = useRef(0);
  const advanceTimer = useRef<number | undefined>(undefined);

  // This fetch runs while the zone modal is open, and the world shell pauses its
  // master clock for ANY open modal (Level5SimsWorld: setPaused(pausedUi || zone
  // !== 'HOME')) — so waiting on the director never burns session time and no
  // extra onPauseRequest wiring is needed.
  useEffect(() => {
    let alive = true;
    fetchCareerTrials(state).then((t) => { if (alive) setTrials(t); });
    return () => { alive = false; window.clearTimeout(advanceTimer.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const enterTask = (idx: number) => {
    if (!trial) return;
    const task = trial.tasks[idx];
    setOpts(shuffledCopy(task.options));
    setPicked(null);
    setSecondsLeft(Math.max(1, Math.round(task.timeLimitSec)));
    setTaskIdx(idx);
  };

  const resolveTask = (idx: number) => {
    if (!trial || picked !== null) return;
    const ok = idx >= 0 && opts[idx]?.correct === true;
    setPicked(idx);
    if (ok) setCorrectCount((c) => c + 1);
    advanceTimer.current = window.setTimeout(() => {
      if (taskIdx + 1 < trial.tasks.length) enterTask(taskIdx + 1);
      else setPhase('RATING');
    }, 1200);
  };

  // Per-task countdown; hitting zero resolves as a miss and auto-advances.
  useEffect(() => {
    if (phase !== 'TASK' || picked !== null || !trial) return;
    if (secondsLeft <= 0) { resolveTask(-1); return; }
    const t = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, picked, secondsLeft, taskIdx, trial]);

  const rate = (r: CareerRating) => {
    if (!trial) return;
    setRatedAs(r);
    session.completeCareer(trial.id, trial.careerTitle, r, Date.now() - startedAtRef.current);
    setPhase('DONE');
  };

  const backToList = () => { setTrial(null); setPhase('LIST'); };

  const triedById = new Map(session.sessionData.careersTried.map((c) => [c.careerId, c]));

  let body: React.ReactNode = null;
  if (phase === 'LIST' && !trials) {
    body = (
      <div className="py-12 text-center">
        <p className="font-mono text-sm text-slate-400 animate-pulse">⏳ Scanning the job board for trials that fit your profile…</p>
      </div>
    );
  } else if (phase === 'LIST' && trials) {
    body = (
      <>
        <h3 className="font-mono text-lg font-black uppercase text-white">💼 Career Plaza</h3>
        <p className="mt-1 text-xs font-mono text-slate-400">Five quick job shifts. Work the tasks, trust your gut, log the verdict.</p>
        <ul className="mt-4 space-y-2">
          {trials.map((t) => {
            const tried = triedById.get(t.id);
            return (
              <li key={t.id}>
                <button
                  className={`w-full text-left rounded-xl border p-4 transition ${tried?.rating ? 'border-emerald-700/70 bg-emerald-950/30' : 'border-slate-700 bg-[#0b1220] hover:border-violet-500'}`}
                  onClick={() => {
                    setTrial(t);
                    setRatedAs(null);
                    setCorrectCount(0);
                    startedAtRef.current = Date.now();
                    session.recordCareer(t.id, t.careerTitle);
                    setPhase('BRIEFING');
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-white">{t.careerTitle}</span>
                    {tried?.rating ? (
                      <span className="shrink-0 px-2 py-0.5 rounded bg-emerald-900/60 border border-emerald-700 text-[10px] font-mono font-bold uppercase text-emerald-300">
                        ✔ {ratingMeta(tried.rating).emoji} {ratingMeta(tried.rating).label}
                      </span>
                    ) : (
                      <span className="shrink-0 px-2 py-0.5 rounded bg-slate-800 border border-slate-600 text-[10px] font-mono uppercase text-slate-300">{t.category}</span>
                    )}
                  </div>
                  <p className="mt-1 text-[11px] font-mono text-emerald-300">{t.salaryRange}</p>
                  {t.marketNote && <p className="mt-1 text-[11px] font-mono text-slate-400">{t.marketNote}</p>}
                </button>
              </li>
            );
          })}
        </ul>
      </>
    );
  } else if (trial && phase === 'BRIEFING') {
    body = (
      <>
        <span className="inline-block px-2 py-0.5 rounded bg-slate-800 border border-slate-600 text-[10px] font-mono uppercase text-violet-300">{trial.category}</span>
        <h3 className="mt-2 font-mono text-xl font-black text-white">{trial.careerTitle}</h3>
        <p className="mt-1 text-xs font-mono text-emerald-300">{trial.salaryRange}</p>
        <p className="mt-3 text-sm text-slate-200 leading-relaxed">{trial.briefing}</p>
        {trial.marketNote && <p className="mt-2 text-xs font-mono italic text-slate-400">{trial.marketNote}</p>}
        <p className="mt-3 text-[11px] font-mono text-slate-500">{trial.tasks.length} timed tasks · instant verdicts · gut-check rating at the end</p>
        <button
          className="mt-5 w-full py-3 rounded-xl font-mono font-black uppercase bg-violet-600 text-white hover:bg-violet-500"
          onClick={() => { enterTask(0); setPhase('TASK'); }}
        >
          ▶ Clock In
        </button>
      </>
    );
  } else if (trial && phase === 'TASK') {
    const task = trial.tasks[taskIdx];
    const low = secondsLeft <= 10;
    body = (
      <>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-400">Task {taskIdx + 1}/{trial.tasks.length} · {trial.careerTitle}</span>
          <span className={`px-2 py-0.5 rounded border text-[11px] font-mono font-bold ${low ? 'bg-rose-950/60 border-rose-700 text-rose-300 animate-pulse' : 'bg-[#0b1220] border-slate-700 text-slate-300'}`}>
            ⏱ {secondsLeft}s
          </span>
        </div>
        <div className="mt-2 h-1 w-full rounded bg-slate-800 overflow-hidden">
          <div className={`h-full ${low ? 'bg-rose-500' : 'bg-emerald-500'}`} style={{ width: `${Math.min(100, (secondsLeft / Math.max(1, task.timeLimitSec)) * 100)}%` }} />
        </div>
        <h4 className="mt-4 font-mono text-base text-white leading-snug">{task.prompt}</h4>
        <div className="mt-4 space-y-2">
          {opts.map((o, i) => {
            const isPicked = picked === i;
            const showRight = picked !== null && o.correct;
            const showWrong = picked !== null && isPicked && !o.correct;
            return (
              <button
                key={`${o.label}-${i}`}
                disabled={picked !== null}
                className={`w-full text-left px-4 py-3 rounded-xl border text-sm font-mono transition ${
                  showRight ? 'border-emerald-500 bg-emerald-900/40 text-emerald-200'
                    : showWrong ? 'border-rose-500 bg-rose-950/40 text-rose-200'
                      : picked !== null ? 'border-slate-800 bg-[#0b1220] text-slate-500 opacity-60'
                        : 'border-slate-700 bg-[#0b1220] text-slate-200 hover:border-violet-500'
                }`}
                onClick={() => resolveTask(i)}
              >
                {showRight ? '✅ ' : showWrong ? '❌ ' : ''}{o.label}
              </button>
            );
          })}
        </div>
        {picked !== null && (
          <p className={`mt-3 text-xs font-mono font-bold ${picked === -1 || !opts[picked]?.correct ? 'text-rose-300' : 'text-emerald-300'}`}>
            {picked === -1 ? "⏰ Time's up — that one goes down as a miss." : opts[picked]?.correct ? 'Nice call.' : 'Not quite.'}
          </p>
        )}
      </>
    );
  } else if (trial && phase === 'RATING') {
    body = (
      <>
        <h3 className="font-mono text-lg font-black uppercase text-white">Shift Complete</h3>
        <p className="mt-2 text-sm font-mono text-emerald-300">{correctCount}/{trial.tasks.length} calls landed.</p>
        <p className="mt-3 text-sm text-slate-200 leading-relaxed">Forget the polished interview answer — how did the actual work feel?</p>
        <div className="mt-4 space-y-2">
          {RATING_META.map((m) => (
            <button
              key={m.value}
              className="w-full px-4 py-3 rounded-xl border border-slate-700 bg-[#0b1220] font-mono font-bold text-white hover:border-amber-500"
              onClick={() => rate(m.value)}
            >
              {m.emoji} {m.label}
            </button>
          ))}
        </div>
      </>
    );
  } else if (trial && phase === 'DONE' && ratedAs) {
    body = (
      <>
        <h3 className="font-mono text-lg font-black uppercase text-emerald-300">Verdict Logged ✔</h3>
        <p className="mt-3 text-sm text-slate-200">
          <span className="font-bold">{trial.careerTitle}</span> marked as <span className="font-mono font-bold text-amber-300">{ratingMeta(ratedAs).emoji} {ratingMeta(ratedAs).label}</span>.
        </p>
        <p className="mt-1 text-xs font-mono text-slate-500">It feeds your reflection later — honesty beats flattery.</p>
        <div className="mt-5 flex gap-2">
          <button
            className="flex-1 py-2.5 rounded-xl font-mono font-bold uppercase bg-slate-800 border border-slate-600 text-white hover:bg-slate-700"
            onClick={backToList}
          >
            ↺ Back to Plaza
          </button>
          <button
            className="flex-1 py-2.5 rounded-xl font-mono font-bold uppercase bg-violet-600 text-white hover:bg-violet-500"
            onClick={onClose}
          >
            Leave Plaza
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
          onClick={onClose}
        >
          ✕ Close
        </button>
        <div className="pr-14">{body}</div>
      </div>
    </div>
  );
};
