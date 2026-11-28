const priceFormatter = new Intl.NumberFormat('uk-UA', {
  style: 'currency',
  currency: 'UAH',
  maximumFractionDigits: 0
});

const dateFormatter = new Intl.DateTimeFormat('uk-UA', {
  dateStyle: 'long',
  timeZone: 'UTC'
});

const pluralRules = new Intl.PluralRules('uk-UA');

export function formatPrice(amount) {
  return priceFormatter.format(amount);
}

export function formatDate(isoDate) {
  return dateFormatter.format(new Date(isoDate));
}

export function pluralize(count, forms) {
  const category = pluralRules.select(count);
  return forms[category] ?? forms.other;
}

export function buildDetailsUrl(id, baseHref = window.location.href) {
  const url = new URL('details.html', baseHref);
  url.searchParams.set('id', id);
  return url.toString();
}