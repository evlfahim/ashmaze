# AshMaze

A browser maze where heat and ash are the movement rules, not decoration: hot tiles block/drain energy, ash tiles block, cool tiles restore energy and open paths. Seeded, replayable, and built on a pure core that can be wrapped as a plugin.

## Quick start

```bash
npm install
npm run dev        # start the dev server (Vite)
npm run build      # production build into dist/
npm test           # run the Vitest suite (44 tests)
npm run typecheck  # tsc --noEmit
```

Open the printed local URL, or `npm run build && npx vite preview`.

## How to play

- Arrow keys / WASD to move. Reach the exit (bottom-right) before energy runs out.
- **Hot** tiles drain energy (−8 per entry). **Ash** tiles block movement. **Cool** tiles restore energy (+6).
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
