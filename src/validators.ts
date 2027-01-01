import type {
  ValidationContext,
  ValidationRulesMap,
  Validator,
} from './types/validation.js';

export function validateRequiredTrimmed(message: string): Validator {
  return (value) => (value.trim() === '' ? message : '');
}

export function validateMinTrimmedLength(min: number): Validator {
  return (value) =>
    value.trim().length < min
      ? `Введіть щонайменше ${min} символи без зайвих пробілів.`
      : '';
}

export const validateCodeFormat: Validator = (value) => {
  const trimmed = value.trim();
  if (!trimmed) {
    return '';
  }
  return /^[A-Z]{2,4}-\d{2,4}$/.test(trimmed)
    ? ''
    : 'Код має відповідати формату PSY-101 (2–4 великі літери, дефіс, 2–4 цифри).';
};

export const validateTitleUnique: Validator = (
  value: string,
  context: ValidationContext,
) => {
  const normalized = value.trim().toLowerCase();
  if (!normalized) {
    return '';
  }
  const duplicate = context.items.some(
    (item) =>
      item.id !== context.currentId &&
      item.title.trim().toLowerCase() === normalized,
  );
  return duplicate ? 'Позиція з такою назвою вже існує в каталозі.' : '';
};

export const validateCodeUnique: Validator = (
  value: string,
  context: ValidationContext,
) => {
  const normalized = value.trim().toUpperCase();
  if (!normalized) {
    return '';
  }
  const duplicate = context.items.some(
    (item) =>
      item.id !== context.currentId &&
      item.code.trim().toUpperCase() === normalized,
  );
  return duplicate ? 'Такий код позиції вже використовується.' : '';
};

export const validatePriceStep: Validator = (value) => {
  if (value.trim() === '') {
    return '';
  }
  const num = Number(value);
  if (!Number.isFinite(num) || num < 100 || num > 20000 || num % 50 !== 0) {
    return 'Вартість має бути від 100 до 20 000 грн із кроком 50.';
  }
  return '';
};

export const validateNotInFuture: Validator = (
  value: string,
  context: ValidationContext,
) => {
  if (!value) {
    return '';
  }
  return value > context.today
    ? 'Дата додавання не може бути пізнішою за поточну.'
    : '';
};

export const RULES = {
  title: [validateMinTrimmedLength(3), validateTitleUnique],
  code: [validateCodeFormat, validateCodeUnique],
  price: [validatePriceStep],
  addedAt: [validateNotInFuture],
  summary: [validateMinTrimmedLength(10)],
  description: [validateMinTrimmedLength(15)],
} satisfies ValidationRulesMap;
