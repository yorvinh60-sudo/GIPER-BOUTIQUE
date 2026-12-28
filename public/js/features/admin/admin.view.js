import { state } from '../../core/state.js';
import { switchAppView } from '../navigation/navigation.js';
import { populateAdminCategoryFilter, renderAdminProducts, registerProductsPanelHooks } from './products.panel.js';
import { renderAdminSocialHistory, openSocialForExistingProduct } from './social.panel.js';
import { renderAdminCategories } from './categories.panel.js';
import { populateSettingsForm } from './settings.panel.js';
import { openProductFormModal } from './product-form.modal.js';

export function initAdminViewHooks(onSyncAll) {
  registerProductsPanelHooks({
    onSyncAll,
    onEditProduct: (id) => openProductFormModal(id),
    onPublishProduct: (id) => openSocialForExistingProduct(id),
    onJumpToBarcode: (id) => {
      const p = state.products.find((x) => x.id === id);
      if (!p) return;
      state.previewTag = {
        productId: p.id,
        size: (p.sizes && p.sizes[0]) || 'Estándar',
        copies: 1
      };
      state.barcodeCategory = p.category;
      switchAppView('barcode');
    }
  });
}

export function renderAdminModule() {
  populateAdminCategoryFilter();
  renderAdminProducts();
  renderAdminSocialHistory();
  renderAdminCategories();
  populateSettingsForm();
}

export function handleAdminTabSelected(tab) {
  if (tab === 'products') renderAdminProducts();
  if (tab === 'social') renderAdminSocialHistory();
  if (tab === 'categories') renderAdminCategories();
  if (tab === 'settings') populateSettingsForm();
}
