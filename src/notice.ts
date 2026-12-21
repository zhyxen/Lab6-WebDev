export const NOTICES = {
  created: 'Позицію додано',
  deleted: 'Позицію видалено',
} as const;

export type Notice = keyof typeof NOTICES;

export function readNotice(params: URLSearchParams): Notice | null {
  const value = params.get('notice');
  if (value !== null && Object.hasOwn(NOTICES, value)) {
    return value === 'created' ? 'created' : 'deleted';
  }
  return null;
}
