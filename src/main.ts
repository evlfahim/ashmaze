import { createGame, step, type Game } from '../packages/core/src/game';
import { renderModel } from '../packages/core/src/render';
import { describeGame, describeMove } from '../packages/core/src/a11y';
import type { Direction } from '../packages/core/src/rules';
import { computeScore, loadBest, saveBest, type BestRun } from '../packages/core/src/score';
import { encodeRun, decodeRun, replayRun } from '../packages/core/src/replay';
import { tick } from '../packages/core/src/realtime';

const WIDTH = 16;
const HEIGHT = 16;
const SEED = 20241204;

let game: Game = createGame({ seed: SEED, width: WIDTH, height: HEIGHT });
let moveHistory: Direction[] = [];
let startTime = performance.now();
let elapsedMs = 0;
let best: BestRun | null = loadBest(localStorage);
let realtime = false;

const canvas = document.getElementById('board') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;
const energyEl = document.getElementById('energy')!;
const turnsEl = document.getElementById('turns')!;
const statusEl = document.getElementById('status')!;
const liveEl = document.getElementById('live')!;
const timeEl = document.getElementById('time')!;
const scoreEl = document.getElementById('score')!;
const bestEl = document.getElementById('best')!;
const runcodeEl = document.getElementById('runcode') as HTMLInputElement;
const copyBtn = document.getElementById('copy-code') as HTMLButtonElement;
const loadBtn = document.getElementById('load-code') as HTMLButtonElement;
const modeBtn = document.getElementById('mode-toggle') as HTMLButtonElement;

const ZONE_COLORS: Record<string, string> = {
  hot: '#e2572b',
  ash: '#4a423c',
  cool: '#2f7d6b',
};

function setMode(rt: boolean) {
  realtime = rt;
  modeBtn.textContent = rt ? 'Real-time' : 'Turn-based';
  modeBtn.setAttribute('aria-pressed', String(rt));
  announce(rt ? 'Real-time mode. Energy drains over time.' : 'Turn-based mode.');
}

function draw() {
  const m = renderModel(game);
  const cw = canvas.width / m.width;
  const ch = canvas.height / m.height;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const cell of m.cells) {
    const x = cell.x * cw, y = cell.y * ch;
    ctx.fillStyle = ZONE_COLORS[cell.zone]!;
    ctx.fillRect(x, y, cw, ch);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    if (cell.zone === 'hot') {
      ctx.beginPath();
      ctx.moveTo(x + 2, y + ch - 2); ctx.lineTo(x + cw - 2, y + 2);
      ctx.stroke();
    } else if (cell.zone === 'ash') {
      ctx.beginPath(); ctx.arc(x + cw / 2, y + ch / 2, 2, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(x + cw / 2, y + 3); ctx.lineTo(x + cw / 2, y + ch - 3);
      ctx.moveTo(x + 3, y + ch / 2); ctx.lineTo(x + cw - 3, y + ch / 2);
      ctx.stroke();
    }
    if (cell.isStart) {
      ctx.fillStyle = '#f3e9dd';
      ctx.font = `${Math.floor(ch * 0.5)}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('S', x + cw / 2, y + ch / 2);
    }
    if (cell.isExit) {
      ctx.fillStyle = '#ffd27a';
      ctx.beginPath(); ctx.arc(x + cw / 2, y + ch / 2, Math.min(cw, ch) * 0.28, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = '#0d0a08';
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (cell.walls.n) { ctx.moveTo(x, y); ctx.lineTo(x + cw, y); }
    if (cell.walls.s) { ctx.moveTo(x, y + ch); ctx.lineTo(x + cw, y + ch); }
    if (cell.walls.w) { ctx.moveTo(x, y); ctx.lineTo(x, y + ch); }
    if (cell.walls.e) { ctx.moveTo(x + cw, y); ctx.lineTo(x + cw, y + ch); }
    ctx.stroke();
  }
  const px = (m.player.x + 0.5) * cw;
  const py = (m.player.y + 0.5) * ch;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(px, py, Math.min(cw, ch) * 0.32, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#14100e';
  ctx.font = `bold ${Math.floor(Math.min(cw, ch) * 0.4)}px sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('P', px, py);

  if (game.state.status === 'playing') elapsedMs = performance.now() - startTime;
  energyEl.textContent = String(m.energy);
  turnsEl.textContent = String(m.turns);
  statusEl.textContent = m.status;
  timeEl.textContent = (elapsedMs / 1000).toFixed(1) + 's';
  const score = computeScore({ status: game.state.status, turns: m.turns, energy: m.energy, elapsedMs });
  scoreEl.textContent = String(score);
  bestEl.textContent = best ? String(best.score) : '—';
  canvas.setAttribute('aria-label', describeGame(game));
}

function announce(msg: string) {
  liveEl.textContent = '';
  // force re-announce
  requestAnimationFrame(() => { liveEl.textContent = msg; });
}

function handleKey(e: KeyboardEvent) {
  const map: Record<string, Direction> = {
    ArrowUp: 'n', ArrowDown: 's', ArrowLeft: 'w', ArrowRight: 'e',
    w: 'n', s: 's', a: 'w', d: 'e', W: 'n', S: 's', A: 'w', D: 'e',
  };
  if (e.key === 'r' || e.key === 'R') {
    e.preventDefault();
    game = createGame({ seed: SEED, width: WIDTH, height: HEIGHT });
    moveHistory = [];
    startTime = performance.now();
    elapsedMs = 0;
    runcodeEl.value = '';
    draw();
    announce('Game restarted. ' + describeGame(game));
    return;
  }
  const dir = map[e.key];
  if (!dir) return;
  e.preventDefault();
  const res = step(game, dir);
  game = res.game;
  moveHistory.push(dir);
  runcodeEl.value = encodeRun({ seed: game.state.seed, width: game.state.width, height: game.state.height, moves: moveHistory });
  if (game.state.status !== 'playing') {
    elapsedMs = performance.now() - startTime;
    const score = computeScore({ status: game.state.status, turns: game.state.turns, energy: game.state.player.energy, elapsedMs });
    const run: BestRun = { score, turns: game.state.turns, elapsedMs, seed: SEED, date: new Date().toISOString() };
    best = saveBest(localStorage, run);
  }
  draw();
  announce(describeMove(res.result.moved, res.result.reason, res.result.zone) + ' ' + describeGame(game));
}

copyBtn.addEventListener('click', async () => {
  runcodeEl.value = encodeRun({ seed: game.state.seed, width: game.state.width, height: game.state.height, moves: moveHistory });
  try { await navigator.clipboard.writeText(runcodeEl.value); announce('Run code copied.'); }
  catch { runcodeEl.select(); announce('Run code in the field; copy manually.'); }
});
loadBtn.addEventListener('click', () => {
  try {
    const data = decodeRun(runcodeEl.value);
    game = replayRun(runcodeEl.value);
    moveHistory = data.moves;
    startTime = performance.now();
    elapsedMs = 0;
    if (game.state.status !== 'playing') elapsedMs = 0;
    draw();
    announce('Loaded run code. ' + describeGame(game));
  } catch (err) {
    announce('Invalid run code.');
  }
});

modeBtn.addEventListener('click', () => setMode(!realtime));
window.addEventListener('keydown', handleKey);
setInterval(() => {
  if (game.state.status !== 'playing') return;
  if (realtime) {
    game = tick(game);
    if (game.state.status !== 'playing') {
      elapsedMs = performance.now() - startTime;
      const score = computeScore({ status: game.state.status, turns: game.state.turns, energy: game.state.player.energy, elapsedMs });
      const run: BestRun = { score, turns: game.state.turns, elapsedMs, seed: game.state.seed, date: new Date().toISOString() };
      best = saveBest(localStorage, run);
      announce('Game over: ' + game.state.status + '. ' + describeGame(game));
    }
  }
  draw();
}, 100);
draw();
