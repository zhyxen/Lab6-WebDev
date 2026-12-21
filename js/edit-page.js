import { CATALOG_ITEMS } from './data.js';
import { requireElement } from './dom.js';
import { NotFoundError } from './errors.js';
import { fillItemForm, setPending } from './form-state.js';
import { diffItem, isEmptyPatch } from './item-diff.js';
import { createMockService, readMockOptions } from './mock-service.js';
import { REVIEWS_DATA } from './reviews-data.js';
import { CATEGORIES, } from './types/practice-item.js';
const form = requireElement('[data-edit-form]', HTMLFormElement);
const deleteBtnEl = document.querySelector('[data-delete-btn]');
const statusEl = document.querySelector('[data-form-status]');
const deleteBtn = deleteBtnEl instanceof HTMLButtonElement ? deleteBtnEl : null;
const status = statusEl instanceof HTMLElement ? statusEl : null;
const service = createMockService(CATALOG_ITEMS, REVIEWS_DATA, readMockOptions(window.location.search));
const itemId = new URLSearchParams(window.location.search).get('id') ?? '';
let originalItem = null;
function isCategory(value) {
    return CATEGORIES.some((c) => c === value);
}
function readEditedItem(targetForm, original) {
    const data = new FormData(targetForm);
    const rawCategory = String(data.get('category') ?? original.category);
    const category = isCategory(rawCategory)
        ? rawCategory
        : original.category;
    const rawLocation = String(data.get('location') ?? '').trim();
    const rawNote = String(data.get('availabilityNote') ?? '').trim();
    const price = Number(data.get('price') ?? original.price);
    return {
        code: String(data.get('code') ?? '').trim(),
        title: String(data.get('title') ?? '').trim(),
        category,
        formatBadge: String(data.get('formatBadge') ?? '').trim(),
        location: rawLocation === '' ? null : rawLocation,
        price: Number.isFinite(price) ? price : original.price,
        addedAt: String(data.get('addedAt') ?? '').trim() || original.addedAt,
        inStock: data.get('inStock') === 'on',
        ...(rawNote !== '' ? { availabilityNote: rawNote } : {}),
        summary: String(data.get('summary') ?? '').trim(),
        description: String(data.get('description') ?? '').trim(),
        imageSrc: String(data.get('imageSrc') ?? '').trim(),
        imageAlt: String(data.get('imageAlt') ?? '').trim(),
        options: original.options,
    };
}
async function init() {
    if (itemId === '') {
        if (status)
            status.textContent = 'Не вказано id позиції.';
        form.hidden = true;
        return;
    }
    setPending(form, true, status, 'Завантаження…');
    try {
        originalItem = await service.getItem(itemId);
        fillItemForm(form, originalItem);
        setPending(form, false, status);
        if (status)
            status.textContent = '';
    }
    catch (error) {
        form.hidden = true;
        if (status) {
            status.textContent =
                error instanceof NotFoundError
                    ? 'Позицію не знайдено.'
                    : 'Не вдалося завантажити позицію.';
        }
        console.error(error);
    }
}
form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!originalItem || !form.reportValidity())
        return;
    const edited = readEditedItem(form, originalItem);
    const patch = diffItem(originalItem, edited);
    if (isEmptyPatch(patch)) {
        if (status)
            status.textContent = 'Змін не виявлено.';
        return;
    }
    setPending(form, true, status, 'Збереження…');
    try {
        originalItem = await service.updateItem(originalItem.id, patch);
        fillItemForm(form, originalItem);
        setPending(form, false, status);
        if (status)
            status.textContent = 'Зміни збережено.';
    }
    catch (error) {
        setPending(form, false, status);
        if (status) {
            status.textContent = 'Не вдалося зберегти зміни. Спробуйте ще раз.';
        }
        console.error(error);
    }
});
if (deleteBtn) {
    deleteBtn.addEventListener('click', async () => {
        if (!originalItem)
            return;
        setPending(form, true, status, 'Видалення…');
        try {
            await service.deleteItem(originalItem.id);
            window.location.assign('index.html?notice=deleted');
        }
        catch (error) {
            setPending(form, false, status);
            if (status) {
                status.textContent = 'Не вдалося видалити позицію. Спробуйте ще раз.';
            }
            console.error(error);
        }
    });
}
void init();
//# sourceMappingURL=edit-page.js.map