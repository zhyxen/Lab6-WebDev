export function normalize(text) {
    return text.trim().toLowerCase().replace(/\s+/g, ' ');
}
export function matchesQuery(item, query) {
    const normalizedQuery = normalize(query);
    if (!normalizedQuery) {
        return true;
    }
    const haystack = normalize(`${item.title} ${item.summary} ${item.description} ${item.code}`);
    return haystack.includes(normalizedQuery);
}
export function filterByQuery(items, query) {
    return items.filter((item) => matchesQuery(item, query));
}
export function filterByCategory(items, category) {
    if (category === 'all') {
        return [...items];
    }
    return items.filter((item) => item.category === category);
}
export function compareByTitle(a, b) {
    return a.title.localeCompare(b.title, 'uk');
}
export function compareByPriceAsc(a, b) {
    return a.price - b.price || compareByTitle(a, b);
}
export function compareByDateDesc(a, b) {
    return b.addedAt.localeCompare(a.addedAt) || compareByTitle(a, b);
}
const COMPARATORS = {
    'title-asc': compareByTitle,
    'price-asc': compareByPriceAsc,
    'price-desc': (a, b) => compareByPriceAsc(b, a),
    'date-desc': compareByDateDesc,
};
export function getComparator(sortKey) {
    return COMPARATORS[sortKey];
}
export function applyFilters(items, state) {
    const byCategory = filterByCategory(items, state.category);
    const byQuery = filterByQuery(byCategory, state.query);
    return byQuery.toSorted(getComparator(state.sort));
}
export function calculateStats(items) {
    if (items.length === 0) {
        return {
            count: 0,
            average: null,
            min: null,
            max: null,
            inStock: 0,
        };
    }
    let totalPrice = 0;
    let min = Infinity;
    let max = -Infinity;
    let inStock = 0;
    for (const item of items) {
        totalPrice += item.price;
        if (item.price < min) {
            min = item.price;
        }
        if (item.price > max) {
            max = item.price;
        }
        if (item.inStock) {
            inStock += 1;
        }
    }
    return {
        count: items.length,
        average: Math.round(totalPrice / items.length),
        min,
        max,
        inStock,
    };
}
function createEmptyCounts() {
    return {
        cbt: 0,
        body: 0,
        art: 0,
        family: 0,
        group: 0,
    };
}
export function countByCategory(items) {
    const counts = createEmptyCounts();
    for (const item of items) {
        counts[item.category] += 1;
    }
    return counts;
}
export function findById(items, id) {
    return items.find((item) => item.id === id);
}
export function lookupItem(items, id) {
    if (id === null || id.trim() === '') {
        return { status: 'not-found', id };
    }
    const found = findById(items, id.trim());
    if (!found) {
        return { status: 'not-found', id };
    }
    return { status: 'found', item: found };
}
//# sourceMappingURL=collection.js.map