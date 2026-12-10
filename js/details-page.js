import { lookupItem } from './collection.js';
import { CATALOG_ITEMS } from './data.js';
import { renderItemDetails, renderNotFound } from './details.js';
import { requireElement } from './dom.js';
function readItemId(search) {
    return new URLSearchParams(search).get('id');
}
const detailsContainer = requireElement('[data-details-container]', HTMLElement);
const breadcrumbCurrent = requireElement('[data-breadcrumb-current]', HTMLElement);
const result = lookupItem(CATALOG_ITEMS, readItemId(window.location.search));
switch (result.status) {
    case 'found':
        renderItemDetails(result.item, detailsContainer, breadcrumbCurrent);
        break;
    case 'not-found':
        renderNotFound(detailsContainer, breadcrumbCurrent);
        break;
    default: {
        const unreachable = result;
        throw new Error(`Неочікуваний стан пошуку: ${String(unreachable)}`);
    }
}
//# sourceMappingURL=details-page.js.map