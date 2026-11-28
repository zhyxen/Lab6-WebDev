import { createCard } from './card.js';
import { createElement } from './dom.js';

export function createEmptyState(message = 'Наразі позиції в каталозі відсутні.') {
  return createElement('div', {
    classNames: ['catalog__empty'],
    text: message
  });
}

export function renderCatalog(items, container, template) {
  if (!Array.isArray(items) || items.length === 0) {
    container.replaceChildren(createEmptyState());
    return 0;
  }

  const fragment = document.createDocumentFragment();
  for (const item of items) {
    fragment.append(createCard(item, template));
  }

  container.replaceChildren(fragment);
  return items.length;
}