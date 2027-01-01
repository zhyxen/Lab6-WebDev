import { requireElement } from './dom.js';
import { buildDetailsUrl, formatDate, formatPrice } from './format.js';
import { createHighlightedText } from './highlight.js';
import type { PracticeItem } from './types/practice-item.js';

export function createCard(
  item: PracticeItem,
  template: HTMLTemplateElement,
  query = '',
  isFavorite = false,
): HTMLElement {
  const fragment = document.importNode(template.content, true);
  const card = requireElement('.card', HTMLElement, fragment);

  card.dataset.id = item.id;
  card.dataset.inStock = String(Boolean(item.inStock));

  const categoryEl = requireElement('.card__category', HTMLElement, card);
  const badgeEl = requireElement('.card__badge', HTMLElement, card);
  const imageEl = requireElement('.card__image', HTMLImageElement, card);
  const dateEl = requireElement('.card__date', HTMLTimeElement, card);
  const titleEl = requireElement('.card__title', HTMLHeadingElement, card);
  const summaryEl = requireElement('.card__summary', HTMLElement, card);
  const fullDescEl = requireElement(
    '.card__full-description',
    HTMLElement,
    card,
  );
  const availabilityEl = requireElement(
    '.card__availability',
    HTMLElement,
    card,
  );
  const priceEl = requireElement('.card__price', HTMLDataElement, card);
  const toggleBtn = requireElement(
    '[data-action="toggle-description"]',
    HTMLButtonElement,
    card,
  );
  const favoriteBtn = requireElement(
    '[data-action="favorite"]',
    HTMLButtonElement,
    card,
  );
  const linkEl = requireElement('.card__link', HTMLAnchorElement, card);

  categoryEl.textContent = item.categoryLabel;
  badgeEl.textContent = item.formatBadge;

  imageEl.src = item.imageSrc;
  imageEl.alt = item.imageAlt;

  dateEl.dateTime = item.addedAt;
  dateEl.textContent = formatDate(item.addedAt);

  titleEl.replaceChildren(...createHighlightedText(item.title, query));
  summaryEl.textContent = item.summary;
  fullDescEl.textContent = item.description;

  const descriptionId = `desc-${item.id}`;
  fullDescEl.id = descriptionId;
  toggleBtn.setAttribute('aria-controls', descriptionId);

  favoriteBtn.setAttribute('aria-pressed', String(isFavorite));
  favoriteBtn.textContent = isFavorite ? 'У вибраному' : 'У вибране';

  if (!item.inStock) {
    availabilityEl.textContent = 'Тимчасово немає вільних вікон';
    availabilityEl.hidden = false;
  }

  priceEl.value = String(item.price);
  priceEl.textContent = formatPrice(item.price);

  linkEl.href = buildDetailsUrl(item.id);

  return card;
}
