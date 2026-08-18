import type { Position, Direction } from '../types';

/** Pac-Man entity with position, direction, and animation state. */
export class PacMan {
  position: Position;
  direction: Direction;
  nextDirection: Direction;
  mouthAngle: number;
  mouthOpening: boolean;
  moving: boolean;

  constructor(position: Position, direction: Direction = 'left') {
    this.position = { ...position };
    this.direction = direction;
    this.nextDirection = direction;
    this.mouthAngle = 0.25;
    this.mouthOpening = true;
    this.moving = false;
  }
}

/** Creates a new Pac-Man instance at the given position. */
export function createPacMan(position?: Position): PacMan {
  const defaultPos: Position = { x: 14, y: 23 };
  return new PacMan(position ?? defaultPos);
}
