import type { Position } from '../types';

/** Checks collision between Pac-Man and a ghost. */
export function checkPacmanGhostCollision(
  _pacmanPos: Position,
  _ghostPos: Position,
  _threshold?: number
): boolean {
  throw new Error('not implemented');
}

/** Checks if Pac-Man is on a dot tile. */
export function checkPacmanDotCollision(
  _pacmanPos: Position
): boolean {
  throw new Error('not implemented');
}

/** Checks if Pac-Man is on a fruit tile. */
export function checkPacmanFruitCollision(
  _pacmanPos: Position,
  _fruitPos: Position | null,
  _threshold?: number
): boolean {
  throw new Error('not implemented');
}
