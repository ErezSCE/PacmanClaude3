import type { GameState, GameAction } from '../types';

/** The initial game state used when the app first loads. */
export const initialGameState: GameState = {
  screen: 'start',
  score: 0,
  highScore: 0,
  lives: 3,
  level: 1,
  dotsEaten: 0,
  totalDots: 0,
  powerPelletActive: false,
  frightTimer: 0,
  extraLifeAwarded: false,
};

/** Reduces game state transitions in response to game actions. */
export function gameReducer(state: GameState, action: GameAction): GameState {
  throw new Error('not implemented');
}
