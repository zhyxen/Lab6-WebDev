export function requireElement(selector, type, root = document) {
    const element = root.querySelector(selector);
    if (!(element instanceof type)) {
        throw new Error(`Не знайдено елемент ${selector} потрібного типу`);
    }
    return element;
}
export function createElement(tag, options = {}, ...children) {
    const element = document.createElement(tag);
    if (typeof options === 'string') {
        element.className = options;
    }
    else {
        const { className, classNames, text, textContent, attributes, properties, dataset, } = options;
        if (className !== undefined) {
            element.className = className;
        }
        if (classNames && classNames.length > 0) {
            element.classList.add(...classNames);
        }
        if (text !== undefined) {
            element.textContent = String(text);
        }
        if (textContent !== undefined) {
            element.textContent = String(textContent);
        }
        if (properties) {
            Object.assign(element, properties);
        }
        if (dataset) {
            for (const [key, val] of Object.entries(dataset)) {
                if (val !== undefined && val !== null) {
                    element.dataset[key] = String(val);
                }
            }
        }
        if (attributes) {
            for (const [key, val] of Object.entries(attributes)) {
                if (val !== undefined && val !== null && val !== false) {
                    element.setAttribute(key, val === true ? '' : String(val));
                }
            }
        }
    }
    for (const child of children) {
        if (child === null || child === undefined || child === false) {
            continue;
        }
        element.append(child instanceof Node ? child : document.createTextNode(String(child)));
    }
    return element;
}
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
//# sourceMappingURL=dom.js.map