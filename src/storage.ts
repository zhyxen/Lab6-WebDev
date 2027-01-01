export const FAVORITES_KEY = 'usvidom:favorites:v1';
export const THEME_KEY = 'usvidom:theme:v1';

export type ThemePreference = 'system' | 'light' | 'dark';

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) && value.every((item) => typeof item === 'string')
  );
}

export function isThemePreference(value: unknown): value is ThemePreference {
  return value === 'system' || value === 'light' || value === 'dark';
}

export function parseFavorites(text: string | null): ReadonlySet<string> {
  if (text === null) return new Set();
  try {
    const data: unknown = JSON.parse(text);
    return isStringArray(data) ? new Set(data) : new Set();
  } catch {
    return new Set();
  }
}

export function serializeFavorites(ids: ReadonlySet<string>): string {
  return JSON.stringify([...ids].toSorted());
}

export function parseTheme(text: string | null): ThemePreference {
  return isThemePreference(text) ? text : 'system';
}

export function toggleFavorite(
  ids: ReadonlySet<string>,
  id: string,
): ReadonlySet<string> {
  const next = new Set(ids);
  if (next.has(id)) {
    next.delete(id);
  } else {
    next.add(id);
  }
  return next;
}

export function readItem(storage: Storage, key: string): string | null {
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

export function writeItem(
  storage: Storage,
  key: string,
  value: string,
): boolean {
  try {
    storage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function loadFavorites(storage: Storage): ReadonlySet<string> {
  return parseFavorites(readItem(storage, FAVORITES_KEY));
}

export function saveFavorites(
  storage: Storage,
  ids: ReadonlySet<string>,
): boolean {
  return writeItem(storage, FAVORITES_KEY, serializeFavorites(ids));
}

export function loadTheme(storage: Storage): ThemePreference {
  return parseTheme(readItem(storage, THEME_KEY));
}

export function saveTheme(storage: Storage, theme: ThemePreference): boolean {
  return writeItem(storage, THEME_KEY, theme);
}
