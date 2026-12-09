const ukCollator = new Intl.Collator('uk-UA');

export function normalize(text) {
  return String(text ?? '').trim().toLocaleLowerCase('uk-UA');
}

export function matchesQuery(item, normalizedNeedle) {
  if (normalizedNeedle === '') {
    return true;
  }

  const inTitle = normalize(item.title).includes(normalizedNeedle);
  const inSummary = normalize(item.summary).includes(normalizedNeedle);
  const inDescription = normalize(item.description).includes(normalizedNeedle);

  return inTitle || inSummary || inDescription;
}

export function filterByQuery(items, query) {
  const needle = normalize(query);
  if (needle === '') {
    return [...items];
  }
  return items.filter((item) => matchesQuery(item, needle));
}

export function filterByCategory(items, category) {
  if (!category || category === 'all') {
    return [...items];
  }
  return items.filter((item) => item.category === category);
}

export function compareByTitle(a, b) {
  return ukCollator.compare(a.title, b.title);
}

export function compareByPriceAsc(a, b) {
  return a.price - b.price;
}

export function compareByPriceDesc(a, b) {
  return b.price - a.price;
}

export function compareByDateDesc(a, b) {
  return b.addedAt.localeCompare(a.addedAt);
}

const COMPARATORS = {
  'title-asc': compareByTitle,
  'price-asc': compareByPriceAsc,
  'price-desc': compareByPriceDesc,
  'date-desc': compareByDateDesc,
};

export function getComparator(sortKey) {
  return COMPARATORS[sortKey] ?? compareByTitle;
}

export function applyFilters(items, state) {
  const byQuery = filterByQuery(items, state.query);
  const byCategory = filterByCategory(byQuery, state.category);
  return byCategory.toSorted(getComparator(state.sort));
}

export function calculateStats(items) {
  const initial = {
    count: 0,
    total: 0,
    min: Infinity,
    max: -Infinity,
    inStock: 0,
  };

  const acc = items.reduce(
    (result, item) => ({
      count: result.count + 1,
      total: result.total + item.price,
      min: Math.min(result.min, item.price),
      max: Math.max(result.max, item.price),
      inStock: result.inStock + (item.inStock ? 1 : 0),
    }),
    initial
  );

  return {
    count: acc.count,
    average: acc.count === 0 ? null : acc.total / acc.count,
    min: acc.count === 0 ? null : acc.min,
    max: acc.count === 0 ? null : acc.max,
    inStock: acc.inStock,
  };
}

export function countByCategory(items) {
  return items.reduce((acc, item) => {
    const key = item.category;
    acc[key] = (acc[key] ?? 0) + 1;
    return acc;
  }, {});
}