# AshMaze

A browser maze where heat and ash are the movement rules, not decoration: ash tiles block, hot tiles drain energy, cool tiles restore energy — and the maze is seeded, replayable, and built on a pure core you can wrap as a plugin.

![AshMaze screenshot](docs/screenshots/ashmaze.png)

## Why AshMaze is better

| Alternative | AshMaze |
| --- | --- |
| Generic maze generators (heat is cosmetic) | Heat is the mechanic: hot drains energy, cool restores it, ash blocks |
| Static mazes with no dynamic state | Seeded procedural generation, turn-based and real-time modes, dynamic energy |
| Puzzle games that separate logic from presentation poorly | Pure `packages/core` (no DOM) drives a thin canvas UI; render model is plain data |
| Web demos that cannot be reused as plugins | `@ashmaze/core` ships `main`/`types`/`exports`; usable as npm package, Web Component, extension, or CLI |

## Features

- Procedurally generated maze with seeded runs (deterministic from seed)
- Tile heat map: hot / ash / cool zones, percentile-based with smoothing
- Movement rules: ash blocks, hot drains energy (−8), cool restores energy (+6)
- Turn-based and real-time modes (deterministic 100 ms ticks)
- Score, timer, and best-run persistence (`localStorage`)
- Seeded replay and shareable `AM1.` run codes
- Accessible keyboard controls, `aria-live` announcements, colorblind-safe zone encoding
- Pure core logic independent of DOM/canvas
- Solvability guaranteed: start/exit enterable, BFS-verified path in `createGame`

## Install and run

```bash
npm install
npm run dev        # dev server (Vite)
npm run build      # production build into dist/
npm test           # Vitest suite (46 tests)
npm run typecheck  # tsc --noEmit
```

Open the printed local URL, or `npm run build && npx vite preview`.

## How to play

- Arrow keys / WASD to move. Reach the exit (bottom-right) before energy runs out.
- **Hot** tiles drain energy. **Ash** tiles block movement. **Cool** tiles restore energy.
- Turn-based mode: each move is a turn. Real-time mode (toggle in HUD): energy drains every 100 ms tick.
- `R` restarts the run. The run code in the HUD encodes seed + moves and can be copied/loaded to replay a run.
- Best run is persisted in `localStorage` (`ashmaze.best`).

## Project layout

```
packages/core/src/   Pure logic, no DOM: maze, heat, rules, game, render model,
                     a11y, score, replay, realtime
packages/core/test/  Vitest unit tests
src/                 Browser UI: canvas renderer + keyboard controls (DOM only)
index.html           Entry page
docs/screenshots/    README screenshots
```

## Core API (plugin-friendly)

`packages/core` is pure TypeScript with zero DOM dependencies. Import from source (`packages/core/src/index.ts`) or from the built package (`packages/core/dist/index.js`, built via `npm run build:core`):

```ts
import {
  createGame, step, isWin, isLoss,
  renderModel, describeGame, describeMove,
  computeScore, loadBest, saveBest, isBetter,
  encodeRun, decodeRun, replayRun, gameToRunData,
  tick, ticks, TICK_MS, TICK_DRAIN,
} from './packages/core/src';

let game = createGame({ seed: 42, width: 12, height: 12 });
({ game } = step(game, 'e'));
const model = renderModel(game);   // plain data for any renderer
const code = encodeRun(gameToRunData(game, ['e']));
```

### Wrapping as a plugin

- **npm package**: `packages/core` ships `main`/`types`/`exports` pointing at the built `dist/index.js`/`dist/index.d.ts` (run `npm run build:core` first); consumers import `createGame`, `step`, `renderModel`, etc. from `@ashmaze/core`.
- **Web Component**: wrap a `<canvas>` or `<div>` in a custom element; call `renderModel(game)` and draw the returned `RenderModel` (cells, walls, zones, player, exit).
- **Browser extension / VS Code-style plugin**: the same pure API works in an extension background script or webview; persist best runs via `loadBest`/`saveBest` with a `StorageLike` adapter (e.g. `chrome.storage.local`).
- **Headless/CLI**: `replayRun(code)` replays a run deterministically; `computeScore` gives the score; no DOM needed.

## Architecture notes

- `maze.ts` — seeded maze generation (deterministic from seed).
- `heat.ts` — seeded heat map (`hot` / `ash` / `cool` zones).
- `rules.ts` — movement rules: ash blocks, hot drains energy, cool restores.
- `game.ts` — turn-based loop: `createGame`, `step`, `isWin`, `isLoss`.
- `realtime.ts` — deterministic 100 ms ticks (`tick`, `ticks`).
- `render.ts` — pure `renderModel(game)` → `RenderModel` (no canvas).
- `a11y.ts` — `describeGame` / `describeMove` for screen-reader announcements.
- `score.ts` — `computeScore`, `BestRun`, `loadBest`/`saveBest`/`isBetter`.
- `replay.ts` — `encodeRun`/`decodeRun`/`replayRun`/`gameToRunData` (`AM1.` codes).

## Accessibility

Keyboard-only play, skip link, `aria-live` status region, dynamic canvas `aria-label`, colorblind-safe zone encoding (hot = diagonal stripes, ash = dots, cool = cross-hatch), `prefers-reduced-motion` support.

## License

MIT
