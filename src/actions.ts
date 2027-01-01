import { pluralize } from './format.js';
import { isCardAction, type CardAction } from './guards.js';
import { loadFavorites, saveFavorites } from './storage.js';

const FAVORITES_FORMS = {
  one: 'позиція',
  few: 'позиції',
  many: 'позицій',
  other: 'позицій',
} as const;

export function updateFavoritesCounter(
  counterEl: HTMLElement | null,
  count: number,
): void {
  if (!counterEl) {
    return;
  }
  counterEl.textContent = `У вибраному ${pluralize(count, FAVORITES_FORMS)}`;
}

export function syncFavoriteButtonsInGrid(
  gridEl: HTMLElement,
  favoriteIds: ReadonlySet<string>,
): void {
  const buttons = gridEl.querySelectorAll<HTMLButtonElement>(
    '[data-action="favorite"]',
  );

  for (const button of buttons) {
    const card = button.closest('.card');
    const id = card instanceof HTMLElement ? card.dataset.id : undefined;
    if (!id) continue;

    const isFavorite = favoriteIds.has(id);
    button.setAttribute('aria-pressed', String(isFavorite));
    button.textContent = isFavorite ? 'У вибраному' : 'У вибране';
  }
}

function toggleFavorite(
  button: HTMLButtonElement,
  card: HTMLElement,
  favoriteIds: Set<string>,
  counterEl: HTMLElement | null,
): void {
  const id = card.dataset.id;
  if (!id) {
    return;
  }

  if (favoriteIds.has(id)) {
    favoriteIds.delete(id);
    button.setAttribute('aria-pressed', 'false');
    button.textContent = 'У вибране';
  } else {
    favoriteIds.add(id);
    button.setAttribute('aria-pressed', 'true');
    button.textContent = 'У вибраному';
  }

  saveFavorites(localStorage, favoriteIds);
  updateFavoritesCounter(counterEl, favoriteIds.size);
}

function toggleDescription(button: HTMLButtonElement, card: HTMLElement): void {
  const fullDescEl = card.querySelector('.card__full-description');
  if (!(fullDescEl instanceof HTMLElement)) {
    return;
  }

  const isExpanded = button.getAttribute('aria-expanded') === 'true';
  const nextExpanded = !isExpanded;

  fullDescEl.hidden = !nextExpanded;
  button.setAttribute('aria-expanded', String(nextExpanded));
  button.textContent = nextExpanded ? 'Приховати опис' : 'Показати опис';
}

function runAction(
  action: CardAction,
  button: HTMLButtonElement,
  card: HTMLElement,
  favoriteIds: Set<string>,
  counterEl: HTMLElement | null,
): void {
  switch (action) {
    case 'favorite':
      toggleFavorite(button, card, favoriteIds, counterEl);
      break;
    case 'toggle-description':
      toggleDescription(button, card);
      break;
    default: {
      const unreachable: never = action;
      throw new Error(`Невідома дія картки: ${String(unreachable)}`);
    }
  }
}

export function handleCatalogClick(
  event: MouseEvent,
  gridEl: HTMLElement,
  favoriteIds: Set<string>,
  counterEl: HTMLElement | null,
): void {
  if (!(event.target instanceof Element)) {
    return;
  }

  const actionBtn = event.target.closest('[data-action]');
  if (!(actionBtn instanceof HTMLButtonElement)) {
    return;
  }

  if (!gridEl.contains(actionBtn)) {
    return;
  }

  const card = actionBtn.closest('.card');
  if (!(card instanceof HTMLElement)) {
    return;
  }

  const action = actionBtn.dataset.action;
  if (!isCardAction(action)) {
    return;
  }

  runAction(action, actionBtn, card, favoriteIds, counterEl);
}

export function initCatalogActions(
  gridEl: HTMLElement,
  counterEl: HTMLElement | null,
): {
  replaceFavorites: (nextFavorites: Set<string>) => void;
  syncButtons: () => void;
} {
  let favoriteIds = loadFavorites(localStorage);

  gridEl.addEventListener('click', (event) => {
    handleCatalogClick(event, gridEl, favoriteIds, counterEl);
  });

  updateFavoritesCounter(counterEl, favoriteIds.size);
  syncFavoriteButtonsInGrid(gridEl, favoriteIds);

  return {
    replaceFavorites(nextFavorites: Set<string>) {
      favoriteIds = nextFavorites;
      updateFavoritesCounter(counterEl, favoriteIds.size);
      syncFavoriteButtonsInGrid(gridEl, favoriteIds);
    },
    syncButtons() {
      syncFavoriteButtonsInGrid(gridEl, favoriteIds);
    },
  };
}
