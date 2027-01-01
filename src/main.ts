import { initCatalogActions } from './actions.js';
import { readCatalogQuery, writeCatalogQuery } from './catalog-query.js';
import { renderCatalog } from './catalog.js';
import { calculateStats, countByCategory } from './collection.js';
import { CATALOG_ITEMS } from './data.js';
import { debounce } from './debounce.js';
import { requireElement } from './dom.js';
import { isAbortError } from './errors.js';
import {
  fillFilterForm,
  readQueryFromForm,
  type FilterFormElements,
} from './filter-form.js';
import { pluralize } from './format.js';
import { createLatestRequest, withTimeout } from './latest-request.js';
import { createMockService, readMockOptions } from './mock-service.js';
import { NOTICES, readNotice } from './notice.js';
import { readLinkTarget, renderPagination } from './pagination-view.js';
import { REVIEWS_DATA } from './reviews-data.js';
import { renderStats } from './stats.js';
import {
  FAVORITES_KEY,
  THEME_KEY,
  loadFavorites,
  parseFavorites,
  parseTheme,
} from './storage.js';
import { initThemeSwitcher } from './theme.js';
import { DEFAULT_QUERY, type CatalogQuery } from './types/catalog-query.js';

const RESULTS_FORMS = {
  one: 'позицію',
  few: 'позиції',
  many: 'позицій',
  other: 'позицій',
} as const;

const REQUEST_TIMEOUT_MS = 5000;

const catalogGrid = requireElement('[data-catalog-grid]', HTMLElement);
const cardTemplate = requireElement('#card-template', HTMLTemplateElement);
const filtersForm = requireElement('[data-filters-form]', HTMLFormElement);
const favoritesCounter = document.querySelector('[data-favorites-counter]');
const statsContainer = document.querySelector('[data-stats-panel]');
const resultsStatus = document.querySelector('[data-results-status]');
const paginationContainer = document.querySelector('[data-pagination]');
const noticeContainer = document.querySelector('[data-notice]');

const favoritesEl =
  favoritesCounter instanceof HTMLElement ? favoritesCounter : null;
const statsEl = statsContainer instanceof HTMLElement ? statsContainer : null;
const statusEl = resultsStatus instanceof HTMLElement ? resultsStatus : null;
const paginationEl =
  paginationContainer instanceof HTMLElement ? paginationContainer : null;
const noticeEl =
  noticeContainer instanceof HTMLElement ? noticeContainer : null;

const queryInput = filtersForm.elements.namedItem('query');
const categorySelect = filtersForm.elements.namedItem('category');
const sortSelect = filtersForm.elements.namedItem('sort');

const filterElements: FilterFormElements | null =
  queryInput instanceof HTMLInputElement &&
  categorySelect instanceof HTMLSelectElement &&
  sortSelect instanceof HTMLSelectElement
    ? {
        form: filtersForm,
        queryInput,
        categorySelect,
        sortSelect,
      }
    : null;

const service = createMockService(
  CATALOG_ITEMS,
  REVIEWS_DATA,
  readMockOptions(window.location.search),
);

const nextSignal = createLatestRequest();
let state = readCatalogQuery(new URLSearchParams(window.location.search));

function syncUrl(query: CatalogQuery, replace = false): void {
  const qs = writeCatalogQuery(query);
  const nextUrl = `${window.location.pathname}${qs}`;
  if (replace) {
    window.history.replaceState(null, '', nextUrl);
  } else {
    window.history.pushState(null, '', nextUrl);
  }
}

function showNoticeFromUrl(): void {
  if (!noticeEl) return;
  const notice = readNotice(new URLSearchParams(window.location.search));
  if (notice === null) return;
  noticeEl.textContent = NOTICES[notice];
  noticeEl.hidden = false;

  const params = new URLSearchParams(window.location.search);
  params.delete('notice');
  const qs = params.toString();
  window.history.replaceState(
    null,
    '',
    `${window.location.pathname}${qs === '' ? '' : `?${qs}`}`,
  );
}

function showLoading(): void {
  catalogGrid.setAttribute('aria-busy', 'true');
  if (statusEl) {
    statusEl.textContent = 'Завантаження…';
  }
}

function showError(message: string): void {
  catalogGrid.removeAttribute('aria-busy');
  catalogGrid.replaceChildren();
  const errorEl = document.createElement('p');
  errorEl.className = 'catalog-error';
  errorEl.setAttribute('role', 'alert');
  errorEl.textContent = message;
  catalogGrid.append(errorEl);

  if (paginationEl) {
    paginationEl.replaceChildren();
    paginationEl.hidden = true;
  }

  if (statusEl) {
    statusEl.textContent = message;
  }
}

function applyQuery(nextQuery: CatalogQuery, replaceUrl = false): void {
  state = nextQuery;
  if (filterElements) {
    fillFilterForm(filterElements, state);
  }
  syncUrl(state, replaceUrl);
  void loadCatalog(state);
}

function handleResetFilters(): void {
  filtersForm.reset();
  applyQuery({ ...DEFAULT_QUERY });
}

function syncFavoritesCounterFromStorage(): void {
  if (!favoritesEl) return;
  let favorites: Set<string>;
  try {
    favorites = loadFavorites(localStorage);
  } catch {
    favorites = new Set();
  }
  favoritesEl.textContent = String(favorites.size);
}

function applyThemeFromStorage(rawValue: string | null): void {
  const theme = parseTheme(rawValue);
  if (theme === 'system') {
    document.documentElement.removeAttribute('data-theme');
  } else {
    document.documentElement.dataset.theme = theme;
  }

  const radio = document.querySelector<HTMLInputElement>(
    `input[name="theme"][value="${theme}"]`,
  );
  if (radio) {
    radio.checked = true;
  }
}

async function loadCatalog(currentState: CatalogQuery): Promise<void> {
  const signal = nextSignal();
  const requestSignal = withTimeout(signal, REQUEST_TIMEOUT_MS);

  showLoading();

  try {
    const page = await service.getPage(currentState, requestSignal);
    const stats = calculateStats(page.data);
    const categoryCounts = countByCategory(page.data);

    catalogGrid.removeAttribute('aria-busy');

    renderCatalog(page.data, catalogGrid, cardTemplate, {
      totalCount: page.total,
      query: currentState.query,
      category: currentState.category,
      onReset: handleResetFilters,
    });

    renderStats(statsEl, stats, categoryCounts);

    if (paginationEl) {
      renderPagination(paginationEl, currentState, page.page, page.pages);
    }

    if (statusEl) {
      statusEl.textContent = `Знайдено ${pluralize(page.total, RESULTS_FORMS)}`;
    }
  } catch (error: unknown) {
    if (isAbortError(error) && signal.aborted) {
      return;
    }

    if (isAbortError(error)) {
      showError('Час очікування відповіді вичерпано. Спробуйте ще раз.');
    } else {
      showError('Не вдалося завантажити каталог. Спробуйте оновити сторінку.');
    }
    console.error(error);
  }
}

const debouncedSearchUpdate = debounce((nextQuery: string) => {
  applyQuery({ ...state, query: nextQuery, page: 1 });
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
      if (filterElements) {
        applyQuery(readQueryFromForm(filterElements));
      }
    }
  }
});

filtersForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (filterElements) {
    applyQuery(readQueryFromForm(filterElements));
  }
});

filtersForm.addEventListener('reset', () => {
  applyQuery({ ...DEFAULT_QUERY });
});

if (paginationEl) {
  paginationEl.addEventListener('click', (event) => {
    const targetPage = readLinkTarget(event, paginationEl);
    if (targetPage === null) return;
    event.preventDefault();
    applyQuery({ ...state, page: targetPage });
  });
}

window.addEventListener('popstate', () => {
  state = readCatalogQuery(new URLSearchParams(window.location.search));
  if (filterElements) {
    fillFilterForm(filterElements, state);
  }
  void loadCatalog(state);
});

window.addEventListener('storage', (event) => {
  if (event.storageArea !== localStorage) return;

  if (event.key === FAVORITES_KEY) {
    parseFavorites(event.newValue);
    syncFavoritesCounterFromStorage();
    void loadCatalog(state);
  }

  if (event.key === THEME_KEY) {
    applyThemeFromStorage(event.newValue);
  }
});

initThemeSwitcher();
showNoticeFromUrl();
if (filterElements) {
  fillFilterForm(filterElements, state);
}
initCatalogActions(catalogGrid, favoritesEl);
syncFavoritesCounterFromStorage();
void loadCatalog(state);
