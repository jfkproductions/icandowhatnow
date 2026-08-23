import React, { useEffect, useState } from 'react';
import { ConflictScenario, ConflictStyle, UserGameState } from '../../types';
import { fetchConflict } from '../../services/simsDirector';
import { recordEvent } from '../../services/eventRecorder';

type Phase = 'LOADING' | 'SETUP' | 'DIALOGUE' | 'OUTCOME' | 'RESULT';

interface Props {
  state: UserGameState;
  severity: 1 | 2 | 3;
  encounterId: string;
  recordConflict: (encounterId: string, style: ConflictStyle) => void;
  onDone: () => void;
}

// Mode of the chosen styles; ties resolve to the style reached first.
export function dominantStyle(styles: ConflictStyle[]): ConflictStyle | null {
  if (styles.length === 0) return null;
  const counts = new Map<ConflictStyle, number>();
  for (const st of styles) counts.set(st, (counts.get(st) ?? 0) + 1);
  let best: ConflictStyle | null = null;
  for (const [st, n] of counts) if (best === null || n > counts.get(best)!) best = st;
  return best;
}

// Fallback packs ship with empty outcome strings — never render an empty bubble.
function outcomeText(outcome: string, style: ConflictStyle): string {
  const t = outcome.trim();
  return t.length > 0 ? t : `Your ${style.toLowerCase()} approach shapes what happens next.`;
}

export const ConflictDialogueModal: React.FC<Props> = ({ state, severity, encounterId, recordConflict, onDone }) => {
  const [phase, setPhase] = useState<Phase>('LOADING');
  const [scenario, setScenario] = useState<ConflictScenario | null>(null);
  const [nodeIx, setNodeIx] = useState(0);
  const [picked, setPicked] = useState<ConflictStyle[]>([]);
  const [lastChoice, setLastChoice] = useState<{ style: ConflictStyle; outcome: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchConflict(state, severity).then((sc) => {
      if (!cancelled) {
        setScenario(sc);
        setNodeIx(0);
        setPicked([]);
        setLastChoice(null);
        setPhase('SETUP');
      }
    });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [encounterId]);

  const choose = (choiceId: string) => {
    if (!scenario) return;
    const node = scenario.nodes[nodeIx];
    const choice = node.choices.find((c) => c.id === choiceId);
    if (!choice) return;
    setLastChoice({ style: choice.style, outcome: choice.outcome });
    setPicked((p) => [...p, choice.style]);
    recordConflict(encounterId, choice.style);
    recordEvent('LEVEL5_SIMS', 'dialogue_choice', { nodeId: node.id, choiceId: choice.id });
    setPhase('OUTCOME');
  };

  const advance = () => {
    if (!scenario) return;
    if (nodeIx + 1 < scenario.nodes.length) {
      setNodeIx(nodeIx + 1);
      setPhase('DIALOGUE');
    } else {
      setPhase('RESULT');
    }
  };

  const node = scenario?.nodes[nodeIx] ?? null;
  const dominant = dominantStyle(picked);

  let body: React.ReactNode = null;
  if (phase === 'LOADING') {
    body = (
      <div className="flex h-40 items-center justify-center">
        <span className="font-mono text-sm text-slate-400 animate-pulse">Walking over to talk…</span>
      </div>
    );
  } else if (phase === 'SETUP' && scenario) {
    body = (
      <>
        <span className="inline-block px-2 py-0.5 rounded bg-slate-800 border border-slate-600 text-[10px] font-mono uppercase text-violet-300">Severity {'●'.repeat(severity)}{'○'.repeat(3 - severity)}</span>
        <h3 className="mt-2 font-mono text-lg font-black uppercase text-white">{scenario.title}</h3>
        <p className="mt-2 text-sm text-slate-200 leading-relaxed">{scenario.setup}</p>
        <p className="mt-1 text-xs font-mono text-slate-500">You are talking with {scenario.npcName}. Respond as you naturally would.</p>
        <button
          className="mt-4 w-full py-2.5 rounded-xl font-mono font-black uppercase bg-violet-600 text-white hover:bg-violet-500 active:bg-violet-400 transition"
          onClick={() => setPhase('DIALOGUE')}
        >
          ▸ Start the conversation
        </button>
      </>
    );
  } else if ((phase === 'DIALOGUE' || phase === 'OUTCOME') && node) {
    body = (
      <>
        <div className="flex items-center justify-between gap-2">
          <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-600 text-[10px] font-mono uppercase text-violet-300">{scenario!.title}</span>
          <span className="text-[10px] font-mono text-slate-500">Node {nodeIx + 1}/{scenario!.nodes.length}</span>
        </div>
        <div className="mt-3 rounded-xl border border-slate-700 bg-[#0b1220] p-4">
          <p className="text-[10px] font-mono uppercase tracking-widest text-emerald-300">{scenario!.npcName} says</p>
          <p className="mt-1 text-sm text-slate-100 leading-relaxed">{node.prompt}</p>
        </div>
        {phase === 'DIALOGUE' ? (
          <>
            <p className="mt-3 text-[10px] font-mono uppercase tracking-widest text-slate-500">Your response</p>
            <ul className="mt-2 space-y-2">
              {node.choices.map((c) => (
                <li key={c.id}>
                  <button
                    className="w-full text-left rounded-xl border border-slate-700 bg-[#0b1220] p-3 text-sm text-slate-100 leading-snug transition hover:border-violet-500 hover:bg-slate-900"
                    onClick={() => choose(c.id)}
                  >
                    {c.label}
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : lastChoice && (
          <>
            <div className="mt-3 rounded-xl border border-violet-900/60 bg-violet-950/30 p-4">
              <p className="text-[10px] font-mono uppercase tracking-widest text-violet-300">What happened</p>
              <p className="mt-1 text-sm text-slate-100 leading-relaxed">{outcomeText(lastChoice.outcome, lastChoice.style)}</p>
            </div>
            <button
              className="mt-4 w-full py-2.5 rounded-xl font-mono font-bold uppercase bg-slate-800 border border-slate-600 text-white hover:bg-slate-700"
              onClick={advance}
            >
              Continue ▸
            </button>
          </>
        )}
      </>
    );
  } else if (phase === 'RESULT' && scenario && dominant) {
    body = (
      <>
        <h3 className="font-mono text-lg font-black uppercase text-white">Conversation wrapped up</h3>
        <p className="mt-2 text-sm text-slate-200 leading-relaxed">
          In “{scenario.title}”, your instincts leaned one way more than the rest:
        </p>
        <div className="mt-3 flex items-center gap-3 rounded-xl border border-emerald-800/60 bg-emerald-950/30 p-4">
          <span className="text-2xl">🧭</span>
          <div>
            <p className="text-[10px] font-mono uppercase tracking-widest text-emerald-300">Dominant approach</p>
            <p className="font-mono text-lg font-black text-white">{dominant}</p>
          </div>
        </div>
        <p className="mt-3 text-xs font-mono text-slate-500">
          Choices made: {picked.length} · Every choice was logged silently — there is no “winning” style.
        </p>
        <button
          className="mt-4 w-full py-2.5 rounded-xl font-mono font-black uppercase bg-emerald-600 text-white hover:bg-emerald-500"
          onClick={onDone}
        >
          ✔ Done
        </button>
      </>
    );
  }

  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/70 p-4">
      <div className="w-full max-w-xl max-h-[88%] overflow-y-auto rounded-2xl border border-slate-700 bg-[#111827] p-6 shadow-2xl animate-fadeIn relative">
        <button
          className="absolute top-4 right-4 z-10 px-2 py-1 rounded-lg text-[10px] font-mono font-bold uppercase bg-slate-800 border border-slate-600 text-slate-200 hover:bg-slate-700"
          onClick={onDone}
        >
          ✕ Close
        </button>
        <div className="pr-14">{body}</div>
      </div>
    </div>
  );
};
