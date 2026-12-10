import { getFields } from './form-fields.js';
import { getNativeMessage } from './messages.js';
export function buildRuleMap(rules) {
    const entries = Object.entries(rules).filter((entry) => Array.isArray(entry[1]));
    return new Map(entries);
}
function getErrorElement(form, field) {
    if (field.dataset.errorTarget) {
        const target = form.querySelector(field.dataset.errorTarget);
        return target instanceof HTMLElement ? target : null;
    }
    const describedBy = field.getAttribute('aria-describedby') || '';
    const ids = describedBy.split(/\s+/).filter(Boolean);
    const errorId = ids.find((id) => id.endsWith('-error'));
    if (errorId) {
        return document.getElementById(errorId);
    }
    return null;
}
function getGroupContainer(field) {
    if (field instanceof HTMLInputElement &&
        (field.type === 'radio' || field.type === 'checkbox')) {
        const fieldset = field.closest('fieldset');
        if (fieldset instanceof HTMLElement) {
            return fieldset;
        }
    }
    const container = field.closest('.form__field, .filters-bar__control');
    return container instanceof HTMLElement ? container : field.parentElement;
}
export function clearFieldError(form, field) {
    field.setCustomValidity('');
    field.removeAttribute('aria-invalid');
    const group = getGroupContainer(field);
    if (group) {
        group.classList.remove('has-error');
    }
    const errorEl = getErrorElement(form, field);
    if (errorEl) {
        errorEl.textContent = '';
    }
}
export function showFieldError(form, field, message) {
    if (!message) {
        return;
    }
    field.setAttribute('aria-invalid', 'true');
    const group = getGroupContainer(field);
    if (group) {
        group.classList.add('has-error');
    }
    const errorEl = getErrorElement(form, field);
    if (errorEl) {
        errorEl.textContent = message;
    }
}
export function validateField(field, ruleMap, context) {
    field.setCustomValidity('');
    const nativeMessage = getNativeMessage(field);
    if (nativeMessage !== '') {
        field.setCustomValidity(nativeMessage);
        return nativeMessage;
    }
    const fieldRules = ruleMap.get(field.name) ?? [];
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
export function checkAndDisplayField(form, field, ruleMap, context) {
    if (field.disabled ||
        (field instanceof HTMLInputElement && field.type === 'hidden')) {
        return '';
    }
    const message = validateField(field, ruleMap, context);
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
    for (const { fieldId, label, message } of errors) {
        const li = document.createElement('li');
        const link = document.createElement('a');
        link.href = fieldId ? `#${fieldId}` : '#';
        link.textContent = label ? `${label}: ${message}` : message;
        li.append(link);
        list.append(li);
    }
    summaryEl.append(heading, list);
    summaryEl.hidden = false;
    summaryEl.focus();
}
export function validateForm(form, ruleMap, getContext, summaryEl = null) {
    const controls = getFields(form).filter((el) => !el.disabled &&
        !(el instanceof HTMLInputElement &&
            (el.type === 'hidden' ||
                el.type === 'submit' ||
                el.type === 'reset' ||
                el.type === 'button')));
    const seenGroups = new Set();
    const errors = [];
    for (const field of controls) {
        const isRadio = field instanceof HTMLInputElement && field.type === 'radio';
        const groupKey = isRadio ? `radio:${field.name}` : `field:${field.name}`;
        if (seenGroups.has(groupKey)) {
            continue;
        }
        seenGroups.add(groupKey);
        const context = getContext();
        const message = checkAndDisplayField(form, field, ruleMap, context);
        if (message !== '') {
            const labelEl = (field.id ? form.querySelector(`label[for="${field.id}"]`) : null) ||
                field.closest('fieldset')?.querySelector('legend');
            const labelText = labelEl && labelEl.textContent
                ? labelEl.textContent.trim()
                : field.name;
            errors.push({
                fieldId: field.id || '',
                label: labelText,
                message,
            });
        }
    }
    renderErrorSummary(summaryEl, errors);
    return {
        isValid: errors.length === 0,
        errors,
    };
}
//# sourceMappingURL=form-validation.js.map