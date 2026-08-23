import { GameEvent, SimsSessionData } from '../types';

export const EVENT_LOG_KEY = 'ICDW_EVENT_LOG_V1';
export const MAX_LOG_BYTES = 2_000_000;

function safeStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined') return window.localStorage;
    return (globalThis as any).localStorage ?? null;
  } catch { return null; }
}

export function recordEvent(level: GameEvent['level'], type: string, payload?: Record<string, unknown>): void {
  const event: GameEvent = { ts: new Date().toISOString(), level, type, payload };
  const storage = safeStorage();
  let log: GameEvent[] = [];
  try { log = JSON.parse(storage?.getItem(EVENT_LOG_KEY) || '[]'); } catch { log = []; }
  if (!Array.isArray(log)) log = [];
  log.push(event);
  let serialized = JSON.stringify(log);
  while (serialized.length > MAX_LOG_BYTES && log.length > 1) {
    log = log.slice(1);
    serialized = JSON.stringify(log);
  }
  try { storage?.setItem(EVENT_LOG_KEY, serialized); } catch { /* quota/private mode: drop */ }
}

export function getEventLog(): GameEvent[] {
  try {
    const parsed = JSON.parse(safeStorage()?.getItem(EVENT_LOG_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch { return []; }
}

export function getEventsByType(type: string): GameEvent[] {
  return getEventLog().filter((e) => e.type === type);
}

export function summarizeSession(session: SimsSessionData): string {
  const loved = session.careersTried.filter((c) => c.rating === 'LOVED_IT').map((c) => c.title);
  const conflicts = session.conflictStyles.reduce((n, c) => n + c.styles.length, 0);
  return `${session.careersTried.length} careers tried (${loved.length ? `loved: ${loved.join(', ')}` : 'none loved'}), hobby: ${session.hobbyAdopted ?? 'none'}, ${conflicts} conflict choices.`;
}

export function clearEventLog(): void {
  try { safeStorage()?.setItem(EVENT_LOG_KEY, '[]'); } catch { /* noop */ }
}
