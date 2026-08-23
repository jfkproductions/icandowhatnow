import { useEffect, useRef, useState, useCallback } from 'react';
import { CareerRating, ConflictStyle, SimsSessionData, UserGameState } from '../../types';
import { recordEvent } from '../../services/eventRecorder';
import { advanceClock, isBudgetExhausted, SESSION_BUDGET_SECONDS } from './sessionLogic';

interface Props {
  state: UserGameState;
  onUpdateState: (updater: (prev: UserGameState) => UserGameState) => void;
}

function freshSession(): SimsSessionData {
  return { startedAt: new Date().toISOString(), elapsedSeconds: 0, careersTried: [], hobbyPlaySeconds: {}, conflictStyles: [], newsReactions: [] };
}

export function useSimsSession({ state, onUpdateState }: Props) {
  const dataRef = useRef<SimsSessionData>(state.level5SimsData ?? freshSession());
  const [elapsedSeconds, setElapsed] = useState(dataRef.current.elapsedSeconds);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const endedRef = useRef(false);

  const persist = useCallback(() => {
    onUpdateState((prev) => ({ ...prev, level5SimsData: { ...dataRef.current } }));
  }, [onUpdateState]);

  const endSession = useCallback((reason: 'time-up' | 'user' | 'completed') => {
    if (endedRef.current) return;
    endedRef.current = true;
    dataRef.current.quitReason = reason;
    dataRef.current.endedAt = new Date().toISOString();
    recordEvent('LEVEL5_SIMS', 'session_ended', { reason, elapsedSeconds: dataRef.current.elapsedSeconds });
    onUpdateState((prev) => ({
      ...prev,
      level5SimsData: { ...dataRef.current },
      ...(reason === 'completed' ? { level5Completed: true } : {})
    }));
  }, [onUpdateState]);

  useEffect(() => {
    recordEvent('LEVEL5_SIMS', 'session_started');
    const id = setInterval(() => {
      const next = advanceClock(dataRef.current.elapsedSeconds, 1, !pausedRef.current && !endedRef.current);
      if (next !== dataRef.current.elapsedSeconds) {
        dataRef.current.elapsedSeconds = next;
        setElapsed(next);
        if (next % 30 === 0) persist(); // periodic autosave
        if (isBudgetExhausted(next) && !endedRef.current) { endSession('time-up'); }
      }
    }, 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function mutate(fn: (d: SimsSessionData) => void, eventType?: string, payload?: Record<string, unknown>) {
    if (endedRef.current) return;
    fn(dataRef.current);
    if (eventType) recordEvent('LEVEL5_SIMS', eventType, payload);
    persist();
  }

  return {
    elapsedSeconds,
    remainingSeconds: Math.max(0, SESSION_BUDGET_SECONDS - elapsedSeconds),
    paused,
    setPaused,
    sessionData: state.level5SimsData ?? dataRef.current,
    recordCareer: (careerId: string, title: string) => mutate((d) => {
      if (!d.careersTried.some((c) => c.careerId === careerId)) d.careersTried.push({ careerId, title });
    }, 'career_trial_started', { careerId }),
    completeCareer: (careerId: string, title: string, rating: CareerRating, timeSpentMs: number) => mutate((d) => {
      const c = d.careersTried.find((x) => x.careerId === careerId);
      if (c) { c.rating = rating; c.timeSpentMs = timeSpentMs; }
    }, 'career_trial_completed', { careerId, rating }),
    recordHobbyPlay: (hobbyId: string, seconds: number) => mutate((d) => {
      d.hobbyPlaySeconds[hobbyId] = (d.hobbyPlaySeconds[hobbyId] || 0) + seconds;
    }, 'hobby_played', { hobbyId, seconds }),
    adoptHobby: (hobbyId: string) => mutate((d) => { d.hobbyAdopted = hobbyId; }, 'hobby_adopted', { hobbyId }),
    recordConflict: (encounterId: string, style: ConflictStyle) => mutate((d) => {
      const e = d.conflictStyles.find((c) => c.encounterId === encounterId);
      if (e) e.styles.push(style); else d.conflictStyles.push({ encounterId, styles: [style] });
    }, 'conflict_resolved', { encounterId, style }),
    recordNewsReaction: (itemId: string, stance: 'WOULD_TAKE' | 'NOT_FOR_ME', headline: string) => mutate((d) => {
      d.newsReactions.push({ itemId, stance, headline });
    }, 'news_reaction', { itemId, stance }),
    endSession
  };
}
