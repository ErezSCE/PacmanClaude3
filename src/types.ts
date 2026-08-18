/** Shared types for the Pac-Man game — FROZEN: do not modify */

export type Direction = 'up' | 'down' | 'left' | 'right';

export interface Position {
  x: number;
  y: number;
}

export interface Tile {
  type: 'wall' | 'corridor' | 'dot' | 'pellet' | 'tunnel' | 'ghostHouse' | 'empty';
  eaten: boolean;
}

export type GhostName = 'blinky' | 'pinky' | 'inky' | 'clyde';

export type GhostMode = 'chase' | 'scatter' | 'frightened' | 'eaten';

export type GameScreen =
  | 'start'
  | 'countdown'
  | 'gameplay'
  | 'pause'
  | 'levelComplete'
  | 'gameOver';

export interface GameState {
  screen: GameScreen;
  score: number;
  highScore: number;
  lives: number;
  level: number;
  dotsEaten: number;
  totalDots: number;
  powerPelletActive: boolean;
  frightTimer: number;
  extraLifeAwarded: boolean;
}

export type GameAction =
  | { type: 'START_GAME' }
  | { type: 'COUNTDOWN_COMPLETE' }
  | { type: 'PAUSE' }
  | { type: 'RESUME' }
  | { type: 'EAT_DOT' }
  | { type: 'EAT_PELLET' }
  | { type: 'EAT_GHOST'; combo: number }
  | { type: 'EAT_FRUIT'; points: number }
  | { type: 'PACMAN_DEATH' }
  | { type: 'LEVEL_COMPLETE' }
  | { type: 'GAME_OVER' }
  | { type: 'RESET' }
  | { type: 'SET_HIGH_SCORE'; score: number }
  | { type: 'EXTRA_LIFE' }
  | { type: 'SET_FRIGHT_TIMER'; time: number }
  | { type: 'DEACTIVATE_POWER_PELLET' };
