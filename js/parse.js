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
//# sourceMappingURL=parse.js.map