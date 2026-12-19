import { delay } from './delay.js';
import { NotFoundError, ServiceError } from './errors.js';
import { isPracticeItem, isReview, parseList, parseOne } from './parse.js';
import type { PracticeService } from './practice-service.js';
import type { Category, PracticeItem } from './types/practice-item.js';
import type { Review } from './types/review.js';

export interface MockOptions {
  readonly minDelayMs: number;
  readonly maxDelayMs: number;
  readonly failureRate: number;
  readonly random: () => number;
}

export const DEFAULT_MOCK_OPTIONS: MockOptions = {
  minDelayMs: 300,
  maxDelayMs: 1200,
  failureRate: 0,
  random: Math.random,
};

export function readMockOptions(search: string): MockOptions {
  const params = new URLSearchParams(search);
  const rawDelay = params.get('delay');
  const rawFailureRate = params.get('failureRate');

  let minDelayMs = DEFAULT_MOCK_OPTIONS.minDelayMs;
  let maxDelayMs = DEFAULT_MOCK_OPTIONS.maxDelayMs;
  let failureRate = DEFAULT_MOCK_OPTIONS.failureRate;

  if (rawDelay !== null && rawDelay.trim() !== '') {
    const parsedDelay = Number(rawDelay);
    if (Number.isFinite(parsedDelay) && parsedDelay >= 0) {
      minDelayMs = parsedDelay;
      maxDelayMs = parsedDelay;
    }
  }

  if (rawFailureRate !== null && rawFailureRate.trim() !== '') {
    const parsedRate = Number(rawFailureRate);
    if (Number.isFinite(parsedRate) && parsedRate >= 0 && parsedRate <= 1) {
      failureRate = parsedRate;
    }
  }

  return {
    minDelayMs,
    maxDelayMs,
    failureRate,
    random: DEFAULT_MOCK_OPTIONS.random,
  };
}

function pickDelay(options: MockOptions): number {
  const span = Math.max(0, options.maxDelayMs - options.minDelayMs);
  return Math.round(options.minDelayMs + options.random() * span);
}

async function respond(
  body: unknown,
  options: MockOptions,
  signal?: AbortSignal,
): Promise<string> {
  await delay(pickDelay(options), signal);
  if (options.random() < options.failureRate) {
    throw new ServiceError('Сервіс тимчасово недоступний');
  }
  return JSON.stringify(body);
}

export function createMockService(
  items: readonly PracticeItem[],
  reviews: readonly Review[],
  options: MockOptions = DEFAULT_MOCK_OPTIONS,
): PracticeService {
  return {
    async getItems(signal?: AbortSignal): Promise<readonly PracticeItem[]> {
      const json = await respond(items, options, signal);
      return parseList(json, isPracticeItem);
    },

    async getItem(id: string, signal?: AbortSignal): Promise<PracticeItem> {
      const found = items.find((item) => item.id === id);
      if (!found) {
        await delay(pickDelay(options), signal);
        throw new NotFoundError(id);
      }
      const json = await respond(found, options, signal);
      const parsed = parseOne(json, isPracticeItem);
      if (!parsed) {
        throw new ServiceError('Некоректний формат відповіді сервісу');
      }
      return parsed;
    },

    async getItemsByCategory(
      category: Category,
      signal?: AbortSignal,
    ): Promise<readonly PracticeItem[]> {
      const filtered = items.filter((item) => item.category === category);
      const json = await respond(filtered, options, signal);
      return parseList(json, isPracticeItem);
    },

    async searchItems(
      query: string,
      signal?: AbortSignal,
    ): Promise<readonly PracticeItem[]> {
      const normalized = query.trim().toLowerCase();
      const filtered =
        normalized === ''
          ? items
          : items.filter(
              (item) =>
                item.title.toLowerCase().includes(normalized) ||
                item.summary.toLowerCase().includes(normalized) ||
                item.description.toLowerCase().includes(normalized),
            );
      const json = await respond(filtered, options, signal);
      return parseList(json, isPracticeItem);
    },

    async getReviews(
      itemId: string,
      signal?: AbortSignal,
    ): Promise<readonly Review[]> {
      const filtered = reviews.filter((review) => review.itemId === itemId);
      const json = await respond(filtered, options, signal);
      return parseList(json, isReview);
    },
  };
}
