const SKELETON_COUNT = 6;
function renderSkeletons(container) {
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < SKELETON_COUNT; i += 1) {
        const card = document.createElement('div');
        card.className = 'card skeleton-card';
        card.setAttribute('aria-hidden', 'true');
        card.innerHTML = `
      <div class="skeleton-block skeleton-img"></div>
      <div class="skeleton-block skeleton-title"></div>
      <div class="skeleton-block skeleton-text"></div>
    `;
        fragment.append(card);
    }
    container.replaceChildren(fragment);
}
export function renderCatalogState(view, state, query) {
    view.emptyBlock.hidden = true;
    view.errorBlock.hidden = true;
    switch (state.status) {
        case 'loading':
            view.list.setAttribute('aria-busy', 'true');
            view.status.textContent = 'Завантаження…';
            renderSkeletons(view.list);
            break;
        case 'success':
            view.list.setAttribute('aria-busy', 'false');
            view.renderCards(state.data);
            view.status.textContent = view.formatCount(state.data.length);
            break;
        case 'empty':
            view.list.setAttribute('aria-busy', 'false');
            view.list.replaceChildren();
            view.emptyQuery.textContent = query.trim();
            view.emptyBlock.hidden = false;
            view.status.textContent = 'Нічого не знайдено';
            break;
        case 'error':
            view.list.setAttribute('aria-busy', 'false');
            view.list.replaceChildren();
            view.errorMessage.textContent = state.message;
            view.retryButton.hidden = !state.canRetry;
            view.errorBlock.hidden = false;
            view.status.textContent = state.message;
            break;
    }
}
//# sourceMappingURL=catalog-view.js.map