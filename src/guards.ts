import { CATEGORIES, type Category } from './types/practice-item.js';
import { SORT_KEYS, type SortKey } from './types/filter-state.js';

export const CARD_ACTIONS = ['favorite', 'toggle-description'] as const;

export type CardAction = (typeof CARD_ACTIONS)[number];

export function isCategory(value: string | undefined): value is Category {
  return CATEGORIES.some((category) => category === value);
}

export function isCategoryFilter(
  value: string | undefined,
): value is Category | 'all' {
  return value === 'all' || isCategory(value);
}

export function isSortKey(value: string | undefined): value is SortKey {
  return SORT_KEYS.some((field) => field === value);
}

export function isCardAction(value: string | undefined): value is CardAction {
  return CARD_ACTIONS.some((action) => action === value);
}
