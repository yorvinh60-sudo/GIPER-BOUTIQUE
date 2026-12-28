import { state } from '../../core/state.js';
import { byId, escapeHtml } from '../../core/dom.js';
import { formatSoles, copyToClipboard } from '../../core/formatters.js';
import { renderBarcodeSvg } from '../../core/barcode.js';
import { buildWhatsappUrl } from '../../services/whatsapp.service.js';

export function openReceiptModal({ orderCode, items, delLabel, payment, total }) {
  const lines = items
    .map((i) => `• ${i.qty}x ${i.name} (Talla ${i.size}) - ${formatSoles(i.price * i.qty)}`)
    .join('\n');

  state.lastReceiptText = `Hola ${state.settings.storeName} 💞, confirmé mi pedido:\nCódigo: ${orderCode}\n\n${lines}\n\nEntrega: ${delLabel}\nPago: ${payment}\nTotal: ${formatSoles(total)}`;

  byId('receipt-code').textContent = orderCode;
  renderBarcodeSvg(byId('receipt-barcode-svg'), orderCode, { width: 1.6, height: 46, fontSize: 11 });
  byId('receipt-summary').innerHTML = `
    <p><strong>Prendas:</strong> ${escapeHtml(items.map((i) => `${i.qty}x ${i.name} (${i.size})`).join(', '))}</p>
    <p><strong>Entrega:</strong> ${escapeHtml(delLabel)}</p>
    <p><strong>Pago:</strong> ${escapeHtml(payment)}</p>
    <p class="text-sm font-bold text-roseaccentDark pt-1">Total: ${formatSoles(total)}</p>
  `;
  byId('receipt-wa-link').href = buildWhatsappUrl(state.lastReceiptText);
  byId('receipt-modal').classList.remove('hidden');
}

export function closeReceiptModal() {
  byId('receipt-modal').classList.add('hidden');
}

export function copyReceiptText() {
  copyToClipboard(state.lastReceiptText, 'Resumen copiado ✅');
}
