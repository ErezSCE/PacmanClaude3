export type HighScoreEntry = {
  initials: string;
  score: number;
  rank: number;
  achievedAt: string;
};

export function getHighScores(): HighScoreEntry[] {
  throw new Error('not implemented');
}

export function submitScore(_initials: string, _score: number): HighScoreEntry[] {
  throw new Error('not implemented');
}

export function isHighScore(_score: number): boolean {
  throw new Error('not implemented');
}
