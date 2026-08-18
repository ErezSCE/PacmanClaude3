/** Manages game audio via Web Audio API. */
export class AudioManager {
  play(_sound: string): void {
    throw new Error('not implemented');
  }
  setMute(_muted: boolean): void {
    throw new Error('not implemented');
  }
}

export function createAudioManager(): AudioManager {
  throw new Error('not implemented');
}
