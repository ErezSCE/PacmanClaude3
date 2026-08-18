import type { Position, GhostName } from '../types';

/** Chooses a target tile for the given ghost based on its personality. */
export function chooseTarget(
  _ghostName: GhostName,
  _ghostPos: Position,
  _pacmanPos: Position,
  _pacmanDir: string,
  _blinkyPos: Position
): Position {
  throw new Error('not implemented');
}

export function chooseTargetBlinky(_pacmanPos: Position): Position {
  throw new Error('not implemented');
}

export function chooseTargetPinky(_pacmanPos: Position, _pacmanDir: string): Position {
  throw new Error('not implemented');
}

export function chooseTargetInky(
  _pacmanPos: Position,
  _pacmanDir: string,
  _blinkyPos: Position
): Position {
  throw new Error('not implemented');
}

export function chooseTargetClyde(_ghostPos: Position, _pacmanPos: Position): Position {
  throw new Error('not implemented');
}
