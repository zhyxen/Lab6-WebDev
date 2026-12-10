import { initCatalogActions } from './actions.js';
import { renderCatalog } from './catalog.js';
import {
  applyFilters,
  calculateStats,
  countByCategory,
} from './collection.js';
import { CATALOG_ITEMS } from './data.js';
import { debounce } from './debounce.js';
import { requireElement } from './dom.js';
import { DEFAULT_STATE, readFilterState } from './filters.js';
import { pluralize } from './format.js';
import { renderStats } from './stats.js';
import type { FilterState } from './types/filter-state.js';

const RESULTS_FORMS = {
  one: 'позицію',
  few: 'позиції',
  many: 'позицій',
  other: 'позицій',
} as const;

const catalogGrid = requireElement('[data-catalog-grid]', HTMLElement);
const cardTemplate = requireElement('#card-template', HTMLTemplateElement);
const filtersForm = requireElement('[data-filters-form]', HTMLFormElement);
const favoritesCounter = document.querySelector('[data-favorites-counter]');
const statsContainer = document.querySelector('[data-stats-panel]');
const resultsStatus = document.querySelector('[data-results-status]');

const favoritesEl =
  favoritesCounter instanceof HTMLElement ? favoritesCounter : null;
const statsEl = statsContainer instanceof HTMLElement ? statsContainer : null;
const statusEl = resultsStatus instanceof HTMLElement ? resultsStatus : null;

let state: FilterState = { ...DEFAULT_STATE };

function handleResetFilters(): void {
  state = { ...DEFAULT_STATE };
  filtersForm.reset();
  updatePage();
}

function updatePage(): void {
  const filteredItems = applyFilters(CATALOG_ITEMS, state);
  const stats = calculateStats(filteredItems);
  const categoryCounts = countByCategory(filteredItems);

  renderCatalog(filteredItems, catalogGrid, cardTemplate, {
    totalCount: CATALOG_ITEMS.length,
    query: state.query,
    category: state.category,
    onReset: handleResetFilters,
  });

  renderStats(statsEl, stats, categoryCounts);

  if (statusEl) {
    statusEl.textContent = `Знайдено ${pluralize(
      filteredItems.length,
      RESULTS_FORMS,
    )} із ${CATALOG_ITEMS.length}`;
  }
}

const debouncedSearchUpdate = debounce((nextQuery: string) => {
  state = { ...state, query: nextQuery };
  updatePage();
}, 250);

filtersForm.addEventListener('input', (event) => {
  const target = event.target;
  if (target instanceof HTMLInputElement && target.name === 'query') {
    debouncedSearchUpdate(target.value);
  }
});

filtersForm.addEventListener('change', (event) => {
  const target = event.target;
  if (
    target instanceof HTMLInputElement ||
    target instanceof HTMLSelectElement
  ) {
    if (target.name === 'category' || target.name === 'sort') {
      state = readFilterState(new FormData(filtersForm));
      updatePage();
    }
  }
});

filtersForm.addEventListener('submit', (event) => {
  event.preventDefault();
  state = readFilterState(new FormData(filtersForm));
  updatePage();
});

filtersForm.addEventListener('reset', () => {
  state = { ...DEFAULT_STATE };
  updatePage();
});

initCatalogActions(catalogGrid, favoritesEl);
updatePage();