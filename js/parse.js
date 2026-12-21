import { CATEGORIES, } from './types/practice-item.js';
export function isRecord(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function isCategory(value) {
    return typeof value === 'string' && CATEGORIES.some((c) => c === value);
}
export function isPracticeOption(value) {
    if (!isRecord(value))
        return false;
    return (typeof value.durationMinutes === 'number' &&
        Number.isFinite(value.durationMinutes) &&
        typeof value.price === 'number' &&
        Number.isFinite(value.price) &&
        typeof value.formatLabel === 'string');
}
export function isPracticeFormatRow(value) {
    if (!isRecord(value))
        return false;
    return (typeof value.name === 'string' &&
        typeof value.duration === 'string' &&
        typeof value.price === 'number' &&
        Number.isFinite(value.price) &&
        typeof value.location === 'string');
}
export function isPracticeItem(value) {
    if (!isRecord(value))
        return false;
    const hasValidAvailabilityNote = value.availabilityNote === undefined ||
        typeof value.availabilityNote === 'string';
    const hasValidLocation = value.location === null || typeof value.location === 'string';
    return (typeof value.id === 'string' &&
        typeof value.code === 'string' &&
        typeof value.title === 'string' &&
        isCategory(value.category) &&
        typeof value.categoryLabel === 'string' &&
        typeof value.formatBadge === 'string' &&
        hasValidLocation &&
        typeof value.price === 'number' &&
        Number.isFinite(value.price) &&
        typeof value.addedAt === 'string' &&
        typeof value.inStock === 'boolean' &&
        hasValidAvailabilityNote &&
        typeof value.summary === 'string' &&
        typeof value.description === 'string' &&
        typeof value.fullDescription === 'string' &&
        typeof value.imageSrc === 'string' &&
        typeof value.imageAlt === 'string' &&
        Array.isArray(value.options) &&
        value.options.every(isPracticeOption) &&
        Array.isArray(value.formats) &&
        value.formats.every(isPracticeFormatRow));
}
export function isReview(value) {
    if (!isRecord(value))
        return false;
    return (typeof value.id === 'string' &&
        typeof value.itemId === 'string' &&
        typeof value.author === 'string' &&
        typeof value.rating === 'number' &&
        Number.isFinite(value.rating) &&
        value.rating >= 1 &&
        value.rating <= 5 &&
        typeof value.comment === 'string' &&
        typeof value.date === 'string');
}
export function parseList(json, isItem) {
    const data = JSON.parse(json);
    if (!Array.isArray(data))
        return [];
    const values = data;
    return values.filter(isItem);
}
export function parseOne(json, isItem) {
    const data = JSON.parse(json);
    return isItem(data) ? data : null;
}
function isNullableNumber(value) {
    return value === null || (typeof value === 'number' && Number.isFinite(value));
}
export function isPageResponse(value) {
    if (!isRecord(value))
        return false;
    return (isNullableNumber(value.first) &&
        isNullableNumber(value.prev) &&
        isNullableNumber(value.next) &&
        isNullableNumber(value.last) &&
        typeof value.pages === 'number' &&
        Number.isFinite(value.pages) &&
        typeof value.items === 'number' &&
        Number.isFinite(value.items) &&
        Array.isArray(value.data));
}
export function parsePageResponse(raw, isItem) {
    if (!isPageResponse(raw))
        return null;
    const page = raw.prev !== null ? raw.prev + 1 : raw.first !== null ? raw.first : 1;
    const data = [];
    for (const entry of raw.data) {
        if (isItem(entry)) {
            data.push(entry);
        }
    }
    return {
        data,
        page,
        pages: Math.max(1, raw.pages),
        total: raw.items,
    };
}
//# sourceMappingURL=parse.js.map