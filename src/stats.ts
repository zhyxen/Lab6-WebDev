import { formatPrice } from './format.js';
import type { Category } from './types/practice-item.js';

const numberFormatter = new Intl.NumberFormat('uk-UA', {
  maximumFractionDigits: 0,
});

const CATEGORY_TITLES: Readonly<Record<Category, string>> = {
  cbt: 'КПТ',
  body: 'Тілесні практики',
  art: 'Арт-терапія',
  family: 'Сімейне консультування',
  group: 'Групова терапія',
};

export interface StatsSummary {
  readonly count: number;
  readonly average: number | null;
  readonly min: number | null;
  readonly max: number | null;
  readonly inStock: number;
}

export function renderStats(
  container: HTMLElement | null,
  stats: StatsSummary,
  categoryCounts: Partial<Record<Category, number>>,
): void {
  if (!container) {
    return;
  }

  const countEl = container.querySelector('[data-stat="count"]');
  const avgEl = container.querySelector('[data-stat="average"]');
  const rangeEl = container.querySelector('[data-stat="range"]');
  const inStockEl = container.querySelector('[data-stat="inStock"]');
  const categoriesEl = container.querySelector('[data-stat="categories"]');

  if (countEl) {
    countEl.textContent = String(stats.count);
  }

  if (avgEl) {
    avgEl.textContent =
      stats.average === null
        ? '—'
        : `${numberFormatter.format(Math.round(stats.average))} грн`;
  }

  if (rangeEl) {
    rangeEl.textContent =
      stats.min === null || stats.max === null
        ? '—'
        : `${formatPrice(stats.min)} — ${formatPrice(stats.max)}`;
  }

  if (inStockEl) {
    inStockEl.textContent = `${stats.inStock} із ${stats.count}`;
  }

  if (categoriesEl) {
    const entries = Object.entries(categoryCounts) as Array<[Category, number]>;
    if (entries.length === 0) {
      categoriesEl.textContent = '—';
    } else {
      categoriesEl.textContent = entries
        .map(([key, count]) => `${CATEGORY_TITLES[key]}: ${count}`)
        .join(' · ');
    }
  }
}
