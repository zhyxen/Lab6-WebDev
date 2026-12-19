import { delay } from './delay.js';
import { NotFoundError, ServiceError } from './errors.js';
import { isPracticeItem, isReview, parseList, parseOne } from './parse.js';
export const DEFAULT_MOCK_OPTIONS = {
    minDelayMs: 300,
    maxDelayMs: 1200,
    failureRate: 0,
    random: Math.random,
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
export function createMockService(items, reviews, options = DEFAULT_MOCK_OPTIONS) {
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
    };
}
//# sourceMappingURL=mock-service.js.map