import { state } from '../../core/state.js';
import { byId, escapeHtml, delegate } from '../../core/dom.js';
import { saveAllToStorage } from '../../core/storage.js';
import { formatSoles, showToast, openConfirmModal } from '../../core/formatters.js';

const hooks = {
  onSyncAll: () => {},
  onEditProduct: () => {},
  onPublishProduct: () => {},
  onJumpToBarcode: () => {}
};

export function registerProductsPanelHooks(newHooks) {
  Object.assign(hooks, newHooks);
}

export function populateAdminCategoryFilter() {
  const sel = byId('admin-cat-filter');
  const current = sel.value || 'Todas';
  sel.innerHTML =
    `<option value="Todas">Todas las categorías</option>` +
    state.categories
      .map((c) => `<option value="${escapeHtml(c.name)}" ${c.name === current ? 'selected' : ''}>${escapeHtml(c.emoji)} ${escapeHtml(c.name)}</option>`)
      .join('');
}

export function renderAdminProducts() {
  const list = byId('admin-products-list');
  const q = (byId('admin-search-input').value || '').trim().toLowerCase();
  const cat = byId('admin-cat-filter').value || 'Todas';

  const items = state.products.filter((p) => {
    if (cat !== 'Todas' && p.category !== cat) return false;
    if (q && !(p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q))) return false;
    return true;
  });

  if (items.length === 0) {
    list.innerHTML = `<div class="bg-white rounded-2xl p-8 text-center border border-blush/50 text-xs text-warmgray">No se encontraron prendas. Toca <strong>"+ Nueva Prenda"</strong> para agregar una.</div>`;
    return;
  }

  list.innerHTML = items
    .map((p) => {
      const safeName = escapeHtml(p.name);
      return `
        <div class="bg-white rounded-2xl p-3.5 border border-blush/50 shadow-xs space-y-3">
          <div class="flex items-start gap-3">
            <img src="${escapeHtml(p.img)}" alt="${safeName}" data-fallback-label="${safeName}" class="w-16 h-20 rounded-xl object-cover bg-cream shrink-0 border border-blush/40" />
            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between gap-2">
                <span class="text-[10px] font-bold uppercase tracking-wider text-roseaccent">${escapeHtml(p.category)}</span>
                <span class="text-[10px] font-mono bg-cream px-2 py-0.5 rounded-full border border-blush/50 text-warmgray">${escapeHtml(p.sku)}</span>
              </div>
              <h4 class="text-sm font-bold text-charcoal leading-snug truncate mt-0.5">${safeName}</h4>
              <p class="text-[11px] text-warmgray mt-0.5">Tallas: ${escapeHtml((p.sizes || []).join(', '))}</p>
              <div class="flex items-center gap-3 mt-1.5 text-xs">
                <span class="font-bold text-roseaccentDark">${formatSoles(p.price)}</span>
                <span class="text-warmgray">Stock: <strong class="${p.stock <= 0 ? 'text-red-600' : 'text-charcoal'}">${p.stock}</strong></span>
              </div>
            </div>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-blush/40">
            <div class="flex items-center gap-1.5 text-xs">
              <label class="text-[10px] text-warmgray font-semibold">S/</label>
              <input type="number" step="0.5" min="1" value="${p.price}" data-action="quick-price" data-id="${p.id}" class="w-20 px-2 py-1.5 text-xs bg-cream border border-blush/60 rounded-lg font-semibold" title="Precio rápido" />
              <label class="text-[10px] text-warmgray font-semibold ml-1">Stock</label>
              <input type="number" min="0" value="${p.stock}" data-action="quick-stock" data-id="${p.id}" class="w-14 px-2 py-1.5 text-xs bg-cream border border-blush/60 rounded-lg font-semibold text-center" title="Stock rápido" />
            </div>
            <div class="flex items-center gap-1.5">
              <button type="button" data-action="prod-publish" data-id="${p.id}" class="px-3 py-1.5 rounded-full bg-roseaccent hover:bg-roseaccentDark text-white text-xs font-semibold">📢 Publicar</button>
              <button type="button" data-action="prod-edit" data-id="${p.id}" class="px-3 py-1.5 rounded-full bg-cream hover:bg-blushSoft text-charcoal border border-blush/60 text-xs font-semibold">✏️ Editar</button>
              <button type="button" data-action="prod-barcode" data-id="${p.id}" class="px-3 py-1.5 rounded-full bg-blushSoft hover:bg-blush text-roseaccentDark text-xs font-semibold">🏷️ Etiqueta</button>
              <button type="button" data-action="prod-delete" data-id="${p.id}" class="px-2.5 py-1.5 rounded-full bg-cream hover:bg-red-50 text-red-600 border border-blush/40 text-xs">🗑️</button>
            </div>
          </div>
        </div>
      `;
    })
    .join('');
}

function quickUpdateProduct(id, field, rawVal) {
  const p = state.products.find((x) => x.id === id);
  if (!p) return;
  const val = field === 'price' ? Math.max(1, parseFloat(rawVal) || p.price) : Math.max(0, parseInt(rawVal, 10) || 0);
  p[field] = val;
  saveAllToStorage();
  hooks.onSyncAll();
  showToast(`Actualizado: ${p.name} ✅`);
}

function confirmDeleteProduct(id) {
  const p = state.products.find((x) => x.id === id);
  if (!p) return;
  openConfirmModal('Eliminar prenda', `¿Deseas eliminar "${p.name}" de tu catálogo?`, () => {
    state.products = state.products.filter((x) => x.id !== id);
    saveAllToStorage();
    hooks.onSyncAll();
    showToast('Prenda eliminada 🗑️');
  });
}

export function bindProductsPanelEvents() {
  delegate(byId('admin-products-list'), 'change', {
    'quick-price': (el) => quickUpdateProduct(Number(el.dataset.id), 'price', el.value),
    'quick-stock': (el) => quickUpdateProduct(Number(el.dataset.id), 'stock', el.value)
  });

  delegate(byId('admin-products-list'), 'click', {
    'prod-publish': (el) => hooks.onPublishProduct(Number(el.dataset.id)),
    'prod-edit': (el) => hooks.onEditProduct(Number(el.dataset.id)),
    'prod-barcode': (el) => hooks.onJumpToBarcode(Number(el.dataset.id)),
    'prod-delete': (el) => confirmDeleteProduct(Number(el.dataset.id))
  });
}
