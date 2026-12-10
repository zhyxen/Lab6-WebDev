import { getFields } from './form-fields.js';
import { readText } from './form-values.js';
function findFeedbackForm() {
    const candidate = document.querySelector('[data-feedback-form]') ||
        document.querySelector('#feedback-form') ||
        document.querySelector('form[name="feedback"]');
    return candidate instanceof HTMLFormElement ? candidate : null;
}
const form = findFeedbackForm();
if (form) {
    const activeForm = form;
    activeForm.noValidate = true;
    const summaryCandidate = document.querySelector('[data-feedback-summary]') ||
        document.querySelector('[data-error-summary]') ||
        activeForm.parentElement?.querySelector('[role="region"]');
    const summaryEl = summaryCandidate instanceof HTMLElement ? summaryCandidate : null;
    const statusCandidate = document.querySelector('[data-feedback-status]') ||
        activeForm.parentElement?.querySelector('[aria-live]') ||
        activeForm.parentElement?.querySelector('[role="status"]');
    const statusEl = statusCandidate instanceof HTMLElement ? statusCandidate : null;
    const ratingRadios = getFields(activeForm).filter((el) => el instanceof HTMLInputElement && el.type === 'radio');
    function findErrorElement(field) {
        if (field.id) {
            const byId = document.getElementById(`${field.id}-error`);
            if (byId) {
                return byId;
            }
        }
        const describedBy = (field.getAttribute('aria-describedby') || '')
            .split(/\s+/)
            .filter(Boolean);
        for (const id of describedBy) {
            if (id.includes('error')) {
                const el = document.getElementById(id);
                if (el) {
                    return el;
                }
            }
        }
        const container = field.closest('.form__field, .field, fieldset, div') || activeForm;
        const found = container.querySelector('.form__error, .field-error, [data-error]');
        return found instanceof HTMLElement ? found : null;
    }
    function setFieldError(field, message) {
        const errorEl = findErrorElement(field);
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
    function validateRating() {
        if (ratingRadios.length === 0) {
            return true;
        }
        const firstRadio = ratingRadios[0];
        if (!firstRadio) {
            return true;
        }
        const groupName = firstRadio.name;
        const sameGroup = groupName
            ? ratingRadios.filter((r) => r.name === groupName)
            : ratingRadios;
        const hasChecked = sameGroup.some((r) => r.checked);
        const errorEl = findErrorElement(firstRadio) ||
            document.getElementById('rating-error') ||
            document.getElementById('feedback-rating-error');
        if (!hasChecked) {
            for (const r of sameGroup) {
                r.setAttribute('aria-invalid', 'true');
            }
            if (errorEl) {
                errorEl.textContent = 'Оберіть оцінку від 1 до 5';
            }
            return false;
        }
        for (const r of sameGroup) {
            r.removeAttribute('aria-invalid');
        }
        if (errorEl) {
            errorEl.textContent = '';
        }
        return true;
    }
    function validateField(field) {
        if (field instanceof HTMLInputElement && field.type === 'radio') {
            return validateRating();
        }
        if ((field instanceof HTMLInputElement && field.type === 'hidden') ||
            field.disabled) {
            return true;
        }
        if (!field.checkValidity()) {
            const msg = field.validationMessage || 'Перевірте коректність заповнення поля.';
            setFieldError(field, msg);
            return false;
        }
        setFieldError(field, '');
        return true;
    }
    function getFieldLabel(field) {
        if (field.id) {
            const label = activeForm.querySelector(`label[for="${field.id}"]`);
            if (label && label.textContent && label.textContent.trim()) {
                return label.textContent.trim();
            }
        }
        const fieldset = field.closest('fieldset');
        if (fieldset) {
            const legend = fieldset.querySelector('legend');
            if (legend && legend.textContent && legend.textContent.trim()) {
                return legend.textContent.trim();
            }
        }
        return field.name || 'Поле форми';
    }
    function clearSummary() {
        if (summaryEl) {
            summaryEl.hidden = true;
            summaryEl.replaceChildren();
        }
    }
    function renderSummary(errors) {
        if (!summaryEl || errors.length === 0) {
            return;
        }
        summaryEl.hidden = false;
        summaryEl.replaceChildren();
        const heading = document.createElement('p');
        heading.textContent = `У формі є помилки: ${errors.length}`;
        const list = document.createElement('ul');
        for (const err of errors) {
            const li = document.createElement('li');
            if (err.targetId) {
                const link = document.createElement('a');
                link.href = `#${err.targetId}`;
                link.textContent = `${err.label}: ${err.message}`;
                li.appendChild(link);
            }
            else {
                li.textContent = `${err.label}: ${err.message}`;
            }
            list.appendChild(li);
        }
        summaryEl.append(heading, list);
        summaryEl.focus();
    }
    const controls = getFields(activeForm);
    for (const control of controls) {
        if (control instanceof HTMLInputElement && control.type === 'radio') {
            control.addEventListener('change', () => {
                validateRating();
            });
            continue;
        }
        control.addEventListener('blur', () => {
            validateField(control);
        });
        control.addEventListener('input', () => {
            if (control.getAttribute('aria-invalid') === 'true') {
                validateField(control);
            }
        });
        control.addEventListener('change', () => {
            validateField(control);
        });
    }
    activeForm.addEventListener('reset', () => {
        for (const control of controls) {
            control.removeAttribute('aria-invalid');
            const errorEl = findErrorElement(control);
            if (errorEl) {
                errorEl.textContent = '';
            }
        }
        clearSummary();
    });
    activeForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const errors = [];
        const seenRadioGroups = new Set();
        for (const control of controls) {
            if (control instanceof HTMLInputElement && control.type === 'radio') {
                const groupKey = control.name || '__radio__';
                if (seenRadioGroups.has(groupKey)) {
                    continue;
                }
                seenRadioGroups.add(groupKey);
                if (!validateRating()) {
                    errors.push({
                        targetId: control.id || '',
                        label: getFieldLabel(control),
                        message: 'Оберіть оцінку від 1 до 5',
                    });
                }
                continue;
            }
            if (!validateField(control)) {
                errors.push({
                    targetId: control.id || '',
                    label: getFieldLabel(control),
                    message: control.validationMessage || 'Перевірте коректність заповнення поля.',
                });
            }
        }
        if (errors.length > 0) {
            if (statusEl) {
                statusEl.hidden = true;
                statusEl.textContent = '';
            }
            renderSummary(errors);
            return;
        }
        clearSummary();
        const submittedData = new FormData(activeForm);
        const checkedRadio = ratingRadios.find((r) => r.checked);
        const ratingValue = checkedRadio ? checkedRadio.value : '';
        const authorValue = (readText(submittedData, 'author') || readText(submittedData, 'name')).trim();
        activeForm.reset();
        for (const control of controls) {
            control.removeAttribute('aria-invalid');
            const errorEl = findErrorElement(control);
            if (errorEl) {
                errorEl.textContent = '';
            }
        }
        if (statusEl) {
            statusEl.hidden = false;
            statusEl.textContent = authorValue
                ? `Дякуємо, ${authorValue}! Ваш відгук${ratingValue ? ` (оцінка ${ratingValue}/5)` : ''} успішно надіслано.`
                : `Дякуємо! Ваш відгук${ratingValue ? ` (оцінка ${ratingValue}/5)` : ''} успішно надіслано.`;
        }
    });
}
//# sourceMappingURL=feedback.js.map