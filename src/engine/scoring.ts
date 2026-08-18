/** Points awarded for eating a dot */
export const DOT_POINTS = 10;

/** Points awarded for eating a power pellet */
export const PELLET_POINTS = 50;

/** Escalating ghost-eat combo sequence */
export const GHOST_EAT_SEQUENCE = [200, 400, 800, 1600] as const;

/** Score threshold for earning an extra life */
export const EXTRA_LIFE_THRESHOLD = 10000;

/** Calculates points for eating the nth ghost in a combo (0-indexed). */
export function calculateGhostEatPoints(comboIndex: number): number {
  throw new Error('not implemented');
}
