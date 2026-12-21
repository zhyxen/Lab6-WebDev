import { readCatalogQuery } from './catalog-query.js';
import type { CatalogQuery } from './types/catalog-query.js';

export interface FilterFormElements {
  form: HTMLFormElement;
  queryInput: HTMLInputElement;
  categorySelect: HTMLSelectElement;
  sortSelect: HTMLSelectElement;
}

export function readQueryFromForm(elements: FilterFormElements): CatalogQuery {
  const params = new URLSearchParams();
  params.set('q', elements.queryInput.value);
  params.set('category', elements.categorySelect.value);
  params.set('sort', elements.sortSelect.value);
  params.set('page', '1');
  return readCatalogQuery(params);
}

export function fillFilterForm(
  elements: FilterFormElements,
  query: CatalogQuery,
): void {
  elements.queryInput.value = query.query;
  elements.categorySelect.value = query.category;
  elements.sortSelect.value = query.sort;
}
