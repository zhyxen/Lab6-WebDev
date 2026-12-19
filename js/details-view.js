export function renderDetailsState(view, state) {
    view.errorBlock.hidden = true;
    switch (state.status) {
        case 'loading':
            view.content.setAttribute('aria-busy', 'true');
            view.status.textContent = 'Завантаження…';
            break;
        case 'success':
            view.content.setAttribute('aria-busy', 'false');
            view.status.textContent = '';
            view.renderDetails(state.data);
            break;
        case 'empty':
            view.content.setAttribute('aria-busy', 'false');
            view.content.replaceChildren();
            view.errorMessage.textContent = 'Позицію не знайдено';
            view.retryButton.hidden = true;
            view.errorBlock.hidden = false;
            view.status.textContent = 'Позицію не знайдено';
            break;
        case 'error':
            view.content.setAttribute('aria-busy', 'false');
            view.content.replaceChildren();
            view.errorMessage.textContent = state.message;
            view.retryButton.hidden = !state.canRetry;
            view.errorBlock.hidden = false;
            view.status.textContent = state.message;
            break;
    }
}
//# sourceMappingURL=details-view.js.map