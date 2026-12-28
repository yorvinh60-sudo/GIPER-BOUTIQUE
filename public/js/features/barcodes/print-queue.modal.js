import { state } from '../../core/state.js';
import { byId, escapeHtml, delegate } from '../../core/dom.js';
import { formatSoles, showToast } from '../../core/formatters.js';
import { getBarcodeCode, renderBarcodeSvg } from '../../core/barcode.js';
import { requireAdmin } from '../auth/login.modal.js';

export function updatePrintQueueBadge() {
  const total = state.printQueue.reduce((sum, item) => sum + item.copies, 0);
  byId('print-queue-badge').textContent = total;
}

/**
 * Helper compartido para agregar o incrementar una etiqueta en la cola de impresión.
 */
export function upsertPrintQueueItem(product, size, copies = 1) {
  if (!product) return;
  const code = getBarcodeCode(product.sku, size);
  const existing = state.printQueue.find((i) => i.code === code);
  if (existing) {
    existing.copies += copies;
  } else {
    state.printQueue.push({
      productId: product.id,
      name: product.name,
      category: product.category,
      price: product.price,
      size,
      code,
      copies
    });
  }
  updatePrintQueueBadge();
}

export function renderPrintQueueList() {
  const list = byId('pq-list');
  const total = state.printQueue.reduce((sum, item) => sum + item.copies, 0);
  byId('pq-subtitle').textContent = `${total} ${total === 1 ? 'etiqueta lista' : 'etiquetas listas'}`;

  if (state.printQueue.length === 0) {
    list.innerHTML = `<p class="text-center text-xs text-warmgray py-8">No hay etiquetas en la cola.</p>`;
    return;
  }

  list.innerHTML = state.printQueue
    .map(
      (item, idx) => `
      <div class="bg-cream rounded-2xl p-3 border border-blush/50 flex items-center justify-between gap-2">
        <div class="min-w-0">
          <p class="text-xs font-bold text-charcoal truncate">${escapeHtml(item.name)}</p>
          <p class="text-[11px] text-warmgray">${escapeHtml(item.category)} · Talla ${escapeHtml(item.size)} · <span class="font-mono">${escapeHtml(item.code)}</span></p>
        </div>
        <div class="flex items-center bg-white border border-blush/60 rounded-full shrink-0">
          <button type="button" data-action="queue-copies" data-idx="${idx}" data-delta="-1" class="px-2.5 py-0.5 text-xs font-bold">−</button>
          <span class="px-1.5 text-xs font-semibold">${item.copies}</span>
          <button type="button" data-action="queue-copies" data-idx="${idx}" data-delta="1" class="px-2.5 py-0.5 text-xs font-bold">+</button>
        </div>
      </div>
    `
    )
    .join('');
}

export function openPrintQueueModal() {
  if (!requireAdmin('barcode')) return;
  renderPrintQueueList();
  byId('print-queue-modal').classList.remove('hidden');
}

export function closePrintQueueModal() {
  byId('print-queue-modal').classList.add('hidden');
}

export function clearPrintQueue() {
  state.printQueue = [];
  updatePrintQueueBadge();
  renderPrintQueueList();
}

export function printBatchLabels() {
  if (state.printQueue.length === 0) {
    showToast('Agrega al menos una etiqueta primero');
    return;
  }
  const sheet = byId('print-sheet-area');
  sheet.innerHTML = '';
  let n = 0;

  state.printQueue.forEach((item) => {
    for (let c = 0; c < item.copies; c++) {
      n++;
      const div = document.createElement('div');
      div.className = 'print-tag-item';
      div.innerHTML = `
        <div style="font-family:'Playfair Display',serif;font-weight:700;font-size:13px;">${escapeHtml(state.settings.storeName.toUpperCase())}</div>
        <div style="font-size:9px;color:#666;margin-bottom:3px;">${escapeHtml(item.category)} · Tarapoto</div>
        <div style="font-size:11px;font-weight:700;">${escapeHtml(item.name)}</div>
        <div style="font-size:11px;margin-bottom:4px;">Talla: <strong>${escapeHtml(item.size)}</strong> · <strong>${formatSoles(item.price)}</strong></div>
        <svg id="print-svg-${n}" style="max-width:100%;height:44px;margin:0 auto;"></svg>
      `;
      sheet.appendChild(div);
      renderBarcodeSvg(byId(`print-svg-${n}`), item.code, { width: 1.4, height: 34, fontSize: 10 });
    }
  });
  window.print();
}

export function bindPrintQueueEvents() {
  delegate(byId('pq-list'), 'click', {
    'queue-copies': (el) => {
      const idx = Number(el.dataset.idx);
      const delta = Number(el.dataset.delta);
      if (!state.printQueue[idx]) return;
      state.printQueue[idx].copies += delta;
      if (state.printQueue[idx].copies <= 0) state.printQueue.splice(idx, 1);
      updatePrintQueueBadge();
      renderPrintQueueList();
    }
  });
}
