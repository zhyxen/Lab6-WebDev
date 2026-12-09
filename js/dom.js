export function requireElement(selector, root = document) {
    const element = root.querySelector(selector);
    if (!element) {
        throw new Error(`Required element not found: ${selector}`);
    }
    return element;
}
export function createElement(tag, options = {}, ...children) {
    const element = document.createElement(tag);
    if (typeof options === 'string') {
        element.className = options;
    }
    else if (options && typeof options === 'object') {
        const { className, classNames, text, textContent, attributes, properties, dataset, ...rest } = options;
        if (className) {
            element.className = className;
        }
        if (Array.isArray(classNames) && classNames.length > 0) {
            element.classList.add(...classNames);
        }
        if (text !== undefined) {
            element.textContent = String(text);
        }
        if (textContent !== undefined) {
            element.textContent = String(textContent);
        }
        if (properties && typeof properties === 'object') {
            Object.assign(element, properties);
        }
        if (dataset && typeof dataset === 'object') {
            for (const [key, val] of Object.entries(dataset)) {
                if (val !== undefined && val !== null) {
                    element.dataset[key] = String(val);
                }
            }
        }
        const extraAttrs = { ...(attributes || {}), ...rest };
        for (const [key, val] of Object.entries(extraAttrs)) {
            if (val !== undefined && val !== null && val !== false) {
                element.setAttribute(key, val === true ? '' : String(val));
            }
        }
    }
    for (const child of children.flat()) {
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