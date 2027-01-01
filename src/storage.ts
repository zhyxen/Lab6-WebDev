export const FAVORITES_KEY = 'usvidom:favorites:v1';
export const THEME_KEY = 'usvidom:theme:v1';

export type Theme = 'system' | 'light' | 'dark';

export function serializeFavorites(favorites: ReadonlySet<string>): string {
  return JSON.stringify([...favorites].toSorted());
}

export function parseFavorites(raw: string | null): Set<string> {
  if (raw === null) {
    return new Set();
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return new Set();
    }

    const ids = parsed.filter(
      (item): item is string => typeof item === 'string',
    );
    return new Set(ids);
  } catch {
    return new Set();
  }
}

export function toggleFavorite(
  favorites: ReadonlySet<string>,
  id: string,
): Set<string> {
  const next = new Set(favorites);
  if (next.has(id)) {
    next.delete(id);
  } else {
    next.add(id);
  }
  return next;
}

export function loadFavorites(storage: Storage): Set<string> {
  try {
    return parseFavorites(storage.getItem(FAVORITES_KEY));
  } catch {
    return new Set();
  }
}

export function saveFavorites(
  storage: Storage,
  favorites: ReadonlySet<string>,
): boolean {
  try {
    storage.setItem(FAVORITES_KEY, serializeFavorites(favorites));
    return true;
  } catch {
    return false;
  }
}

export function parseTheme(raw: string | null): Theme {
  return raw === 'light' || raw === 'dark' ? raw : 'system';
}

export function loadTheme(storage: Storage): Theme {
  try {
    return parseTheme(storage.getItem(THEME_KEY));
  } catch {
    return 'system';
  }
}

export function saveTheme(storage: Storage, theme: Theme): boolean {
  try {
    storage.setItem(THEME_KEY, theme);
    return true;
  } catch {
    return false;
  }
}
