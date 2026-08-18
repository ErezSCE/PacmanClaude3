/** Per-level tuning configuration */
export interface LevelConfig {
  level: number;
  ghostSpeed: number;
  pacmanSpeed: number;
  frightenedDuration: number;
  scatterDuration: number;
  chaseDuration: number;
  fruitType: string;
  fruitPoints: number;
}

/** Returns the difficulty configuration for a given level (1-indexed). */
export function getLevelConfig(level: number): LevelConfig {
  throw new Error('not implemented');
}
