# Product Manager Mission Report

**Agent**: product-manager  
**Generated**: 2026-08-18T10:20:59.617Z

---

## User Stories (36)

### US-001: As a player, I want to see the maze rendered with walls, corridors, dots, four power pellets, a tunnel, and the ghost house
- So that: I can visually navigate and understand the game world
- AC: On entering the Gameplay screen, the canvas renders all wall/corridor tiles matching LEVEL_1_LAYOUT; All dots and exactly 4 power pellets are rendered at their defined positions from POWER_PELLET_POSITIONS; Tunnel openings (per TUNNEL_ROWS) and the ghost house (per GHOST_HOUSE_BOUNDS) are visibly distinct from corridor tiles; MazeGrid correctly reports remaining dot count after tiles are marked eaten
### US-002: As a player, I want the maze canvas to scale and remain legible from 375px to 2560px viewport widths
- So that: I can play comfortably on phone or desktop
- AC: At 375px viewport width the maze fits without horizontal scroll and all tiles remain proportionally sized; At 2560px viewport width the maze scales up without pixelation or layout breakage; Resizing the browser window at runtime updates canvas dimensions without reloading the page
### US-003: As a player, I want to control Pac-Man using arrow keys or WASD
- So that: I can navigate the maze using a keyboard
- AC: Pressing any arrow key or WASD key sets Pac-Man's desired direction; The most recently pressed valid direction key takes precedence over the previous one; Input is captured with no perceptible lag (processed within the same animation frame)
### US-004: As a mobile player, I want to control Pac-Man via swipe gestures or on-screen directional buttons
- So that: I can play on a touchscreen device without a keyboard
- AC: A swipe in any of the four cardinal directions sets Pac-Man's desired direction accordingly; Tapping/holding an on-screen directional button sets the same desired-direction signal as keyboard input; On-screen controls are visible and usable on a 375px-wide viewport
### US-005: As a player, I want Pac-Man to move continuously in his current direction and stop only at walls, turning only at valid corridors
- So that: movement feels authentic to the classic game
- AC: Pac-Man continues moving in his last direction until blocked by a wall tile; A queued turn is applied only when Pac-Man is aligned with a corridor intersection that permits that direction; Pac-Man does not pass through wall tiles under any input combination
### US-006: As a player, I want Pac-Man's mouth to chomp and his sprite to face his direction of travel
- So that: the game feels visually alive and readable
- AC: The chomp animation cycles open/closed while Pac-Man is moving and pauses when stopped; Pac-Man's rendered orientation matches his current facing direction (up/down/left/right)
### US-007: As a player, I want each of the four ghosts to use a distinct targeting personality (direct chase, ambush-ahead, flank, chase/random hybrid)
- So that: the game presents varied and interesting challenge
- AC: chooseTargetBlinky returns Pac-Man's current tile as the target; chooseTargetPinky returns a tile several tiles ahead of Pac-Man's current direction; chooseTargetInky returns a flanking tile computed from Blinky's and Pac-Man's positions; chooseTargetClyde alternates between chase and a scatter/random target based on distance to Pac-Man
### US-008: As a player, I want ghosts to alternate between scatter and chase modes on a timer
- So that: the ghosts' behavior matches the classic game's rhythm
- AC: Ghosts begin in scatter mode and switch to chase mode after the level's configured scatter duration elapses; Mode alternates repeatedly per Difficulty Config timings for the current level; Mode switches do not occur while any ghost is frightened or eaten
### US-009: As a player, I want ghosts to leave the ghost house one at a time with short delays at level start and after I lose a life
- So that: the difficulty ramps up gradually rather than all at once
- AC: At level start, only one ghost is outside the ghost house initially, with subsequent ghosts releasing after a delay; After Pac-Man loses a life, all ghosts reset into the ghost house and release again in the same staggered sequence
### US-010: As a player, I want eating a power pellet to make all ghosts frightened (color change, immediate reversal, slower speed)
- So that: I get a temporary advantage over the ghosts
- AC: Immediately after a power pellet collision, all active (non-eaten) ghosts reverse their current direction of travel; All frightened ghosts render in the uniform vulnerable color and move at a reduced speed for the level's configured scared duration
### US-011: As a player, I want frightened ghosts to flash during the last two seconds before returning to normal
- So that: I get a warning before it becomes dangerous to approach them
- AC: Ghosts visibly flash/alternate colors starting exactly 2 seconds before the scared timer expires; Ghosts return to normal color and full speed the instant the scared timer reaches zero
### US-012: As a player, I want to eat a frightened ghost and see it become eyes that travel back to the ghost house and regenerate
- So that: I can score points and the ghost rejoins play instead of ending the game permanently
- AC: When Pac-Man collides with a frightened ghost, that ghost transitions to an 'eaten/eyes' state and is no longer a death threat; The eaten ghost travels back to the ghost house bounds and regenerates into its normal active state after arriving
### US-013: As a player, I want escalating points (200/400/800/1600) for eating multiple ghosts within one power pellet's effect
- So that: chaining multiple ghost captures is rewarded
- AC: The first ghost eaten after a power pellet awards 200 points, the second 400, the third 800, the fourth 1600; The combo counter resets to the first tier when a new power pellet is eaten
### US-014: As a player, I want to earn correct points for eating dots, pellets, ghosts, and fruit
- So that: my score accurately reflects my in-game performance
- AC: Eating a regular dot adds 10 points to the score; Eating a power pellet adds 50 points to the score; Ghost-eat and fruit points match the values from calculateGhostEatPoints and FRUIT_TABLE respectively
### US-015: As a player, I want to lose a life with a death animation when a non-scared ghost touches me, and have the level reset with remaining dots intact
- So that: the risk/reward of ghost encounters feels fair and consistent
- AC: Colliding with a non-frightened, non-eaten ghost decrements lives by 1 and plays a death animation before resuming; After the death animation, Pac-Man and ghosts reset to starting positions while previously eaten dots/pellets remain eaten
### US-016: As a player, I want to earn an extra life when my score reaches 10,000 points
- So that: I'm rewarded for strong performance
- AC: The extra life is granted exactly once when the score crosses the EXTRA_LIFE_THRESHOLD; The lives counter visibly increments and an extra-life sound cue is triggered at that moment
### US-017: As a player, I want the game to end and show my final score when all lives are lost
- So that: I get clear closure on a completed play session
- AC: When lives reach 0 after a death, the game transitions to the Game Over screen instead of resetting the level; The Game Over screen displays the exact final score achieved during that session
### US-018: As a player, I want bonus fruit to appear near the center of the maze after roughly 70 and 170 dots have been eaten in a level
- So that: I have extra scoring opportunities during play
- AC: shouldSpawnFruit returns true once when the dot-eaten count reaches the level's first threshold (~70) and again at (~170); No more than two fruit spawns occur per level regardless of further dot consumption
### US-019: As a player, I want fruit to award the correct level-based points when collected and to disappear automatically if not collected in time
- So that: bonus fruit behaves predictably and fairly
- AC: Colliding with active fruit awards points matching FRUIT_TABLE for the current level (e.g., Cherry=100 on level 1); Fruit that is not collected within its expiration window is removed from the maze and can no longer be collected
### US-020: As a player, I want to advance to the next level, on the same maze layout, with increased ghost speed and difficulty, once all dots and pellets are eaten
- So that: the game keeps me challenged as I progress
- AC: Level completion is detected the instant the maze's remaining dot/pellet count reaches zero; The next level starts on the same layout with ghost speed, scared duration, and scatter/chase timers matching getLevelConfig for the new level number
### US-021: As a player, I want difficulty to stop increasing and plateau after level 20+
- So that: extremely high levels remain playable rather than becoming impossible
- AC: getLevelConfig returns identical (capped) values for level 21 and level 40; No difficulty parameter (ghost speed, scared duration, scatter/chase durations) exceeds its capped value at any level
### US-022: As a player, I want a Start Screen showing the game title, current high score, and a way to begin playing
- So that: I have a clear entry point into the game
- AC: The Start Screen displays the game title and the persisted all-time high score on load; Activating the start control (via mouse, touch, or keyboard) transitions the game to the Countdown screen
### US-023: As a player, I want a brief '3…2…1…GO!' countdown before gameplay begins
- So that: I have a moment to prepare before the level starts
- AC: The Countdown screen displays 3, 2, 1, then GO! in sequence before automatically transitioning to Gameplay; No player movement or ghost movement occurs during the countdown
### US-024: As a player, I want to pause and resume the game with everything freezing while paused
- So that: I can take a break without losing progress
- AC: Triggering pause (key binding or button) stops the game loop's entity updates and displays a 'Paused' message; Resuming returns all entities to their exact pre-pause positions/states and continues updates seamlessly
### US-025: As a player, I want a brief Level Complete transition screen when I clear all dots and pellets
- So that: I get clear feedback before the next level begins
- AC: The Level Complete screen appears immediately after the last dot/pellet is eaten and shows the completed level number; The game automatically transitions to the next level's Countdown after a brief delay
### US-026: As a player, I want a Game Over screen showing my final score, an initials entry if I made the high score list, and a replay option
- So that: I can see my result, be recognized for a high score, and play again easily
- AC: The Game Over screen always displays the final score achieved that session; If isHighScore returns true for the final score, a 3-letter initials entry field is shown and submitScore is called on confirmation; A visible replay control returns the game to the Start Screen or directly restarts a new session
### US-027: As a player, I want sound effects for dots, pellets, ghost-eating, death, fruit, extra life, and the startup jingle
- So that: the game feels authentic and provides audio feedback
- AC: Each defined game event (dot eaten, pellet eaten, ghost eaten, death, fruit collected, extra life, level/life start jingle) triggers its corresponding distinct sound via AudioManager; Sounds can overlap without cutting each other off (e.g., waka-waka repeats do not clip)
### US-028: As a player, I want a looping siren whose pitch rises as dots are consumed
- So that: I feel increasing tension as the level nears completion
- AC: The siren loops continuously during active gameplay without audible gaps; The siren's playback rate/pitch increases measurably as the proportion of remaining dots decreases
### US-029: As a player, I want a mute toggle that silences all game audio
- So that: I can play without sound when needed
- AC: Activating mute stops all currently playing and future sounds, including the siren, until unmuted; The mute setting persists across page reloads via the Persistence Service
### US-030: As a player, I want my top-10 high scores to be saved across browser sessions
- So that: I can track my best performances over time
- AC: submitScore adds a qualifying score with initials to localStorage and getHighScores returns it after a full page reload; The stored list never exceeds 10 entries and remains sorted from highest to lowest score
### US-031: As a player, I want to see the current high score on the Start Screen and HUD during gameplay
- So that: I always know what score I'm trying to beat
- AC: The Start Screen shows the top entry from getHighScores on load; The HUD updates the displayed high score in real time if the current session's score surpasses it
### US-032: As a keyboard-only user, I want to operate all menus and gameplay entirely via keyboard, with visible focus indicators
- So that: I can play the game without needing a mouse or touch input
- AC: Every interactive control (Start, Settings, Pause, Game Over replay, initials entry) is reachable and operable via Tab/Enter/Space and arrow keys; Every focusable element shows a clearly visible focus outline/indicator when navigated to via keyboard
### US-033: As a colorblind player, I want a toggle that switches ghost colors to a colorblind-friendly palette
- So that: I can visually distinguish the ghosts
- AC: Enabling the colorblind toggle in Settings renders all ghosts using COLORBLIND_GHOST_COLORS instead of DEFAULT_GHOST_COLORS; The palette preference persists across sessions via the Persistence Service
### US-034: As a player, I want the game to remain playable offline after the first successful load
- So that: I don't need an internet connection to keep playing
- AC: After the first load, the service worker precaches app shell, code, images, and audio assets; Reloading the page with the network disabled still loads and renders a fully playable game
### US-035: As a player, I want the game to load quickly and run at a smooth 60fps
- So that: gameplay feels responsive on both mobile and desktop devices
- AC: The total production build (JS, CSS, images, audio) is under 2MB; Sustained gameplay measured over a 30-second session averages at least 60fps with no dropped-frame input lag
### US-036: As a player, I want all game components (maze, Pac-Man, ghosts, input, rendering, audio, scoring, fruit, HUD, screens) wired together in the main App and game loop
- So that: the game is a single, fully interactive, playable application rather than a set of disconnected pieces
- AC: Launching the app shows the Start Screen, and playing through countdown, gameplay (moving, eating dots/pellets, encountering ghosts, collecting fruit), pause, level completion, and game over all function end-to-end without manual intervention; All independently-built modules (state, loop, entities, AI, collision, rendering, audio, persistence, input) are invoked from App.tsx/gameLoop.ts with no orphaned or unused module; The full play-through loop runs at the target frame rate with no console errors

## Tasks (71)

- **TASK-001** [infra/Vite, React 18, TypeScript] Initialize Vite + React + TypeScript project scaffold
- **TASK-002** [infra/GitHub Actions] Configure GitHub Actions CI pipeline
- **TASK-003** [frontend/TypeScript] Implement MazeGrid class and createMazeFromLayout
- **TASK-004** [frontend/HTML5 Canvas 2D API] Implement renderMaze on HTML5 Canvas
- **TASK-005** [frontend/React 18, Canvas 2D API] Implement responsive GameplayScreen canvas host
- **TASK-006** [testing/Vitest] Unit tests for MazeGrid
- **TASK-007** [testing/Vitest, React Testing Library] Responsive rendering tests
- **TASK-008** [frontend/TypeScript] Implement PacMan entity class
- **TASK-009** [frontend/TypeScript, requestAnimationFrame] Implement Pac-Man continuous movement & wall-stopping logic
- **TASK-010** [frontend/TypeScript, DOM events] Implement InputManager
- **TASK-011** [frontend/React 18] Implement OnScreenControls component
- **TASK-012** [frontend/HTML5 Canvas 2D API] Implement renderPacman with chomp/direction animation
- **TASK-013** [testing/Vitest] Unit tests for Pac-Man movement rules
- **TASK-014** [testing/Vitest] Unit tests for InputManager
- **TASK-015** [frontend/TypeScript] Implement Ghost entity class
- **TASK-016** [frontend/TypeScript] Implement ghost AI targeting functions
- **TASK-017** [frontend/TypeScript, requestAnimationFrame] Implement chase/scatter timer alternation
- **TASK-018** [frontend/TypeScript] Implement ghost house release sequencing
- **TASK-019** [frontend/HTML5 Canvas 2D API] Implement renderGhost with color palette and mode states
- **TASK-020** [testing/Vitest] Unit tests for ghost AI targeting
- **TASK-021** [testing/Vitest] Unit tests for scatter/chase timers and house release
- **TASK-022** [frontend/TypeScript] Implement frightened-state transition on power pellet collision
- **TASK-023** [frontend/TypeScript] Implement scared-duration timer with flashing warning
- **TASK-024** [frontend/TypeScript] Implement eaten-ghost eyes return-home and regeneration
- **TASK-025** [frontend/TypeScript] Implement checkPacmanGhostCollision
- **TASK-026** [frontend/TypeScript] Implement calculateGhostEatPoints combo scoring
- **TASK-027** [frontend/HTML5 Canvas 2D API] Render frightened/flashing/eyes ghost visual states
- **TASK-028** [testing/Vitest] Unit tests for frightened/eaten ghost state transitions
- **TASK-029** [testing/Vitest] Unit tests for ghost-eat combo scoring
- **TASK-030** [frontend/TypeScript] Implement checkPacmanDotCollision and checkPacmanFruitCollision
- **TASK-031** [frontend/TypeScript, React useReducer] Implement scoring constants and reducer integration
- **TASK-032** [frontend/TypeScript, requestAnimationFrame] Implement death animation and level reset preserving dots
- **TASK-033** [frontend/TypeScript, React useReducer] Implement game-over transition in gameReducer
- **TASK-034** [frontend/React 18] Implement GameOverScreen component
- **TASK-035** [frontend/React 18] Implement HUD component
- **TASK-036** [testing/Vitest] Unit tests for scoring reducer logic
- **TASK-037** [testing/Vitest, React Testing Library] Tests for death/life-loss flow and level reset
- **TASK-038** [testing/React Testing Library, Vitest] RTL tests for GameOverScreen high score flow
- **TASK-039** [frontend/TypeScript] Implement fruit spawn eligibility and creation logic
- **TASK-040** [frontend/TypeScript, requestAnimationFrame] Integrate fruit spawn/expire lifecycle into game loop
- **TASK-041** [frontend/HTML5 Canvas 2D API] Implement renderFruit
- **TASK-042** [testing/Vitest] Unit tests for fruit spawn/expire logic
- **TASK-043** [frontend/TypeScript] Implement getLevelConfig and LevelConfig for 20+ levels
- **TASK-044** [frontend/TypeScript, React useReducer] Implement level-complete detection and level transition
- **TASK-045** [frontend/React 18] Implement LevelCompleteScreen component
- **TASK-046** [testing/Vitest] Unit tests for difficulty curve and cap
- **TASK-047** [testing/Vitest] Unit tests for level-complete detection and transition
- **TASK-048** [frontend/TypeScript, React useReducer] Implement initialGameState and gameReducer screen transitions
- **TASK-049** [frontend/React 18] Implement StartScreen component
- **TASK-050** [frontend/React 18] Implement CountdownScreen component
- **TASK-051** [frontend/React 18, TypeScript] Implement PauseOverlay component and pause freeze logic
- **TASK-052** [testing/React Testing Library, Vitest] RTL tests for full screen-flow transitions
- **TASK-053** [frontend/Web Audio API] Implement AudioManager core SFX playback
- **TASK-054** [frontend/Web Audio API] Implement looping siren with dynamic pitch
- **TASK-055** [frontend/Web Audio API, localStorage] Implement global mute toggle with persistence
- **TASK-056** [testing/Vitest] Unit tests for AudioManager mute and siren pitch
- **TASK-057** [frontend/localStorage API] Implement getSetting/setSetting localStorage wrapper
- **TASK-058** [frontend/localStorage API] Implement high score list persistence
- **TASK-059** [frontend/React 18] Wire high score display into HUD and StartScreen
- **TASK-060** [testing/Vitest] Unit tests for high score persistence logic
- **TASK-061** [frontend/React 18, CSS] Implement SettingsPanel with colorblind toggle
- **TASK-062** [frontend/CSS, React 18] Add keyboard navigation and focus-visible styling across menus
- **TASK-063** [frontend/TypeScript, Canvas 2D API] Wire colorblind palette preference into renderer
- **TASK-064** [testing/React Testing Library, Vitest] Accessibility RTL tests
- **TASK-065** [infra/vite-plugin-pwa, Workbox] Configure vite-plugin-pwa asset precaching
- **TASK-066** [frontend/Service Worker API] Implement service worker register/unregister functions
- **TASK-067** [infra/Vite, Rollup] Bundle-size audit and optimization
- **TASK-068** [testing/Vitest, Playwright (or manual Lighthouse/DevTools offline simulation)] Performance and offline verification tests
- **TASK-069** [frontend/React 18, TypeScript] Implement App.tsx integration wiring all components
- **TASK-070** [frontend/TypeScript, requestAnimationFrame] Implement startGameLoop full tick orchestration
- **TASK-071** [testing/React Testing Library, Vitest] End-to-end integration test of full play session
