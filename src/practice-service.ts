import type { CatalogQuery, Page } from './types/catalog-query.js';
import type { MenuItemPatch } from './types/menu-item-patch.js';
import type {
  Category,
  NewPracticeItem,
  PracticeItem,
} from './types/practice-item.js';
import type { Review } from './types/review.js';

export interface PracticeService {
  getItems(signal?: AbortSignal): Promise<readonly PracticeItem[]>;
  getItem(id: string, signal?: AbortSignal): Promise<PracticeItem>;
  getItemsByCategory(
    category: Category,
    signal?: AbortSignal,
  ): Promise<readonly PracticeItem[]>;
  searchItems(
    query: string,
    signal?: AbortSignal,
  ): Promise<readonly PracticeItem[]>;
  getReviews(itemId: string, signal?: AbortSignal): Promise<readonly Review[]>;
  getPage(
    query: CatalogQuery,
    signal?: AbortSignal,
  ): Promise<Page<PracticeItem>>;
  createItem(
    item: NewPracticeItem,
    signal?: AbortSignal,
  ): Promise<PracticeItem>;
  updateItem(
    id: string,
    patch: MenuItemPatch,
    signal?: AbortSignal,
  ): Promise<PracticeItem>;
  deleteItem(id: string, signal?: AbortSignal): Promise<void>;
}
