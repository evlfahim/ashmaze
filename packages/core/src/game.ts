import { generateMaze, type Maze } from './maze';
import { generateHeatMap, type HeatMap } from './heat';
import { move, type Direction, type PlayerState, type MoveResult } from './rules';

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

export function createGame(opts: GameOptions): Game {
  const { seed, width, height } = opts;
  const maze = generateMaze({ seed, width, height });
  const heat = generateHeatMap({ seed, width, height });
  const state: GameState = {
    seed,
    width,
    height,
    player: { x: 0, y: 0, energy: 100, moves: 0 },
    status: 'playing',
    turns: 0,
    start: { x: 0, y: 0 },
    exit: { x: width - 1, y: height - 1 },
  };
  return { maze, heat, state };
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
