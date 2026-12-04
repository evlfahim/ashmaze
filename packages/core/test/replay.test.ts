import { describe, it, expect } from 'vitest';
import { encodeRun, decodeRun, replayRun } from '../src/replay';
import { createGame, step } from '../src/game';

describe('run codes', () => {
  it('round-trips encode/decode', () => {
    const data = { seed: 42, width: 8, height: 8, moves: ['e', 's', 'n', 'w'] as const };
    const code = encodeRun({ ...data, moves: [...data.moves] });
    expect(decodeRun(code)).toEqual({ seed: 42, width: 8, height: 8, moves: ['e', 's', 'n', 'w'] });
  });
  it('rejects garbage', () => {
    expect(() => decodeRun('nope')).toThrow();
    expect(() => decodeRun('AM1.!!!')).toThrow();
  });
  it('replays a game deterministically', () => {
    let g = createGame({ seed: 7, width: 10, height: 10 });
    const moves = ['e', 'e', 's', 's', 'w'] as const;
    for (const d of moves) g = step(g, d).game;
    const code = encodeRun({ seed: 7, width: 10, height: 10, moves: [...moves] });
    const replayed = replayRun(code);
    expect(replayed.state.player).toEqual(g.state.player);
    expect(replayed.state.status).toBe(g.state.status);
    expect(replayed.state.turns).toBe(g.state.turns);
  });
});
