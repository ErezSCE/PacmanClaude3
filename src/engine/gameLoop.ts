/** Target frames per second for the game loop */
export const TARGET_FPS = 60;

/** Starts the main game loop using requestAnimationFrame. */
export function startGameLoop(
  _update: (deltaTime: number) => void,
  _render: () => void
): { stop: () => void } {
  throw new Error('not implemented');
}
