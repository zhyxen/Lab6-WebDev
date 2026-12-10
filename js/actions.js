import { pluralize } from './format.js';
import { isCardAction } from './guards.js';
const FAVORITES_FORMS = {
    one: 'позиція',
    few: 'позиції',
    many: 'позицій',
    other: 'позицій',
};
export function updateFavoritesCounter(counterEl, count) {
    if (!counterEl) {
        return;
    }
    counterEl.textContent = `У вибраному ${pluralize(count, FAVORITES_FORMS)}`;
}
function toggleFavorite(button, card, favoriteIds, counterEl) {
    const id = card.dataset.id;
    if (!id) {
        return;
    }
    if (favoriteIds.has(id)) {
        favoriteIds.delete(id);
        button.setAttribute('aria-pressed', 'false');
        button.textContent = 'У вибране';
    }
    else {
        favoriteIds.add(id);
        button.setAttribute('aria-pressed', 'true');
        button.textContent = 'У вибраному';
    }
    updateFavoritesCounter(counterEl, favoriteIds.size);
}
function toggleDescription(button, card) {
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
function runAction(action, button, card, favoriteIds, counterEl) {
    switch (action) {
        case 'favorite':
            toggleFavorite(button, card, favoriteIds, counterEl);
            break;
        case 'toggle-description':
            toggleDescription(button, card);
            break;
        default: {
            const unreachable = action;
            throw new Error(`Невідома дія картки: ${String(unreachable)}`);
        }
    }
}
export function handleCatalogClick(event, gridEl, favoriteIds, counterEl) {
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
export function initCatalogActions(gridEl, counterEl) {
    const favoriteIds = new Set();
    gridEl.addEventListener('click', (event) => handleCatalogClick(event, gridEl, favoriteIds, counterEl));
    updateFavoritesCounter(counterEl, favoriteIds.size);
}
//# sourceMappingURL=actions.js.map