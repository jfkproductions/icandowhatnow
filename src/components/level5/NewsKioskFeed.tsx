import React, { useEffect, useState } from 'react';
import { KioskBrief, NewsItem, UserGameState } from '../../types';
import { fetchKioskBrief } from '../../services/simsDirector';
import { useSimsSession } from './useSimsSession';

const MAX_REFRESHES = 2;

interface Props {
  state: UserGameState;
  session: ReturnType<typeof useSimsSession>;
  onClose: () => void;
}

function ReactionRow({
  item,
  labels,
  reacted,
  onReact
}: {
  item: NewsItem;
  labels: [string, string];
  reacted: boolean;
  onReact: (itemId: string, stance: 'WOULD_TAKE' | 'NOT_FOR_ME', headline: string) => void;
}) {
  if (reacted) {
    return (
      <p className="mt-3 text-[10px] font-mono font-bold uppercase tracking-wide text-emerald-300">
        ✔ Reaction logged
      </p>
    );
  }
  return (
    <div className="mt-3 flex gap-2">
      <button
        className="flex-1 px-2 py-1.5 rounded-lg text-[11px] font-mono font-bold border border-emerald-700/60 bg-emerald-950/30 text-emerald-300 hover:border-emerald-500"
        onClick={() => onReact(item.id, 'WOULD_TAKE', item.headline)}
      >
        {labels[0]}
      </button>
      <button
        className="flex-1 px-2 py-1.5 rounded-lg text-[11px] font-mono font-bold border border-slate-700 bg-[#0b1220] text-slate-300 hover:border-rose-500"
        onClick={() => onReact(item.id, 'NOT_FOR_ME', item.headline)}
      >
        {labels[1]}
      </button>
    </div>
  );
}

export const NewsKioskFeed: React.FC<Props> = ({ state, session, onClose }) => {
  const [brief, setBrief] = useState<KioskBrief | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshesUsed, setRefreshesUsed] = useState(0);

  // Fetch once per session; the shell pauses its master clock while any zone
  // modal is open (Level5SimsWorld: setPaused(pausedUi || zone !== 'HOME')),
  // so waiting on the director never burns session time.
  useEffect(() => {
    let alive = true;
    fetchKioskBrief(state).then((b) => { if (alive) setBrief(b); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const refresh = () => {
    if (refreshing || refreshesUsed >= MAX_REFRESHES) return;
    setRefreshing(true);
    fetchKioskBrief(state)
      .then((b) => {
        setBrief(b);
        setRefreshesUsed((n) => n + 1);
      })
      .finally(() => setRefreshing(false));
  };

  const reactedIds = new Set(session.sessionData.newsReactions.map((r) => r.itemId));

  let body: React.ReactNode;
  if (!brief) {
    body = (
      <div className="py-12 text-center" role="status" aria-label="Loading news brief">
        <p className="font-mono text-sm text-slate-400 animate-pulse">⏳ Printing today's edition for your profile…</p>
      </div>
    );
  } else {
    const refreshLeft = MAX_REFRESHES - refreshesUsed;
    body = (
      <>
        <div className="flex items-start gap-3 pr-14">
          <h3 className="font-mono text-lg font-black uppercase text-white">📰 News Kiosk</h3>
          {brief.isOffline && (
            <span className="shrink-0 px-2 py-0.5 rounded bg-slate-800 border border-slate-600 text-[10px] font-mono font-bold uppercase text-amber-300">
              📴 Offline edition
            </span>
          )}
          <button
            className="absolute top-4 right-4 z-10 px-2 py-1 rounded-lg text-[10px] font-mono font-bold uppercase bg-slate-800 border border-slate-600 text-slate-200 hover:bg-slate-700"
            onClick={onClose}
          >
            ✕ Close
          </button>
        </div>
        <p className="mt-1 text-xs font-mono text-slate-400">
          Today's brief · matched to your profile{brief.isOffline ? '' : ` · ${new Date(brief.generatedAt).toLocaleTimeString()}`}
        </p>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <section>
            <p className="text-[10px] font-mono font-black uppercase tracking-widest text-cyan-300 mb-2">Headlines</p>
            <ul className="space-y-2">
              {brief.headlines.map((item) => (
                <li key={item.id} className="rounded-xl border border-slate-700 bg-[#0b1220] p-3">
                  <p className="text-xs font-mono font-bold text-white leading-snug">{item.headline}</p>
                  <p className="mt-1 text-[10px] font-mono text-slate-500">
                    — {item.source}{item.hotJob ? ` · ties to ${item.hotJob}` : ''}
                  </p>
                  <ReactionRow
                    item={item}
                    labels={['Care about this 👍', 'Skip 👎']}
                    reacted={reactedIds.has(item.id)}
                    onReact={session.recordNewsReaction}
                  />
                </li>
              ))}
            </ul>
          </section>

          <section>
            <p className="text-[10px] font-mono font-black uppercase tracking-widest text-amber-300 mb-2">Hot Jobs</p>
            <ul className="space-y-2">
              {brief.hotJobs.map((item) => (
                <li key={item.id} className="rounded-xl border border-slate-700 bg-[#0b1220] p-3">
                  <p className="text-xs font-mono font-bold text-white leading-snug">{item.headline}</p>
                  <p className="mt-1 text-[10px] font-mono text-slate-500">— {item.source}</p>
                  <ReactionRow
                    item={item}
                    labels={['Would take this job 👍', 'Not for me 👎']}
                    reacted={reactedIds.has(item.id)}
                    onReact={session.recordNewsReaction}
                  />
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <p className="text-[10px] font-mono text-slate-500">
            {refreshLeft > 0 ? `${refreshLeft} live refresh${refreshLeft === 1 ? '' : 'es'} left this session` : 'No live refreshes left this session'}
          </p>
          <button
            disabled={refreshLeft <= 0 || refreshing}
            className={`px-4 py-2 rounded-xl text-xs font-mono font-black uppercase transition ${
              refreshLeft <= 0 || refreshing
                ? 'bg-slate-800 border border-slate-700 text-slate-500 cursor-not-allowed'
                : 'bg-violet-600 text-white hover:bg-violet-500'
            }`}
            onClick={refresh}
          >
            {refreshing ? '⏳ Refreshing…' : 'Refresh from the real world 🔄'}
          </button>
        </div>
      </>
    );
  }

  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/70 p-4">
      <div className="w-full max-w-4xl max-h-[88%] overflow-y-auto rounded-2xl border border-slate-700 bg-[#111827] p-6 shadow-2xl animate-fadeIn relative">
        {body}
      </div>
    </div>
  );
};
