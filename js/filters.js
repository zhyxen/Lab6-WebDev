import { readText } from './form-values.js';
import { isCategoryFilter, isSortKey } from './guards.js';
import { DEFAULT_STATE } from './types/filter-state.js';
export { DEFAULT_STATE };
export function readFilterState(data) {
    const category = readText(data, 'category');
    const sort = readText(data, 'sort');
    return {
        query: readText(data, 'query'),
        category: isCategoryFilter(category) ? category : DEFAULT_STATE.category,
        sort: isSortKey(sort) ? sort : DEFAULT_STATE.sort,
    };
}
//# sourceMappingURL=filters.js.map