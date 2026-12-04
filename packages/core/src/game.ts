import { generateMaze, type Maze } from './maze.js';
import { generateHeatMap, type HeatMap } from './heat.js';
import { move, type Direction, type PlayerState, type MoveResult, MAX_ENERGY } from './rules.js';

export type GameStatus = 'playing' | 'won' | 'lost';

export interface GameState {
  seed: number;
  width: number;
  height: number;
  player: PlayerState;
  status: GameStatus;
  turns: number;
  start: { x: number; y: number };
  exit: { x: number; y: number };
}

export interface Game {
  maze: Maze;
  heat: HeatMap;
  state: GameState;
}

export interface GameOptions {
  seed: number;
  width: number;
  height: number;
}

function mazePath(maze: Maze): number[] {
  const { width, height, cells } = maze;
  const n = width * height;
  const seen = new Array<boolean>(n).fill(false);
  const parent = new Array<number>(n).fill(-1);
  const q = [0];
  seen[0] = true;
  const exit = n - 1;
  while (q.length) {
    const cur = q.shift()!;
    if (cur === exit) break;
    const cx = cur % width, cy = Math.floor(cur / width);
    const dirs: Array<[number, number, 'n'|'e'|'s'|'w']> = [[0,-1,'n'],[1,0,'e'],[0,1,'s'],[-1,0,'w']];
    for (const [dx, dy, dir] of dirs) {
      const nx = cx + dx, ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
      if (cells[cur]!.walls[dir]) continue;
      const ni = ny * width + nx;
      if (seen[ni]) continue;
      seen[ni] = true; parent[ni] = cur; q.push(ni);
    }
  }
  if (!seen[exit]) return [0, exit];
  const path: number[] = [];
  let cur = exit;
  while (cur !== -1) { path.push(cur); cur = parent[cur]!; }
  path.reverse();
  return path;
}

function solvable(maze: Maze, heat: HeatMap): boolean {
  const { width, height, cells } = maze;
  const exit = (height - 1) * width + (width - 1);
  const seen = new Set<string>();
  const q = [{ x: 0, y: 0, e: MAX_ENERGY }];
  seen.add('0,0,' + MAX_ENERGY);
  while (q.length) {
    const cur = q.shift()!;
    if (cur.x === width - 1 && cur.y === height - 1) return true;
    const dirs: Array<[number, number, 'n'|'e'|'s'|'w']> = [[0,-1,'n'],[1,0,'e'],[0,1,'s'],[-1,0,'w']];
    for (const [dx, dy, dir] of dirs) {
      const nx = cur.x + dx, ny = cur.y + dy;
      if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
      if (cells[cur.y * width + cur.x]!.walls[dir]) continue;
      const zone = heat.zones[ny * width + nx]!;
      if (zone === 'ash') continue;
      let e = cur.e;
      if (zone === 'hot') e = Math.max(0, e - 8);
      else if (zone === 'cool') e = Math.min(MAX_ENERGY, e + 6);
      if (e <= 0) continue;
      const k = nx + ',' + ny + ',' + e;
      if (seen.has(k)) continue;
      seen.add(k);
      q.push({ x: nx, y: ny, e });
    }
  }
  return false;
}

export function createGame(opts: GameOptions): Game {
  const { seed, width, height } = opts;
  const maze = generateMaze({ seed, width, height });
  const path = mazePath(maze);
  const start = { x: 0, y: 0 };
  const exit = { x: width - 1, y: height - 1 };
  const startIdx = 0;
  const exitIdx = (height - 1) * width + (width - 1);

  // Retry loop: regenerate the heat map with derived seeds until the maze is
  // solvable and start/exit are enterable. Deterministic per (seed, attempt).
  let heat: HeatMap | null = null;
  for (let attempt = 0; attempt < 50; attempt++) {
    const h = generateHeatMap({ seed: seed + attempt * 7919, width, height });
    // Guarantee start/exit enterable and force the maze path cool.
    h.zones[startIdx] = 'cool';
    h.zones[exitIdx] = 'cool';
    for (const idx of path) h.zones[idx] = 'cool';
    if (solvable(maze, h)) { heat = h; break; }
    heat = h; // keep last attempt as fallback
  }
  // Final fallback: if still unsolvable, make every cell cool (guaranteed solvable).
  if (!solvable(maze, heat!)) {
    for (let i = 0; i < heat!.zones.length; i++) heat!.zones[i] = 'cool';
  }
  const status: GameStatus = start.x === exit.x && start.y === exit.y ? 'won' : 'playing';
  const state: GameState = {
    seed,
    width,
    height,
    player: { x: 0, y: 0, energy: MAX_ENERGY, moves: 0 },
    status,
    turns: 0,
    start,
    exit,
  };
  return { maze, heat: heat!, state };
}

export function step(game: Game, dir: Direction): { game: Game; result: MoveResult } {
  if (game.state.status !== 'playing') {
    return { game, result: { state: game.state.player, moved: false, reason: 'wall', zone: null, energyDelta: 0 } };
  }
  const result = move(game.state.player, dir, game.maze, game.heat);
  const turns = game.state.turns + 1;
  if (!result.moved) {
    const state: GameState = { ...game.state, turns };
    return { game: { ...game, state }, result };
  }
  const player = result.state;
  const reachedExit = player.x === game.state.exit.x && player.y === game.state.exit.y;
  let status: GameStatus = 'playing';
  if (reachedExit) status = 'won';
  else if (player.energy <= 0) status = 'lost';
  const state: GameState = { ...game.state, player, status, turns };
  return { game: { ...game, state }, result };
}

export function isWin(state: GameState): boolean {
  return state.status === 'won';
}

export function isLoss(state: GameState): boolean {
  return state.status === 'lost';
}
