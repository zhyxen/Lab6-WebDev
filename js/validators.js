import { normalize } from './collection.js';

export function validateTitleUnique(value, context = {}) {
  const needle = normalize(value);
  if (needle === '') {
    return '';
  }

  const items = Array.isArray(context.items) ? context.items : [];
  const currentId = context.currentId ?? null;

  const isDuplicate = items.some(
    (item) => item.id !== currentId && normalize(item.title) === needle
  );

  return isDuplicate
    ? 'Позиція з такою назвою вже існує в каталозі студії «USVIDOM»'
    : '';
}

export function validateNotInFuture(value, context = {}) {
  if (!value || String(value).trim() === '') {
    return '';
  }

  const today = context.today;
  if (!today) {
    return '';
  }

  return String(value) > String(today)
    ? 'Дата додавання не може бути в майбутньому'
    : '';
}

export function validateTrimmedMinLength(minLen, messageText) {
  return function checkTrimmedLength(value) {
    const collapsed = String(value ?? '').trim().replace(/\s+/g, ' ');
    return collapsed.length < minLen ? messageText : '';
  };
}

export function validateFormatLocationDependency(value, context = {}) {
  const formatValue = normalize(context.formatBadge ?? '');
  const locationValue = String(value ?? '').trim().replace(/\s+/g, ' ');
  const requiresStudio =
    formatValue.includes('студ') || formatValue.includes('очн');

  if (requiresStudio && locationValue === '') {
    return 'Вкажіть локацію (наприклад, «Студія, м. Буча») для очного або студійного формату';
  }

  return '';
}

export function validateOptionalPhone(value) {
  const trimmed = String(value ?? '').trim();
  if (trimmed === '') {
    return '';
  }

  const phoneRegex = /^\+?380\d{9}$/;
  return phoneRegex.test(trimmed)
    ? ''
    : 'Введіть номер телефону у форматі +380XXXXXXXXX (або залиште поле порожнім)';
}

export function validateRatingSelected(value) {
  return String(value ?? '').trim() !== ''
    ? ''
    : 'Оберіть оцінку від 1 до 5';
}

export function validateConsentChecked(checked) {
  return Boolean(checked)
    ? ''
    : 'Підтвердіть згоду на обробку звернення та правила публікації відгуків';
}

export const ADMIN_RULES = {
  title: [
    validateTrimmedMinLength(
      3,
      'Назва після видалення зайвих пробілів має містити щонайменше 3 символи'
    ),
    validateTitleUnique,
  ],
  addedAt: [validateNotInFuture],
  summary: [
    validateTrimmedMinLength(
      10,
      'Короткий опис має містити щонайменше 10 змістовних символів'
    ),
  ],
  description: [
    validateTrimmedMinLength(
      15,
      'Повний опис має містити щонайменше 15 змістовних символів'
    ),
  ],
  location: [validateFormatLocationDependency],
};

export const FEEDBACK_RULES = {
  authorName: [
    validateTrimmedMinLength(
      2,
      'Ім’я має містити щонайменше 2 символи без зайвих пробілів'
    ),
  ],
  phone: [validateOptionalPhone],
  rating: [validateRatingSelected],
  comment: [
    validateTrimmedMinLength(
      10,
      'Коментар має містити щонайменше 10 змістовних символів без пробілів на краях'
    ),
  ],
  consent: [(_value, context) => validateConsentChecked(context.consentChecked)],
};