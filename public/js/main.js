import { state } from './core/state.js';
import { byId } from './core/dom.js';
import {
  bindImageFallbacks,
  openConfirmModal,
  closeConfirmModal
} from './core/formatters.js';
import {
  loadFromStorage,
  resetAllDemoData,
  exportBackupJSON,
  importBackupFile
} from './core/storage.js';
import { openGeneralWhatsApp } from './services/whatsapp.service.js';
import {
  registerNavigationHooks,
  switchAppView,
  switchScreenMode,
  switchAdminTab,
  syncAllViews
} from './features/navigation/navigation.js';
import {
  requireAdmin,
  checkAdminSession,
  openAdminLoginModal,
  closeAdminLoginModal,
  toggleAdminPassVisibility,
  handleAdminLogin,
  logoutAdmin,
  handleUpdateAdminCredentials,
  bindAuthEvents
} from './features/auth/login.modal.js';
import {
  registerStoreCallbacks,
  selectStoreCategory,
  handleStoreSearch,
  renderStoreStories,
  renderStoreSizeFilter,
  renderStoreCatalog,
  bindStoreEvents
} from './features/store/store.view.js';
import {
  openProductModal,
  closeProductModal,
  orderModalProductWhatsApp,
  shareProductOnFacebook,
  copyProductLink,
  bindProductModalEvents
} from './features/store/product.modal.js';
import {
  updateCartBadges,
  openCartDrawer,
  closeCartDrawer,
  addModalProductToCart,
  setDelivery,
  setPayment,
  confirmOrderWithBarcode,
  bindCartEvents
} from './features/cart/cart.drawer.js';
import { closeReceiptModal, copyReceiptText } from './features/cart/receipt.modal.js';
import {
  renderBarcodeModule,
  adjustPreviewCopies,
  addPreviewTagToQueue,
  addCurrentCategoryToPrintQueue,
  downloadHangTagPNG,
  bindBarcodesEvents
} from './features/barcodes/barcodes.view.js';
import {
  updatePrintQueueBadge,
  openPrintQueueModal,
  closePrintQueueModal,
  clearPrintQueue,
  printBatchLabels,
  bindPrintQueueEvents
} from './features/barcodes/print-queue.modal.js';
import {
  initAdminViewHooks,
  renderAdminModule,
  handleAdminTabSelected
} from './features/admin/admin.view.js';
import {
  renderAdminProducts,
  bindProductsPanelEvents
} from './features/admin/products.panel.js';
import {
  registerProductFormHooks,
  openProductFormModal,
  closeProductFormModal,
  handlePhotoFileUpload,
  clearFormPhoto,
  handlePhotoUrlInput,
  updateFormSkuPlaceholder,
  fillProductFormAutoSku,
  autoUpdateSocialCaption,
  regenerateSocialCaption,
  updateProductSubmitButtonLabel,
  handleSaveProduct,
  bindProductFormEvents
} from './features/admin/product-form.modal.js';
import {
  registerCategoriesHooks,
  resetCategoryForm,
  handleSaveCategory,
  bindCategoriesEvents
} from './features/admin/categories.panel.js';
import {
  closeSocialPostModal,
  copySocialModalCaption,
  downloadSocialPosterPNG,
  shareSocialNative,
  openSocialInstagram,
  openSocialFacebook,
  openSocialWhatsApp,
  bindSocialPanelEvents
} from './features/admin/social.panel.js';
import { handleSaveSettings } from './features/admin/settings.panel.js';

function on(id, eventName, handler) {
  byId(id)?.addEventListener(eventName, handler);
}

function registerStaticListeners() {
  bindImageFallbacks(document);
  bindAuthEvents();
  bindStoreEvents();
  bindProductModalEvents();
  bindCartEvents();
  bindBarcodesEvents();
  bindPrintQueueEvents();
  bindProductsPanelEvents();
  bindProductFormEvents();
  bindCategoriesEvents();
  bindSocialPanelEvents();

  // Navegación principal y simulador de pantalla
  on('nav-btn-store', 'click', () => switchAppView('store'));
  on('nav-btn-barcode', 'click', () => switchAppView('barcode'));
  on('nav-btn-admin', 'click', () => switchAppView('admin'));
  on('nav-btn-admin-login', 'click', () => openAdminLoginModal('admin'));
  on('nav-btn-admin-logout', 'click', () => logoutAdmin());
  on('btn-screen-mobile', 'click', () => switchScreenMode('mobile'));
  on('btn-screen-desktop', 'click', () => switchScreenMode('desktop'));

  // Tienda
  on('header-brand-link', 'click', () => selectStoreCategory('Todas'));
  on('store-search-desktop', 'input', (e) => handleStoreSearch(e.target.value));
  on('store-search-mobile', 'input', (e) => handleStoreSearch(e.target.value));
  on('header-cart-btn', 'click', () => openCartDrawer());
  on('hero-whatsapp-btn', 'click', () => openGeneralWhatsApp());
  on('visit-whatsapp-btn', 'click', () => openGeneralWhatsApp());
  on('footer-admin-btn', 'click', () => switchAppView('admin'));

  // Barra inferior móvil
  on('bottom-nav-home', 'click', () => {
    switchAppView('store');
    selectStoreCategory('Todas');
  });
  on('bottom-nav-cats', 'click', () => {
    switchAppView('store');
    byId('store-stories-section')?.scrollIntoView({ behavior: 'smooth' });
  });
  on('bottom-nav-how', 'click', () => {
    switchAppView('store');
    byId('como-comprar')?.scrollIntoView({ behavior: 'smooth' });
  });
  on('bottom-nav-social', 'click', () => {
    switchAppView('store');
    byId('visitanos-tarapoto')?.scrollIntoView({ behavior: 'smooth' });
  });
  on('bottom-nav-cart', 'click', () => openCartDrawer());

  // Códigos de barras
  on('barcode-new-product-btn', 'click', () => openProductFormModal(null, true));
  on('barcode-print-queue-btn', 'click', () => openPrintQueueModal());
  on('barcode-add-cat-btn', 'click', () => addCurrentCategoryToPrintQueue());
  on('tag-copies-minus', 'click', () => adjustPreviewCopies(-1));
  on('tag-copies-plus', 'click', () => adjustPreviewCopies(1));
  on('tag-add-queue-btn', 'click', () => addPreviewTagToQueue());
  on('tag-download-png-btn', 'click', () => downloadHangTagPNG());

  // Admin
  on('admin-new-product-btn', 'click', () => openProductFormModal());
  on('admin-social-new-btn', 'click', () => openProductFormModal());
  on('admin-tab-products', 'click', () => switchAdminTab('products'));
  on('admin-tab-social', 'click', () => switchAdminTab('social'));
  on('admin-tab-categories', 'click', () => switchAdminTab('categories'));
  on('admin-tab-settings', 'click', () => switchAdminTab('settings'));
  on('admin-search-input', 'input', () => renderAdminProducts());
  on('admin-cat-filter', 'change', () => renderAdminProducts());
  on('cat-form-cancel', 'click', () => resetCategoryForm());
  on('category-form', 'submit', handleSaveCategory);
  on('settings-form', 'submit', handleSaveSettings);
  on('export-json-btn', 'click', () => exportBackupJSON());
  on('import-json-trigger', 'click', () => byId('import-json-file')?.click());
  on('import-json-file', 'change', (e) => {
    const file = e.target.files && e.target.files[0];
    importBackupFile(file, syncAllViews);
    e.target.value = '';
  });
  on('reset-demo-btn', 'click', () => {
    openConfirmModal(
      'Restaurar catálogo de ejemplo',
      'Se restablecerán las 6 categorías y 12 prendas iniciales junto con la configuración por defecto. ¿Deseas continuar?',
      () => resetAllDemoData(syncAllViews)
    );
  });
  on('admin-credentials-form', 'submit', handleUpdateAdminCredentials);

  // Modal formulario de prenda
  on('pf-close-btn', 'click', () => closeProductFormModal());
  on('product-form', 'submit', handleSaveProduct);
  on('pf-photo-file', 'change', handlePhotoFileUpload);
  on('pf-photo-change-btn', 'click', () => byId('pf-photo-file')?.click());
  on('pf-photo-empty-wrap', 'click', () => byId('pf-photo-file')?.click());
  on('pf-photo-clear-btn', 'click', () => clearFormPhoto());
  on('pf-photo-url', 'input', (e) => handlePhotoUrlInput(e.target.value));
  on('pf-name', 'input', () => autoUpdateSocialCaption());
  on('pf-price', 'input', () => autoUpdateSocialCaption());
  on('pf-category', 'change', () => {
    updateFormSkuPlaceholder();
    autoUpdateSocialCaption();
  });
  on('pf-sku-auto-btn', 'click', () => fillProductFormAutoSku());
  on('pf-pub-ig', 'change', () => updateProductSubmitButtonLabel());
  on('pf-pub-fb', 'change', () => updateProductSubmitButtonLabel());
  on('pf-pub-wa', 'change', () => updateProductSubmitButtonLabel());
  on('pf-regen-caption-btn', 'click', () => regenerateSocialCaption(true));
  on('pf-social-caption', 'input', () => {
    state.captionManuallyEdited = true;
  });

  // Modal publicación social
  on('sp-close-btn', 'click', () => closeSocialPostModal());
  on('sp-copy-btn', 'click', () => copySocialModalCaption());
  on('sp-share-native-btn', 'click', () => shareSocialNative());
  on('sp-download-png-btn', 'click', () => downloadSocialPosterPNG());
  on('sp-open-ig-btn', 'click', () => openSocialInstagram());
  on('sp-open-fb-btn', 'click', () => openSocialFacebook());
  on('sp-open-wa-btn', 'click', () => openSocialWhatsApp());

  // Modal ficha producto
  on('pm-close-btn', 'click', () => closeProductModal());
  on('pm-size-guide-btn', 'click', () => byId('pm-size-guide')?.classList.toggle('hidden'));
  on('pm-add-cart-btn', 'click', () => addModalProductToCart());
  on('pm-wa-btn', 'click', () => orderModalProductWhatsApp());
  on('pm-fb-btn', 'click', () => shareProductOnFacebook());
  on('pm-copy-btn', 'click', () => copyProductLink());

  // Carrito y comprobante
  on('cart-close-btn', 'click', () => closeCartDrawer());
  on('cart-empty-close-btn', 'click', () => closeCartDrawer());
  document.querySelectorAll('input[name="delivery"]').forEach((radio) => {
    radio.addEventListener('change', (e) => setDelivery(e.target.value));
  });
  document.querySelectorAll('.pay-opt').forEach((btn) => {
    btn.addEventListener('click', () => setPayment(btn.dataset.pay));
  });
  on('cart-confirm-btn', 'click', () => confirmOrderWithBarcode());
  on('receipt-close-btn', 'click', () => closeReceiptModal());
  on('receipt-copy-btn', 'click', () => copyReceiptText());

  // Cola de impresión, confirmación y login admin
  on('pq-close-btn', 'click', () => closePrintQueueModal());
  on('pq-clear-btn', 'click', () => clearPrintQueue());
  on('pq-print-btn', 'click', () => printBatchLabels());
  on('cm-cancel-btn', 'click', () => closeConfirmModal());
  on('admin-login-close-btn', 'click', () => closeAdminLoginModal());
  on('admin-login-toggle-pass', 'click', () => toggleAdminPassVisibility());
  on('admin-login-form', 'submit', handleAdminLogin);
}

function wireModuleHooks() {
  registerStoreCallbacks({ openProductModal });
  registerProductFormHooks(syncAllViews);
  registerCategoriesHooks(syncAllViews);
  initAdminViewHooks(syncAllViews);

  registerNavigationHooks({
    requireAdmin,
    onAdminView: renderAdminModule,
    onBarcodeView: renderBarcodeModule,
    onAdminTab: handleAdminTabSelected,
    onSyncAll: () => {
      renderStoreStories();
      renderStoreSizeFilter();
      renderStoreCatalog();
      renderAdminModule();
      renderBarcodeModule();
      updateCartBadges();
      updatePrintQueueBadge();
    }
  });
}

window.addEventListener('DOMContentLoaded', () => {
  wireModuleHooks();
  registerStaticListeners();
  loadFromStorage();
  syncAllViews();
  checkAdminSession();
});
