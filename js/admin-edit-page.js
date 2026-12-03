import { CATALOG_ITEMS } from './data.js';
import { ADMIN_RULES } from './validators.js';
import {
  checkAndDisplayField,
  clearFieldError,
  validateForm,
} from './form-validation.js';
import { fillForm, formDataToItem } from './form-data.js';
import { createCard } from './card.js';

const form = document.querySelector('[data-admin-edit-form]');
const notFoundBox = document.querySelector('[data-item-not-found]');
const summaryEl = document.querySelector('[data-error-summary]');
const previewCardContainer = document.querySelector('[data-preview-card]');
const previewJsonEl = document.querySelector('[data-preview-json]');
const cardTemplate = document.querySelector('#card-template');

const params = new URLSearchParams(window.location.search);
const itemId = params.get('id');
const currentItem = itemId
  ? CATALOG_ITEMS.find((entry) => entry.id === itemId) ?? null
  : null;

function getTodayIso() {
  return new Date().toISOString().slice(0, 10);
}

function buildContext(formEl) {
  const formatField = formEl?.elements?.formatBadge;
  return {
    items: CATALOG_ITEMS,
    currentId: currentItem ? currentItem.id : null,
    today: getTodayIso(),
    formatBadge: formatField ? formatField.value : '',
  };
}

if (!currentItem) {
  if (form) {
    form.hidden = true;
  }
  if (notFoundBox) {
    notFoundBox.hidden = false;
  }
} else {
  if (notFoundBox) {
    notFoundBox.hidden = true;
  }

  if (form) {
    form.hidden = false;
    form.noValidate = true;
    fillForm(form, currentItem);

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
      }
    });

    form.addEventListener('reset', (event) => {
      event.preventDefault();
      fillForm(form, currentItem);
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
      const updatedItem = formDataToItem(formData, currentItem);

      if (previewCardContainer && cardTemplate) {
        const card = createCard(updatedItem, cardTemplate, '');
        previewCardContainer.replaceChildren(card);
      }

      if (previewJsonEl) {
        previewJsonEl.textContent = JSON.stringify(updatedItem, null, 2);
      }
    });
  }
}