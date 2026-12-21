import { buildCatalogParams } from './catalog-query.js';
import { HttpError, NetworkError, NotFoundError, ParseError, isAbortError, } from './errors.js';
import { isPracticeItem, isReview, parseList, parseOne, parsePageResponse, } from './parse.js';
import { PER_PAGE, } from './types/catalog-query.js';
function normalize(query) {
    return query.trim().toLowerCase();
}
export function createRequestInit(method, body, signal) {
    const headers = { Accept: 'application/json' };
    if (body === undefined) {
        return { method, headers, signal };
    }
    headers['Content-Type'] = 'application/json';
    return { method, headers, body: JSON.stringify(body), signal };
}
export function buildUrl(baseUrl, path, params = {}) {
    const url = new URL(path, baseUrl);
    for (const [name, value] of Object.entries(params)) {
        url.searchParams.set(name, value);
    }
    return url;
}
export function buildSearchParams(query) {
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
export async function requestText(fetchFn, url, init = createRequestInit('GET', undefined)) {
    let response;
    try {
        response = await fetchFn(url, init);
    }
    catch (error) {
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
function parseOrThrow(parse) {
    try {
        return parse();
    }
    catch (error) {
        throw new ParseError('Сервер повернув некоректні дані', { cause: error });
    }
}
export function createHttpService(baseUrl, fetchFn = fetch) {
    async function getList(path, params, isItem, signal) {
        const url = buildUrl(baseUrl, path, params);
        const text = await requestText(fetchFn, url, createRequestInit('GET', undefined, signal));
        return parseOrThrow(() => parseList(text, isItem));
    }
    return {
        getItems(signal) {
            return getList('items', {}, isPracticeItem, signal);
        },
        async getItem(id, signal) {
            const url = buildUrl(baseUrl, `items/${encodeURIComponent(id)}`);
            let text;
            try {
                text = await requestText(fetchFn, url, createRequestInit('GET', undefined, signal));
            }
            catch (error) {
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
        getItemsByCategory(category, signal) {
            return getList('items', { category }, isPracticeItem, signal);
        },
        searchItems(query, signal) {
            return getList('items', buildSearchParams(query), isPracticeItem, signal);
        },
        getReviews(itemId, signal) {
            return getList('reviews', { itemId }, isReview, signal);
        },
        async getPage(query, signal) {
            const url = buildUrl(baseUrl, 'items', buildCatalogParams(query, PER_PAGE));
            const text = await requestText(fetchFn, url, createRequestInit('GET', undefined, signal));
            const page = parseOrThrow(() => {
                const raw = JSON.parse(text);
                return parsePageResponse(raw, isPracticeItem);
            });
            if (page === null) {
                throw new ParseError();
            }
            return page;
        },
        async createItem(item, signal) {
            const url = buildUrl(baseUrl, 'items');
            const text = await requestText(fetchFn, url, createRequestInit('POST', item, signal));
            const created = parseOrThrow(() => parseOne(text, isPracticeItem));
            if (created === null) {
                throw new ParseError();
            }
            return created;
        },
        async updateItem(id, patch, signal) {
            const url = buildUrl(baseUrl, `items/${encodeURIComponent(id)}`);
            let text;
            try {
                text = await requestText(fetchFn, url, createRequestInit('PATCH', patch, signal));
            }
            catch (error) {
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
        async deleteItem(id, signal) {
            const url = buildUrl(baseUrl, `items/${encodeURIComponent(id)}`);
            try {
                await requestText(fetchFn, url, createRequestInit('DELETE', undefined, signal));
            }
            catch (error) {
                if (error instanceof HttpError && error.status === 404) {
                    throw new NotFoundError(id);
                }
                throw error;
            }
        },
    };
}
//# sourceMappingURL=http-service.js.map