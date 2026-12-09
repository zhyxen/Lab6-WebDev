import { buildDetailsUrl, formatDate, formatPrice } from './format.js';
import { createHighlightedText } from './highlight.js';
export function createCard(item, template, query = '') {
    const fragment = template.content.cloneNode(true);
    const card = fragment.querySelector('.card');
    card.dataset.id = item.id;
    card.dataset.inStock = String(Boolean(item.inStock));
    const categoryEl = card.querySelector('.card__category');
    const badgeEl = card.querySelector('.card__badge');
    const imageEl = card.querySelector('.card__image');
    const dateEl = card.querySelector('.card__date');
    const titleEl = card.querySelector('.card__title');
    const summaryEl = card.querySelector('.card__summary');
    const fullDescEl = card.querySelector('.card__full-description');
    const availabilityEl = card.querySelector('.card__availability');
    const priceEl = card.querySelector('.card__price');
    const toggleBtn = card.querySelector('[data-action="toggle-description"]');
    const linkEl = card.querySelector('.card__link');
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
    if (!item.inStock) {
        availabilityEl.textContent = 'Тимчасово немає вільних вікон';
        availabilityEl.hidden = false;
    }
    priceEl.value = String(item.price);
    priceEl.textContent = formatPrice(item.price);
    linkEl.href = buildDetailsUrl(item.id);
    return card;
}
//# sourceMappingURL=card.js.map