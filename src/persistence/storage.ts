const STORAGE_PREFIX = 'pacman_';

/** Retrieves a setting from localStorage. */
export function getSetting(key: string): string | null {
  try {
    return localStorage.getItem(`${STORAGE_PREFIX}${key}`);
  } catch {
    return null;
  }
}

/** Persists a setting to localStorage. */
export function setSetting(key: string, value: string): void {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${key}`, value);
  } catch {
    // Storage full or unavailable — silently ignore
  }
}
