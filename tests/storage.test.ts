import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  FAVORITES_KEY,
  THEME_KEY,
  loadFavorites,
  loadTheme,
  parseFavorites,
  parseTheme,
  saveFavorites,
  saveTheme,
  serializeFavorites,
  toggleFavorite,
} from '../src/storage.js';

describe('storage module', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it('серіалізує вибране у відсортований масив JSON', () => {
    expect(serializeFavorites(new Set(['c2', 'a1']))).toBe('["a1","c2"]');
  });

  it('додає та видаляє елемент через toggleFavorite без мутації', () => {
    const initial = new Set(['a1']);
    const added = toggleFavorite(initial, 'b2');
    expect([...added].toSorted()).toEqual(['a1', 'b2']);
    expect([...initial]).toEqual(['a1']);

    const removed = toggleFavorite(added, 'a1');
    expect([...removed]).toEqual(['b2']);
  });

  it.each([
    ['null', null],
    ['некоректний JSON', '{broken'],
    ['не масив', '{"a":1}'],
    ['масив чисел', '[1,2]'],
    ['змішаний масив', '["a1", 2]'],
  ])(
    'повертає порожню множину для некоректного значення: %s',
    (_label, text) => {
      expect(parseFavorites(text).size).toBe(0);
    },
  );

  it.each([
    ['system', 'system'],
    ['light', 'light'],
    ['dark', 'dark'],
    ['невідоме значення', 'purple'],
    ['null', null],
  ])('розбирає тему коректно: %s', (label, input) => {
    const expected = label === 'light' || label === 'dark' ? label : 'system';
    expect(parseTheme(input)).toBe(expected);
  });

  it('зберігає та завантажує вибране й тему з localStorage', () => {
    const favs = new Set(['s1', 's2']);
    expect(saveFavorites(window.localStorage, favs)).toBe(true);
    expect(window.localStorage.getItem(FAVORITES_KEY)).toBe('["s1","s2"]');
    expect([...loadFavorites(window.localStorage)]).toEqual(['s1', 's2']);

    expect(saveTheme(window.localStorage, 'dark')).toBe(true);
    expect(window.localStorage.getItem(THEME_KEY)).toBe('dark');
    expect(loadTheme(window.localStorage)).toBe('dark');
  });

  it('повертає false, якщо сховище переповнене або недоступне', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    });

    expect(saveFavorites(window.localStorage, new Set(['s1']))).toBe(false);
    expect(saveTheme(window.localStorage, 'light')).toBe(false);
  });
});
