import { loadTheme, saveTheme, type Theme } from './storage.js';

export function applyTheme(theme: Theme): void {
  const root = document.documentElement;
  if (theme === 'system') {
    delete root.dataset.theme;
  } else {
    root.dataset.theme = theme;
  }
}

export function initThemeSwitcher(): void {
  const saved = loadTheme(window.localStorage);
  applyTheme(saved);

  const inputs = document.querySelectorAll<HTMLInputElement>(
    'input[name="theme"]',
  );

  for (const input of inputs) {
    input.checked = input.value === saved;
    input.addEventListener('change', () => {
      if (!input.checked) return;
      const next: Theme =
        input.value === 'light' || input.value === 'dark'
          ? input.value
          : 'system';
      applyTheme(next);
      saveTheme(window.localStorage, next);
    });
  }
}
