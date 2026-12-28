/**
 * Estado global de la aplicación.
 */
export const state = {
  settings: {},
  categories: [],
  products: [],
  socialHistory: [],
  appView: 'store',         // 'store' | 'barcode' | 'admin'
  adminTab: 'products',     // 'products' | 'social' | 'categories' | 'settings'
  screenMode: 'desktop',    // 'mobile' | 'desktop'
  isAdmin: false,
  adminUser: '',
  pendingAdminView: 'admin',
  storeCategory: 'Todas',
  storeSizeFilter: 'Todas',
  storeSearch: '',
  barcodeCategory: 'Todas',
  cart: [],
  delivery: 'recojo',
  payment: 'Yape',
  modalProduct: null,
  modalSize: '',
  formPhotoData: '',
  formSelectedSizes: ['S', 'M'],
  captionManuallyEdited: false,
  activeSocialPost: null,
  previewTag: { productId: 1, size: 'S', copies: 1 },
  printQueue: [],
  lastReceiptText: '',
  confirmCallback: null
};
