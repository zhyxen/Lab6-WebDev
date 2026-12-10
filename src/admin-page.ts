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
import type { NewPracticeItem } from './types/practice-item.js';
import type { ValidationContext } from './types/validation.js';
import { RULES } from './validators.js';

const RULE_MAP = buildRuleMap(RULES);

const form = requireElement('[data-admin-create-form]', HTMLFormElement);
const summaryEl = requireElement('[data-error-summary]', HTMLElement);
const previewCardContainer = requireElement('[data-preview-card]', HTMLElement);
const previewJsonEl = requireElement('[data-preview-json]', HTMLElement);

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
});

form.addEventListener('submit', (event) => {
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

  const renderedCard = renderPreviewCard(parsed.item);
  previewJsonEl.textContent = JSON.stringify(parsed.item, null, 2);
  renderedCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});