import type { Category, PracticeItem } from './types/practice-item.js';
import type { FilterState, SortKey } from './types/filter-state.js';

export type Comparator<T> = (a: T, b: T) => number;

export type LookupResult =
  | { status: 'found'; item: PracticeItem }
  | { status: 'not-found'; id: string | null };

export interface CatalogStats {
  count: number;
  average: number | null;
  min: number | null;
  max: number | null;
  inStock: number;
}

export function normalize(text: string): string {
  return text.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function matchesQuery(item: PracticeItem, query: string): boolean {
  const normalizedQuery = normalize(query);
  if (!normalizedQuery) {
    return true;
  }
  const haystack = normalize(
    `${item.title} ${item.summary} ${item.description} ${item.code}`,
  );
  return haystack.includes(normalizedQuery);
}

export function filterByQuery(
  items: readonly PracticeItem[],
  query: string,
): PracticeItem[] {
  return items.filter((item) => matchesQuery(item, query));
}

export function filterByCategory(
  items: readonly PracticeItem[],
  category: Category | 'all',
): PracticeItem[] {
  if (category === 'all') {
    return [...items];
  }
  return items.filter((item) => item.category === category);
}

export function compareByTitle(a: PracticeItem, b: PracticeItem): number {
  return a.title.localeCompare(b.title, 'uk');
}

export function compareByPriceAsc(a: PracticeItem, b: PracticeItem): number {
  return a.price - b.price || compareByTitle(a, b);
}

export function compareByDateDesc(a: PracticeItem, b: PracticeItem): number {
  return b.addedAt.localeCompare(a.addedAt) || compareByTitle(a, b);
}

const COMPARATORS = {
  'title-asc': compareByTitle,
  'price-asc': compareByPriceAsc,
  'price-desc': (a, b) => compareByPriceAsc(b, a),
  'date-desc': compareByDateDesc,
} satisfies Record<SortKey, Comparator<PracticeItem>>;

export function getComparator(sortKey: SortKey): Comparator<PracticeItem> {
  return COMPARATORS[sortKey];
}

export function applyFilters(
  items: readonly PracticeItem[],
  state: FilterState,
): PracticeItem[] {
  const byCategory = filterByCategory(items, state.category);
  const byQuery = filterByQuery(byCategory, state.query);
  return byQuery.toSorted(getComparator(state.sort));
}

export function calculateStats(items: readonly PracticeItem[]): CatalogStats {
  if (items.length === 0) {
    return {
      count: 0,
      average: null,
      min: null,
      max: null,
      inStock: 0,
    };
  }

  let totalPrice = 0;
  let min = Infinity;
  let max = -Infinity;
  let inStock = 0;

  for (const item of items) {
    totalPrice += item.price;
    if (item.price < min) {
      min = item.price;
    }
    if (item.price > max) {
      max = item.price;
    }
    if (item.inStock) {
      inStock += 1;
    }
  }

  return {
    count: items.length,
    average: Math.round(totalPrice / items.length),
    min,
    max,
    inStock,
  };
}

function createEmptyCounts(): Record<Category, number> {
  return {
    cbt: 0,
    body: 0,
    art: 0,
    family: 0,
    group: 0,
  };
}

export function countByCategory(
  items: readonly PracticeItem[],
): Record<Category, number> {
  const counts = createEmptyCounts();
  for (const item of items) {
    counts[item.category] += 1;
  }
  return counts;
}

export function findById<T extends { id: string }>(
  items: readonly T[],
  id: string,
): T | undefined {
  return items.find((item) => item.id === id);
}

export function lookupItem(
  items: readonly PracticeItem[],
  id: string | null,
): LookupResult {
  if (id === null || id.trim() === '') {
    return { status: 'not-found', id };
  }
  const found = findById(items, id.trim());
  if (!found) {
    return { status: 'not-found', id };
  }
  return { status: 'found', item: found };
}
