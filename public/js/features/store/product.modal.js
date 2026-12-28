import { DEFAULT_SETTINGS } from '../../config/defaults.js';
import { state } from '../../core/state.js';
import { byId, escapeHtml, delegate } from '../../core/dom.js';
import { formatSoles, copyToClipboard } from '../../core/formatters.js';
import { openProductWhatsApp } from '../../services/whatsapp.service.js';

export function renderModalSizes() {
  const p = state.modalProduct;
  if (!p) return;
  byId('pm-sizes').innerHTML = (p.sizes || ['Estándar'])
    .map((sz) => {
      const active = state.modalSize === sz;
      return `
        <button type="button" data-action="pick-modal-size" data-size="${escapeHtml(sz)}" class="min-w-[48px] px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
          active ? 'bg-charcoal text-white border-charcoal' : 'bg-white text-charcoal border-blush/60'
        }">${escapeHtml(sz)}</button>
      `;
    })
    .join('');
}

export function openProductModal(id) {
  const p = state.products.find((x) => x.id === id);
  if (!p) return;
  state.modalProduct = p;
  state.modalSize = (p.sizes && p.sizes[0]) || 'Estándar';

  byId('pm-category').textContent = p.category;
  byId('pm-sku').textContent = p.sku;
  const img = byId('pm-img');
  img.dataset.fallbackApplied = '';
  img.dataset.fallbackLabel = p.name;
  img.src = p.img;
  img.alt = p.name;
  byId('pm-name').textContent = p.name;
  byId('pm-price').textContent = formatSoles(p.price);

  const oldEl = byId('pm-old-price');
  if (p.oldPrice && p.oldPrice > p.price) {
    oldEl.textContent = formatSoles(p.oldPrice);
    oldEl.classList.remove('hidden');
  } else {
    oldEl.classList.add('hidden');
  }

  const stockEl = byId('pm-stock-label');
  stockEl.textContent = p.stock > 0 ? `✓ ${p.stock} unidades disponibles` : '✕ Agotado temporalmente';
  stockEl.className = p.stock > 0
    ? 'text-[11px] font-semibold text-emerald-700 mt-0.5'
    : 'text-[11px] font-semibold text-red-600 mt-0.5';

  const addBtn = byId('pm-add-cart-btn');
  addBtn.disabled = p.stock <= 0;
  addBtn.classList.toggle('opacity-50', p.stock <= 0);

  byId('pm-desc').textContent = p.desc || '';
  byId('pm-size-guide').classList.add('hidden');
  renderModalSizes();
  byId('product-modal').classList.remove('hidden');
}

export function closeProductModal() {
  byId('product-modal').classList.add('hidden');
}

export function orderModalProductWhatsApp() {
  if (!state.modalProduct) return;
  openProductWhatsApp(state.modalProduct, state.modalSize);
}

export function shareProductOnFacebook() {
  const fbUrl = state.settings.facebookUrl || DEFAULT_SETTINGS.facebookUrl;
  window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(fbUrl)}`, '_blank', 'noopener,noreferrer');
}

export function copyProductLink() {
  const p = state.modalProduct;
  if (!p) return;
  const text = `${p.name} (${formatSoles(p.price)}) en ${state.settings.storeName} Tarapoto - ${state.settings.instagramUrl}`;
  copyToClipboard(text, 'Enlace de la prenda copiado 🔗');
}

export function bindProductModalEvents() {
  delegate(byId('pm-sizes'), 'click', {
    'pick-modal-size': (el) => {
      state.modalSize = el.dataset.size || 'Estándar';
      renderModalSizes();
    }
  });
}
