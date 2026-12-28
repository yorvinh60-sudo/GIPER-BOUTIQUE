import { ALL_SIZES } from '../../config/defaults.js';
import { state } from '../../core/state.js';
import { byId, escapeHtml, delegate } from '../../core/dom.js';
import { saveAllToStorage } from '../../core/storage.js';
import {
  showToast,
  buildElegantSvgFallback,
  compressImageFile
} from '../../core/formatters.js';
import { generateAutoSku } from '../../core/barcode.js';
import { buildDefaultSocialCaption } from '../../services/poster.service.js';
import { requireAdmin } from '../auth/login.modal.js';
import { publishProductToSocial } from './social.panel.js';

let onSyncAll = () => {};

export function registerProductFormHooks(cb) {
  onSyncAll = cb;
}

export function clearFormPhoto() {
  state.formPhotoData = '';
  const img = byId('pf-photo-preview');
  if (img) img.src = '';
  const fileEl = byId('pf-photo-file');
  if (fileEl) fileEl.value = '';
  const urlEl = byId('pf-photo-url');
  if (urlEl) urlEl.value = '';
  byId('pf-photo-preview-wrap')?.classList.add('hidden');
  byId('pf-photo-empty-wrap')?.classList.remove('hidden');
}

export function setFormPhotoPreview(src) {
  if (!src) {
    clearFormPhoto();
    return;
  }
  state.formPhotoData = src;
  byId('pf-photo-preview').src = src;
  byId('pf-photo-preview-wrap').classList.remove('hidden');
  byId('pf-photo-empty-wrap').classList.add('hidden');
}

export function handlePhotoUrlInput(val) {
  const clean = (val || '').trim();
  if (clean) {
    setFormPhotoPreview(clean);
  } else if (state.formPhotoData && state.formPhotoData.startsWith('http')) {
    clearFormPhoto();
  }
}

export async function handlePhotoFileUpload(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  try {
    const compressed = await compressImageFile(file);
    byId('pf-photo-url').value = '';
    setFormPhotoPreview(compressed);
    showToast('Foto cargada y optimizada 📸');
  } catch {
    showToast('No se pudo procesar la imagen seleccionada ⚠️');
  }
}

export function updateFormSkuPlaceholder() {
  const cat = byId('pf-category').value;
  byId('pf-sku').placeholder = generateAutoSku(cat, state.categories, state.products);
}

export function fillProductFormAutoSku() {
  const cat = byId('pf-category').value;
  byId('pf-sku').value = generateAutoSku(cat, state.categories, state.products);
}

export function regenerateSocialCaption(forceReset = false) {
  if (forceReset) state.captionManuallyEdited = false;
  const name = byId('pf-name').value.trim();
  const category = byId('pf-category').value;
  const price = parseFloat(byId('pf-price').value) || 0;
  byId('pf-social-caption').value = buildDefaultSocialCaption({
    name,
    category,
    price,
    sizes: state.formSelectedSizes
  });
}

export function autoUpdateSocialCaption() {
  if (state.captionManuallyEdited) return;
  regenerateSocialCaption(false);
}

export function updateProductSubmitButtonLabel() {
  const anyChecked =
    byId('pf-pub-ig').checked || byId('pf-pub-fb').checked || byId('pf-pub-wa').checked;
  byId('pf-submit-btn').textContent = anyChecked ? 'Guardar y Publicar 📢' : 'Guardar Prenda';
}

function renderFormSizeChips() {
  byId('pf-sizes-chips').innerHTML = ALL_SIZES.map((sz) => {
    const active = state.formSelectedSizes.includes(sz);
    return `
      <button type="button" data-action="pf-size-chip" data-size="${escapeHtml(sz)}" class="px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
        active ? 'bg-charcoal text-white border-charcoal' : 'bg-cream text-charcoal border-blush/60'
      }">${escapeHtml(sz)}</button>
    `;
  }).join('');
}

export function openProductFormModal(editId = null, returnToBarcode = false) {
  if (!requireAdmin(returnToBarcode ? 'barcode' : 'admin')) return;

  const selCat = byId('pf-category');
  selCat.innerHTML = state.categories
    .map((c) => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.emoji)} ${escapeHtml(c.name)}</option>`)
    .join('');
  byId('pf-return-barcode').value = returnToBarcode ? '1' : '0';

  if (editId) {
    const p = state.products.find((x) => x.id === editId);
    if (!p) return;
    byId('pf-modal-title').textContent = '✏️ Editar Prenda';
    byId('pf-id').value = p.id;
    byId('pf-name').value = p.name;
    selCat.value = p.category;
    byId('pf-price').value = p.price;
    byId('pf-old-price').value = p.oldPrice || '';
    byId('pf-stock').value = p.stock;
    byId('pf-sku').value = p.sku;
    byId('pf-desc').value = p.desc || '';
    byId('pf-is-new').checked = !!p.isNew;
    state.formSelectedSizes = [...(p.sizes || ['S', 'M'])];
    setFormPhotoPreview(p.img);
    byId('pf-photo-url').value = p.img && p.img.startsWith('http') ? p.img : '';
    byId('pf-pub-ig').checked = false;
    byId('pf-pub-fb').checked = false;
    byId('pf-pub-wa').checked = false;
  } else {
    byId('pf-modal-title').textContent = '+ Nueva Prenda';
    byId('product-form').reset();
    byId('pf-id').value = '';
    byId('pf-stock').value = 5;
    state.formSelectedSizes = ['S', 'M'];
    clearFormPhoto();
    updateFormSkuPlaceholder();
    byId('pf-pub-ig').checked = true;
    byId('pf-pub-fb').checked = true;
    byId('pf-pub-wa').checked = false;
    byId('pf-generate-poster').checked = true;
  }

  state.captionManuallyEdited = false;
  renderFormSizeChips();
  regenerateSocialCaption(false);
  updateProductSubmitButtonLabel();
  byId('product-form-modal').classList.remove('hidden');
}

export function closeProductFormModal() {
  byId('product-form-modal').classList.add('hidden');
}

export async function handleSaveProduct(event) {
  event.preventDefault();
  const editId = byId('pf-id').value;
  const name = byId('pf-name').value.trim();
  const category = byId('pf-category').value;
  const price = parseFloat(byId('pf-price').value);
  const oldPrice = parseFloat(byId('pf-old-price').value) || 0;
  const stock = parseInt(byId('pf-stock').value, 10) || 0;
  const skuInput = byId('pf-sku').value.trim().toUpperCase();
  const sku = skuInput || generateAutoSku(category, state.categories, state.products);
  const desc =
    byId('pf-desc').value.trim() ||
    `Prenda de la colección ${category} de ${state.settings.storeName}.`;
  const isNew = byId('pf-is-new').checked;
  const img = state.formPhotoData || buildElegantSvgFallback(name);

  const platforms = [];
  if (byId('pf-pub-ig').checked) platforms.push('IG');
  if (byId('pf-pub-fb').checked) platforms.push('FB');
  if (byId('pf-pub-wa').checked) platforms.push('WA');

  const caption =
    byId('pf-social-caption').value.trim() ||
    buildDefaultSocialCaption({ name, category, price, sizes: state.formSelectedSizes });
  const wantPoster = byId('pf-generate-poster').checked;

  let savedProduct;
  if (editId) {
    const idx = state.products.findIndex((p) => p.id === Number(editId));
    if (idx !== -1) {
      state.products[idx] = {
        ...state.products[idx],
        name,
        category,
        price,
        oldPrice,
        stock,
        sku,
        desc,
        isNew,
        sizes: [...state.formSelectedSizes],
        img
      };
      savedProduct = state.products[idx];
    }
    showToast(`Prenda "${name}" actualizada ✅`);
  } else {
    const savedId = state.products.length ? Math.max(...state.products.map((p) => p.id)) + 1 : 1;
    savedProduct = {
      id: savedId,
      sku,
      name,
      category,
      price,
      oldPrice,
      stock,
      sizes: [...state.formSelectedSizes],
      isNew,
      desc,
      img
    };
    state.products.unshift(savedProduct);
    showToast(`Prenda "${name}" agregada a la tienda ✨`);
  }

  saveAllToStorage();
  closeProductFormModal();

  if (byId('pf-return-barcode').value === '1' && savedProduct) {
    state.previewTag = {
      productId: savedProduct.id,
      size: state.formSelectedSizes[0] || 'Estándar',
      copies: 1
    };
    state.barcodeCategory = category;
  }
  onSyncAll();

  if (platforms.length > 0 && savedProduct) {
    await publishProductToSocial(savedProduct, { platforms, caption, wantPoster });
  }
}

export function bindProductFormEvents() {
  delegate(byId('pf-sizes-chips'), 'click', {
    'pf-size-chip': (el) => {
      const sz = el.dataset.size;
      if (!sz) return;
      if (state.formSelectedSizes.includes(sz)) {
        if (state.formSelectedSizes.length > 1) {
          state.formSelectedSizes = state.formSelectedSizes.filter((s) => s !== sz);
        }
      } else {
        state.formSelectedSizes.push(sz);
      }
      renderFormSizeChips();
      autoUpdateSocialCaption();
    }
  });
}
