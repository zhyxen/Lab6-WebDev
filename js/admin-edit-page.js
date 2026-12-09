"use strict";
const FALLBACK_ITEMS = [
    {
        id: '1',
        code: 'PSY-101',
        title: 'Олена Коваль — КПТ сесія',
        category: 'cbt',
        price: 1500,
        inStock: true,
    },
    {
        id: '2',
        code: 'BODY-202',
        title: 'Наталія Порошинська — Тілесна терапія',
        category: 'body',
        price: 1800,
        inStock: true,
    },
];
async function loadCatalogItems() {
    const merged = [...FALLBACK_ITEMS];
    try {
        const mod = await import('./data.js');
        const candidates = [
            mod.CATALOG_ITEMS,
            mod.ITEMS,
            mod.items,
            mod.default,
        ];
        for (const list of candidates) {
            if (Array.isArray(list)) {
                for (const entry of list) {
                    if (entry && typeof entry === 'object') {
                        merged.push({
                            id: String(entry.id ?? entry.code ?? ''),
                            code: String(entry.code ?? 'PSY-101'),
                            title: String(entry.title ?? entry.name ?? 'Позиція каталогу'),
                            category: String(entry.category ?? 'cbt'),
                            price: Number(entry.price ?? 1500),
                            inStock: Boolean(entry.inStock ?? true),
                        });
                    }
                }
            }
        }
    }
    catch {
        // Використовуємо базові записи, якщо data.js не містить експорту масиву
    }
    return merged;
}
function getRequestedId() {
    const params = new URLSearchParams(window.location.search);
    return params.get('id');
}
function findItem(items, id) {
    if (!id) {
        return null;
    }
    const normalizedId = String(id).trim();
    return (items.find((item) => String(item.id) === normalizedId ||
        String(item.code) === normalizedId) || null);
}
function setFieldError(field, message) {
    const errorEl = document.getElementById(`${field.id}-error`);
    if (message) {
        field.setAttribute('aria-invalid', 'true');
        if (errorEl) {
            errorEl.textContent = message;
        }
    }
    else {
        field.removeAttribute('aria-invalid');
        if (errorEl) {
            errorEl.textContent = '';
        }
    }
}
function validateField(field) {
    field.setCustomValidity('');
    if (field.name === 'code' && field.value.trim() !== '') {
        const pattern = /^[A-Z]{2,4}-\d{2,4}$/;
        if (!pattern.test(field.value.trim())) {
            field.setCustomValidity('Формат коду: 2–4 великі літери, дефіс і 2–4 цифри (наприклад, PSY-101).');
        }
    }
    if (field.name === 'price' && field.value !== '') {
        const num = Number(field.value);
        if (Number.isNaN(num) || num < 100 || num > 20000 || num % 50 !== 0) {
            field.setCustomValidity('Вкажіть ціну від 100 до 20 000 грн з кроком 50.');
        }
    }
    if (!field.checkValidity()) {
        setFieldError(field, field.validationMessage || 'Перевірте коректність значення.');
        return false;
    }
    setFieldError(field, '');
    return true;
}
function fillForm(form, item) {
    if (form.elements.title) {
        form.elements.title.value = item.title;
    }
    if (form.elements.category) {
        form.elements.category.value = item.category;
    }
    if (form.elements.price) {
        form.elements.price.value = String(item.price);
    }
    if (form.elements.code) {
        form.elements.code.value = item.code;
    }
    if (form.elements.inStock) {
        form.elements.inStock.checked = Boolean(item.inStock);
    }
}
const form = document.querySelector('[data-admin-edit-form]');
const notFoundSection = document.querySelector('[data-not-found]');
const summaryEl = document.querySelector('[data-error-summary]');
const previewSection = document.querySelector('[data-edit-preview]');
const previewJsonEl = document.querySelector('[data-preview-json]');
(async function initEditPage() {
    const items = await loadCatalogItems();
    const requestedId = getRequestedId();
    const item = findItem(items, requestedId);
    if (!item) {
        if (form) {
            form.hidden = true;
        }
        if (summaryEl) {
            summaryEl.hidden = true;
        }
        if (previewSection) {
            previewSection.hidden = true;
        }
        if (notFoundSection) {
            notFoundSection.hidden = false;
        }
        return;
    }
    if (notFoundSection) {
        notFoundSection.hidden = true;
    }
    if (form) {
        form.hidden = false;
        form.noValidate = true;
        fillForm(form, item);
    }
    const fields = form
        ? Array.from(form.querySelectorAll('input, select, textarea'))
        : [];
    for (const field of fields) {
        field.addEventListener('blur', () => {
            validateField(field);
        });
        field.addEventListener('input', () => {
            if (field.getAttribute('aria-invalid') === 'true') {
                validateField(field);
            }
        });
        field.addEventListener('change', () => {
            validateField(field);
        });
    }
    if (form) {
        form.addEventListener('reset', (event) => {
            event.preventDefault();
            fillForm(form, item);
            for (const field of fields) {
                setFieldError(field, '');
            }
            if (summaryEl) {
                summaryEl.hidden = true;
                summaryEl.replaceChildren();
            }
        });
        form.addEventListener('submit', (event) => {
            event.preventDefault();
            const errors = [];
            for (const field of fields) {
                const ok = validateField(field);
                if (!ok) {
                    const label = form.querySelector(`label[for="${field.id}"]`);
                    const labelText = label ? label.textContent.trim() : field.name;
                    errors.push({
                        id: field.id,
                        label: labelText,
                        message: field.validationMessage || 'Помилка в полі',
                    });
                }
            }
            if (errors.length > 0) {
                if (summaryEl) {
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
                }
                return;
            }
            if (summaryEl) {
                summaryEl.hidden = true;
                summaryEl.replaceChildren();
            }
            const updated = {
                ...item,
                title: form.elements.title.value.trim(),
                category: form.elements.category.value,
                price: Number(form.elements.price.value),
                code: form.elements.code.value.trim(),
                inStock: Boolean(form.elements.inStock.checked),
            };
            if (previewSection && previewJsonEl) {
                previewSection.hidden = false;
                previewJsonEl.textContent = JSON.stringify(updated, null, 2);
            }
        });
    }
})();
//# sourceMappingURL=admin-edit-page.js.map