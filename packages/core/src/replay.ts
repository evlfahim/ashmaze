import { createGame, step, type Game } from './game.js';
import type { Direction } from './rules.js';

export interface RunData {
  seed: number;
  width: number;
  height: number;
  moves: Direction[];
}

const DIRS: Direction[] = ['n', 'e', 's', 'w'];

function b64encode(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  const b64 = btoa(bin);
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64decode(code: string): string {
  const b64 = code.replace(/-/g, '+').replace(/_/g, '/');
  const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
  const bin = atob(b64 + pad);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

export function encodeRun(data: RunData): string {
  const payload = {
    s: data.seed >>> 0,
    w: data.width,
    h: data.height,
    m: data.moves.join(''),
  };
  return 'AM1.' + b64encode(JSON.stringify(payload));
}

export function decodeRun(code: string): RunData {
  const trimmed = code.trim();
  if (!trimmed.startsWith('AM1.')) throw new Error('invalid run code: missing AM1 prefix');
  let parsed: unknown;
  try {
    parsed = JSON.parse(b64decode(trimmed.slice(4)));
  } catch {
    throw new Error('invalid run code: bad encoding');
  }
  const p = parsed as { s?: unknown; w?: unknown; h?: unknown; m?: unknown };
  if (typeof p?.s !== 'number' || typeof p?.w !== 'number' || typeof p?.h !== 'number' || typeof p?.m !== 'string') {
    throw new Error('invalid run code: bad payload');
  }
  if (!Number.isInteger(p.w) || !Number.isInteger(p.h) || p.w < 1 || p.h < 1 || p.w > 64 || p.h > 64) {
    throw new Error('invalid run code: bad dimensions');
  }
  const moves: Direction[] = [];
  for (const ch of p.m) {
    if (!DIRS.includes(ch as Direction)) throw new Error('invalid run code: bad move');
    moves.push(ch as Direction);
  }
  return { seed: p.s >>> 0, width: p.w, height: p.h, moves };
}

export function replayRun(code: string): Game {
  const data = decodeRun(code);
  let game = createGame({ seed: data.seed, width: data.width, height: data.height });
  for (const dir of data.moves) {
    game = step(game, dir).game;
  }
  return game;
}

export function gameToRunData(game: Game, moves: Direction[]): RunData {
  return { seed: game.state.seed, width: game.state.width, height: game.state.height, moves };
}
