import type { PracticeItem } from './types/practice-item.js';

export function setPending(
  form: HTMLFormElement,
  pending: boolean,
  statusEl?: HTMLElement | null,
  statusText = 'Збереження…',
): void {
  form.setAttribute('aria-busy', pending ? 'true' : 'false');
  const controls = form.querySelectorAll('button, input, select, textarea');
  for (const control of controls) {
    if (
      control instanceof HTMLButtonElement ||
      control instanceof HTMLInputElement ||
      control instanceof HTMLSelectElement ||
      control instanceof HTMLTextAreaElement
    ) {
      control.disabled = pending;
    }
  }
  if (statusEl && pending) {
    statusEl.textContent = statusText;
  }
}

export function fillItemForm(form: HTMLFormElement, item: PracticeItem): void {
  const values: Record<string, string | boolean> = {
    code: item.code,
    title: item.title,
    category: item.category,
    formatBadge: item.formatBadge,
    location: item.location ?? '',
    price: String(item.price),
    addedAt: item.addedAt,
    inStock: item.inStock,
    availabilityNote: item.availabilityNote ?? '',
    summary: item.summary,
    description: item.description,
    imageSrc: item.imageSrc,
    imageAlt: item.imageAlt,
  };

  for (const [name, value] of Object.entries(values)) {
    const field = form.elements.namedItem(name);
    if (field instanceof HTMLInputElement) {
      if (field.type === 'checkbox') {
        field.checked = Boolean(value);
      } else {
        field.value = String(value);
      }
    } else if (
      field instanceof HTMLSelectElement ||
      field instanceof HTMLTextAreaElement
    ) {
      field.value = String(value);
    }
  }
}
