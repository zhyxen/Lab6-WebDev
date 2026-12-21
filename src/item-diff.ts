import type { MenuItemPatch } from './types/menu-item-patch.js';
import type { NewPracticeItem, PracticeItem } from './types/practice-item.js';

export const EDITABLE_FIELDS = [
  'code',
  'title',
  'category',
  'formatBadge',
  'location',
  'price',
  'addedAt',
  'inStock',
  'availabilityNote',
  'summary',
  'description',
  'imageSrc',
  'imageAlt',
  'options',
] as const satisfies readonly (keyof NewPracticeItem)[];

function isSameValue(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

function copyField<K extends keyof NewPracticeItem>(
  patch: MenuItemPatch,
  source: NewPracticeItem,
  key: K,
): void {
  patch[key] = source[key];
}

export function diffItem(
  original: PracticeItem,
  edited: NewPracticeItem,
): MenuItemPatch {
  const patch: MenuItemPatch = {};
  for (const key of EDITABLE_FIELDS) {
    if (!isSameValue(original[key], edited[key])) {
      copyField(patch, edited, key);
    }
  }
  return patch;
}

export function isEmptyPatch(patch: MenuItemPatch): boolean {
  return Object.keys(patch).length === 0;
}
