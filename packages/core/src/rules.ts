import type { Maze } from './maze.js';
import type { HeatMap, HeatZone } from './heat.js';

export type Direction = 'n' | 'e' | 's' | 'w';

export interface PlayerState {
  x: number;
  y: number;
  energy: number;
  moves: number;
}

export const MAX_ENERGY = 100;
export const START_ENERGY = 100;
export const HOT_DRAIN = 8;
export const COOL_RESTORE = 6;

export interface MoveResult {
  state: PlayerState;
  moved: boolean;
  reason: 'moved' | 'wall' | 'ash' | 'out_of_bounds';
  zone: HeatZone | null;
  energyDelta: number;
}

export function zoneAtCell(heat: HeatMap, x: number, y: number): HeatZone {
  return heat.zones[y * heat.width + x]!;
}

export function canEnter(heat: HeatMap, x: number, y: number): boolean {
  if (x < 0 || y < 0 || x >= heat.width || y >= heat.height) return false;
  return heat.zones[y * heat.width + x] !== 'ash';
}

export function hasWall(maze: Maze, x: number, y: number, dir: Direction): boolean {
  const cell = maze.cells[y * maze.width + x];
  if (!cell) return true;
  return cell.walls[dir];
}

export function move(
  state: PlayerState,
  dir: Direction,
  maze: Maze,
  heat: HeatMap,
): MoveResult {
  const dx = dir === 'e' ? 1 : dir === 'w' ? -1 : 0;
  const dy = dir === 's' ? 1 : dir === 'n' ? -1 : 0;
  const nx = state.x + dx;
  const ny = state.y + dy;

  const fail = (reason: MoveResult['reason']): MoveResult => ({
    state,
    moved: false,
    reason,
    zone: null,
    energyDelta: 0,
  });

  if (nx < 0 || ny < 0 || nx >= maze.width || ny >= maze.height) return fail('out_of_bounds');
  if (hasWall(maze, state.x, state.y, dir)) return fail('wall');

  const zone = zoneAtCell(heat, nx, ny);
  if (zone === 'ash') return fail('ash');

  let energyDelta = 0;
  if (zone === 'hot') energyDelta = -HOT_DRAIN;
  else if (zone === 'cool') energyDelta = COOL_RESTORE;

  const energy = Math.max(0, Math.min(MAX_ENERGY, state.energy + energyDelta));
  return {
    state: { x: nx, y: ny, energy, moves: state.moves + 1 },
    moved: true,
    reason: 'moved',
    zone,
    energyDelta: energy - state.energy,
  };
}
