import type { Position } from '../types';

export const FRUIT_TABLE: Record<number, { name: string; points: number }> = {
  1: { name: 'cherry', points: 100 },
  2: { name: 'strawberry', points: 300 },
  3: { name: 'orange', points: 500 },
  4: { name: 'orange', points: 500 },
  5: { name: 'apple', points: 700 },
  6: { name: 'apple', points: 700 },
  7: { name: 'melon', points: 1000 },
  8: { name: 'melon', points: 1000 },
  9: { name: 'galaxian', points: 2000 },
  10: { name: 'galaxian', points: 2000 },
  11: { name: 'bell', points: 3000 },
  12: { name: 'bell', points: 3000 },
  13: { name: 'key', points: 5000 },
};

export type Fruit = {
  name: string;
  points: number;
  position: Position;
  timer: number;
};

export function shouldSpawnFruit(dotsEaten: number): boolean {
  return dotsEaten === 70 || dotsEaten === 170;
}

export function createFruit(level: number, position?: Position): Fruit {
  const entry = FRUIT_TABLE[Math.min(level, 13)] ?? FRUIT_TABLE[13];
  return {
    name: entry.name,
    points: entry.points,
    position: position ?? { x: 14, y: 17 },
    timer: 600,
  };
}
