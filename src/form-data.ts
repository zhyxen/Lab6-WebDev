import { isFormField } from './form-fields.js';
import {
  normalizeSpaces,
  parseOptionalNumber,
  readText,
} from './form-values.js';
import { isCategory } from './guards.js';
import type { NewPracticeItem } from './types/practice-item.js';

export type ParseResult =
  | { readonly ok: true; readonly item: NewPracticeItem }
  | { readonly ok: false; readonly field: keyof NewPracticeItem };

export function formDataToItem(data: FormData): ParseResult {
  const title = normalizeSpaces(readText(data, 'title'));
  if (title === '') {
    return { ok: false, field: 'title' };
  }

  const code = normalizeSpaces(readText(data, 'code'));
  if (code === '') {
    return { ok: false, field: 'code' };
  }

  const category = readText(data, 'category');
  if (!isCategory(category)) {
    return { ok: false, field: 'category' };
  }

  const price = parseOptionalNumber(readText(data, 'price'));
  if (price === null || price <= 0) {
    return { ok: false, field: 'price' };
  }

  const addedAt = normalizeSpaces(readText(data, 'addedAt'));
  if (addedAt === '') {
    return { ok: false, field: 'addedAt' };
  }

  const summary = normalizeSpaces(readText(data, 'summary'));
  const description = normalizeSpaces(readText(data, 'description'));
  const formatBadge =
    normalizeSpaces(readText(data, 'formatBadge')) || 'У студії (м. Буча)';
  const locationRaw = normalizeSpaces(readText(data, 'location'));
  const location = locationRaw === '' ? null : locationRaw;
  const inStock = data.has('inStock');

  return {
    ok: true,
    item: {
      code,
      title,
      category,
      formatBadge,
      location,
      price,
      addedAt,
      inStock,
      summary,
      description,
      imageSrc: 'images/nataliia_poroshynska.jpg',
      imageAlt: `${title} — студія USVIDOM`,
      options: [],
    },
  };
}

export function fillForm(
  form: HTMLFormElement,
  data: Readonly<Record<string, unknown>>,
): void {
  for (const [key, val] of Object.entries(data)) {
    const control = form.elements.namedItem(key);
    if (!control) {
      continue;
    }

    if (
      typeof RadioNodeList !== 'undefined' &&
      control instanceof RadioNodeList
    ) {
      control.value = val === null || val === undefined ? '' : String(val);
      continue;
    }

    if (control instanceof Element && isFormField(control)) {
      if (control instanceof HTMLInputElement && control.type === 'checkbox') {
        control.checked = Boolean(val);
      } else {
        control.value = val === null || val === undefined ? '' : String(val);
      }
    }
  }
}
