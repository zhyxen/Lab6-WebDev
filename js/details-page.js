import { createCard } from './card.js';
import { CATALOG_ITEMS } from './data.js';
import { renderItemDetails, renderNotFound } from './details.js';
import { loadDetails } from './details-loader.js';
import { createElement, requireElement } from './dom.js';
import { NotFoundError, isAbortError } from './errors.js';
import { createMockService, readMockOptions } from './mock-service.js';
import { REVIEWS_DATA } from './reviews-data.js';
function readItemId(search) {
    return new URLSearchParams(search).get('id');
}
function showLoading(container) {
    container.setAttribute('aria-busy', 'true');
    const message = createElement('p', {
        className: 'details-loading',
        text: 'Завантаження…',
    });
    message.setAttribute('role', 'status');
    container.replaceChildren(message);
}
function showError(container, text) {
    container.removeAttribute('aria-busy');
    const message = createElement('p', {
        className: 'details-error',
        text,
    });
    message.setAttribute('role', 'alert');
    container.replaceChildren(message);
}
function renderReviewsSection(container, reviews) {
    const section = createElement('section', { className: 'details-reviews' });
    const heading = createElement('h2', {
        className: 'details-reviews__title',
        text: 'Відгуки клієнтів',
    });
    section.append(heading);
    if (reviews === null) {
        section.append(createElement('p', {
            className: 'details-reviews__status',
            text: 'Відгуки тимчасово недоступні',
        }));
    }
    else if (reviews.length === 0) {
        section.append(createElement('p', {
            className: 'details-reviews__empty',
            text: 'Відгуків поки немає',
        }));
    }
    else {
        const list = createElement('ul', { className: 'details-reviews__list' });
        for (const review of reviews) {
            const item = createElement('li', { className: 'details-reviews__item' });
            const header = createElement('p', {
                className: 'details-reviews__meta',
                text: `${review.author} • ${review.rating}/5 • ${review.date}`,
            });
            const comment = createElement('p', {
                className: 'details-reviews__comment',
                text: review.comment,
            });
            item.append(header, comment);
            list.append(item);
        }
        section.append(list);
    }
    container.append(section);
}
function renderRelatedSection(container, related) {
    if (related.length === 0)
        return;
    const section = createElement('section', { className: 'details-related' });
    const heading = createElement('h2', {
        className: 'details-related__title',
        text: 'Схожі позиції',
    });
    section.append(heading);
    const templateEl = document.querySelector('#card-template');
    if (templateEl instanceof HTMLTemplateElement) {
        const grid = createElement('div', { className: 'catalog-grid' });
        for (const item of related) {
            grid.append(createCard(item, templateEl));
        }
        section.append(grid);
    }
    else {
        const list = createElement('ul', { className: 'details-related__list' });
        for (const item of related) {
            const li = createElement('li');
            const link = document.createElement('a');
            link.textContent = `${item.title} — ${item.price} грн`;
            link.href = `details.html?id=${encodeURIComponent(item.id)}`;
            li.append(link);
            list.append(li);
        }
        section.append(list);
    }
    container.append(section);
}
const detailsContainer = requireElement('[data-details-container]', HTMLElement);
const breadcrumbCurrent = requireElement('[data-breadcrumb-current]', HTMLElement);
const service = createMockService(CATALOG_ITEMS, REVIEWS_DATA, readMockOptions(window.location.search));
async function initDetailsPage() {
    const id = readItemId(window.location.search);
    if (!id) {
        renderNotFound(detailsContainer, breadcrumbCurrent);
        return;
    }
    showLoading(detailsContainer);
    const startTime = performance.now();
    try {
        const data = await loadDetails(service, id);
        const elapsedMs = Math.round(performance.now() - startTime);
        console.log(`Сторінка деталей завантажена за ${elapsedMs} мс`);
        detailsContainer.removeAttribute('aria-busy');
        renderItemDetails(data.item, detailsContainer, breadcrumbCurrent);
        renderReviewsSection(detailsContainer, data.reviews);
        renderRelatedSection(detailsContainer, data.related);
    }
    catch (error) {
        if (isAbortError(error)) {
            return;
        }
        if (error instanceof NotFoundError) {
            detailsContainer.removeAttribute('aria-busy');
            renderNotFound(detailsContainer, breadcrumbCurrent);
            return;
        }
        showError(detailsContainer, 'Не вдалося завантажити дані сторінки. Спробуйте оновити сторінку.');
        console.error(error);
    }
}
void initDetailsPage();
//# sourceMappingURL=details-page.js.map