export function debounce(callback, delayMs) {
    let timerId;
    return (...args) => {
        if (timerId !== undefined) {
            clearTimeout(timerId);
        }
        timerId = setTimeout(() => {
            callback(...args);
        }, delayMs);
    };
}
//# sourceMappingURL=debounce.js.map