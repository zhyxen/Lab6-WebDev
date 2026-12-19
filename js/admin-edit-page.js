import { lookupItem } from './collection.js';
import { CATALOG_ITEMS } from './data.js';
import { requireElement } from './dom.js';
import { fillForm } from './form-data.js';
import { getFields } from './form-fields.js';
import { clearFieldError, showFieldError } from './form-validation.js';
import { isCategory } from './guards.js';
function readRequestedId(search) {
    return new URLSearchParams(search).get('id');
}
function validateEditField(form, field) {
    field.setCustomValidity('');
    if (field.name === 'code' && field.value.trim() !== '') {
        const pattern = /^[A-Z]{2,4}-\d{2,4}$/;
        if (!pattern.test(field.value.trim())) {
            field.setCustomValidity('Формат коду: 2–4 великі літери, дефіс і 2–4 цифри (наприклад, PSY-101).');
        }
    }
    if (field.name === 'price' && field.value !== '') {
        const num = Number(field.value);
        if (!Number.isFinite(num) || num < 100 || num > 20000 || num % 50 !== 0) {
            field.setCustomValidity('Вкажіть ціну від 100 до 20 000 грн з кроком 50.');
        }
    }
    if (!field.checkValidity()) {
        showFieldError(form, field, field.validationMessage || 'Перевірте коректність значення.');
        return false;
    }
    clearFieldError(form, field);
    return true;
}
const form = requireElement('[data-admin-edit-form]', HTMLFormElement);
const notFoundSection = requireElement('[data-not-found]', HTMLElement);
const summaryEl = requireElement('[data-error-summary]', HTMLElement);
const previewSection = requireElement('[data-edit-preview]', HTMLElement);
const previewJsonEl = requireElement('[data-preview-json]', HTMLElement);
const lookup = lookupItem(CATALOG_ITEMS, readRequestedId(window.location.search));
if (lookup.status === 'not-found') {
    form.hidden = true;
    summaryEl.hidden = true;
    previewSection.hidden = true;
    notFoundSection.hidden = false;
}
else {
    const item = lookup.item;
    notFoundSection.hidden = true;
    form.hidden = false;
    form.noValidate = true;
    fillForm(form, {
        title: item.title,
        category: item.category,
        price: item.price,
        code: item.code,
        inStock: item.inStock,
    });
    const fields = getFields(form);
    for (const field of fields) {
        field.addEventListener('blur', () => {
            validateEditField(form, field);
        });
        field.addEventListener('input', () => {
            if (field.getAttribute('aria-invalid') === 'true') {
                validateEditField(form, field);
            }
        });
        field.addEventListener('change', () => {
            validateEditField(form, field);
        });
    }
    form.addEventListener('reset', (event) => {
        event.preventDefault();
        fillForm(form, {
            title: item.title,
            category: item.category,
            price: item.price,
            code: item.code,
            inStock: item.inStock,
        });
        for (const field of fields) {
            clearFieldError(form, field);
        }
        summaryEl.hidden = true;
        summaryEl.replaceChildren();
    });
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        const errors = [];
        for (const field of fields) {
            if (!validateEditField(form, field)) {
                const label = field.id
                    ? form.querySelector(`label[for="${field.id}"]`)
                    : null;
                const labelText = label && label.textContent ? label.textContent.trim() : field.name;
                errors.push({
                    id: field.id,
                    label: labelText,
                    message: field.validationMessage || 'Помилка в полі',
                });
            }
        }
        if (errors.length > 0) {
            summaryEl.hidden = false;
            summaryEl.replaceChildren();
            const title = document.createElement('h3');
            title.className = 'error-summary__title';
            title.textContent = `У формі є помилки: ${errors.length}`;
            const list = document.createElement('ul');
            list.className = 'error-summary__list';
            for (const err of errors) {
                const li = document.createElement('li');
                const link = document.createElement('a');
                link.href = `#${err.id}`;
                link.textContent = `${err.label}: ${err.message}`;
                li.appendChild(link);
                list.appendChild(li);
            }
            summaryEl.append(title, list);
            summaryEl.focus();
            return;
        }
        summaryEl.hidden = true;
        summaryEl.replaceChildren();
        const rawData = new FormData(form);
        const categoryRaw = String(rawData.get('category') ?? item.category);
        const updated = {
            ...item,
            title: String(rawData.get('title') ?? item.title).trim(),
            category: isCategory(categoryRaw) ? categoryRaw : item.category,
            price: Number(rawData.get('price') ?? item.price),
            code: String(rawData.get('code') ?? item.code).trim(),
            inStock: rawData.has('inStock'),
        };
        previewSection.hidden = false;
        previewJsonEl.textContent = JSON.stringify(updated, null, 2);
    });
}
//# sourceMappingURL=admin-edit-page.js.map