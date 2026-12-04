# Changelog

## 0.1.0

Initial release.

- Seeded procedural maze generation (deterministic from seed)
- Tile heat map with hot / ash / cool zones (percentile-based bands, smoothing)
- Movement rules: ash blocks, hot drains energy (−8), cool restores energy (+6)
- Turn-based and real-time modes (deterministic 100 ms ticks)
- Score, timer, and best-run persistence (`localStorage`)
- Seeded replay and shareable `AM1.` run codes
- Accessible keyboard controls, `aria-live` announcements, colorblind-safe zone encoding
- Pure `packages/core` (no DOM) with `@ashmaze/core` build (`main`/`types`/`exports`)
- Solvability guarantee in `createGame` (start/exit enterable, BFS-verified path)
