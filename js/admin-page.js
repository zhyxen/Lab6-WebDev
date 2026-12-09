import { CATALOG_ITEMS } from './data.js';
import { ADMIN_RULES } from './validators.js';
import { checkAndDisplayField, clearFieldError, validateForm, } from './form-validation.js';
import { formDataToItem } from './form-data.js';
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
function renderPreviewCard(item) {
    if (!previewCardContainer) {
        return null;
    }
    let article = null;
    if (cardTemplate instanceof HTMLTemplateElement) {
        const fragment = cardTemplate.content.cloneNode(true);
        article = fragment.querySelector('article') || fragment.firstElementChild;
        if (article) {
            const badgeEl = article.querySelector('[data-card-badge]');
            const titleEl = article.querySelector('[data-card-title]');
            const metaEl = article.querySelector('[data-card-meta]');
            const summaryEl = article.querySelector('[data-card-summary]');
            const priceEl = article.querySelector('[data-card-price]');
            if (badgeEl) {
                badgeEl.textContent = item.formatBadge || '';
            }
            if (titleEl) {
                titleEl.textContent = item.title || '';
            }
            if (metaEl) {
                metaEl.textContent = `${item.categoryLabel || item.category} • ${item.location || ''}`;
            }
            if (summaryEl) {
                summaryEl.textContent = item.summary || '';
            }
            if (priceEl) {
                priceEl.textContent = `${item.price} грн`;
            }
            previewCardContainer.replaceChildren(fragment);
            return previewCardContainer.firstElementChild;
        }
    }
    article = document.createElement('article');
    article.className = 'catalog-card';
    const title = document.createElement('h3');
    title.textContent = item.title || '';
    const meta = document.createElement('p');
    meta.textContent = `${item.categoryLabel || item.category} • ${item.formatBadge || ''} • ${item.location || ''}`;
    const summary = document.createElement('p');
    summary.textContent = item.summary || '';
    const price = document.createElement('p');
    price.textContent = `${item.price} грн`;
    article.append(title, meta, summary, price);
    previewCardContainer.replaceChildren(article);
    return article;
}
if (form) {
    form.noValidate = true;
    form.addEventListener('focusout', (event) => {
        const target = event.target;
        if (target instanceof HTMLInputElement ||
            target instanceof HTMLSelectElement ||
            target instanceof HTMLTextAreaElement) {
            checkAndDisplayField(form, target, ADMIN_RULES, buildContext(form));
        }
    });
    form.addEventListener('input', (event) => {
        const target = event.target;
        if (target instanceof HTMLInputElement ||
            target instanceof HTMLTextAreaElement) {
            if (target.getAttribute('aria-invalid') === 'true') {
                checkAndDisplayField(form, target, ADMIN_RULES, buildContext(form));
            }
            syncDependentFields(form, target.name);
        }
    });
    form.addEventListener('change', (event) => {
        const target = event.target;
        if (target instanceof HTMLInputElement ||
            target instanceof HTMLSelectElement ||
            target instanceof HTMLTextAreaElement) {
            checkAndDisplayField(form, target, ADMIN_RULES, buildContext(form));
            syncDependentFields(form, target.name);
        }
    });
    form.addEventListener('reset', () => {
        Array.from(form.elements).forEach((el) => {
            if (el instanceof HTMLInputElement ||
                el instanceof HTMLSelectElement ||
                el instanceof HTMLTextAreaElement) {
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
        const result = validateForm(form, ADMIN_RULES, () => buildContext(form), summaryEl);
        if (!result.isValid) {
            return;
        }
        const formData = new FormData(form);
        const createdItem = formDataToItem(formData);
        const renderedCard = renderPreviewCard(createdItem);
        if (previewJsonEl) {
            previewJsonEl.textContent = JSON.stringify(createdItem, null, 2);
        }
        const scrollTarget = renderedCard || previewJsonEl;
        if (scrollTarget) {
            scrollTarget.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    });
}
//# sourceMappingURL=admin-page.js.map