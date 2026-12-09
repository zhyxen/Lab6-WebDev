import { CATALOG_ITEMS } from './data.js';
import { applyFilters, calculateStats, countByCategory } from './collection.js';
import { DEFAULT_STATE, readFilterState } from './filters.js';
import { debounce } from './debounce.js';
import { renderCatalog } from './catalog.js';
import { renderStats } from './stats.js';
import { initCatalogActions } from './actions.js';
import { pluralize } from './format.js';
const catalogGrid = document.querySelector('[data-catalog-grid]');
const cardTemplate = document.querySelector('#card-template');
const favoritesCounter = document.querySelector('[data-favorites-counter]');
const filtersForm = document.querySelector('[data-filters-form]');
const statsContainer = document.querySelector('[data-stats-panel]');
const resultsStatus = document.querySelector('[data-results-status]');
let state = { ...DEFAULT_STATE };
function handleResetFilters() {
    state = { ...DEFAULT_STATE };
    if (filtersForm) {
        filtersForm.reset();
    }
    updatePage();
}
function updatePage() {
    if (!catalogGrid || !cardTemplate) {
        return;
    }
    const filteredItems = applyFilters(CATALOG_ITEMS, state);
    const stats = calculateStats(filteredItems);
    const categoryCounts = countByCategory(filteredItems);
    renderCatalog(filteredItems, catalogGrid, cardTemplate, {
        totalCount: CATALOG_ITEMS.length,
        query: state.query,
        category: state.category,
        onReset: handleResetFilters,
    });
    renderStats(statsContainer, stats, categoryCounts);
    if (resultsStatus) {
        resultsStatus.textContent = `Знайдено ${pluralize(filteredItems.length, [
            'позицію',
            'позиції',
            'позицій',
        ])} із ${CATALOG_ITEMS.length}`;
    }
}
const debouncedSearchUpdate = debounce((nextQuery) => {
    state = { ...state, query: nextQuery };
    updatePage();
}, 250);
if (filtersForm) {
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
                state = readFilterState(filtersForm);
                updatePage();
            }
        }
    });
    filtersForm.addEventListener('submit', (event) => {
        event.preventDefault();
        state = readFilterState(filtersForm);
        updatePage();
    });
    filtersForm.addEventListener('reset', () => {
        state = { ...DEFAULT_STATE };
        updatePage();
    });
}
if (catalogGrid && cardTemplate) {
    initCatalogActions(catalogGrid, favoritesCounter);
    updatePage();
}
//# sourceMappingURL=main.js.map