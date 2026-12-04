export interface ScoreInput {
  status: 'playing' | 'won' | 'lost';
  turns: number;
  energy: number;
  elapsedMs: number;
}

export interface BestRun {
  score: number;
  turns: number;
  elapsedMs: number;
  seed: number;
  date: string;
}

export function computeScore(input: ScoreInput): number {
  const winBonus = input.status === 'won' ? 1000 : 0;
  const energyBonus = Math.max(0, Math.round(input.energy)) * 5;
  const turnPenalty = input.turns * 10;
  const timePenalty = Math.floor(input.elapsedMs / 1000) * 5;
  return Math.max(0, winBonus + energyBonus - turnPenalty - timePenalty);
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export const BEST_KEY = 'ashmaze.best';

export function loadBest(storage: StorageLike): BestRun | null {
  try {
    const raw = storage.getItem(BEST_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as BestRun;
    if (typeof parsed?.score !== 'number' || typeof parsed?.turns !== 'number') return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveBest(storage: StorageLike, run: BestRun): BestRun {
  const prev = loadBest(storage);
  if (prev && prev.score >= run.score) return prev;
  storage.setItem(BEST_KEY, JSON.stringify(run));
  return run;
}

export function isBetter(run: BestRun, prev: BestRun | null): boolean {
  return prev === null || run.score > prev.score;
}
