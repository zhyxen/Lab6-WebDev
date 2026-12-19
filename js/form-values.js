export function readText(data, name) {
    const value = data.get(name);
    return typeof value === 'string' ? value : '';
}
export function parseOptionalNumber(raw) {
    const trimmed = raw.trim();
    if (trimmed === '') {
        return null;
    }
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : null;
}
export function normalizeSpaces(raw) {
    return raw.trim().replace(/\s+/g, ' ');
}
//# sourceMappingURL=form-values.js.map