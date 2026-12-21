import { CATALOG_ITEMS } from './data.js';
import { requireElement } from './dom.js';
import { setPending } from './form-state.js';
import { createMockService, readMockOptions } from './mock-service.js';
import { REVIEWS_DATA } from './reviews-data.js';
import { CATEGORIES, } from './types/practice-item.js';
const form = requireElement('[data-create-form]', HTMLFormElement);
const statusEl = document.querySelector('[data-form-status]');
const status = statusEl instanceof HTMLElement ? statusEl : null;
const service = createMockService(CATALOG_ITEMS, REVIEWS_DATA, readMockOptions(window.location.search));
function isCategory(value) {
    return CATEGORIES.some((c) => c === value);
}
function readNewItemFromForm(targetForm) {
    const data = new FormData(targetForm);
    const rawCategory = String(data.get('category') ?? 'cbt');
    const category = isCategory(rawCategory) ? rawCategory : 'cbt';
    const rawLocation = String(data.get('location') ?? '').trim();
    const rawNote = String(data.get('availabilityNote') ?? '').trim();
    const price = Number(data.get('price') ?? 0);
    return {
        code: String(data.get('code') ?? '').trim(),
        title: String(data.get('title') ?? '').trim(),
        category,
        formatBadge: String(data.get('formatBadge') ?? '').trim(),
        location: rawLocation === '' ? null : rawLocation,
        price: Number.isFinite(price) ? price : 0,
        addedAt: String(data.get('addedAt') ?? '').trim() ||
            new Date().toISOString().slice(0, 10),
        inStock: data.get('inStock') === 'on',
        ...(rawNote !== '' ? { availabilityNote: rawNote } : {}),
        summary: String(data.get('summary') ?? '').trim(),
        description: String(data.get('description') ?? '').trim(),
        imageSrc: String(data.get('imageSrc') ?? '').trim(),
        imageAlt: String(data.get('imageAlt') ?? '').trim(),
        options: [],
    };
}
form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!form.reportValidity())
        return;
    setPending(form, true, status, 'Створення…');
    try {
        const newItem = readNewItemFromForm(form);
        await service.createItem(newItem);
        window.location.assign('index.html?notice=created');
    }
    catch (error) {
        setPending(form, false, status);
        if (status) {
            status.textContent = 'Не вдалося створити позицію. Спробуйте ще раз.';
        }
        console.error(error);
    }
});
//# sourceMappingURL=create-page.js.map