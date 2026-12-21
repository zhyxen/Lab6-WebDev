import type { Category } from './practice-item.js';
import type { SortKey } from './filter-state.js';

export interface CatalogQuery {
  query: string;
  category: Category | 'all';
  sort: SortKey;
  page: number;
}

export const PER_PAGE = 6;

export const DEFAULT_QUERY: CatalogQuery = {
  query: '',
  category: 'all',
  sort: 'title-asc',
  page: 1,
};

export interface Page<T> {
  data: readonly T[];
  page: number;
  pages: number;
  total: number;
}
