import {
  DEFAULT_QUERY,
  type CatalogQuery,
} from './types/catalog-query.js';
import type { SortKey } from './types/filter-state.js';
import type { Category } from './types/practice-item.js';

const SORT_PARAMS = {
  'title-asc': 'title',
  'price-asc': 'price',
  'price-desc': '-price',
  'date-desc': '-addedAt',
} satisfies Record<SortKey, string>;

const VALID_CATEGORIES = new Set<string>([
  'all',
  'cbt',
  'body',
  'art',
  'family',
  'group',
]);

function isCategoryFilter(value: string): value is Category | 'all' {
  return VALID_CATEGORIES.has(value);
}

function isSortKey(value: string): value is SortKey {
  return value in SORT_PARAMS;
}

function parsePage(value: string | null): number {
  if (value === null) return DEFAULT_QUERY.page;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed >= 1 ? parsed : DEFAULT_QUERY.page;
}

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

export function readCatalogQuery(params: URLSearchParams): CatalogQuery {
  const category = params.get('category') ?? '';
  const sort = params.get('sort') ?? '';
  return {
    query: params.get('q') ?? DEFAULT_QUERY.query,
    category: isCategoryFilter(category) ? category : DEFAULT_QUERY.category,
    sort: isSortKey(sort) ? sort : DEFAULT_QUERY.sort,
    page: parsePage(params.get('page')),
  };
}

export function writeCatalogQuery(query: CatalogQuery): string {
  const params = new URLSearchParams();
  const trimmed = query.query.trim();
  if (trimmed !== DEFAULT_QUERY.query) params.set('q', trimmed);
  if (query.category !== DEFAULT_QUERY.category) {
    params.set('category', query.category);
  }
  if (query.sort !== DEFAULT_QUERY.sort) params.set('sort', query.sort);
  if (query.page !== DEFAULT_QUERY.page) params.set('page', String(query.page));
  const text = params.toString();
  return text === '' ? '' : `?${text}`;
}

export function buildWhere(
  query: CatalogQuery,
): Record<string, unknown> | null {
  const where: Record<string, unknown> = {};
  if (query.category !== 'all') {
    where.category = { eq: query.category };
  }
  const needle = normalize(query.query);
  if (needle !== '') {
    where.or = [
      { title: { contains: needle } },
      { description: { contains: needle } },
    ];
  }
  return Object.keys(where).length === 0 ? null : where;
}

export function buildCatalogParams(
  query: CatalogQuery,
  perPage: number,
): Record<string, string> {
  const params: Record<string, string> = {
    _sort: SORT_PARAMS[query.sort],
    _page: String(query.page),
    _per_page: String(perPage),
  };
  const where = buildWhere(query);
  if (where !== null) params._where = JSON.stringify(where);
  return params;
}
