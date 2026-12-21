import { CATALOG_ITEMS } from './data.js';
import { requireElement } from './dom.js';
import { createMockService, readMockOptions } from './mock-service.js';
const form = requireElement('[data-edit-form]', HTMLFormElement);
const statusEl = requireElement('[data-edit-status]', HTMLElement);
const submitButton = requireElement('button[type="submit"]', HTMLButtonElement);
const deleteButton = requireElement('[data-delete-button]', HTMLButtonElement);
const titleInput = requireElement('#edit-title', HTMLInputElement);
const priceInput = requireElement('#edit-price', HTMLInputElement);
const summaryInput = requireElement('#edit-summary', HTMLInputElement);
const descriptionInput = requireElement('#edit-description', HTMLTextAreaElement);
const stockInput = requireElement('#edit-stock', HTMLInputElement);
const params = new URLSearchParams(window.location.search);
const itemId = params.get('id') ?? 'p1';
const service = createMockService(CATALOG_ITEMS, [], readMockOptions(window.location.search));
function showStatus(message, isError) {
    statusEl.hidden = false;
    statusEl.style.color = isError ? '#b91c1c' : '#15803d';
    statusEl.style.borderColor = isError ? '#b91c1c' : '#15803d';
    statusEl.textContent = message;
}
async function loadItem() {
    try {
        const item = await service.getItem(itemId);
        titleInput.value = item.title;
        priceInput.value = String(item.price);
        summaryInput.value = item.summary;
        descriptionInput.value = item.description;
        stockInput.checked = item.inStock;
    }
    catch (error) {
        const message = error instanceof Error ? error.message : 'Не вдалося завантажити позицію.';
        showStatus(`Помилка: ${message}`, true);
    }
}
form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const originalText = submitButton.textContent ?? 'Зберегти зміни';
    submitButton.disabled = true;
    submitButton.textContent = 'Збереження…';
    statusEl.hidden = true;
    try {
        await service.updateItem(itemId, {
            title: titleInput.value.trim(),
            price: Number(priceInput.value),
            summary: summaryInput.value.trim(),
            description: descriptionInput.value.trim(),
            inStock: stockInput.checked,
        });
        showStatus('Зміни збережено.', false);
    }
    catch (error) {
        const message = error instanceof Error
            ? error.message
            : 'Не вдалося зберегти зміни. Спробуйте ще раз.';
        showStatus(`Помилка: ${message}`, true);
    }
    finally {
        submitButton.disabled = false;
        submitButton.textContent = originalText;
    }
});
deleteButton.addEventListener('click', async () => {
    const confirmed = window.confirm(`Видалити позицію «${titleInput.value || itemId}»? Цю дію неможливо скасувати.`);
    if (!confirmed) {
        return;
    }
    deleteButton.disabled = true;
    deleteButton.textContent = 'Видалення…';
    try {
        await service.deleteItem(itemId);
        window.location.href = 'index.html?notice=deleted';
    }
    catch (error) {
        const message = error instanceof Error
            ? error.message
            : 'Не вдалося видалити позицію.';
        showStatus(`Помилка: ${message}`, true);
        deleteButton.disabled = false;
        deleteButton.textContent = 'Видалити';
    }
});
void loadItem();
//# sourceMappingURL=edit-page.js.map