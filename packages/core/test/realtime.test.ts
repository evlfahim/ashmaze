import { describe, it, expect } from 'vitest';
import { createGame } from '../src/game';
import { tick, ticks, TICK_DRAIN } from '../src/realtime';

describe('real-time mode', () => {
  it('drains energy each tick', () => {
    const g = createGame({ seed: 1, width: 5, height: 5 });
    const g2 = tick(g);
    expect(g2.state.player.energy).toBe(100 - TICK_DRAIN);
  });

  it('is deterministic for the same seed and tick count', () => {
    const a = ticks(createGame({ seed: 7, width: 5, height: 5 }), 10);
    const b = ticks(createGame({ seed: 7, width: 5, height: 5 }), 10);
    expect(a.state.player.energy).toBe(b.state.player.energy);
    expect(a.state.status).toBe(b.state.status);
  });

  it('loses when energy reaches 0', () => {
    const g = createGame({ seed: 1, width: 5, height: 5 });
    const g2 = ticks(g, 100);
    expect(g2.state.status).toBe('lost');
    expect(g2.state.player.energy).toBe(0);
  });

  it('does not change state after game ends', () => {
    const g = ticks(createGame({ seed: 1, width: 5, height: 5 }), 100);
    const g2 = tick(g);
    expect(g2.state.status).toBe('lost');
    expect(g2.state.player.energy).toBe(0);
  });

  it('does not affect turns', () => {
    const g = createGame({ seed: 1, width: 5, height: 5 });
    const g2 = tick(g);
    expect(g2.state.turns).toBe(0);
  });
});
