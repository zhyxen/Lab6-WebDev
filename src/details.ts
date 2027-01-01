import { createElement } from './dom.js';
import { formatDate, formatPrice } from './format.js';
import type { PracticeFormatRow, PracticeItem } from './types/practice-item.js';

const PROJECT_NAME = 'Психологічна студія «USVIDOM»';

function createSpecRow(termText: string, valueText: string): HTMLDivElement {
  const row = createElement('div', { classNames: ['specs-row'] });
  const dt = createElement('dt', { text: termText });
  const dd = createElement('dd', { text: valueText });
  row.append(dt, dd);
  return row;
}

function createFormatsTable(
  formats: readonly PracticeFormatRow[],
): HTMLTableElement {
  const table = createElement('table', { classNames: ['details-table'] });

  const thead = createElement('thead');
  const headRow = createElement('tr');
  const headers = [
    'Формат роботи',
    'Тривалість',
    'Вартість',
    'Місце проведення',
  ];
  for (const label of headers) {
    headRow.append(
      createElement('th', { text: label, attributes: { scope: 'col' } }),
    );
  }
  thead.append(headRow);

  const tbody = createElement('tbody');
  for (const entry of formats) {
    const tr = createElement('tr');
    const rowHeader = createElement('th', {
      text: entry.name,
      attributes: { scope: 'row' },
    });
    const durationCell = createElement('td', { text: entry.duration });
    const priceCell = createElement('td', { text: formatPrice(entry.price) });
    const locationCell = createElement('td', { text: entry.location });

    tr.append(rowHeader, durationCell, priceCell, locationCell);
    tbody.append(tr);
  }

  table.append(thead, tbody);
  return table;
}

export function renderItemDetails(
  item: PracticeItem,
  container: HTMLElement,
  breadcrumbCurrent: HTMLElement,
): void {
  document.title = `${item.title} — ${PROJECT_NAME}`;
  breadcrumbCurrent.textContent = item.title;

  const heading = createElement('h2', { text: item.title });

  const layout = createElement('div', { classNames: ['details-layout'] });

  const mediaBox = createElement('div', {
    classNames: ['details-layout__media'],
  });
  const image = createElement('img', {
    classNames: ['card__image'],
    properties: {
      src: item.imageSrc,
      alt: item.imageAlt,
    },
  });
  mediaBox.append(image);

  const infoBox = createElement('div', {
    classNames: ['details-layout__info'],
  });
  const description = createElement('p', { text: item.fullDescription });

  const availabilityText = item.inStock
    ? 'Запис відкрито'
    : (item.availabilityNote ?? 'Тимчасово недоступно');

  const dl = createElement('dl', { classNames: ['details-layout__specs'] });
  dl.append(
    createSpecRow('Напрям роботи', item.categoryLabel),
    createSpecRow('Формат проведення', item.formatBadge),
    createSpecRow('Базова вартість', formatPrice(item.price)),
    createSpecRow('Статус запису', availabilityText),
    createSpecRow('У каталозі з', formatDate(item.addedAt)),
  );

  infoBox.append(description, dl);
  layout.append(mediaBox, infoBox);

  const formatsHeading = createElement('h3', {
    text: 'Формати та вартість сесій',
  });
  const formatsTable = createFormatsTable(item.formats);

  const backLink = createElement('a', {
    text: 'Повернутися до каталогу',
    classNames: ['btn'],
    attributes: { href: 'index.html' },
  });

  container.replaceChildren(
    heading,
    layout,
    formatsHeading,
    formatsTable,
    backLink,
  );
}

export function renderNotFound(
  container: HTMLElement,
  breadcrumbCurrent: HTMLElement,
): void {
  const notFoundTitle = 'Позицію не знайдено';
  document.title = `${notFoundTitle} — ${PROJECT_NAME}`;
  breadcrumbCurrent.textContent = notFoundTitle;

  const heading = createElement('h2', { text: notFoundTitle });
  const message = createElement('p', {
    text: 'За вказаним ідентифікатором у каталозі студії «USVIDOM» позицію не знайдено або параметр відсутній.',
  });
  const backLink = createElement('a', {
    text: 'Повернутися до каталогу',
    classNames: ['btn'],
    attributes: { href: 'index.html' },
  });

  const box = createElement('div', { classNames: ['catalog__empty'] });
  box.append(heading, message, backLink);

  container.replaceChildren(box);
}
