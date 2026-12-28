import { state } from '../../core/state.js';
import { byId, escapeHtml, delegate } from '../../core/dom.js';
import { formatSoles, showToast, downloadDataUrl } from '../../core/formatters.js';
import { getBarcodeCode, renderBarcodeSvg } from '../../core/barcode.js';
import { upsertPrintQueueItem } from './print-queue.modal.js';

export function selectPreviewTag(productId, size) {
  state.previewTag.productId = productId;
  state.previewTag.size = size;
  renderBarcodeModule();
}

export function adjustPreviewCopies(delta) {
  state.previewTag.copies = Math.max(1, (state.previewTag.copies || 1) + delta);
  byId('tag-copies-val').textContent = state.previewTag.copies;
}

export function renderHangTagPreview() {
  const p = state.products.find((x) => x.id === state.previewTag.productId) || state.products[0];
  if (!p) return;
  const size = state.previewTag.size || (p.sizes && p.sizes[0]) || 'Estándar';
  const code = getBarcodeCode(p.sku, size);

  byId('tag-category').textContent = p.category;
  byId('tag-name').textContent = p.name;
  byId('tag-size').textContent = size;
  byId('tag-price').textContent = formatSoles(p.price);
  byId('tag-copies-val').textContent = state.previewTag.copies || 1;
  renderBarcodeSvg(byId('tag-barcode-svg'), code, { width: 1.5, height: 46, fontSize: 11 });
}

export function renderBarcodeModule() {
  const pills = byId('barcode-category-pills');
  const cats = [{ name: 'Todas', emoji: '✨' }, ...state.categories];
  pills.innerHTML = cats
    .map((c) => {
      const active = state.barcodeCategory === c.name;
      const count = c.name === 'Todas'
        ? state.products.length
        : state.products.filter((p) => p.category === c.name).length;
      return `
        <button type="button" data-action="barcode-cat" data-category="${escapeHtml(c.name)}" class="shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
          active ? 'bg-charcoal text-white' : 'bg-white text-charcoal border border-blush/60'
        }">${escapeHtml(c.emoji)} ${escapeHtml(c.name)} (${count})</button>
      `;
    })
    .join('');

  const items = state.barcodeCategory === 'Todas'
    ? state.products
    : state.products.filter((p) => p.category === state.barcodeCategory);

  const grid = byId('barcode-products-grid');
  if (items.length === 0) {
    grid.innerHTML = `<div class="bg-white rounded-2xl p-6 text-center border border-blush/50 text-xs text-warmgray">No hay prendas en esta categoría.</div>`;
    renderHangTagPreview();
    return;
  }

  grid.innerHTML = items
    .map((p) => {
      const sizes = p.sizes && p.sizes.length ? p.sizes : ['Estándar'];
      const isSel = state.previewTag.productId === p.id;
      const activeSize = isSel ? state.previewTag.size : sizes[0];
      return `
        <div class="bg-white rounded-2xl p-3.5 border ${isSel ? 'border-roseaccent ring-1 ring-roseaccent/30' : 'border-blush/50'} shadow-xs flex flex-col justify-between gap-2.5">
          <div class="flex items-start justify-between gap-2">
            <div class="flex items-center gap-2.5 min-w-0">
              <img src="${escapeHtml(p.img)}" alt="${escapeHtml(p.name)}" data-fallback-label="Giper" class="w-11 h-14 rounded-lg object-cover bg-cream shrink-0" />
              <div class="min-w-0">
                <span class="text-[10px] font-bold uppercase text-roseaccent">${escapeHtml(p.category)}</span>
                <h4 class="text-xs font-bold text-charcoal truncate">${escapeHtml(p.name)}</h4>
                <p class="text-xs font-bold text-roseaccentDark">${formatSoles(p.price)}</p>
              </div>
            </div>
            <select data-action="barcode-size" data-id="${p.id}" class="text-xs bg-cream border border-blush/60 rounded-lg px-2 py-1 font-semibold">
              ${sizes.map((s) => `<option value="${escapeHtml(s)}" ${s === activeSize ? 'selected' : ''}>${escapeHtml(s)}</option>`).join('')}
            </select>
          </div>

          <div data-action="preview-tag" data-id="${p.id}" data-size="${escapeHtml(activeSize)}" class="cursor-pointer bg-cream/60 rounded-xl p-1.5 border border-blush/40 flex justify-center">
            <svg id="bc-card-${p.id}" class="max-w-full h-12"></svg>
          </div>

          <div class="flex gap-2">
            <button type="button" data-action="add-queue" data-id="${p.id}" data-size="${escapeHtml(activeSize)}" class="flex-1 bg-charcoal hover:bg-roseaccent text-white text-[11px] font-semibold py-2 rounded-full transition-colors">+ Cola</button>
            <button type="button" data-action="download-png" data-id="${p.id}" data-size="${escapeHtml(activeSize)}" class="bg-cream hover:bg-blushSoft text-charcoal border border-blush/60 text-[11px] font-semibold px-3 py-2 rounded-full">⬇️ PNG</button>
          </div>
        </div>
      `;
    })
    .join('');

  items.forEach((p) => {
    const sizes = p.sizes && p.sizes.length ? p.sizes : ['Estándar'];
    const activeSize = state.previewTag.productId === p.id ? state.previewTag.size : sizes[0];
    const svg = byId(`bc-card-${p.id}`);
    if (svg) renderBarcodeSvg(svg, getBarcodeCode(p.sku, activeSize), { width: 1.3, height: 32, fontSize: 10 });
  });

  renderHangTagPreview();
}

export function addPreviewTagToQueue() {
  const p = state.products.find((x) => x.id === state.previewTag.productId);
  if (!p) return;
  const copies = state.previewTag.copies || 1;
  upsertPrintQueueItem(p, state.previewTag.size, copies);
  showToast(`Agregado (${copies}x): ${p.name} 🖨️`);
}

export function addCurrentCategoryToPrintQueue() {
  const items = state.barcodeCategory === 'Todas'
    ? state.products
    : state.products.filter((p) => p.category === state.barcodeCategory);

  items.forEach((p) => {
    const sz = (p.sizes && p.sizes[0]) || 'Estándar';
    upsertPrintQueueItem(p, sz, 1);
  });
  showToast(`Lote agregado (${items.length} prendas) 📦`);
}

export function downloadHangTagPNG() {
  const p = state.products.find((x) => x.id === state.previewTag.productId) || state.products[0];
  if (!p) return;
  const size = state.previewTag.size || (p.sizes && p.sizes[0]) || 'Estándar';
  const code = getBarcodeCode(p.sku, size);

  const canvas = document.createElement('canvas');
  canvas.width = 420;
  canvas.height = 540;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 420, 540);
  ctx.strokeStyle = '#E8B4B8';
  ctx.lineWidth = 6;
  ctx.strokeRect(12, 12, 396, 516);

  ctx.beginPath();
  ctx.arc(210, 46, 10, 0, Math.PI * 2);
  ctx.fillStyle = '#FAF8F6';
  ctx.fill();
  ctx.strokeStyle = '#D8B4B8';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#1F1F1F';
  ctx.textAlign = 'center';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText(state.settings.storeName.toUpperCase(), 210, 102);

  ctx.fillStyle = '#6A6260';
  ctx.font = '12px sans-serif';
  ctx.fillText(state.settings.address.toUpperCase(), 210, 124);

  ctx.fillStyle = '#C97A7E';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText(p.category.toUpperCase(), 210, 168);

  ctx.fillStyle = '#1F1F1F';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(p.name.slice(0, 30), 210, 204);

  ctx.font = '600 18px sans-serif';
  ctx.fillText(`Talla: ${size}`, 210, 244);

  ctx.fillStyle = '#A9585D';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(formatSoles(p.price), 210, 290);

  const svgEl = byId('tag-barcode-svg');
  const svgData = new XMLSerializer().serializeToString(svgEl);
  const img = new Image();
  img.onload = () => {
    ctx.drawImage(img, 50, 330, 320, 140);
    downloadDataUrl(canvas.toDataURL('image/png'), `etiqueta-${code}.png`);
    showToast(`Etiqueta ${code}.png descargada ⬇️`);
  };
  img.src = `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svgData)))}`;
}

export function bindBarcodesEvents() {
  delegate(byId('barcode-category-pills'), 'click', {
    'barcode-cat': (el) => {
      state.barcodeCategory = el.dataset.category || 'Todas';
      renderBarcodeModule();
    }
  });

  delegate(byId('barcode-products-grid'), 'change', {
    'barcode-size': (el) => selectPreviewTag(Number(el.dataset.id), el.value)
  });

  delegate(byId('barcode-products-grid'), 'click', {
    'preview-tag': (el) => selectPreviewTag(Number(el.dataset.id), el.dataset.size || 'Estándar'),
    'add-queue': (el) => {
      const p = state.products.find((x) => x.id === Number(el.dataset.id));
      if (!p) return;
      upsertPrintQueueItem(p, el.dataset.size || 'Estándar', 1);
      showToast(`Agregado (1x): ${p.name} 🖨️`);
    },
    'download-png': (el) => {
      selectPreviewTag(Number(el.dataset.id), el.dataset.size || 'Estándar');
      downloadHangTagPNG();
    }
  });
}
