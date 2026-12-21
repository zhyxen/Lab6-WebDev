import { writeCatalogQuery } from './catalog-query.js';
import type { CatalogQuery } from './types/catalog-query.js';

export function readLinkTarget(
  event: MouseEvent,
  container: HTMLElement,
): number | null {
  if (event.defaultPrevented || event.button !== 0) return null;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    return null;
  }

  const target = event.target;
  if (!(target instanceof Element)) return null;

  const link = target.closest('a[data-page]');
  if (!(link instanceof HTMLAnchorElement) || !container.contains(link)) {
    return null;
  }

  const raw = link.dataset.page;
  if (raw === undefined) return null;

  const page = Number.parseInt(raw, 10);
  return Number.isFinite(page) && page >= 1 ? page : null;
}

function createPageLink(
  label: string,
  page: number,
  query: CatalogQuery,
): HTMLLIElement {
  const li = document.createElement('li');
  const link = document.createElement('a');
  const targetQuery: CatalogQuery = { ...query, page };
  const href = writeCatalogQuery(targetQuery);
  link.href = href === '' ? '?' : href;
  link.dataset.page = String(page);
  link.textContent = label;
  li.appendChild(link);
  return li;
}

export function renderPagination(
  nav: HTMLElement,
  query: CatalogQuery,
  currentPage: number,
  totalPages: number,
): void {
  nav.replaceChildren();

  if (totalPages <= 1) {
    nav.hidden = true;
    return;
  }

  nav.hidden = false;
  const list = document.createElement('ul');

  if (currentPage > 1) {
    list.appendChild(createPageLink('Попередня', currentPage - 1, query));
  }

  for (let p = 1; p <= totalPages; p += 1) {
    if (p === currentPage) {
      const li = document.createElement('li');
      const span = document.createElement('span');
      span.setAttribute('aria-current', 'page');
      span.textContent = String(p);
      li.appendChild(span);
      list.appendChild(li);
    } else {
      list.appendChild(createPageLink(String(p), p, query));
    }
  }

  if (currentPage < totalPages) {
    list.appendChild(createPageLink('Наступна', currentPage + 1, query));
  }

  nav.appendChild(list);
}
