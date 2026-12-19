import type { Category, PracticeItem } from './types/practice-item.js';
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
}
