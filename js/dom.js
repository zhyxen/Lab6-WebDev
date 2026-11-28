export function requireElement(selector, root = document) {
  const element = root.querySelector(selector);
  if (element === null) {
    throw new Error(`Обов'язковий елемент не знайдено: ${selector}`);
  }
  return element;
}

export function createElement(tagName, options = {}) {
  const { text, attributes = {}, properties = {}, classNames = [] } = options;
  const element = document.createElement(tagName);

  if (classNames.length > 0) {
    element.classList.add(...classNames);
  }

  for (const [name, value] of Object.entries(attributes)) {
    if (value !== null && value !== undefined && value !== false) {
      element.setAttribute(name, value === true ? '' : String(value));
    }
  }

  for (const [prop, value] of Object.entries(properties)) {
    if (value !== null && value !== undefined) {
      element[prop] = value;
    }
  }

  if (text !== null && text !== undefined) {
    element.textContent = String(text);
  }

  return element;
}