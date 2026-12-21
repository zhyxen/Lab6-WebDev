import type { SortKey } from './filter-state.js';
import type { Category } from './practice-item.js';

export const PER_PAGE = 2;

export interface CatalogQuery {
  readonly query: string;
  readonly category: Category | 'all';
  readonly sort: SortKey;
  readonly page: number;
}

export const DEFAULT_QUERY: CatalogQuery = {
  query: '',
  category: 'all',
  sort: 'title-asc',
  page: 1,
};

export interface Page<T> {
  readonly data: readonly T[];
  readonly page: number;
  readonly pages: number;
  readonly total: number;
}
