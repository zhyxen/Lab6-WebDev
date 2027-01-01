import { createCard } from './card.js';
import { clearElement } from './dom.js';
import type { Category, PracticeItem } from './types/practice-item.js';

const CATEGORY_NAMES: Readonly<Record<Category | 'all', string>> = {
  all: 'Усі',
  cbt: 'КПТ',
  body: 'Тілесні практики',
  art: 'Арт-терапія',
  family: 'Сімейне консультування',
  group: 'Групова терапія',
};

export interface RenderCatalogOptions {
  readonly totalCount?: number;
  readonly query?: string;
  readonly category?: Category | 'all';
  readonly favorites?: ReadonlySet<string>;
  readonly onReset?: (() => void) | null;
}

export function createEmptyState(
  options: RenderCatalogOptions = {},
): HTMLDivElement {
  const {
    totalCount = 0,
    query = '',
    category = 'all',
    onReset = null,
  } = options;

  const wrapper = document.createElement('div');
  wrapper.className = 'catalog__empty';

  const message = document.createElement('p');
  message.className = 'catalog__empty-text';

  if (totalCount === 0) {
    message.textContent = 'Наразі позиції в каталозі відсутні.';
    wrapper.append(message);
    return wrapper;
  }

  const trimmedQuery = query.trim();
  const categoryLabel = CATEGORY_NAMES[category];

  if (trimmedQuery !== '' && category !== 'all') {
    message.textContent = `За запитом «${trimmedQuery}» у категорії «${categoryLabel}» нічого не знайдено.`;
  } else if (trimmedQuery !== '') {
    message.textContent = `За запитом «${trimmedQuery}» нічого не знайдено.`;
  } else if (category !== 'all') {
    message.textContent = `У категорії «${categoryLabel}» наразі немає позицій.`;
  } else {
    message.textContent = 'За обраними параметрами позицій не знайдено.';
  }

  wrapper.append(message);

  if (typeof onReset === 'function') {
    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'btn btn--secondary';
    resetBtn.textContent = 'Скинути фільтри';
    resetBtn.addEventListener('click', onReset);
    wrapper.append(resetBtn);
  }

  return wrapper;
}

export function renderCatalog(
  items: readonly PracticeItem[],
  container: HTMLElement,
  template: HTMLTemplateElement,
  options: RenderCatalogOptions = {},
): void {
  clearElement(container);

  if (items.length === 0) {
    container.append(createEmptyState(options));
    return;
  }

  const query = options.query ?? '';
  const favorites = options.favorites;
  const cards = items.map((item) =>
    createCard(item, template, query, favorites?.has(item.id) ?? false),
  );
  container.replaceChildren(...cards);
}
