import {
  FAVORITES_KEY,
  THEME_KEY,
  type Theme,
  parseFavorites,
  parseTheme,
} from './storage';

export type StorageSyncHandlers = {
  onFavoritesSync: (favorites: Set<string>) => void;
  onThemeSync: (theme: Theme) => void;
};

export function subscribeStorageSync(
  handlers: StorageSyncHandlers,
): () => void {
  const handleStorage = (event: StorageEvent) => {
    if (event.storageArea !== localStorage) {
      return;
    }

    if (event.key === FAVORITES_KEY) {
      handlers.onFavoritesSync(parseFavorites(event.newValue));
    }

    if (event.key === THEME_KEY) {
      handlers.onThemeSync(parseTheme(event.newValue));
    }
  };

  window.addEventListener('storage', handleStorage);
  return () => {
    window.removeEventListener('storage', handleStorage);
  };
}
