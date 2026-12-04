import { describe, it, expect } from 'vitest';
import { createGame } from '../src/game';
import { renderModel } from '../src/render';

describe('renderModel', () => {
  it('produces cells for every maze cell with zone and walls', () => {
    const g = createGame({ seed: 1, width: 5, height: 5 });
    const m = renderModel(g);
    expect(m.width).toBe(5);
    expect(m.height).toBe(5);
    expect(m.cells).toHaveLength(25);
    const c = m.cells[0]!;
    expect(c.zone).toMatch(/hot|ash|cool/);
    expect(c.walls).toBeDefined();
  });
  it('marks start, exit, and player', () => {
    const g = createGame({ seed: 2, width: 4, height: 4 });
    const m = renderModel(g);
    expect(m.cells.find(c => c.isStart)).toBeDefined();
    expect(m.cells.find(c => c.isExit)).toBeDefined();
    expect(m.cells.find(c => c.isPlayer)).toBeDefined();
    expect(m.player).toEqual({ x: 0, y: 0 });
  });
  it('reflects status and energy', () => {
    const g = createGame({ seed: 3, width: 4, height: 4 });
    const m = renderModel(g);
    expect(m.status).toBe('playing');
    expect(m.energy).toBe(100);
    expect(m.turns).toBe(0);
  });
});
