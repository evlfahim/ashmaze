export interface CellRender {
  x: number;
  y: number;
  zone: 'hot' | 'ash' | 'cool';
  walls: { n: boolean; e: boolean; s: boolean; w: boolean };
  isStart: boolean;
  isExit: boolean;
  isPlayer: boolean;
}

export interface RenderModel {
  width: number;
  height: number;
  cells: CellRender[];
  player: { x: number; y: number };
  status: 'playing' | 'won' | 'lost';
  energy: number;
  turns: number;
}

import type { Game } from './game.js';

export function renderModel(game: Game): RenderModel {
  const { maze, heat, state } = game;
  const cells: CellRender[] = [];
  for (let y = 0; y < maze.height; y++) {
    for (let x = 0; x < maze.width; x++) {
      const cell = maze.cells[y * maze.width + x]!;
      cells.push({
        x, y,
        zone: heat.zones[y * heat.width + x]!,
        walls: { ...cell.walls },
        isStart: x === state.start.x && y === state.start.y,
        isExit: x === state.exit.x && y === state.exit.y,
        isPlayer: x === state.player.x && y === state.player.y,
      });
    }
  }
  return {
    width: maze.width,
    height: maze.height,
    cells,
    player: { x: state.player.x, y: state.player.y },
    status: state.status,
    energy: state.player.energy,
    turns: state.turns,
  };
}
