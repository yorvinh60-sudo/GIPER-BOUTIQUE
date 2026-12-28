import { state } from '../core/state.js';
import { formatSoles } from '../core/formatters.js';

export function buildWhatsappUrl(message, phone = state.settings.whatsapp) {
  const cleanPhone = String(phone || '').replace(/\D/g, '');
  const prefix = cleanPhone ? `https://wa.me/${cleanPhone}` : 'https://wa.me/';
  return `${prefix}?text=${encodeURIComponent(message)}`;
}

export function openGeneralWhatsApp() {
  const msg = `Hola ${state.settings.storeName} 💞, quisiera consultar por sus prendas disponibles en Tarapoto.`;
  window.open(buildWhatsappUrl(msg), '_blank', 'noopener,noreferrer');
}

export function openProductWhatsApp(product, size) {
  const msg = `Hola ${state.settings.storeName} 💞, quiero pedir:\n• ${product.name} (${product.sku})\n• Talla: ${size}\n• Precio: ${formatSoles(product.price)}`;
  window.open(buildWhatsappUrl(msg), '_blank', 'noopener,noreferrer');
}
