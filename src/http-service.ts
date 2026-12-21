import { buildCatalogParams } from './catalog-query.js';
import {
  HttpError,
  NetworkError,
  NotFoundError,
  ParseError,
  isAbortError,
} from './errors.js';
import {
  isPracticeItem,
  isReview,
  parseList,
  parseOne,
  parsePageResponse,
} from './parse.js';
import type { PracticeService } from './practice-service.js';
import {
  PER_PAGE,
  type CatalogQuery,
  type Page,
} from './types/catalog-query.js';
import type { MenuItemPatch } from './types/menu-item-patch.js';
import type {
  Category,
  NewPracticeItem,
  PracticeItem,
} from './types/practice-item.js';
import type { Review } from './types/review.js';

export type FetchFn = typeof fetch;
export type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE';

function normalize(query: string): string {
  return query.trim().toLowerCase();
}

export function createRequestInit(
  method: HttpMethod,
  body: unknown,
  signal?: AbortSignal,
): RequestInit {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body === undefined) {
    return { method, headers, signal };
  }
  headers['Content-Type'] = 'application/json';
  return { method, headers, body: JSON.stringify(body), signal };
}

export function buildUrl(
  baseUrl: string,
  path: string,
  params: Record<string, string> = {},
): URL {
  const url = new URL(path, baseUrl);
  for (const [name, value] of Object.entries(params)) {
    url.searchParams.set(name, value);
  }
  return url;
}

export function buildSearchParams(query: string): Record<string, string> {
  const needle = normalize(query);
  if (needle === '') {
    return {};
  }
  const where = {
    or: [
      { title: { contains: needle } },
      { description: { contains: needle } },
    ],
  };
  return { _where: JSON.stringify(where) };
}

export async function requestText(
  fetchFn: FetchFn,
  url: URL,
  init: RequestInit = createRequestInit('GET', undefined),
): Promise<string> {
  let response: Response;
  try {
    response = await fetchFn(url, init);
  } catch (error) {
    if (isAbortError(error)) {
      throw error;
    }
    throw new NetworkError({ cause: error });
  }
  if (!response.ok) {
    throw new HttpError(response.status, url.pathname);
  }
  return response.text();
}

function parseOrThrow<T>(parse: () => T): T {
  try {
    return parse();
  } catch (error) {
    throw new ParseError('Сервер повернув некоректні дані', { cause: error });
  }
}

export function createHttpService(
  baseUrl: string,
  fetchFn: FetchFn = fetch,
): PracticeService {
  async function getList<T>(
    path: string,
    params: Record<string, string>,
    isItem: (value: unknown) => value is T,
    signal?: AbortSignal,
  ): Promise<T[]> {
    const url = buildUrl(baseUrl, path, params);
    const text = await requestText(
      fetchFn,
      url,
      createRequestInit('GET', undefined, signal),
    );
    return parseOrThrow(() => parseList(text, isItem));
  }

  return {
    getItems(signal?: AbortSignal): Promise<readonly PracticeItem[]> {
      return getList('items', {}, isPracticeItem, signal);
    },

    async getItem(id: string, signal?: AbortSignal): Promise<PracticeItem> {
      const url = buildUrl(baseUrl, `items/${encodeURIComponent(id)}`);
      let text: string;
      try {
        text = await requestText(
          fetchFn,
          url,
          createRequestInit('GET', undefined, signal),
        );
      } catch (error) {
        if (error instanceof HttpError && error.status === 404) {
          throw new NotFoundError(id);
        }
        throw error;
      }
      const item = parseOrThrow(() => parseOne(text, isPracticeItem));
      if (item === null) {
        throw new ParseError();
      }
      return item;
    },

    getItemsByCategory(
      category: Category,
      signal?: AbortSignal,
    ): Promise<readonly PracticeItem[]> {
      return getList('items', { category }, isPracticeItem, signal);
    },

    searchItems(
      query: string,
      signal?: AbortSignal,
    ): Promise<readonly PracticeItem[]> {
      return getList('items', buildSearchParams(query), isPracticeItem, signal);
    },

    getReviews(
      itemId: string,
      signal?: AbortSignal,
    ): Promise<readonly Review[]> {
      return getList('reviews', { itemId }, isReview, signal);
    },

    async getPage(
      query: CatalogQuery,
      signal?: AbortSignal,
    ): Promise<Page<PracticeItem>> {
      const url = buildUrl(
        baseUrl,
        'items',
        buildCatalogParams(query, PER_PAGE),
      );
      const text = await requestText(
        fetchFn,
        url,
        createRequestInit('GET', undefined, signal),
      );
      const page = parseOrThrow(() => {
        const raw: unknown = JSON.parse(text);
        return parsePageResponse(raw, isPracticeItem);
      });
      if (page === null) {
        throw new ParseError();
      }
      return page;
    },

    async createItem(
      item: NewPracticeItem,
      signal?: AbortSignal,
    ): Promise<PracticeItem> {
      const url = buildUrl(baseUrl, 'items');
      const text = await requestText(
        fetchFn,
        url,
        createRequestInit('POST', item, signal),
      );
      const created = parseOrThrow(() => parseOne(text, isPracticeItem));
      if (created === null) {
        throw new ParseError();
      }
      return created;
    },

    async updateItem(
      id: string,
      patch: MenuItemPatch,
      signal?: AbortSignal,
    ): Promise<PracticeItem> {
      const url = buildUrl(baseUrl, `items/${encodeURIComponent(id)}`);
      let text: string;
      try {
        text = await requestText(
          fetchFn,
          url,
          createRequestInit('PATCH', patch, signal),
        );
      } catch (error) {
        if (error instanceof HttpError && error.status === 404) {
          throw new NotFoundError(id);
        }
        throw error;
      }
      const updated = parseOrThrow(() => parseOne(text, isPracticeItem));
      if (updated === null) {
        throw new ParseError();
      }
      return updated;
    },

    async deleteItem(id: string, signal?: AbortSignal): Promise<void> {
      const url = buildUrl(baseUrl, `items/${encodeURIComponent(id)}`);
      try {
        await requestText(
          fetchFn,
          url,
          createRequestInit('DELETE', undefined, signal),
        );
      } catch (error) {
        if (error instanceof HttpError && error.status === 404) {
          throw new NotFoundError(id);
        }
        throw error;
      }
    },
  };
}
