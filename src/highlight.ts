import { normalize } from './collection.js';

export type HighlightSegment = string | HTMLElement;

export function createHighlightedText(
  text: string,
  query: string,
): HighlightSegment[] {
  const source = String(text ?? '');
  const needle = normalize(query);

  if (needle === '') {
    return [source];
  }

  const lowerSource = source.toLocaleLowerCase('uk-UA');
  const index = lowerSource.indexOf(needle);

  if (index === -1) {
    return [source];
  }

  const mark = document.createElement('mark');
  mark.className = 'search-mark';
  mark.textContent = source.slice(index, index + needle.length);

  return [source.slice(0, index), mark, source.slice(index + needle.length)];
}
