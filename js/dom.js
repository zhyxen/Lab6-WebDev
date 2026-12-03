export function clearElement(element) {
  if (element) {
    element.replaceChildren();
  }
}

export function clearContainer(element) {
  clearElement(element);
}

export function setText(element, value) {
  if (element) {
    element.textContent = String(value ?? '');
  }
}

export function toggleHidden(element, isHidden) {
  if (element) {
    element.hidden = Boolean(isHidden);
  }
}