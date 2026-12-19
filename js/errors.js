export class ServiceError extends Error {
    constructor(message, options) {
        super(message, options);
        this.name = 'ServiceError';
    }
}
export class NotFoundError extends ServiceError {
    id;
    constructor(id) {
        super(`Позицію «${id}» не знайдено`);
        this.name = 'NotFoundError';
        this.id = id;
    }
}
export function isAbortError(error) {
    return (error instanceof DOMException &&
        (error.name === 'AbortError' || error.name === 'TimeoutError'));
}
export class HttpError extends ServiceError {
    status;
    constructor(status, url) {
        super(`Сервер відповів ${status} на запит ${url}`);
        this.name = 'HttpError';
        this.status = status;
    }
}
export class NetworkError extends ServiceError {
    constructor(options) {
        super('Помилка мережі: не вдалося з’єднатися із сервером', options);
        this.name = 'NetworkError';
    }
}
export class ParseError extends ServiceError {
    constructor(message = 'Сервер повернув некоректні дані', options) {
        super(message, options);
        this.name = 'ParseError';
    }
}
export function isTimeoutError(error) {
    return error instanceof DOMException && error.name === 'TimeoutError';
}
//# sourceMappingURL=errors.js.map