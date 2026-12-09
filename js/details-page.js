import { CATALOG_ITEMS } from './data.js';
import { renderItemDetails, renderNotFound } from './details.js';
import { requireElement } from './dom.js';
const detailsContainer = requireElement('[data-details-container]');
const breadcrumbCurrent = requireElement('[data-breadcrumb-current]');
const params = new URLSearchParams(window.location.search);
const itemId = params.get('id');
const item = itemId ? CATALOG_ITEMS.find((entry) => entry.id === itemId) : undefined;
if (item) {
    renderItemDetails(item, detailsContainer, breadcrumbCurrent);
}
else {
    renderNotFound(detailsContainer, breadcrumbCurrent);
}
//# sourceMappingURL=details-page.js.map