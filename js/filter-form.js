import { readCatalogQuery } from './catalog-query.js';
export function readQueryFromForm(elements) {
    const params = new URLSearchParams();
    params.set('q', elements.queryInput.value);
    params.set('category', elements.categorySelect.value);
    params.set('sort', elements.sortSelect.value);
    params.set('page', '1');
    return readCatalogQuery(params);
}
export function fillFilterForm(elements, query) {
    elements.queryInput.value = query.query;
    elements.categorySelect.value = query.category;
    elements.sortSelect.value = query.sort;
}
//# sourceMappingURL=filter-form.js.map