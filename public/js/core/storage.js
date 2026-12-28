import {
  STORAGE_KEY,
  PREV_STORAGE_KEY,
  DEFAULT_SETTINGS,
  DEFAULT_CATEGORIES,
  DEFAULT_PRODUCTS
} from '../config/defaults.js';
import { state } from './state.js';
import { showToast } from './formatters.js';

export function loadDefaults() {
  state.settings = { ...DEFAULT_SETTINGS };
  state.categories = JSON.parse(JSON.stringify(DEFAULT_CATEGORIES));
  state.products = JSON.parse(JSON.stringify(DEFAULT_PRODUCTS));
  state.socialHistory = [];
}

export function loadFromStorage() {
  try {
    let raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const prevRaw = localStorage.getItem(PREV_STORAGE_KEY);
      if (prevRaw) raw = prevRaw;
    }

    if (!raw) {
      loadDefaults();
      saveAllToStorage();
    } else {
      const parsed = JSON.parse(raw);
      const validCats =
        Array.isArray(parsed.categories) &&
        parsed.categories.length > 0 &&
        parsed.categories.every((c) => c && c.name && c.prefix);
      const validProds =
        Array.isArray(parsed.products) &&
        parsed.products.length > 0 &&
        parsed.products.every((p) => p && p.name && p.sku && typeof p.price === 'number');

      if (!validCats || !validProds) {
        loadDefaults();
        saveAllToStorage();
      } else {
        state.settings = { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) };
        state.categories = parsed.categories;
        state.products = parsed.products;
        state.socialHistory = Array.isArray(parsed.socialHistory) ? parsed.socialHistory : [];
        saveAllToStorage();
      }
    }
  } catch {
    loadDefaults();
    saveAllToStorage();
  }

  if (state.products.length > 0) {
    state.previewTag.productId = state.products[0].id;
    state.previewTag.size = (state.products[0].sizes && state.products[0].sizes[0]) || 'Estándar';
  }
}

export function saveAllToStorage() {
  try {
    const payload = {
      version: 6,
      settings: state.settings,
      categories: state.categories,
      products: state.products,
      socialHistory: state.socialHistory.slice(0, 30)
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    showToast('Memoria llena: intenta subir fotos más ligeras ⚠️');
  }
}

export function resetAllDemoData(onSynced) {
  localStorage.removeItem(STORAGE_KEY);
  loadDefaults();
  saveAllToStorage();
  state.storeCategory = 'Todas';
  state.storeSizeFilter = 'Todas';
  state.barcodeCategory = 'Todas';
  state.previewTag = {
    productId: state.products[0].id,
    size: state.products[0].sizes[0] || 'S',
    copies: 1
  };
  if (typeof onSynced === 'function') onSynced();
  showToast('Catálogo inicial restaurado (6 categorías y 12 prendas) ✨');
}

export function exportBackupJSON() {
  const payload = {
    version: 6,
    exportedAt: new Date().toISOString(),
    settings: state.settings,
    categories: state.categories,
    products: state.products,
    socialHistory: state.socialHistory
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `giper-boutique-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('Respaldo JSON descargado ⬇️');
}

export function importBackupFile(file, onSynced) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target.result);
      if (
        !Array.isArray(data.categories) ||
        !data.categories.length ||
        !Array.isArray(data.products) ||
        !data.products.length
      ) {
        showToast('El archivo JSON no contiene categorías o prendas válidas ⚠️');
        return;
      }
      state.settings = { ...DEFAULT_SETTINGS, ...(data.settings || {}) };
      state.categories = data.categories;
      state.products = data.products;
      if (Array.isArray(data.socialHistory)) state.socialHistory = data.socialHistory;
      saveAllToStorage();
      if (typeof onSynced === 'function') onSynced();
      showToast('Respaldo importado correctamente ✅');
    } catch {
      showToast('Error al leer el archivo JSON ⚠️');
    }
  };
  reader.readAsText(file);
}
