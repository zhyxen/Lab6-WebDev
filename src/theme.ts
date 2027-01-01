import { loadTheme, saveTheme, type ThemePreference } from './storage.js';

export function applyTheme(theme: ThemePreference): void {
  const root = document.documentElement;
  if (theme === 'system') {
    delete root.dataset.theme;
  } else {
    root.dataset.theme = theme;
  }
}

export function initThemeSwitcher(
  storage: Storage = window.localStorage,
  onSaveError?: () => void,
): void {
  const current = loadTheme(storage);
  applyTheme(current);

  const inputs = document.querySelectorAll<HTMLInputElement>(
    'input[name="theme"]',
  );

  for (const input of inputs) {
    input.checked = input.value === current;
    input.addEventListener('change', () => {
      if (!input.checked) return;
      const value = input.value;
      if (value === 'system' || value === 'light' || value === 'dark') {
        applyTheme(value);
        const saved = saveTheme(storage, value);
        if (!saved && onSaveError) {
          onSaveError();
        }
      }
    });
  }
}
