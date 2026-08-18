import type { Direction } from '../types';

/** Normalizes keyboard, swipe, and on-screen button input into a direction signal. */
export class InputManager {
  private _desiredDirection: Direction | null = null;

  get desiredDirection(): Direction | null {
    return this._desiredDirection;
  }

  destroy(): void {
    throw new Error('not implemented');
  }
}

export function createInputManager(): InputManager {
  throw new Error('not implemented');
}
