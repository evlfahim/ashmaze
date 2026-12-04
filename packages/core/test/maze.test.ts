import { describe, it, expect } from 'vitest';
import { generateMaze } from '../src/maze';

describe('generateMaze', () => {
  it('produces a grid of the requested dimensions', () => {
    const maze = generateMaze({ seed: 1, width: 11, height: 11 });
    expect(maze.width).toBe(11);
    expect(maze.height).toBe(11);
    expect(maze.cells.length).toBe(11 * 11);
  });

  it('is deterministic for the same seed', () => {
    const a = generateMaze({ seed: 42, width: 15, height: 15 });
    const b = generateMaze({ seed: 42, width: 15, height: 15 });
    expect(a.cells).toEqual(b.cells);
  });

  it('differs for different seeds', () => {
    const a = generateMaze({ seed: 1, width: 15, height: 15 });
    const b = generateMaze({ seed: 2, width: 15, height: 15 });
    expect(a.cells).not.toEqual(b.cells);
  });

  it('has a fully connected maze (every cell reachable from start)', () => {
    const maze = generateMaze({ seed: 7, width: 11, height: 11 });
    // BFS from (0,0) using open walls
    const seen = new Set<number>();
    const stack = [0];
    seen.add(0);
    while (stack.length) {
      const idx = stack.pop()!;
      const x = idx % maze.width;
      const y = Math.floor(idx / maze.width);
      const cell = maze.cells[idx]!;
      const neighbors: Array<[number, number, boolean]> = [
        [x, y - 1, !cell.walls.n],
        [x + 1, y, !cell.walls.e],
        [x, y + 1, !cell.walls.s],
        [x - 1, y, !cell.walls.w],
      ];
      for (const [nx, ny, open] of neighbors) {
        if (nx < 0 || ny < 0 || nx >= maze.width || ny >= maze.height) continue;
        if (!open) continue;
        const nIdx = ny * maze.width + nx;
        if (!seen.has(nIdx)) { seen.add(nIdx); stack.push(nIdx); }
      }
    }
    expect(seen.size).toBe(maze.width * maze.height);
  });
});
