import type { Category } from './types/practice-item.js';

export interface PluralForms {
  one: string;
  few: string;
  many: string;
  other: string;
}

const pluralRules = new Intl.PluralRules('uk');

export function formatPrice(amount: number): string {
  return `${amount.toLocaleString('uk-UA')} грн`;
}

export function formatDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) {
    return isoDate;
  }
  const [year, month, day] = parts;
  return `${day}.${month}.${year}`;
}

export function pluralize(count: number, forms: PluralForms): string {
  const rule = pluralRules.select(count);
  switch (rule) {
    case 'one':
    case 'few':
    case 'many':
      return forms[rule];
    case 'zero':
    case 'two':
    case 'other':
    default:
      return forms.other;
  }
}

export function buildDetailsUrl(id: string): string {
  return `details.html?id=${encodeURIComponent(id)}`;
}

export function categoryLabel(category: Category): string {
  switch (category) {
    case 'cbt':
      return 'КПТ';
    case 'body':
      return 'Тілесні практики';
    case 'art':
      return 'Арт-терапія';
    case 'family':
      return 'Сімейне консультування';
    case 'group':
      return 'Групова терапія';
    default: {
      const _exhaustive: never = category;
      return _exhaustive;
    }
  }
}
