import { delay } from './delay.js';
import { NotFoundError, ServiceError } from './errors.js';
import { paginate } from './paginate.js';
import { isPracticeItem, isReview, parseList, parseOne } from './parse.js';
import { PER_PAGE, } from './types/catalog-query.js';
export const DEFAULT_MOCK_OPTIONS = {
    minDelayMs: 300,
    maxDelayMs: 1200,
    failureRate: 0,
    random: Math.random,
    createId: () => crypto.randomUUID(),
};
export function readMockOptions(search) {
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
        createId: DEFAULT_MOCK_OPTIONS.createId,
    };
}
function pickDelay(options) {
    const span = Math.max(0, options.maxDelayMs - options.minDelayMs);
    return Math.round(options.minDelayMs + options.random() * span);
}
async function respond(body, options, signal) {
    await delay(pickDelay(options), signal);
    if (options.random() < options.failureRate) {
        throw new ServiceError('Сервіс тимчасово недоступний');
    }
    return JSON.stringify(body);
}
function filterAndSortItems(items, query) {
    const normalized = query.query.trim().toLowerCase();
    const filtered = items.filter((item) => {
        const matchesCategory = query.category === 'all' || item.category === query.category;
        const matchesQuery = normalized === '' ||
            item.title.toLowerCase().includes(normalized) ||
            item.description.toLowerCase().includes(normalized);
        return matchesCategory && matchesQuery;
    });
    const sorted = [...filtered];
    const collator = new Intl.Collator('uk-UA');
    sorted.sort((a, b) => {
        switch (query.sort) {
            case 'title-asc':
                return collator.compare(a.title, b.title);
            case 'price-asc':
                return a.price - b.price;
            case 'price-desc':
                return b.price - a.price;
            case 'date-desc':
                return b.addedAt.localeCompare(a.addedAt);
        }
    });
    return sorted;
}
export function createMockService(initialItems, reviews, options = DEFAULT_MOCK_OPTIONS) {
    let items = [...initialItems];
    return {
        async getItems(signal) {
            const json = await respond(items, options, signal);
            return parseList(json, isPracticeItem);
        },
        async getItem(id, signal) {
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
        async getItemsByCategory(category, signal) {
            const filtered = items.filter((item) => item.category === category);
            const json = await respond(filtered, options, signal);
            return parseList(json, isPracticeItem);
        },
        async searchItems(query, signal) {
            const normalized = query.trim().toLowerCase();
            const filtered = normalized === ''
                ? items
                : items.filter((item) => item.title.toLowerCase().includes(normalized) ||
                    item.summary.toLowerCase().includes(normalized) ||
                    item.description.toLowerCase().includes(normalized));
            const json = await respond(filtered, options, signal);
            return parseList(json, isPracticeItem);
        },
        async getReviews(itemId, signal) {
            const filtered = reviews.filter((review) => review.itemId === itemId);
            const json = await respond(filtered, options, signal);
            return parseList(json, isReview);
        },
        async getPage(query, signal) {
            const filtered = filterAndSortItems(items, query);
            const page = paginate(filtered, query.page, PER_PAGE);
            const json = await respond(page.data, options, signal);
            return {
                data: parseList(json, isPracticeItem),
                page: page.page,
                pages: page.pages,
                total: page.total,
            };
        },
        async createItem(item, signal) {
            const created = {
                ...item,
                id: options.createId(),
                categoryLabel: item.category,
                fullDescription: item.description,
                formats: [],
            };
            const json = await respond(created, options, signal);
            const parsed = parseOne(json, isPracticeItem);
            if (!parsed) {
                throw new ServiceError('Некоректний формат відповіді сервісу');
            }
            items = [...items, parsed];
            return parsed;
        },
        async updateItem(id, patch, signal) {
            const index = items.findIndex((entry) => entry.id === id);
            if (index === -1) {
                await delay(pickDelay(options), signal);
                throw new NotFoundError(id);
            }
            const existing = items[index];
            if (!existing) {
                await delay(pickDelay(options), signal);
                throw new NotFoundError(id);
            }
            const updated = { ...existing, ...patch };
            const json = await respond(updated, options, signal);
            const parsed = parseOne(json, isPracticeItem);
            if (!parsed) {
                throw new ServiceError('Некоректний формат відповіді сервісу');
            }
            items = items.map((entry, i) => (i === index ? parsed : entry));
            return parsed;
        },
        async deleteItem(id, signal) {
            const exists = items.some((entry) => entry.id === id);
            if (!exists) {
                await delay(pickDelay(options), signal);
                throw new NotFoundError(id);
            }
            await respond({ id }, options, signal);
            items = items.filter((entry) => entry.id !== id);
        },
    };
}
//# sourceMappingURL=mock-service.js.map