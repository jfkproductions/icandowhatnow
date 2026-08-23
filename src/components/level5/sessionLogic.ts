export const SESSION_BUDGET_SECONDS = 3600;
export function advanceClock(elapsedSeconds: number, deltaSeconds: number, running: boolean): number {
  if (!running) return Math.min(SESSION_BUDGET_SECONDS, elapsedSeconds);
  return Math.min(SESSION_BUDGET_SECONDS, elapsedSeconds + deltaSeconds);
}
export function isBudgetExhausted(elapsedSeconds: number): boolean {
  return elapsedSeconds >= SESSION_BUDGET_SECONDS;
}
