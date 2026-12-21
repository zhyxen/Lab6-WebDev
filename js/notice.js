export const NOTICES = {
    created: 'Позицію додано',
    deleted: 'Позицію видалено',
};
export function readNotice(params) {
    const value = params.get('notice');
    if (value !== null && Object.hasOwn(NOTICES, value)) {
        return value === 'created' ? 'created' : 'deleted';
    }
    return null;
}
//# sourceMappingURL=notice.js.map