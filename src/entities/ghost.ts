import type { Position, Direction, GhostName, GhostMode } from '../types';

/** Ghost entity with position, mode, and visual state. */
export class Ghost {
  name: GhostName;
  position: Position;
  direction: Direction;
  mode: GhostMode;
  frightenedTimer: number;
  isFlashing: boolean;
  isInHouse: boolean;

  constructor(name: GhostName, position: Position) {
    this.name = name;
    this.position = { ...position };
    this.direction = 'left';
    this.mode = 'scatter';
    this.frightenedTimer = 0;
    this.isFlashing = false;
    this.isInHouse = true;
  }
}

/** Creates a new Ghost instance. */
export function createGhost(name: GhostName, position?: Position): Ghost {
  const defaultPos: Position = { x: 14, y: 14 };
  return new Ghost(name, position ?? defaultPos);
}
