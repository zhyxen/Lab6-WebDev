export async function loadDetails(service, id, signal) {
    const [itemResult, reviewsResult, listResult] = await Promise.allSettled([
        service.getItem(id, signal),
        service.getReviews(id, signal),
        service.getItems(signal),
    ]);
    if (itemResult.status === 'rejected') {
        throw itemResult.reason;
    }
    const item = itemResult.value;
    if (!item) {
        throw new Error('Позицію не знайдено');
    }
    const related = listResult.status === 'fulfilled'
        ? listResult.value.filter((p) => p.id !== item.id && p.category === item.category)
        : [];
    return {
        item,
        reviews: reviewsResult.status === 'fulfilled' ? reviewsResult.value : null,
        related,
        reviewsError: reviewsResult.status === 'rejected',
    };
}
//# sourceMappingURL=details-loader.js.map