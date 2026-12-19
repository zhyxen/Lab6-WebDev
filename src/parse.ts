import {
  CATEGORIES,
  type Category,
  type PracticeFormatRow,
  type PracticeItem,
  type PracticeOption,
} from './types/practice-item.js';
import type { Review } from './types/review.js';

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isCategory(value: unknown): value is Category {
  return typeof value === 'string' && CATEGORIES.some((c) => c === value);
}

export function isPracticeOption(value: unknown): value is PracticeOption {
  if (!isRecord(value)) return false;
  return (
    typeof value.durationMinutes === 'number' &&
    Number.isFinite(value.durationMinutes) &&
    typeof value.price === 'number' &&
    Number.isFinite(value.price) &&
    typeof value.formatLabel === 'string'
  );
}

export function isPracticeFormatRow(value: unknown): value is PracticeFormatRow {
  if (!isRecord(value)) return false;
  return (
    typeof value.name === 'string' &&
    typeof value.duration === 'string' &&
    typeof value.price === 'number' &&
    Number.isFinite(value.price) &&
    typeof value.location === 'string'
  );
}

export function isPracticeItem(value: unknown): value is PracticeItem {
  if (!isRecord(value)) return false;

  const hasValidAvailabilityNote =
    value.availabilityNote === undefined ||
    typeof value.availabilityNote === 'string';

  const hasValidLocation =
    value.location === null || typeof value.location === 'string';

  return (
    typeof value.id === 'string' &&
    typeof value.code === 'string' &&
    typeof value.title === 'string' &&
    isCategory(value.category) &&
    typeof value.categoryLabel === 'string' &&
    typeof value.formatBadge === 'string' &&
    hasValidLocation &&
    typeof value.price === 'number' &&
    Number.isFinite(value.price) &&
    typeof value.addedAt === 'string' &&
    typeof value.inStock === 'boolean' &&
    hasValidAvailabilityNote &&
    typeof value.summary === 'string' &&
    typeof value.description === 'string' &&
    typeof value.fullDescription === 'string' &&
    typeof value.imageSrc === 'string' &&
    typeof value.imageAlt === 'string' &&
    Array.isArray(value.options) &&
    value.options.every(isPracticeOption) &&
    Array.isArray(value.formats) &&
    value.formats.every(isPracticeFormatRow)
  );
}

export function isReview(value: unknown): value is Review {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    typeof value.itemId === 'string' &&
    typeof value.author === 'string' &&
    typeof value.rating === 'number' &&
    Number.isFinite(value.rating) &&
    value.rating >= 1 &&
    value.rating <= 5 &&
    typeof value.comment === 'string' &&
    typeof value.date === 'string'
  );
}

export function parseList<T>(
  json: string,
  isItem: (value: unknown) => value is T,
): T[] {
  const data: unknown = JSON.parse(json);
  if (!Array.isArray(data)) return [];
  const values: readonly unknown[] = data;
  return values.filter(isItem);
}

export function parseOne<T>(
  json: string,
  isItem: (value: unknown) => value is T,
): T | null {
  const data: unknown = JSON.parse(json);
  return isItem(data) ? data : null;
}
