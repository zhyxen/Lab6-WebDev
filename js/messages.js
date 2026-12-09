const NATIVE_VALIDITY_MESSAGES = {
    valueMissing: (field) => {
        if (field.type === 'checkbox') {
            return 'Позначте це обов’язкове поле';
        }
        return 'Заповніть це обов’язкове поле';
    },
    tooShort: (field) => `Введіть щонайменше ${field.minLength} символів (зараз ${field.value.length})`,
    tooLong: (field) => `Введіть не більше ${field.maxLength} символів (зараз ${field.value.length})`,
    rangeUnderflow: (field) => `Значення не може бути меншим за ${field.min}`,
    rangeOverflow: (field) => `Значення не може бути більшим за ${field.max}`,
    stepMismatch: (field) => `Оберіть значення з кроком ${field.step || 1}`,
    typeMismatch: (field) => {
        if (field.type === 'email') {
            return 'Введіть коректну електронну адресу, наприклад name@example.com';
        }
        if (field.type === 'url') {
            return 'Введіть коректне посилання у форматі https://...';
        }
        return 'Введіть значення у правильному форматі';
    },
    patternMismatch: (field) => field.dataset.patternMessage ||
        'Значення не відповідає очікуваному формату',
    badInput: (field) => field.type === 'number'
        ? 'Введіть коректне числове значення'
        : 'Перевірте коректність введеного значення',
};
export function getNativeMessage(field) {
    if (!field || !field.validity) {
        return '';
    }
    const failedKey = Object.keys(NATIVE_VALIDITY_MESSAGES).find((key) => field.validity[key]);
    if (!failedKey) {
        return '';
    }
    return NATIVE_VALIDITY_MESSAGES[failedKey](field);
}
//# sourceMappingURL=messages.js.map