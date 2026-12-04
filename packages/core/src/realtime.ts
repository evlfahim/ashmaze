import type { Game, GameStatus } from './game.js';

export const TICK_MS = 100;
export const TICK_DRAIN = 1;

export interface RealtimeState {
  ticks: number;
  elapsedMs: number;
}

/** Advance the game by one deterministic tick: energy drains, loss checked. */
export function tick(game: Game): Game {
  if (game.state.status !== 'playing') return game;
  const energy = Math.max(0, game.state.player.energy - TICK_DRAIN);
  const status: GameStatus = energy <= 0 ? 'lost' : 'playing';
  const state = {
    ...game.state,
    player: { ...game.state.player, energy },
    status,
  };
  return { ...game, state };
}

/** Advance by n ticks (deterministic). */
export function ticks(game: Game, n: number): Game {
  let g = game;
  for (let i = 0; i < n; i++) g = tick(g);
  return g;
}
