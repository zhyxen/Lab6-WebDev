import type { PracticeItem } from './types/practice-item.js';
import type { Review } from './types/review.js';
import type { PracticeService } from './practice-service.js';

export interface LoadedDetails {
  item: PracticeItem;
  reviews: readonly Review[] | null;
  related: readonly PracticeItem[];
  reviewsError: boolean;
}

export async function loadDetails(
  service: PracticeService,
  id: string,
  signal?: AbortSignal,
): Promise<LoadedDetails> {
  const [itemResult, reviewsResult, listResult] = await Promise.allSettled([
    service.getItem(id, signal),
    service.getReviews(id, signal),
    service.getItems(signal),
  ]);

  if (itemResult.status === 'rejected') {
    throw itemResult.reason;
  }

  const item = itemResult.value;
  if (!item) {
    throw new Error('Позицію не знайдено');
  }

  const related =
    listResult.status === 'fulfilled'
      ? listResult.value.filter(
          (p) => p.id !== item.id && p.category === item.category,
        )
      : [];

  return {
    item,
    reviews: reviewsResult.status === 'fulfilled' ? reviewsResult.value : null,
    related,
    reviewsError: reviewsResult.status === 'rejected',
  };
}
