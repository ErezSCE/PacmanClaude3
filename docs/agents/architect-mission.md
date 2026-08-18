# Architect Mission Report

**Agent**: architect  
**Generated**: 2026-08-18T10:16:57.052Z

---

## Architecture Style

Client-only single-page application (in-browser game engine embedded in a React shell; no backend server)

## Components

- **React UI Shell** (ui): Top-level React application that renders the correct screen (start, countdown, gameplay, pause, level complete, game over) based on game state, and hosts HUD, settings, and on-screen controls.
- **Game State Machine** (service): Holds the authoritative game state (screen, score, lives, level, dots eaten) and transitions it via a reducer in response to game and UI events.
- **Game Loop** (service): Drives the 60fps requestAnimationFrame update/render cycle: advances Pac-Man, ghosts, fruit, collisions, scoring and difficulty each tick, then triggers rendering.
- **Maze Module** (domain-module): Represents the maze grid (walls, corridors, dots, power pellets, tunnel, ghost house), tracks remaining dots, and exposes tile queries used by movement/collision logic.
- **Pac-Man Controller** (domain-module): Encapsulates Pac-Man's position, facing direction, chomp animation state, and continuous-movement rules (turns only at valid corridors, stops at walls).
- **Ghost AI Engine** (domain-module): Implements the four ghost personalities (direct chase, ambush-ahead, flank, chase/random hybrid), chase/scatter timers, frightened/eaten states, and house release logic.
- **Collision Detection** (domain-module): Detects Pac-Man/dot, Pac-Man/pellet, Pac-Man/ghost, and Pac-Man/fruit overlaps each tick and reports the outcome (eaten dot, eaten pellet, death, ghost eaten, fruit collected).
- **Fruit Manager** (domain-module): Spawns bonus fruit at the 70th and 170th dot per level, assigns level-based fruit type/points, and expires uncollected fruit.
- **Difficulty Config** (domain-module): Provides per-level tuning (ghost speed, scared duration, scatter/chase durations, fruit type) for 20+ levels, capping out at the hardest values thereafter.
- **Scoring** (domain-module): Central scoring rules: dot/pellet points, escalating ghost-eat combo (200/400/800/1600), fruit points, and the 10,000-point extra-life threshold.
- **Input Handler** (service): Normalizes keyboard (arrow keys/WASD), swipe gestures, and on-screen directional buttons into a single desired-direction signal for Pac-Man; also handles pause/resume key bindings.
- **Canvas Renderer** (ui): Draws the maze, dots/pellets, Pac-Man (with chomp/direction animation), ghosts (with color palette and frightened/eyes states), and fruit onto an HTML5 canvas each frame.
- **Audio Manager** (service): Loads and plays all sound effects (waka-waka, pellet, ghost-eat, death, fruit, extra life, startup jingle) and the looping siren whose pitch increases as dots are consumed; supports global mute.
- **Persistence Service** (service): Wraps browser localStorage to persist the top-10 high score list, current high score, mute setting, and colorblind palette preference across sessions.
- **Service Worker** (infra): Precaches the app shell, code, images, and audio assets on first load so the game is fully playable offline afterward (PWA behavior).

## Tech Stack

- **frontend**: React 18 + TypeScript — Explicit user requirement. React + TypeScript gives strong typing for the many interacting game entities (Pac-Man, 4 ghosts, maze, fruit) and a huge ecosystem for testing (RTL) and tooling, while TypeScript catches state-machine/type errors (Direction, GhostMode, GameScreen) at compile time that would otherwise surface as runtime bugs in a real-time game.
- **rendering**: HTML5 Canvas 2D API — The game is a simple 2D tile-based maze with a handful of sprites; Canvas 2D easily sustains 60fps for this entity count with zero extra dependency weight, keeping the bundle well under 2MB. SVG would incur DOM-diffing overhead for constantly redrawn elements, and WebGL/Pixi.js is unnecessary complexity for a game with no need for shaders or thousands of sprites.
- **build tool**: Vite — Vite provides near-instant dev server startup, native TypeScript/JSX support, tiny production bundles via Rollup, and first-class PWA tooling (vite-plugin-pwa) — directly supporting the <2MB and offline requirements. CRA is unmaintained/deprecated; hand-rolled Webpack adds configuration overhead with no benefit for this project's size.
- **state management**: React useReducer + Context (Game State Machine) — The game's UI-level state (current screen, score, lives, level) is a simple, well-defined state machine with few consumers; useReducer/Context handles this with zero extra dependencies. Redux Toolkit would add boilerplate and bundle size for a single-player, single-page game; Zustand is a fine alternative but unnecessary given React's built-in tools suffice.
- **game loop / entities**: Plain TypeScript modules driven by requestAnimationFrame — A full game framework like Phaser bundles physics/tilemap/audio systems far beyond what a single maze game needs, working against the <2MB budget. Hand-written TypeScript modules for maze/entities/AI give full control over the exact ghost-personality and difficulty-curve rules described in the spec, with no framework lock-in.
- **backend**: None — fully client-side game — All requirements (high scores, settings, offline play) are single-player and local to the browser; no multiplayer, accounts, or server-authoritative logic is specified. A server would add hosting cost, latency, and an offline-support liability with zero functional benefit — violating the proportionality principle for a v1 arcade clone.
- **database/storage**: Browser localStorage — The only persisted data is a top-10 high score list and a couple of settings flags — trivially small, synchronous, and simple with localStorage. IndexedDB's async API and larger surface area is unwarranted for this data size; a remote database would require a backend and network dependency, breaking the offline requirement.
- **auth**: None (no accounts) — The game is single-player with no user accounts, profiles, or cross-device sync requirements — only local 3-letter initials for high scores. Adding an auth provider would introduce unnecessary complexity, cost, and an online dependency.
- **messaging**: None (in-process function calls only) — There is no multiplayer or server communication in this spec; all component interaction happens synchronously within a single browser tab via direct module calls in the game loop, so no messaging infrastructure is needed.
- **audio**: Web Audio API — Web Audio API supports precise, low-latency triggering of overlapping short SFX (waka-waka, pellet, death) and, critically, real-time playback-rate/pitch control needed to speed up the looping siren as dots are eaten — something plain <audio> tags cannot do cleanly. Howler.js is a reasonable alternative but adds a dependency for functionality the native API already covers well.
- **offline/PWA**: vite-plugin-pwa (Workbox-generated service worker) — vite-plugin-pwa auto-generates a Workbox service worker tuned to precache the Vite build output, directly satisfying the 'works offline after first load' requirement with minimal manual maintenance. A hand-written service worker is more error-prone to keep in sync with build output; omitting offline support would violate an explicit requirement.
- **testing**: Vitest + React Testing Library — Vitest shares Vite's config/transform pipeline (no separate Babel/webpack setup), runs fast, and is API-compatible with Jest, making it ideal for unit-testing pure game logic (ghost AI targeting, collision, scoring, difficulty curves) plus RTL for screen/flow tests. Jest would require duplicate build tooling; Cypress component testing is heavier than needed for logic-focused unit tests.
- **infra/hosting**: Static hosting (Netlify/Vercel/GitHub Pages) serving the Vite build output — The entire app is a static bundle with no server-side logic, so a static host is the simplest, cheapest, and fastest way to serve it globally via CDN. Kubernetes/containers would add orchestration overhead with no scaling need for a static single-player game, violating the proportionality principle.
- **CI/CD**: GitHub Actions (lint, test, build, deploy on push) — GitHub Actions integrates natively with the repo without extra account/service setup, has first-class support for Node/Vite projects and free tier suitable for this project's size, and can deploy the static build directly to the chosen static host.

## Epics

- **EPIC-001** Maze Rendering & Core World: Build the maze grid data model (walls, corridors, dots, 4 power pellets, tunnel, ghost house) and render it on canvas at 60fps across screen sizes 375px–2560px.
- **EPIC-002** Pac-Man Movement & Controls: Implement continuous Pac-Man movement, wall-stopping, chomp/direction animation, and input via arrow keys/WASD, swipe gestures, and on-screen directional buttons.
- **EPIC-003** Ghost AI & Behavior States: Implement the four distinct ghost targeting personalities, chase/scatter timer alternation, and ghost-house release sequencing at level start and after death.
- **EPIC-004** Power Pellets & Scared/Eaten Ghost Mechanics: Implement power pellet consumption triggering frightened ghosts (color change, reversal, slowdown, flashing warning), eaten-ghost eyes returning home and regenerating, and escalating eat-combo scoring.
- **EPIC-005** Scoring, Lives & Extra Life: Implement dot/pellet/ghost/fruit scoring rules, life loss on ghost collision with death animation, level reset preserving remaining dots, and the 10,000-point extra life bonus.
- **EPIC-006** Bonus Fruit: Spawn level-specific bonus fruit after ~70 and ~170 dots eaten, award correct points on collection, and auto-expire uncollected fruit.
- **EPIC-007** Level Progression & Difficulty Scaling: Detect level completion (all dots/pellets eaten), advance to the next level on the same layout with increased ghost speed, shorter scared duration, and more chase time, across 20+ levels with a difficulty cap.
- **EPIC-008** Game Screens & Flow: Implement Start, Countdown, Gameplay, Pause, Level Complete, and Game Over screens with correct transitions, freezing on pause, and replay flow.
- **EPIC-009** Audio System: Implement all sound effects (jingle, dot-eat, pellet, ghost-eat, death, fruit, extra life), a looping siren whose pitch rises as dots deplete, and a global mute toggle.
- **EPIC-010** High Score Persistence: Maintain a top-10 high score list with initials entry on qualifying Game Over, persisted in localStorage and displayed on the Start Screen and HUD across sessions.
- **EPIC-011** Accessibility & Responsive UI: Ensure full keyboard operability of menus and gameplay, visible focus indicators, a colorblind-friendly ghost palette toggle, and responsive layout from mobile to large desktop.
- **EPIC-012** Offline Support & Performance Budget: Package and cache all assets via a service worker for offline play after first load, and keep total bundle size under 2MB while sustaining 60fps gameplay.

## Architecture Diagram

```mermaid
flowchart TD
  Main[main.tsx entry] --> UI[React UI Shell]
  UI --> GS[Game State Machine]
  GS --> GL[Game Loop]
  IN[Input Handler] --> PM[Pac-Man Controller]
  IN --> UI
  GL --> MZ[Maze Module]
  GL --> PM
  GL --> GH[Ghost AI Engine]
  GL --> COL[Collision Detection]
  GL --> FR[Fruit Manager]
  GL --> DIFF[Difficulty Config]
  GL --> SCORE[Scoring]
  GL --> REND[Canvas Renderer]
  GL --> AUD[Audio Manager]
  MZ --> REND
  PM --> REND
  GH --> REND
  FR --> REND
  REND --> CANVAS["(HTML5 Canvas)"]
  UI --> AUD
  UI --> PERSIST[Persistence Service]
  GS --> PERSIST
  PERSIST --> LS["(localStorage)"]
  Main --> SW[Service Worker]
  SW --> CACHE["(Browser Cache Storage)"]
  UI --> SW
```
