export interface MazeCell {
  walls: { n: boolean; e: boolean; s: boolean; w: boolean };
}
export interface Maze {
  width: number;
  height: number;
  cells: MazeCell[];
}
export interface MazeOptions { seed: number; width: number; height: number; }
export function generateMaze(_opts: MazeOptions): Maze {
  throw new Error('not implemented');
}
