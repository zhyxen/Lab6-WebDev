import { FEEDBACK_RULES } from './validators.js';
import {
  checkAndDisplayField,
  clearFieldError,
  validateForm,
} from './form-validation.js';

const form = document.querySelector('[data-feedback-form]');
const summaryEl = document.querySelector('[data-error-summary]');
const liveStatusEl = document.querySelector('[data-feedback-status]');

function buildFeedbackContext(formEl) {
  const consentField = formEl?.elements?.consent;
  return {
    consentChecked:
      consentField instanceof HTMLInputElement ? consentField.checked : false,
  };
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
      checkAndDisplayField(form, target, FEEDBACK_RULES, buildFeedbackContext(form));
    }
  });

  form.addEventListener('input', (event) => {
    const target = event.target;
    if (
      target instanceof HTMLInputElement ||
      target instanceof HTMLTextAreaElement
    ) {
      if (target.getAttribute('aria-invalid') === 'true') {
        checkAndDisplayField(form, target, FEEDBACK_RULES, buildFeedbackContext(form));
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
      checkAndDisplayField(form, target, FEEDBACK_RULES, buildFeedbackContext(form));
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
      FEEDBACK_RULES,
      () => buildFeedbackContext(form),
      summaryEl
    );

    if (!result.isValid) {
      return;
    }

    if (liveStatusEl) {
      liveStatusEl.textContent =
        'Дякуємо! Ваш відгук успішно перевірено та надіслано до студії «USVIDOM».';
    }

    form.reset();
  });
}