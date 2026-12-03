import { CATALOG_ITEMS } from './data.js';
import { ADMIN_RULES } from './validators.js';
import {
  checkAndDisplayField,
  clearFieldError,
  validateForm,
} from './form-validation.js';
import { formDataToItem } from './form-data.js';
import { createCard } from './card.js';

const form = document.querySelector('[data-admin-create-form]');
const summaryEl = document.querySelector('[data-error-summary]');
const previewCardContainer = document.querySelector('[data-preview-card]');
const previewJsonEl = document.querySelector('[data-preview-json]');
const cardTemplate = document.querySelector('#card-template');

function getTodayIso() {
  return new Date().toISOString().slice(0, 10);
}

function buildContext(formEl) {
  const formatField = formEl?.elements?.formatBadge;
  return {
    items: CATALOG_ITEMS,
    currentId: null,
    today: getTodayIso(),
    formatBadge: formatField ? formatField.value : '',
  };
}

function syncDependentFields(formEl, changedFieldName) {
  if (!formEl) {
    return;
  }

  if (changedFieldName === 'formatBadge') {
    const locationField = formEl.elements.location;
    if (locationField && locationField.getAttribute('aria-invalid') === 'true') {
      checkAndDisplayField(formEl, locationField, ADMIN_RULES, buildContext(formEl));
    }
  }
}

if (form) {
  form.noValidate = true;

  form.addEventListener('focusout', (event) => {
    const target = event.target;
    if (
      target instanceof HTMLInputElement ||
      target instanceof HTMLSelectElement ||
      target instanceof HTMLTextAreaElement
    ) {
      checkAndDisplayField(form, target, ADMIN_RULES, buildContext(form));
    }
  });

  form.addEventListener('input', (event) => {
    const target = event.target;
    if (
      target instanceof HTMLInputElement ||
      target instanceof HTMLTextAreaElement
    ) {
      if (target.getAttribute('aria-invalid') === 'true') {
        checkAndDisplayField(form, target, ADMIN_RULES, buildContext(form));
      }
      syncDependentFields(form, target.name);
    }
  });

  form.addEventListener('change', (event) => {
    const target = event.target;
    if (
      target instanceof HTMLInputElement ||
      target instanceof HTMLSelectElement ||
      target instanceof HTMLTextAreaElement
    ) {
      checkAndDisplayField(form, target, ADMIN_RULES, buildContext(form));
      syncDependentFields(form, target.name);
    }
  });

  form.addEventListener('reset', () => {
    Array.from(form.elements).forEach((el) => {
      if (
        el instanceof HTMLInputElement ||
        el instanceof HTMLSelectElement ||
        el instanceof HTMLTextAreaElement
      ) {
        clearFieldError(form, el);
      }
    });
    if (summaryEl) {
      summaryEl.hidden = true;
      summaryEl.replaceChildren();
    }
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const result = validateForm(
      form,
      ADMIN_RULES,
      () => buildContext(form),
      summaryEl
    );

    if (!result.isValid) {
      return;
    }

    const formData = new FormData(form);
    const createdItem = formDataToItem(formData);

    if (previewCardContainer && cardTemplate) {
      const card = createCard(createdItem, cardTemplate, '');
      previewCardContainer.replaceChildren(card);
    }

    if (previewJsonEl) {
      previewJsonEl.textContent = JSON.stringify(createdItem, null, 2);
    }
  });
}