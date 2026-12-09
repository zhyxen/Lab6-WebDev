import { pluralize } from './format.js';
export function updateFavoritesCounter(counterEl, count) {
    if (!counterEl) {
        return;
    }
    counterEl.textContent = `У вибраному ${pluralize(count, [
        'позиція',
        'позиції',
        'позицій',
    ])}`;
}
export function initCatalogActions(gridEl, counterEl) {
    if (!gridEl) {
        return;
    }
    const favoriteIds = new Set();
    function handleCatalogClick(event) {
        const actionBtn = event.target.closest('[data-action]');
        if (!actionBtn || !gridEl.contains(actionBtn)) {
            return;
        }
        const card = actionBtn.closest('.card');
        if (!card) {
            return;
        }
        const action = actionBtn.dataset.action;
        if (action === 'favorite') {
            const id = card.dataset.id;
            const isFavorite = favoriteIds.has(id);
            if (isFavorite) {
                favoriteIds.delete(id);
                actionBtn.setAttribute('aria-pressed', 'false');
                actionBtn.textContent = 'У вибране';
            }
            else {
                favoriteIds.add(id);
                actionBtn.setAttribute('aria-pressed', 'true');
                actionBtn.textContent = 'У вибраному';
            }
            updateFavoritesCounter(counterEl, favoriteIds.size);
            return;
        }
        if (action === 'toggle-description') {
            const fullDescEl = card.querySelector('.card__full-description');
            if (!fullDescEl) {
                return;
            }
            const isExpanded = actionBtn.getAttribute('aria-expanded') === 'true';
            const nextExpanded = !isExpanded;
            fullDescEl.hidden = !nextExpanded;
            actionBtn.setAttribute('aria-expanded', String(nextExpanded));
            actionBtn.textContent = nextExpanded ? 'Приховати опис' : 'Показати опис';
        }
    }
    gridEl.addEventListener('click', handleCatalogClick);
    updateFavoritesCounter(counterEl, favoriteIds.size);
}
//# sourceMappingURL=actions.js.map