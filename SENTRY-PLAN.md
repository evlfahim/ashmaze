# AshMaze

> A browser maze where heat and ash are the movement rules, not decoration: hot tiles block, cool tiles open, and the player routes around or through changing thermal pressure.

Task: AshMaze: browser maze where ash/heat blocks paths and cool tiles open them; better than generic mazes by making heat the mechanic #game #web _(idea from Jarvis)_

## Why it is better than what exists
- Generic maze generators that treat heat as cosmetic
- Static mazes with no dynamic state or replayability
- Puzzle games that separate logic from presentation poorly
- Web demos that cannot be reused as plugins

## Features
- Procedurally generated maze with seeded runs
- Tile heat map with hot/ash/cool zones
- Movement rules: ash blocks, heat drains energy, cool tiles restore or open paths
- Turn-based and real-time modes
- Score, timer, and best-run persistence
- Seeded replay and shareable run codes
- Accessible keyboard controls and colorblind-safe heat encoding
- Pure core logic independent of DOM/canvas

## Stack
TypeScript + Vite + Vitest; plain HTML/CSS/JS UI; no paid services

## Becoming a plugin
Keep packages/core pure (maze gen, heat simulation, rules, scoring) with no DOM access; expose a small API (createGame, step, render data) that can be wrapped as an npm package, Web Component, or browser extension/VS Code-style plugin.

## Steps
- [x] 1. npm init -y && npm install -D typescript vitest vite && npm test -- --run
- [x] 2. Add tsconfig.json and a failing core test for maze generation
- [x] 3. Implement seeded maze generator in packages/core and make the test pass
- [x] 4. Add heat map model with hot/ash/cool tiles and unit tests
- [x] 5. Implement movement rules: ash blocks, heat drains energy, cool tiles restore/open paths
- [ ] 6. Add turn-based game loop and tests for win/loss conditions
- [ ] 7. Build canvas/DOM renderer that reads core state only
- [ ] 8. Add keyboard controls and accessibility labels
- [ ] 9. Add score, timer, and localStorage best-run persistence
- [ ] 10. Add seeded replay and shareable run-code encode/decode
- [ ] 11. Add real-time mode toggle with deterministic tick tests
- [ ] 12. Write README with run instructions and plugin-wrapping guide
