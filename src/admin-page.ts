import { CATALOG_ITEMS } from './data.js';
import { requireElement } from './dom.js';
import { formDataToItem } from './form-data.js';
import { getFields, isFormField } from './form-fields.js';
import {
  buildRuleMap,
  checkAndDisplayField,
  clearFieldError,
  showFieldError,
  validateForm,
} from './form-validation.js';
import { categoryLabel, formatPrice } from './format.js';
import { createMockService, readMockOptions } from './mock-service.js';
import type { NewPracticeItem } from './types/practice-item.js';
import type { ValidationContext } from './types/validation.js';
import { RULES } from './validators.js';

const RULE_MAP = buildRuleMap(RULES);

const form = requireElement('[data-admin-create-form]', HTMLFormElement);
const summaryEl = requireElement('[data-error-summary]', HTMLElement);
const previewCardContainer = requireElement('[data-preview-card]', HTMLElement);
const previewJsonEl = requireElement('[data-preview-json]', HTMLElement);
const submitButton = requireElement('button[type="submit"]', HTMLButtonElement);

const service = createMockService(
  CATALOG_ITEMS,
  [],
  readMockOptions(window.location.search),
);

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function buildContext(): ValidationContext {
  return {
    items: CATALOG_ITEMS,
    currentId: null,
    today: getTodayIso(),
  };
}

function showStatusMessage(message: string, isError: boolean): void {
  summaryEl.hidden = false;
  summaryEl.style.color = isError ? '#b91c1c' : '#15803d';
  summaryEl.style.borderColor = isError ? '#b91c1c' : '#15803d';
  summaryEl.textContent = message;
  summaryEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function renderPreviewCard(item: NewPracticeItem): HTMLElement {
  const article = document.createElement('article');
  article.className = 'catalog-card';

  const title = document.createElement('h3');
  title.textContent = item.title;

  const meta = document.createElement('p');
  const loc = item.location ?? 'Онлайн';
  meta.textContent = `${categoryLabel(item.category)} • ${item.formatBadge} • ${loc}`;

  const summary = document.createElement('p');
  summary.textContent = item.summary;

  const price = document.createElement('p');
  price.textContent = formatPrice(item.price);

  article.append(title, meta, summary, price);
  previewCardContainer.replaceChildren(article);
  return article;
}

form.noValidate = true;

form.addEventListener('focusout', (event) => {
  const target = event.target;
  if (target instanceof Element && isFormField(target)) {
    checkAndDisplayField(form, target, RULE_MAP, buildContext());
  }
});

form.addEventListener('input', (event) => {
  const target = event.target;
  if (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement
  ) {
    if (target.getAttribute('aria-invalid') === 'true') {
      checkAndDisplayField(form, target, RULE_MAP, buildContext());
    }
  }
});

form.addEventListener('change', (event) => {
  const target = event.target;
  if (target instanceof Element && isFormField(target)) {
    checkAndDisplayField(form, target, RULE_MAP, buildContext());
  }
});

form.addEventListener('reset', () => {
  for (const field of getFields(form)) {
    clearFieldError(form, field);
  }
  summaryEl.hidden = true;
  summaryEl.replaceChildren();
  summaryEl.style.color = '';
  summaryEl.style.borderColor = '';
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const validation = validateForm(form, RULE_MAP, buildContext, summaryEl);
  if (!validation.isValid) {
    return;
  }

  const parsed = formDataToItem(new FormData(form));
  if (!parsed.ok) {
    const badControl = form.elements.namedItem(parsed.field);
    if (badControl instanceof Element && isFormField(badControl)) {
      showFieldError(
        form,
        badControl,
        `Некоректне значення у полі «${parsed.field}».`,
      );
      badControl.focus();
    }
    return;
  }

  const originalText = submitButton.textContent ?? 'Додати елемент';
  submitButton.disabled = true;
  submitButton.textContent = 'Створення…';
  summaryEl.hidden = true;

  try {
    const created = await service.createItem(parsed.item);
    const renderedCard = renderPreviewCard(parsed.item);
    previewJsonEl.textContent = JSON.stringify(created, null, 2);
    showStatusMessage('Позицію успішно створено.', false);
    renderedCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Не вдалося створити позицію. Спробуйте ще раз.';
    showStatusMessage(`Помилка: ${message}`, true);
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = originalText;
  }
});
