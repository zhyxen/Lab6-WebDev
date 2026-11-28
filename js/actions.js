import { pluralize } from './format.js';

const POSITION_FORMS = {
  one: 'позиція',
  few: 'позиції',
  many: 'позицій',
  other: 'позиції'
};

export function formatFavoritesCounter(count) {
  const word = pluralize(count, POSITION_FORMS);
  return `У вибраному ${count} ${word}`;
}

export function updateFavoritesCounter(container, counterElement) {
  const count = container.querySelectorAll('[data-action="favorite"][aria-pressed="true"]').length;
  counterElement.textContent = formatFavoritesCounter(count);
  return count;
}

function toggleFavorite(button, container, counterElement) {
  const isPressed = button.getAttribute('aria-pressed') === 'true';
  button.setAttribute('aria-pressed', String(!isPressed));
  updateFavoritesCounter(container, counterElement);
}

function toggleDescription(button, card) {
  if (card === null) {
    return;
  }

  const descriptionId = button.getAttribute('aria-controls');
  if (!descriptionId) {
    return;
  }

  const descriptionEl = card.querySelector(`#${CSS.escape(descriptionId)}`);
  if (descriptionEl === null) {
    return;
  }

  const isExpanded = button.getAttribute('aria-expanded') === 'true';
  const nextExpanded = !isExpanded;

  button.setAttribute('aria-expanded', String(nextExpanded));
  descriptionEl.hidden = !nextExpanded;
  button.textContent = nextExpanded ? 'Приховати опис' : 'Показати опис';
}

export function createCatalogClickHandler(counterElement) {
  return function handleCatalogClick(event) {
    const button = event.target.closest('[data-action]');
    if (button === null || !event.currentTarget.contains(button)) {
      return;
    }

    const action = button.dataset.action;
    if (action === 'favorite') {
      toggleFavorite(button, event.currentTarget, counterElement);
    } else if (action === 'toggle-description') {
      const card = button.closest('.card');
      toggleDescription(button, card);
    }
  };
}