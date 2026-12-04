import { describe, it, expect } from 'vitest';
import { generateMaze } from '../src/maze';
import { generateHeatMap } from '../src/heat';
import { move, canEnter, MAX_ENERGY, HOT_DRAIN, COOL_RESTORE, type PlayerState } from '../src/rules';

function makeState(x: number, y: number, energy = 50): PlayerState {
  return { x, y, energy, moves: 0 };
}

describe('movement rules', () => {
  it('blocks movement through walls', () => {
    const maze = generateMaze({ seed: 1, width: 5, height: 5 });
    const heat = generateHeatMap({ seed: 1, width: 5, height: 5 });
    const s = makeState(0, 0);
    // force a wall check: try all dirs; if wall, moved=false reason wall
    for (const dir of ['n', 'e', 's', 'w'] as const) {
      const r = move(s, dir, maze, heat);
      if (r.reason === 'wall') expect(r.moved).toBe(false);
    }
  });

  it('blocks ash tiles', () => {
    const maze = { width: 2, height: 1, cells: [
      { walls: { n: true, e: false, s: true, w: true } },
      { walls: { n: true, e: true, s: true, w: false } },
    ] };
    const heat = { width: 2, height: 1, zones: ['cool', 'ash'] as any, temps: [0.2, 0.5] };
    const r = move(makeState(0, 0), 'e', maze, heat);
    expect(r.moved).toBe(false);
    expect(r.reason).toBe('ash');
  });

  it('drains energy on hot tiles', () => {
    const maze = { width: 2, height: 1, cells: [
      { walls: { n: true, e: false, s: true, w: true } },
      { walls: { n: true, e: true, s: true, w: false } },
    ] };
    const heat = { width: 2, height: 1, zones: ['cool', 'hot'] as any, temps: [0.2, 0.8] };
    const r = move(makeState(0, 0, 50), 'e', maze, heat);
    expect(r.moved).toBe(true);
    expect(r.state.energy).toBe(50 - HOT_DRAIN);
    expect(r.energyDelta).toBe(-HOT_DRAIN);
  });

  it('restores energy on cool tiles, capped at MAX_ENERGY', () => {
    const maze = { width: 2, height: 1, cells: [
      { walls: { n: true, e: false, s: true, w: true } },
      { walls: { n: true, e: true, s: true, w: false } },
    ] };
    const heat = { width: 2, height: 1, zones: ['hot', 'cool'] as any, temps: [0.8, 0.2] };
    const r = move(makeState(0, 0, 97), 'e', maze, heat);
    expect(r.state.energy).toBe(MAX_ENERGY);
    expect(r.energyDelta).toBe(MAX_ENERGY - 97);
  });

  it('increments moves and rejects out-of-bounds', () => {
    const maze = { width: 1, height: 1, cells: [{ walls: { n: true, e: true, s: true, w: true } }] };
    const heat = { width: 1, height: 1, zones: ['cool'] as any, temps: [0.2] };
    const r = move(makeState(0, 0), 'n', maze, heat);
    expect(r.reason).toBe('out_of_bounds');
    expect(r.state.moves).toBe(0);
  });

  it('canEnter returns false for ash and out of bounds', () => {
    const heat = { width: 2, height: 1, zones: ['ash', 'hot'] as any, temps: [0.5, 0.8] };
    expect(canEnter(heat, 0, 0)).toBe(false);
    expect(canEnter(heat, 1, 0)).toBe(true);
    expect(canEnter(heat, -1, 0)).toBe(false);
  });

  it('energy never goes below zero', () => {
    const maze = { width: 2, height: 1, cells: [
      { walls: { n: true, e: false, s: true, w: true } },
      { walls: { n: true, e: true, s: true, w: false } },
    ] };
    const heat = { width: 2, height: 1, zones: ['cool', 'hot'] as any, temps: [0.2, 0.8] };
    const r = move(makeState(0, 0, 3), 'e', maze, heat);
    expect(r.state.energy).toBe(0);
  });
});
