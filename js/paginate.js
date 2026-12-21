export function paginate(items, requestedPage, perPage) {
    const total = items.length;
    const pages = Math.max(1, Math.ceil(total / perPage));
    const page = Math.min(Math.max(1, Math.trunc(requestedPage) || 1), pages);
    const start = (page - 1) * perPage;
    return {
        data: items.slice(start, start + perPage),
        page,
        pages,
        total,
    };
}
//# sourceMappingURL=paginate.js.map