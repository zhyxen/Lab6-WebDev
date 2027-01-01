export function requireElement<T extends Element>(
  selector: string,
  type: new () => T,
  root: ParentNode = document,
): T {
  const element = root.querySelector(selector);
  if (!(element instanceof type)) {
    throw new Error(`Не знайдено елемент ${selector} потрібного типу`);
  }
  return element;
}

export interface ElementOptions {
  readonly className?: string;
  readonly classNames?: readonly string[];
  readonly text?: string | number;
  readonly textContent?: string | number;
  readonly attributes?: Readonly<
    Record<string, string | number | boolean | null | undefined>
  >;
  readonly properties?: Readonly<Record<string, unknown>>;
  readonly dataset?: Readonly<
    Record<string, string | number | null | undefined>
  >;
}

export type ElementChild = Node | string | number | boolean | null | undefined;

export function createElement<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  options: ElementOptions | string = {},
  ...children: ElementChild[]
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);

  if (typeof options === 'string') {
    element.className = options;
  } else {
    const {
      className,
      classNames,
      text,
      textContent,
      attributes,
      properties,
      dataset,
    } = options;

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
    element.append(
      child instanceof Node ? child : document.createTextNode(String(child)),
    );
  }

  return element;
}

export function clearElement(element: Element | null | undefined): void {
  if (element) {
    element.replaceChildren();
  }
}

export function clearContainer(element: Element | null | undefined): void {
  clearElement(element);
}

export function setText(
  element: Element | null | undefined,
  value: string | number | null | undefined,
): void {
  if (element) {
    element.textContent = String(value ?? '');
  }
}

export function toggleHidden(
  element: HTMLElement | null | undefined,
  isHidden: boolean,
): void {
  if (element) {
    element.hidden = Boolean(isHidden);
  }
}
