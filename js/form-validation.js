import { getNativeMessage } from './messages.js';
function getErrorElement(form, field) {
    if (!form || !field) {
        return null;
    }
    if (field.dataset.errorTarget) {
        return form.querySelector(field.dataset.errorTarget);
    }
    const describedBy = field.getAttribute('aria-describedby') || '';
    const ids = describedBy.split(/\s+/).filter(Boolean);
    const errorId = ids.find((id) => id.endsWith('-error'));
    if (errorId) {
        return document.getElementById(errorId);
    }
    return null;
}
function getGroupContainer(form, field) {
    if (field.type === 'radio' || field.type === 'checkbox') {
        const fieldset = field.closest('fieldset');
        if (fieldset) {
            return fieldset;
        }
    }
    return field.closest('.form__field, .filters-bar__control') || field.parentElement;
}
export function clearFieldError(form, field) {
    if (!field) {
        return;
    }
    field.setCustomValidity('');
    field.removeAttribute('aria-invalid');
    const group = getGroupContainer(form, field);
    if (group) {
        group.classList.remove('has-error');
    }
    const errorEl = getErrorElement(form, field);
    if (errorEl) {
        errorEl.textContent = '';
    }
}
export function showFieldError(form, field, message) {
    if (!field || !message) {
        return;
    }
    field.setAttribute('aria-invalid', 'true');
    const group = getGroupContainer(form, field);
    if (group) {
        group.classList.add('has-error');
    }
    const errorEl = getErrorElement(form, field);
    if (errorEl) {
        errorEl.textContent = message;
    }
}
export function validateField(field, rules = {}, context = {}) {
    if (!field) {
        return '';
    }
    field.setCustomValidity('');
    const nativeMessage = getNativeMessage(field);
    if (nativeMessage !== '') {
        field.setCustomValidity(nativeMessage);
        return nativeMessage;
    }
    const fieldRules = rules[field.name] ?? [];
    for (const rule of fieldRules) {
        const customMessage = rule(field.value, context);
        if (customMessage !== '') {
            field.setCustomValidity(customMessage);
            return customMessage;
        }
    }
    field.setCustomValidity('');
    return '';
}
export function checkAndDisplayField(form, field, rules = {}, context = {}) {
    if (!field || field.disabled || field.type === 'hidden') {
        return '';
    }
    const message = validateField(field, rules, context);
    if (message !== '') {
        showFieldError(form, field, message);
    }
    else {
        clearFieldError(form, field);
    }
    return message;
}
export function renderErrorSummary(summaryEl, errors = []) {
    if (!summaryEl) {
        return;
    }
    summaryEl.replaceChildren();
    if (errors.length === 0) {
        summaryEl.hidden = true;
        return;
    }
    const heading = document.createElement('h2');
    heading.className = 'error-summary__title';
    heading.textContent = `У формі є помилки: ${errors.length}`;
    const list = document.createElement('ul');
    list.className = 'error-summary__list';
    errors.forEach(({ fieldId, label, message }) => {
        const li = document.createElement('li');
        const link = document.createElement('a');
        link.href = fieldId ? `#${fieldId}` : '#';
        link.textContent = label ? `${label}: ${message}` : message;
        li.append(link);
        list.append(li);
    });
    summaryEl.append(heading, list);
    summaryEl.hidden = false;
    summaryEl.focus();
}
export function validateForm(form, rules = {}, getContext = () => ({}), summaryEl = null) {
    if (!form) {
        return { isValid: true, errors: [] };
    }
    const controls = Array.from(form.elements).filter((el) => (el instanceof HTMLInputElement ||
        el instanceof HTMLSelectElement ||
        el instanceof HTMLTextAreaElement) &&
        !el.disabled &&
        el.type !== 'hidden' &&
        el.type !== 'submit' &&
        el.type !== 'reset' &&
        el.type !== 'button');
    const seenGroups = new Set();
    const errors = [];
    controls.forEach((field) => {
        const groupKey = field.type === 'radio' ? `radio:${field.name}` : `field:${field.name}`;
        if (seenGroups.has(groupKey)) {
            return;
        }
        seenGroups.add(groupKey);
        const context = getContext(field);
        const message = checkAndDisplayField(form, field, rules, context);
        if (message !== '') {
            const labelEl = (field.id && form.querySelector(`label[for="${field.id}"]`)) ||
                field.closest('fieldset')?.querySelector('legend');
            const labelText = labelEl ? labelEl.textContent.trim() : field.name;
            errors.push({
                fieldId: field.id || '',
                label: labelText,
                message,
            });
        }
    });
    renderErrorSummary(summaryEl, errors);
    return {
        isValid: errors.length === 0,
        errors,
    };
}
//# sourceMappingURL=form-validation.js.map