import { createCatalogClickHandler, updateFavoritesCounter } from './actions.js';
import { renderCatalog } from './catalog.js';
import { CATALOG_ITEMS } from './data.js';
import { requireElement } from './dom.js';

const catalogGrid = requireElement('[data-catalog-grid]');
const cardTemplate = requireElement('#card-template');
const favoritesCounter = requireElement('[data-favorites-counter]');

renderCatalog(CATALOG_ITEMS, catalogGrid, cardTemplate);
updateFavoritesCounter(catalogGrid, favoritesCounter);

catalogGrid.addEventListener('click', createCatalogClickHandler(favoritesCounter));