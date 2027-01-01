// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { includePartials, markCurrentPage } from '../../html-partials.js';

const PARTIALS: Record<string, string> = {
  'site-header.html':
    '<nav><a href="index.html" class="nav-link">Каталог</a><a href="about.html" class="nav-link">Про нас</a></nav>',
  'site-footer.html': '<footer>USVIDOM</footer>',
};

function load(name: string): string {
  const partial = PARTIALS[name];
  if (partial === undefined) {
    throw new Error(`Фрагмент ${name} не знайдено`);
  }
  return partial;
}

describe('html-partials', () => {
  it('підставляє фрагмент і позначає лише поточну сторінку', () => {
    const html =
      '<body><!-- include: site-header.html --><!-- include: site-footer.html --></body>';
    const result = includePartials(html, 'index.html', load);
    expect(result).toContain('<a href="index.html" aria-current="page"');
    expect(result).not.toContain('<a href="about.html" aria-current="page"');
    expect(result).toContain('<footer>USVIDOM</footer>');
  });

  it('не змінює сторінку без директив', () => {
    const html = '<main><h1>Тест</h1></main>';
    expect(includePartials(html, 'index.html', load)).toBe(html);
  });

  it('кидає помилку для відсутнього фрагмента', () => {
    const html = '<body><!-- include: missing.html --></body>';
    expect(() => includePartials(html, 'index.html', load)).toThrow(
      'missing.html',
    );
  });

  it('markCurrentPage додає aria-current тільки потрібному посиланню', () => {
    const nav =
      '<a href="index.html">Головна</a><a href="admin.html">Адмін</a>';
    const marked = markCurrentPage(nav, 'admin.html');
    expect(marked).toBe(
      '<a href="index.html">Головна</a><a href="admin.html" aria-current="page">Адмін</a>',
    );
  });
});
