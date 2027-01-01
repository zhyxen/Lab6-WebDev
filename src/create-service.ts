import type { DataSource } from './config.js';
import { API_BASE_URL } from './config.js';
import { CATALOG_ITEMS } from './data.js';
import { REVIEWS_DATA } from './reviews-data.js';
import { createHttpService } from './http-service.js';
import { DEFAULT_MOCK_OPTIONS, createMockService } from './mock-service.js';
import type { PracticeService } from './practice-service.js';

export function createService(source: DataSource): PracticeService {
  switch (source) {
    case 'api':
      return createHttpService(API_BASE_URL);
    case 'mock':
      return createMockService(
        CATALOG_ITEMS,
        REVIEWS_DATA,
        DEFAULT_MOCK_OPTIONS,
      );
  }
}
