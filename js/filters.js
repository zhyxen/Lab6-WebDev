export const DEFAULT_STATE = {
    query: '',
    category: 'all',
    sort: 'title-asc',
};
export function readFilterState(form) {
    const data = new FormData(form);
    return {
        query: String(data.get('query') ?? DEFAULT_STATE.query),
        category: String(data.get('category') ?? DEFAULT_STATE.category),
        sort: String(data.get('sort') ?? DEFAULT_STATE.sort),
    };
}
//# sourceMappingURL=filters.js.map