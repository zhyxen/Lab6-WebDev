import { initCatalogActions } from './actions.js';
import { renderCatalog } from './catalog.js';
import { applyFilters, calculateStats, countByCategory, } from './collection.js';
import { CATALOG_ITEMS } from './data.js';
import { debounce } from './debounce.js';
import { requireElement } from './dom.js';
import { isAbortError } from './errors.js';
import { DEFAULT_STATE, readFilterState } from './filters.js';
import { pluralize } from './format.js';
import { createLatestRequest, withTimeout } from './latest-request.js';
import { createMockService, readMockOptions } from './mock-service.js';
import { REVIEWS_DATA } from './reviews-data.js';
import { renderStats } from './stats.js';
const RESULTS_FORMS = {
    one: 'позицію',
    few: 'позиції',
    many: 'позицій',
    other: 'позицій',
};
const REQUEST_TIMEOUT_MS = 5000;
const catalogGrid = requireElement('[data-catalog-grid]', HTMLElement);
const cardTemplate = requireElement('#card-template', HTMLTemplateElement);
const filtersForm = requireElement('[data-filters-form]', HTMLFormElement);
const favoritesCounter = document.querySelector('[data-favorites-counter]');
const statsContainer = document.querySelector('[data-stats-panel]');
const resultsStatus = document.querySelector('[data-results-status]');
const favoritesEl = favoritesCounter instanceof HTMLElement ? favoritesCounter : null;
const statsEl = statsContainer instanceof HTMLElement ? statsContainer : null;
const statusEl = resultsStatus instanceof HTMLElement ? resultsStatus : null;
const service = createMockService(CATALOG_ITEMS, REVIEWS_DATA, readMockOptions(window.location.search));
const nextSignal = createLatestRequest();
let state = { ...DEFAULT_STATE };
function showLoading() {
    catalogGrid.setAttribute('aria-busy', 'true');
    if (statusEl) {
        statusEl.textContent = 'Завантаження…';
    }
}
function showError(message) {
    catalogGrid.removeAttribute('aria-busy');
    catalogGrid.replaceChildren();
    const errorEl = document.createElement('p');
    errorEl.className = 'catalog-error';
    errorEl.setAttribute('role', 'alert');
    errorEl.textContent = message;
    catalogGrid.append(errorEl);
    if (statusEl) {
        statusEl.textContent = message;
    }
}
function handleResetFilters() {
    state = { ...DEFAULT_STATE };
    filtersForm.reset();
    void loadCatalog(state);
}
async function loadCatalog(currentState) {
    const signal = nextSignal();
    const requestSignal = withTimeout(signal, REQUEST_TIMEOUT_MS);
    showLoading();
    try {
        const items = await service.searchItems(currentState.query, requestSignal);
        const filteredItems = applyFilters(items, {
            ...currentState,
            query: '',
        });
        const stats = calculateStats(filteredItems);
        const categoryCounts = countByCategory(filteredItems);
        catalogGrid.removeAttribute('aria-busy');
        renderCatalog(filteredItems, catalogGrid, cardTemplate, {
            totalCount: items.length,
            query: currentState.query,
            category: currentState.category,
            onReset: handleResetFilters,
        });
        renderStats(statsEl, stats, categoryCounts);
        if (statusEl) {
            statusEl.textContent = `Знайдено ${pluralize(filteredItems.length, RESULTS_FORMS)}`;
        }
    }
    catch (error) {
        if (isAbortError(error) && signal.aborted) {
            return;
        }
        if (isAbortError(error)) {
            showError('Час очікування відповіді вичерпано. Спробуйте ще раз.');
        }
        else {
            showError('Не вдалося завантажити каталог. Спробуйте оновити сторінку.');
        }
        console.error(error);
    }
}
const debouncedSearchUpdate = debounce((nextQuery) => {
    state = { ...state, query: nextQuery };
    void loadCatalog(state);
}, 250);
filtersForm.addEventListener('input', (event) => {
    const target = event.target;
    if (target instanceof HTMLInputElement && target.name === 'query') {
        debouncedSearchUpdate(target.value);
    }
});
filtersForm.addEventListener('change', (event) => {
    const target = event.target;
    if (target instanceof HTMLInputElement ||
        target instanceof HTMLSelectElement) {
        if (target.name === 'category' || target.name === 'sort') {
            state = readFilterState(new FormData(filtersForm));
            void loadCatalog(state);
        }
    }
});
filtersForm.addEventListener('submit', (event) => {
    event.preventDefault();
    state = readFilterState(new FormData(filtersForm));
    void loadCatalog(state);
});
filtersForm.addEventListener('reset', () => {
    state = { ...DEFAULT_STATE };
    void loadCatalog(state);
});
initCatalogActions(catalogGrid, favoritesEl);
void loadCatalog(state);
//# sourceMappingURL=main.js.map