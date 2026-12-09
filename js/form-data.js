function cleanText(value) {
    return String(value ?? '').trim().replace(/\s+/g, ' ');
}
function parseNullableNumber(value) {
    const trimmed = String(value ?? '').trim();
    if (trimmed === '') {
        return null;
    }
    const num = Number(trimmed);
    return Number.isFinite(num) ? num : null;
}
const CATEGORY_LABELS = {
    cbt: 'КПТ',
    body: 'Тілесні практики',
    art: 'Арт-терапія',
    family: 'Сімейне консультування',
    group: 'Групова терапія',
};
export function formDataToItem(formData, existingItem = null) {
    const title = cleanText(formData.get('title'));
    const category = cleanText(formData.get('category')) || 'cbt';
    const formatBadge = cleanText(formData.get('formatBadge')) || 'У студії (м. Буча)';
    const price = parseNullableNumber(formData.get('price')) ?? 0;
    const inStock = formData.has('inStock');
    const addedAt = cleanText(formData.get('addedAt'));
    const code = cleanText(formData.get('code'));
    const summary = cleanText(formData.get('summary'));
    const description = cleanText(formData.get('description'));
    const location = cleanText(formData.get('location')) || null;
    const id = cleanText(formData.get('id')) ||
        existingItem?.id ||
        (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
            ? crypto.randomUUID()
            : `item-${Date.now()}`);
    return {
        id,
        code,
        title,
        category,
        categoryLabel: CATEGORY_LABELS[category] ?? category,
        formatBadge,
        location: location ?? 'Студія, м. Буча',
        price,
        inStock,
        addedAt,
        imageSrc: existingItem?.imageSrc || 'images/nataliia_poroshynska.jpg',
        imageAlt: existingItem?.imageAlt || `${title} — студія USVIDOM`,
        summary,
        description,
        formats: existingItem?.formats || [
            {
                name: title,
                duration: '50 хв',
                price,
                location: location ?? 'Онлайн або студія',
            },
        ],
    };
}
export function fillForm(form, data = {}) {
    if (!form || !data || typeof data !== 'object') {
        return;
    }
    Object.entries(data).forEach(([key, val]) => {
        const control = form.elements[key];
        if (!control) {
            return;
        }
        if (typeof RadioNodeList !== 'undefined' && control instanceof RadioNodeList) {
            control.value = val == null ? '' : String(val);
            return;
        }
        if (control instanceof HTMLInputElement && control.type === 'checkbox') {
            control.checked = Boolean(val);
            return;
        }
        if (control instanceof HTMLInputElement ||
            control instanceof HTMLSelectElement ||
            control instanceof HTMLTextAreaElement) {
            control.value = val == null ? '' : String(val);
        }
    });
}
//# sourceMappingURL=form-data.js.map