import type { Game } from './game.js';

export function describeGame(game: Game): string {
  const { state } = game;
  const p = state.player;
  const statusText =
    state.status === 'won' ? 'You reached the exit. You won.' :
    state.status === 'lost' ? 'Energy depleted. You lost.' :
    'Game in progress.';
  return `${statusText} Player at column ${p.x + 1}, row ${p.y + 1}. Energy ${p.energy} of 100. Turns ${state.turns}.`;
}

export function describeMove(moved: boolean, reason: string, zone: string | null): string {
  if (!moved) return `Blocked: ${reason}.`;
  if (zone === 'hot') return 'Moved into a hot tile. Energy drained.';
  if (zone === 'cool') return 'Moved into a cool tile. Energy restored.';
  return 'Moved.';
}
