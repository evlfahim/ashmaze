import { describe, it, expect } from 'vitest';
import { computeScore, loadBest, saveBest, isBetter, BEST_KEY, type BestRun } from '../src/score';

function memStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => (map.has(k) ? map.get(k)! : null),
    setItem: (k: string, v: string) => { map.set(k, v); },
    _map: map,
  };
}

describe('computeScore', () => {
  it('awards win bonus and energy bonus, minus penalties', () => {
    const s = computeScore({ status: 'won', turns: 10, energy: 50, elapsedMs: 5000 });
    expect(s).toBe(1000 + 250 - 100 - 25);
  });
  it('no win bonus when lost', () => {
    const s = computeScore({ status: 'lost', turns: 5, energy: 0, elapsedMs: 1000 });
    expect(s).toBe(0);
  });
  it('clamps at zero', () => {
    const s = computeScore({ status: 'lost', turns: 500, energy: 0, elapsedMs: 60000 });
    expect(s).toBe(0);
  });
});

describe('best-run persistence', () => {
  const run: BestRun = { score: 500, turns: 20, elapsedMs: 8000, seed: 1, date: '2026-12-04' };

  it('saves and loads best', () => {
    const s = memStorage();
    saveBest(s, run);
    expect(loadBest(s)).toEqual(run);
  });
  it('keeps higher score', () => {
    const s = memStorage();
    saveBest(s, run);
    const worse = { ...run, score: 100 };
    saveBest(s, worse);
    expect(loadBest(s)!.score).toBe(500);
    const better = { ...run, score: 900 };
    saveBest(s, better);
    expect(loadBest(s)!.score).toBe(900);
  });
  it('returns null on corrupt data', () => {
    const s = memStorage();
    s.setItem(BEST_KEY, 'not json');
    expect(loadBest(s)).toBeNull();
  });
  it('isBetter compares scores', () => {
    expect(isBetter(run, null)).toBe(true);
    expect(isBetter(run, run)).toBe(false);
  });
});
