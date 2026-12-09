const priceFormatter = new Intl.NumberFormat('uk-UA', {
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat('uk-UA', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

const ukPluralRules = new Intl.PluralRules('uk');

export function formatPrice(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) {
    return '0 грн';
  }
  return `${priceFormatter.format(numeric)} грн`;
}

export function formatDate(isoDate) {
  if (!isoDate) {
    return '';
  }
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return String(isoDate);
  }
  return dateFormatter.format(parsed);
}

export function pluralize(count, forms) {
  const [one, few, many] = forms;
  const rule = ukPluralRules.select(Math.abs(Number(count)));

  let word = many;
  if (rule === 'one') {
    word = one;
  } else if (rule === 'few') {
    word = few;
  }

  return `${count} ${word}`;
}

export function buildDetailsUrl(id) {
  return `details.html?id=${encodeURIComponent(String(id ?? ''))}`;
}