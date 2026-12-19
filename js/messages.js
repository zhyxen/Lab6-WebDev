const VALIDITY_KEYS = [
    'valueMissing',
    'tooShort',
    'tooLong',
    'rangeUnderflow',
    'rangeOverflow',
    'stepMismatch',
    'typeMismatch',
    'patternMismatch',
    'badInput',
];
const NATIVE_VALIDITY_MESSAGES = {
    valueMissing: (field) => {
        if (field instanceof HTMLInputElement && field.type === 'checkbox') {
            return 'Позначте це обов’язкове поле';
        }
        return 'Заповніть це обов’язкове поле';
    },
    tooShort: (field) => {
        if (field instanceof HTMLSelectElement) {
            return 'Значення занадто коротке';
        }
        return `Введіть щонайменше ${field.minLength} символів (зараз ${field.value.length})`;
    },
    tooLong: (field) => {
        if (field instanceof HTMLSelectElement) {
            return 'Значення занадто довге';
        }
        return `Введіть не більше ${field.maxLength} символів (зараз ${field.value.length})`;
    },
    rangeUnderflow: (field) => {
        const min = field instanceof HTMLInputElement ? field.min : '';
        return `Значення не може бути меншим за ${min}`;
    },
    rangeOverflow: (field) => {
        const max = field instanceof HTMLInputElement ? field.max : '';
        return `Значення не може бути більшим за ${max}`;
    },
    stepMismatch: (field) => {
        const step = field instanceof HTMLInputElement && field.step ? field.step : '1';
        return `Оберіть значення з кроком ${step}`;
    },
    typeMismatch: (field) => {
        if (field instanceof HTMLInputElement && field.type === 'email') {
            return 'Введіть коректну електронну адресу, наприклад name@example.com';
        }
        if (field instanceof HTMLInputElement && field.type === 'url') {
            return 'Введіть коректне посилання у форматі https://...';
        }
        return 'Введіть значення у правильному форматі';
    },
    patternMismatch: (field) => field.dataset.patternMessage ||
        'Значення не відповідає очікуваному формату',
    badInput: (field) => field instanceof HTMLInputElement && field.type === 'number'
        ? 'Введіть коректне числове значення'
        : 'Перевірте коректність введеного значення',
};
export function getNativeMessage(field) {
    const failedKey = VALIDITY_KEYS.find((key) => field.validity[key]);
    if (!failedKey) {
        return '';
    }
    return NATIVE_VALIDITY_MESSAGES[failedKey](field);
}
//# sourceMappingURL=messages.js.map