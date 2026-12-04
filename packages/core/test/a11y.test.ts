import { describe, it, expect } from 'vitest';
import { createGame, step } from '../src/game';
import { describeGame, describeMove } from '../src/a11y';

describe('a11y helpers', () => {
  it('describes game state with status, position, energy, turns', () => {
    const g = createGame({ seed: 1, width: 5, height: 5 });
    const s = describeGame(g);
    expect(s).toContain('in progress');
    expect(s).toContain('column 1, row 1');
    expect(s).toContain('Energy 100');
    expect(s).toContain('Turns 0');
  });
  it('describes won and lost states', () => {
    const g = createGame({ seed: 1, width: 1, height: 1 });
    const r = step(g, 'n'); // 1x1: start==exit, but step only wins on move... check
    // 1x1: no move possible; instead force win via direct state
    const won = { ...g, state: { ...g.state, status: 'won' as const } };
    expect(describeGame(won)).toContain('won');
    const lost = { ...g, state: { ...g.state, status: 'lost' as const } };
    expect(describeGame(lost)).toContain('lost');
    void r;
  });
  it('describes move outcomes', () => {
    expect(describeMove(false, 'wall', null)).toContain('wall');
    expect(describeMove(true, 'moved', 'hot')).toContain('hot');
    expect(describeMove(true, 'moved', 'cool')).toContain('cool');
    expect(describeMove(true, 'moved', 'ash')).toContain('Moved');
  });
});
