import { buildCatalogParams, readCatalogQuery, writeCatalogQuery, } from './catalog-query.js';
import { NotFoundError } from './errors.js';
import { createHttpService } from './http-service.js';
import { diffItem, EDITABLE_FIELDS, isEmptyPatch } from './item-diff.js';
import { createMockService, DEFAULT_MOCK_OPTIONS } from './mock-service.js';
import { readNotice } from './notice.js';
import { paginate } from './paginate.js';
import { isPracticeItem, parsePageResponse } from './parse.js';
import { DEFAULT_QUERY } from './types/catalog-query.js';
const assert = {
    equal(actual, expected) {
        if (!Object.is(actual, expected)) {
            throw new Error(`Expected ${String(expected)}, got ${String(actual)}`);
        }
    },
    deepEqual(actual, expected) {
        if (JSON.stringify(actual) !== JSON.stringify(expected)) {
            throw new Error(`Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
        }
    },
    ok(value, message = 'Assertion failed') {
        if (!value) {
            throw new Error(message);
        }
    },
    async rejects(fn, predicate) {
        try {
            await fn();
        }
        catch (error) {
            if (!predicate(error)) {
                throw new Error(`Rejected with unexpected error: ${String(error)}`);
            }
            return;
        }
        throw new Error('Expected promise to reject, but it resolved');
    },
};
function createRecordingFetch(responseBody, status = 200) {
    const calls = [];
    const fetchFn = async (input, init) => {
        const headers = new Headers(init?.headers);
        calls.push({
            method: init?.method ?? 'GET',
            url: String(input),
            body: typeof init?.body === 'string' ? init.body : null,
            contentType: headers.get('Content-Type'),
        });
        return new Response(JSON.stringify(responseBody), { status });
    };
    return { fetchFn, calls };
}
const sampleNewItem = {
    code: 'CBT-99',
    title: 'Тестова практика',
    category: 'cbt',
    formatBadge: 'Онлайн',
    location: null,
    price: 1200,
    addedAt: '2026-12-20',
    inStock: true,
    summary: 'Короткий опис',
    description: 'Повний опис тестової практики',
    imageSrc: 'img/test.jpg',
    imageAlt: 'Тестове зображення',
    options: [],
};
const sampleItem = {
    ...sampleNewItem,
    id: 'm1',
    categoryLabel: 'КПТ',
    fullDescription: 'Детальний опис',
    formats: [],
};
async function runChecks() {
    // 1. createItem: POST, Content-Type: application/json, без id у тілі, повертає id із відповіді
    {
        const { fetchFn, calls } = createRecordingFetch({ ...sampleItem, id: 'server-id-1' }, 201);
        const service = createHttpService('http://localhost:3000/', fetchFn);
        const created = await service.createItem(sampleNewItem);
        assert.equal(calls.length, 1);
        const call = calls[0];
        if (!call || call.body === null) {
            throw new Error('Expected a recorded POST call with body');
        }
        assert.equal(call.method, 'POST');
        assert.equal(call.contentType, 'application/json');
        assert.equal('id' in JSON.parse(call.body), false);
        assert.equal(created.id, 'server-id-1');
    }
    // 2. updateItem: PATCH лише зі зміненим полем
    {
        const { fetchFn, calls } = createRecordingFetch({ ...sampleItem, price: 1500 }, 200);
        const service = createHttpService('http://localhost:3000/', fetchFn);
        const updated = await service.updateItem('m1', { price: 1500 });
        assert.equal(calls[0]?.method, 'PATCH');
        assert.equal(calls[0]?.contentType, 'application/json');
        assert.equal(calls[0]?.body, '{"price":1500}');
        assert.equal(updated.price, 1500);
    }
    // 3. deleteItem: DELETE без тіла
    {
        const { fetchFn, calls } = createRecordingFetch(sampleItem, 200);
        const service = createHttpService('http://localhost:3000/', fetchFn);
        await service.deleteItem('m1');
        assert.equal(calls[0]?.method, 'DELETE');
        assert.equal(calls[0]?.body, null);
    }
    // 4. updateItem для 404 -> NotFoundError
    {
        const { fetchFn } = createRecordingFetch({}, 404);
        const service = createHttpService('http://localhost:3000/', fetchFn);
        await assert.rejects(() => service.updateItem('missing', { price: 999 }), (error) => error instanceof NotFoundError);
    }
    // 5. deleteItem для 404 -> NotFoundError
    {
        const { fetchFn } = createRecordingFetch({}, 404);
        const service = createHttpService('http://localhost:3000/', fetchFn);
        await assert.rejects(() => service.deleteItem('missing'), (error) => error instanceof NotFoundError);
    }
    // 6. readCatalogQuery для некоректних значень
    {
        const parsed = readCatalogQuery(new URLSearchParams('category=juice&sort=random&page=-5&q=лате'));
        assert.equal(parsed.category, DEFAULT_QUERY.category);
        assert.equal(parsed.sort, DEFAULT_QUERY.sort);
        assert.equal(parsed.page, 1);
        assert.equal(parsed.query, 'лате');
    }
    // 7. writeCatalogQuery для стану за замовчуванням дає порожній рядок
    {
        assert.equal(writeCatalogQuery(DEFAULT_QUERY), '');
    }
    // 8. writeCatalogQuery для зміненого стану
    {
        const qs = writeCatalogQuery({
            query: ' арт ',
            category: 'art',
            sort: 'price-desc',
            page: 2,
        });
        assert.equal(qs, '?q=%D0%B0%D1%80%D1%82&category=art&sort=price-desc&page=2');
    }
    // 9. buildCatalogParams без умов
    {
        const params = buildCatalogParams(DEFAULT_QUERY, 6);
        assert.equal(params._sort, 'title');
        assert.equal(params._page, '1');
        assert.equal(params._per_page, '6');
        assert.equal('_where' in params, false);
    }
    // 10. buildCatalogParams для категорії та пошуку
    {
        const params = buildCatalogParams({ query: 'Йога', category: 'body', sort: 'price-asc', page: 2 }, 6);
        assert.equal(params._sort, 'price');
        const whereRaw = params._where;
        if (typeof whereRaw !== 'string') {
            throw new Error('Expected _where to be a string');
        }
        const where = JSON.parse(whereRaw);
        assert.deepEqual(where.category, { eq: 'body' });
        assert.ok(Array.isArray(where.or));
    }
    // 11. paginate: сторінка за межами й порожній масив
    {
        const outOfRange = paginate([1, 2, 3, 4, 5, 6, 7], 99, 6);
        assert.equal(outOfRange.page, 2);
        assert.equal(outOfRange.pages, 2);
        assert.deepEqual(outOfRange.data, [7]);
        const empty = paginate([], 5, 6);
        assert.equal(empty.page, 1);
        assert.equal(empty.pages, 1);
        assert.equal(empty.total, 0);
        assert.deepEqual(empty.data, []);
    }
    // 12. parsePageResponse: обчислює номер сторінки й відкидає некоректні елементи
    {
        const parsed = parsePageResponse({
            first: 1,
            prev: 1,
            next: 3,
            last: 3,
            pages: 3,
            items: 14,
            data: [sampleItem, { bad: true }],
        }, isPracticeItem);
        if (parsed === null) {
            throw new Error('Expected parsed page response');
        }
        assert.equal(parsed.page, 2);
        assert.equal(parsed.pages, 3);
        assert.equal(parsed.total, 14);
        assert.equal(parsed.data.length, 1);
    }
    // 13. parsePageResponse: повертає null для масиву
    {
        assert.equal(parsePageResponse([sampleItem], isPracticeItem), null);
    }
    // 14. diffItem: без змін, зі зміною одного поля та перевірка EDITABLE_FIELDS
    {
        assert.equal(isEmptyPatch(diffItem(sampleItem, sampleNewItem)), true);
        const edited = { ...sampleNewItem, price: 2000 };
        assert.deepEqual(diffItem(sampleItem, edited), { price: 2000 });
        assert.ok(EDITABLE_FIELDS.includes('title'));
        assert.ok(EDITABLE_FIELDS.includes('price'));
    }
    // 15. Імітація: створення, оновлення, видалення
    {
        const mock = createMockService([sampleItem], [], {
            ...DEFAULT_MOCK_OPTIONS,
            minDelayMs: 0,
            maxDelayMs: 0,
            createId: () => 'mock-1',
        });
        const created = await mock.createItem(sampleNewItem);
        assert.equal(created.id, 'mock-1');
        const updated = await mock.updateItem('mock-1', { price: 1800 });
        assert.equal(updated.price, 1800);
        await mock.deleteItem('mock-1');
        await assert.rejects(() => mock.getItem('mock-1'), (error) => error instanceof NotFoundError);
    }
    // 16. readNotice для відомого й стороннього значення
    {
        assert.equal(readNotice(new URLSearchParams('notice=created')), 'created');
        assert.equal(readNotice(new URLSearchParams('notice=deleted')), 'deleted');
        assert.equal(readNotice(new URLSearchParams('notice=hacked')), null);
        assert.equal(readNotice(new URLSearchParams('')), null);
    }
    console.log('All 16 checks passed!');
}
runChecks().catch((error) => {
    console.error(error);
});
//# sourceMappingURL=checks.js.map