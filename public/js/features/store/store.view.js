import { ALL_SIZES } from '../../config/defaults.js';
import { state } from '../../core/state.js';
import { byId, escapeHtml, delegate } from '../../core/dom.js';
import { formatSoles } from '../../core/formatters.js';

let onOpenProduct = () => {};

export function registerStoreCallbacks({ openProductModal }) {
  onOpenProduct = openProductModal;
}

export function selectStoreCategory(category) {
  state.storeCategory = category;
  renderStoreStories();
  renderStoreCatalog();
}

export function selectStoreSize(size) {
  state.storeSizeFilter = size;
  renderStoreSizeFilter();
  renderStoreCatalog();
}

export function handleStoreSearch(val) {
  state.storeSearch = val;
  const d = byId('store-search-desktop');
  const m = byId('store-search-mobile');
  if (d && d.value !== val) d.value = val;
  if (m && m.value !== val) m.value = val;
  renderStoreCatalog();
}

export function renderStoreStories() {
  const bar = byId('store-stories-bar');
  byId('store-total-count').textContent = `${state.products.length} prendas disponibles`;

  const items = [
    { name: 'Todas', emoji: '✨', count: state.products.length, color: '#F6E8EA' },
    ...state.categories.map((c) => ({
      name: c.name,
      emoji: c.emoji,
      color: c.color || '#F6E8EA',
      count: state.products.filter((p) => p.category === c.name).length
    }))
  ];

  bar.innerHTML = items
    .map((item) => {
      const active = state.storeCategory === item.name;
      return `
        <button type="button" data-action="select-category" data-category="${escapeHtml(item.name)}" class="shrink-0 flex flex-col items-center gap-1.5 group w-[74px]">
          <div class="w-16 h-16 rounded-full p-[2.5px] transition-all ${active ? 'bg-gradient-to-tr from-roseaccent to-blush scale-105 shadow-sm' : 'bg-blush/50 group-hover:bg-roseaccent/60'}">
            <div class="w-full h-full rounded-full flex flex-col items-center justify-center relative" style="background-color:${escapeHtml(item.color)}">
              <span class="text-2xl leading-none">${escapeHtml(item.emoji)}</span>
              <span class="absolute -bottom-1 bg-charcoal text-white text-[9px] font-bold px-1.5 rounded-full">${item.count}</span>
            </div>
          </div>
          <span class="text-[11px] leading-tight text-center line-clamp-1 ${active ? 'font-bold text-roseaccentDark' : 'font-medium text-charcoal'}">${escapeHtml(item.name)}</span>
        </button>
      `;
    })
    .join('');
}

export function renderStoreSizeFilter() {
  const container = byId('store-size-filter');
  const sizes = ['Todas', ...ALL_SIZES];
  container.innerHTML = sizes
    .map((sz) => {
      const active = state.storeSizeFilter === sz;
      return `
        <button type="button" data-action="select-size" data-size="${escapeHtml(sz)}" class="shrink-0 px-3 py-1 rounded-full text-xs font-semibold transition-all ${
          active ? 'bg-charcoal text-white' : 'bg-white text-charcoal border border-blush/60 hover:border-roseaccent'
        }">${escapeHtml(sz)}</button>
      `;
    })
    .join('');
}

function buildStockBadge(stock) {
  if (stock <= 0) {
    return '<span class="absolute bottom-2 left-2 bg-charcoal/85 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full">Agotado</span>';
  }
  if (stock <= 3) {
    return `<span class="absolute bottom-2 left-2 bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">Últimas ${stock}</span>`;
  }
  return '<span class="absolute bottom-2 left-2 bg-emerald-600/90 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">Disponible</span>';
}

function buildStoreCardHTML(p) {
  const hasDiscount = p.oldPrice && p.oldPrice > p.price;
  const pct = hasDiscount ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  const outOfStock = p.stock <= 0;
  const safeName = escapeHtml(p.name);
  const safeCat = escapeHtml(p.category);

  return `
    <article class="bg-white rounded-2xl overflow-hidden border border-blush/50 shadow-xs hover:shadow-md transition-all flex flex-col group">
      <div class="relative aspect-[3/4] bg-cream overflow-hidden cursor-pointer" data-action="open-product" data-id="${p.id}">
        <img src="${escapeHtml(p.img)}" alt="${safeName}" data-fallback-label="${safeName}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${outOfStock ? 'opacity-60 grayscale' : ''}" />
        <div class="absolute top-2 left-2 flex flex-col gap-1">
          ${p.isNew ? '<span class="bg-charcoal text-white text-[10px] font-bold px-2 py-0.5 rounded-full">Nuevo</span>' : ''}
          ${hasDiscount ? `<span class="bg-roseaccent text-white text-[10px] font-bold px-2 py-0.5 rounded-full">-${pct}% OFF</span>` : ''}
        </div>
        ${buildStockBadge(p.stock)}
      </div>
      <div class="p-3 flex flex-col flex-1 justify-between gap-2">
        <div>
          <p class="text-[10px] uppercase tracking-wider text-warmgray font-semibold">${safeCat}</p>
          <h3 data-action="open-product" data-id="${p.id}" class="text-xs sm:text-sm font-semibold text-charcoal leading-snug line-clamp-2 cursor-pointer hover:text-roseaccentDark mt-0.5">${safeName}</h3>
        </div>
        <div class="space-y-2">
          <div class="flex items-baseline gap-1.5">
            <span class="text-sm sm:text-base font-bold text-roseaccentDark">${formatSoles(p.price)}</span>
            ${hasDiscount ? `<span class="text-[11px] text-warmgray line-through">${formatSoles(p.oldPrice)}</span>` : ''}
          </div>
          <button type="button" data-action="open-product" data-id="${p.id}" class="w-full py-2 rounded-full text-xs font-semibold transition-colors ${
            outOfStock ? 'bg-cream text-warmgray border border-blush/50' : 'bg-charcoal hover:bg-roseaccent text-white'
          }">
            ${outOfStock ? 'Ver detalle' : 'Elegir talla'}
          </button>
        </div>
      </div>
    </article>
  `;
}

export function renderStoreCatalog() {
  const container = byId('store-catalog-container');
  const q = state.storeSearch.trim().toLowerCase();

  const filtered = state.products.filter((p) => {
    if (state.storeCategory !== 'Todas' && p.category !== state.storeCategory) return false;
    if (state.storeSizeFilter !== 'Todas' && !(p.sizes || []).includes(state.storeSizeFilter)) return false;
    if (q && !(p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q))) return false;
    return true;
  });

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="bg-white rounded-3xl border border-blush/50 p-8 text-center">
        <div class="text-3xl mb-2">🌷</div>
        <h3 class="font-serif text-lg font-semibold text-charcoal">No hay prendas con esos filtros</h3>
        <p class="text-xs text-warmgray mt-1 mb-4">Prueba limpiando la búsqueda o eligiendo otra categoría.</p>
        <button type="button" data-action="reset-filters" class="bg-charcoal text-white text-xs font-semibold px-5 py-2.5 rounded-full">Ver todo</button>
      </div>
    `;
    return;
  }

  if (state.storeCategory === 'Todas' && !q && state.storeSizeFilter === 'Todas') {
    container.innerHTML = state.categories
      .map((cat) => {
        const items = filtered.filter((p) => p.category === cat.name);
        if (items.length === 0) return '';
        return `
          <div class="space-y-3">
            <div class="flex items-center justify-between border-b border-blush/50 pb-2">
              <h2 class="font-serif text-lg sm:text-2xl font-semibold text-charcoal flex items-center gap-2">
                <span>${escapeHtml(cat.emoji)}</span><span>${escapeHtml(cat.name)}</span>
              </h2>
              <button type="button" data-action="select-category" data-category="${escapeHtml(cat.name)}" class="text-xs font-semibold text-roseaccent hover:underline">
                Ver solo esta categoría (${items.length}) →
              </button>
            </div>
            <div class="catalog-grid grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
              ${items.map(buildStoreCardHTML).join('')}
            </div>
          </div>
        `;
      })
      .join('');
    return;
  }

  const heading = q ? `Resultados para "${escapeHtml(state.storeSearch)}"` : escapeHtml(state.storeCategory);
  container.innerHTML = `
    <div class="space-y-3">
      <div class="flex items-center justify-between border-b border-blush/50 pb-2">
        <h2 class="font-serif text-xl sm:text-2xl font-semibold text-charcoal">${heading} (${filtered.length})</h2>
        <button type="button" data-action="reset-filters" class="text-xs font-semibold text-roseaccent hover:underline">← Ver todas</button>
      </div>
      <div class="catalog-grid grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
        ${filtered.map(buildStoreCardHTML).join('')}
      </div>
    </div>
  `;
}

export function bindStoreEvents() {
  delegate(byId('store-stories-bar'), 'click', {
    'select-category': (el) => selectStoreCategory(el.dataset.category || 'Todas')
  });

  delegate(byId('store-size-filter'), 'click', {
    'select-size': (el) => selectStoreSize(el.dataset.size || 'Todas')
  });

  delegate(byId('store-catalog-container'), 'click', {
    'open-product': (el) => onOpenProduct(Number(el.dataset.id)),
    'select-category': (el) => selectStoreCategory(el.dataset.category || 'Todas'),
    'reset-filters': () => {
      handleStoreSearch('');
      selectStoreCategory('Todas');
      selectStoreSize('Todas');
    }
  });
}
