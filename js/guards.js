import { CATEGORIES } from './types/practice-item.js';
import { SORT_KEYS } from './types/filter-state.js';
export const CARD_ACTIONS = ['favorite', 'toggle-description'];
export function isCategory(value) {
    return CATEGORIES.some((category) => category === value);
}
export function isCategoryFilter(value) {
    return value === 'all' || isCategory(value);
}
export function isSortKey(value) {
    return SORT_KEYS.some((field) => field === value);
}
export function isCardAction(value) {
    return CARD_ACTIONS.some((action) => action === value);
}
//# sourceMappingURL=guards.js.map