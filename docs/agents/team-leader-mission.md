# Team Leader Mission Report

**Agent**: team-leader  
**Generated**: 2026-08-18T10:27:19.460Z

---

## Assignments (25)

### ASSIGN-001 -> principal-frontend [principal]
- Priority: critical | Complexity: complex
- Scaffold the Vite + React 18 + TypeScript project per repo contract: package.json with scripts (dev: vite, build: vite build, test: vitest run), tsconfig, vite.config.ts with vite-plugin-pwa configured for asset precaching (Workbox), index.html, src/main.tsx (frozen after creation) mounting <App/> and calling serviceWorkerRegistration.register(), src/types.ts (frozen) with all shared types (Direction, Position, Tile, GhostName, GhostMode, GameScreen, GameState, GameAction), src/data/mazeLayout.ts (frozen) with LEVEL_1_LAYOUT/POWER_PELLET_POSITIONS/TUNNEL_ROWS/GHOST_HOUSE_BOUNDS, src/config/colorPalettes.ts with DEFAULT_GHOST_COLORS/COLORBLIND_GHOST_COLORS, and src/serviceWorkerRegistration.ts implementing register()/unregister(). Also create interface stub files (throw new Error('not implemented')) for every remaining module path in the contract so parallel branches compile. Run a bundle-size audit config (rollup-plugin-visualizer or similar) to enforce <2MB budget.
### ASSIGN-002 -> senior-frontend [senior]
- Priority: high | Complexity: simple
- Configure .github/workflows/ci.yml GitHub Actions pipeline: install deps, lint, run `vitest run`, run `vite build`, and deploy dist/ to static hosting on push to the system branch. Depends on scaffold's package.json scripts existing.
### ASSIGN-003 -> senior-frontend [senior]
- Priority: critical | Complexity: moderate
- Implement src/engine/maze.ts: TILE_SIZE constant, MazeGrid class (wall/corridor/dot/pellet/tunnel/ghost-house tile tracking, remaining-dot counter, tile queries used by movement/collision), and createMazeFromLayout(LEVEL_1_LAYOUT). Use frozen src/data/mazeLayout.ts and src/types.ts. Write Vitest unit tests in src/__tests__ covering dot-eaten count reporting and tile classification.
### ASSIGN-004 -> principal-frontend [principal]
- Priority: critical | Complexity: very-complex
- Implement the full src/render/canvasRenderer.ts module (single owner for the whole project): renderMaze (walls/corridors/dots/4 pellets/tunnel/ghost house distinct visuals using MazeGrid), renderPacman (chomp/direction animation), renderGhost (color palette, chase/scatter/frightened flashing/eaten-eyes states), and renderFruit. Wire the colorblind palette preference (DEFAULT_GHOST_COLORS vs COLORBLIND_GHOST_COLORS from MOD-PALETTES, sourced via MOD-STORAGE setting) into renderGhost's color selection. This single file will be consumed later by GameplayScreen and the game loop; do not split it across branches.
### ASSIGN-005 -> senior-frontend [senior]
- Priority: high | Complexity: moderate
- Implement src/ui/GameplayScreen.tsx hosting the <canvas>, handling responsive resize (375px-2560px) via ResizeObserver/window resize listeners without reload, and preparing hooks for the game loop/renderer integration (final wiring happens in App.tsx by the integration assignment). Write RTL/Vitest responsive rendering tests.
### ASSIGN-006 -> senior-frontend [senior]
- Priority: critical | Complexity: complex
- Implement src/entities/pacman.ts: PacMan class (position, facing direction, chomp animation state) and createPacMan factory. Implement continuous-movement rules using MazeGrid tile queries (turn only at valid corridor intersections, stop at walls, tunnel wraparound). Write Vitest tests for movement/turn rules.
### ASSIGN-007 -> junior-react [junior]
- Priority: high | Complexity: moderate
- Implement src/input/inputManager.ts: InputManager class and createInputManager normalizing keyboard (arrow keys/WASD), swipe gestures, and pause/resume key bindings into a single desired-direction signal, processed within the same animation frame with most-recent-key precedence. Write Vitest unit tests.
### ASSIGN-008 -> junior-react [junior]
- Priority: medium | Complexity: simple
- Implement src/ui/OnScreenControls.tsx: on-screen directional buttons (tap/hold) that feed the same desired-direction signal as InputManager, visible/usable at 375px viewport width.
### ASSIGN-009 -> senior-frontend [senior]
- Priority: critical | Complexity: complex
- Implement src/entities/ghost.ts (Ghost class, createGhost) and src/entities/ghostAI.ts (chooseTarget dispatcher plus chooseTargetBlinky/Pinky/Inky/Clyde implementing direct-chase, ambush-ahead, flank, and chase/random-hybrid personalities). Write Vitest tests for each targeting function against fixed Pac-Man/Blinky positions.
### ASSIGN-010 -> senior-frontend [senior]
- Priority: high | Complexity: complex
- Extend ghost.ts/ghostAI.ts (created in ASSIGN-009, same branch) with scatter/chase timer alternation driven by Difficulty Config durations, and staggered ghost-house release sequencing at level start and after life loss. Write Vitest tests for timer alternation and release sequencing.
### ASSIGN-011 -> senior-frontend [senior]
- Priority: critical | Complexity: very-complex
- Extend ghost.ts (same branch) with frightened-state transition (reverse direction, uniform color, reduced speed) on power pellet collision, scared-duration timer with last-2-seconds flashing, and eaten-ghost eyes return-to-house + regeneration. Implement death animation and level reset (Pac-Man/ghosts to start positions, previously-eaten dots/pellets remain eaten) coordinating with MOD-GAME-STATE (built in a later branch; leave a documented reducer-action contract). Write Vitest tests for frightened/eaten transitions and RTL tests for death/life-loss/level-reset flow.
### ASSIGN-012 -> junior-react [junior]
- Priority: high | Complexity: moderate
- Implement src/engine/collision.ts: checkPacmanGhostCollision (distinguishing normal/frightened/eaten ghost outcomes), checkPacmanDotCollision (dot vs power pellet), and checkPacmanFruitCollision, using MazeGrid/PacMan/Ghost/Fruit state.
### ASSIGN-013 -> junior-react [junior]
- Priority: high | Complexity: simple
- Implement src/engine/scoring.ts: DOT_POINTS (10), PELLET_POINTS (50), GHOST_EAT_SEQUENCE (200/400/800/1600), EXTRA_LIFE_THRESHOLD (10000), and calculateGhostEatPoints with combo counter reset on new power pellet. Write Vitest tests for the escalating combo sequence.
### ASSIGN-014 -> senior-frontend [senior]
- Priority: high | Complexity: moderate
- Implement src/entities/fruit.ts: FRUIT_TABLE, Fruit type, shouldSpawnFruit (true at ~70th and ~170th dot eaten per level, max 2 spawns/level), and createFruit (level-based type/points). Integrate spawn/expire lifecycle notes for the game loop (actual loop wiring happens in the integration branch). Write Vitest tests for spawn thresholds and expiration.
### ASSIGN-015 -> junior-react [junior]
- Priority: high | Complexity: moderate
- Implement src/engine/difficulty.ts: LevelConfig type and getLevelConfig(level) providing deterministic, escalating ghost speed / scared duration / scatter-chase durations / fruit type for 20+ levels, capping/plateauing thereafter (level 21 === level 40 values). Write Vitest tests asserting the curve and cap.
### ASSIGN-016 -> principal-frontend [principal]
- Priority: critical | Complexity: very-complex
- Implement src/engine/gameState.ts (single owner): initialGameState and gameReducer covering screen transitions (start->countdown->gameplay->pause->levelComplete->gameOver), scoring integration (dot/pellet/ghost/fruit points, extra-life threshold grant with sound-cue flag), game-over transition when lives reach 0, and level-complete detection/transition (using MazeGrid remaining-dot count and getLevelConfig for the next level). Write Vitest tests for scoring reducer logic and level-complete/game-over transitions.
### ASSIGN-017 -> senior-frontend [senior]
- Priority: high | Complexity: complex
- Implement the screen components dispatching against gameReducer actions: StartScreen.tsx (title, high score display placeholder wired later, start control), CountdownScreen.tsx (3-2-1-GO sequence, no entity movement), PauseOverlay.tsx (Paused message, freeze/resume), LevelCompleteScreen.tsx (completed level number, auto-advance to countdown), GameOverScreen.tsx (final score, initials entry when isHighScore, replay control). Each is a distinct file per contract; keep them decoupled and driven purely by GameState/dispatch props.
### ASSIGN-018 -> senior-frontend [senior]
- Priority: medium | Complexity: moderate
- Write RTL/Vitest tests: GameOverScreen high-score flow (isHighScore true shows initials entry, submitScore called on confirm) and full screen-flow transition tests (start->countdown->gameplay->pause->levelComplete->gameOver->replay).
### ASSIGN-019 -> senior-frontend [senior]
- Priority: high | Complexity: complex
- Implement src/audio/audioManager.ts: AudioManager class and createAudioManager using Web Audio API for overlapping SFX (waka-waka, pellet, ghost-eat, death, fruit, extra life, startup jingle) that don't clip each other, a looping siren whose playback rate increases as dots are consumed, and a global mute switch. Write Vitest tests for mute behavior and siren pitch scaling.
### ASSIGN-020 -> junior-react [junior]
- Priority: high | Complexity: moderate
- Implement src/persistence/storage.ts (getSetting/setSetting localStorage wrapper for mute + colorblind settings) and src/persistence/highScores.ts (HighScoreEntry type, getHighScores, submitScore, isHighScore) maintaining a sorted top-10 list. Write Vitest tests verifying persistence across simulated reloads and list ordering/cap.
### ASSIGN-021 -> junior-react [junior]
- Priority: high | Complexity: moderate
- Implement src/ui/HUD.tsx (default export) showing score/lives/level/current high score, updating in real time when the session score surpasses the persisted high score. Also wire the high-score display into StartScreen.tsx (top entry from getHighScores) — coordinate with the screens branch since StartScreen.tsx is owned there; only append the high-score read/display snippet, do not restructure the file.
### ASSIGN-022 -> junior-react [junior]
- Priority: medium | Complexity: simple
- Implement src/ui/SettingsPanel.tsx: mute toggle and colorblind-palette toggle, persisting choices via getSetting/setSetting (MOD-STORAGE).
### ASSIGN-023 -> senior-frontend [senior]
- Priority: high | Complexity: moderate
- Add keyboard navigation and visible focus-visible CSS styling across StartScreen, SettingsPanel, PauseOverlay, GameOverScreen, and OnScreenControls (Tab/Enter/Space/arrow-key operability). Modify only focus/tabindex/CSS concerns in these existing files without altering their core logic. Write RTL accessibility tests.
### ASSIGN-024 -> principal-frontend [principal]
- Priority: critical | Complexity: very-complex
- Implement src/App.tsx (composition root rendering the correct screen from GameState.screen: StartScreen/CountdownScreen/GameplayScreen/PauseOverlay/LevelCompleteScreen/GameOverScreen, hosting HUD/SettingsPanel/OnScreenControls) and src/engine/gameLoop.ts (startGameLoop, TARGET_FPS) driving the 60fps requestAnimationFrame tick: advance PacMan (input desired-direction from InputManager), Ghosts (ghostAI targeting, scatter/chase/frightened/eaten timers, house release), Fruit spawn/expire, run collision checks (dot/pellet/ghost/fruit), apply scoring via gameReducer dispatch, apply difficulty via getLevelConfig, trigger AudioManager cues and canvasRenderer draw calls each frame. Import and wire EVERY module: MazeGrid, PacMan, Ghost/ghostAI, collision, fruit, difficulty, gameState, InputManager, canvasRenderer, AudioManager, storage/highScores, and all screen/HUD/controls/settings components. This is the final integration; nothing should remain orphaned/unused.
### ASSIGN-025 -> senior-frontend [senior]
- Priority: critical | Complexity: complex
- Verify offline playability (disable network after first load, confirm service worker precache serves the full playable game), verify 60fps sustained over a 30s session with no console errors, and confirm production build is under 2MB. Write a Vitest/RTL end-to-end integration test that plays through start->countdown->gameplay (move, eat dot/pellet, encounter ghost, collect fruit)->pause->level complete->game over without manual intervention.
